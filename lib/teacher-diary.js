const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const { getFirestore } = require("./firebase-admin");

/**
 * The teacher's diary ("היומן שלי" on /my-room): a plan of the school days,
 * a week or a month at a time. Each day has the goals the teacher wrote for
 * it and the lessons planned for it, picked from the site's lessons
 * (English and the school subjects) or the teacher's own lessons.
 *
 * A planned lesson can be sent to the students: every file of the teacher
 * (or of one of the teacher's classes) gets two tasks — the lesson itself
 * and its practice set, the exercises of that lesson only (the same set as
 * "תרגול לשיעור N" on the topic's page) — that open on the lesson's day.
 * Until then the student sees them locked (lib/student-progress.js keeps
 * the tasks, `opensOn`). With "שליחה אוטומטית" on, every lesson the teacher
 * plans is sent as it is saved.
 *
 * One record per teacher: Firestore `teacherDiary/{uid}` when a service
 * account is configured, else the local data/teacher-diary.json — the same
 * split as lib/classes.js.
 */

const DIARY_FILE = path.join(__dirname, "..", "data", "teacher-diary.json");
const COLLECTION = "teacherDiary";
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-f0-9]{12}$/;
const MAX_DAYS = 500;
const MAX_LESSONS = 8;
const MAX_GOALS = 8;
const MAX_SEND_DAYS = 62;

const JS_DIR = path.join(__dirname, "..", "public", "js");
// In the order the English page loads them: english-more.js builds each
// lesson's extra exercises from the topics the others made.
const ENGLISH_FILES = ["english-vocab.js", "english-lessons.js", "english-data.js", "english-reading.js", "english-reading-sets.js", "english-dict.js", "english-more.js", "english-lesson-reads.js", "english-lesson-minis.js"];
const SUBJECT_FILES = ["subject-lessons.js", "subject-practice.js"];
const AREA_PAGES = { english: "/services/english", "road-safety": "/road-safety" };
// A topic page leaves these out of a lesson's practice: a passage is its
// own kind of work, and speaking only shows where the browser hears speech.
const NOT_PRACTICE = new Set(["reading", "speak", "exam"]);

function str(value, max = 200) {
  return String(value ?? "").trim().slice(0, max);
}

function fail(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

function newId() {
  return crypto.randomBytes(6).toString("hex");
}

function israelToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
}

/* ── The lessons: every lesson of the site's learning paths, with its topic
   and its practice set, read once from the same files the browser uses. ── */

let catalog = null;

function runFiles(files, globals = {}) {
  const win = { addEventListener() {} };
  const context = vm.createContext({ window: win, URLSearchParams, ...globals });
  files.forEach((file) => vm.runInContext(fs.readFileSync(path.join(JS_DIR, file), "utf8"), context, { filename: file }));
  return win;
}

// "שיעור 2 – Hello, Goodbye" in the picker; "<topic> – <part>" on the
// student's task, where there is no topic around it.
function lessonNames(topic, lesson, num, count) {
  const part = lesson?.part || "";
  return {
    title: count > 1 ? (part ? `שיעור ${num} – ${part}` : `שיעור ${num}`) : part || lesson?.name || topic.title,
    name: part ? `${topic.title} – ${part}` : count > 1 ? `${topic.title} – שיעור ${num}` : topic.title,
  };
}

// A lesson's practice: the page's #<topic>/set-<lesson> for a topic of two
// lessons or more (english-learning.js practiceSets), its whole practice
// for a topic of one (#<topic>/practice).
// The practice's order, easiest first, "קוראים ומוצאים" the very last
// (english-more.js ENGLISH_PRACTICE_SORT), once the English files ran.
let practiceSort = (list) =>
  list
    .map((ex, i) => ({ ex, i, level: Number(ex.level) || 1 }))
    .sort((a, b) => a.level - b.level || a.i - b.i)
    .map(({ ex }) => ex);

function practiceOf(topic, lessonId, lessonIds) {
  const practice = practiceSort((topic.exercises || []).filter((ex) => !NOT_PRACTICE.has(ex.type)));
  let list;
  if (lessonIds.length > 1 && practice.some((ex) => ex.lesson)) {
    list = practice.filter((ex) => ex.lesson === lessonId);
  } else {
    list = practice.filter((ex) => !ex.drill);
  }
  if (!list.length) return null;
  return {
    hash: lessonIds.length > 1 && list.length < practice.length ? `set-${lessonId}` : "practice",
    items: list.map((ex) => `${topic.id}/${ex.id}`),
    ids: list.map((ex) => ex.id),
  };
}

// The level an exercise stands for (english-learning.js exerciseLevel).
function levelOf(ex, typeLevel) {
  return Math.min(3, Math.max(1, Number(ex.level) || typeLevel[ex.type] || 1));
}

// The exercises the teacher may pick from for a lesson in the diary: the
// lesson's own (or, for a topic of one lesson, the topic's — its letter
// drills too), easiest first, as on the topic's page.
function choicesOf(topic, lessonId, lessonIds, typeLevel) {
  const practice = practiceSort((topic.exercises || []).filter((ex) => !NOT_PRACTICE.has(ex.type)));
  const own = lessonIds.length > 1 && practice.some((ex) => ex.lesson) ? practice.filter((ex) => ex.lesson === lessonId) : practice;
  return own
    .map((ex) => ({ ex, level: levelOf(ex, typeLevel) }))
    .map(({ ex, level }) => ({ id: ex.id, title: str(ex.cardTitle || ex.title || ex.id, 120), type: str(ex.type, 30), level }));
}

function buildArea(id, title, stages, topicsById, lessonsById, typeLevel = {}) {
  const page = AREA_PAGES[id] || `/services/${id}`;
  const index = [];
  const out = stages
    .map((stage) => ({
      title: stage.title,
      topics: stage.topics
        .map((topicId) => topicsById.get(topicId))
        .filter(Boolean)
        .map((topic) => {
          const ids = topic.lessons || (topic.lesson ? [topic.lesson] : []);
          const lessons = ids.map((lessonId, i) => {
            const names = lessonNames(topic, lessonsById.get(lessonId), i + 1, ids.length);
            index.push({
              id: lessonId,
              area: id,
              areaTitle: title,
              page,
              topicId: topic.id,
              topicTitle: topic.title,
              ...names,
              practice: practiceOf(topic, lessonId, ids),
              choices: choicesOf(topic, lessonId, ids, typeLevel),
            });
            return { id: lessonId, ...names };
          });
          return { id: topic.id, title: topic.title, lessons };
        })
        .filter((topic) => topic.lessons.length),
    }))
    .filter((stage) => stage.topics.length);
  return { area: { id, title, stages: out }, index };
}

function loadCatalog() {
  if (catalog) return catalog;
  const areas = [];
  const lessons = new Map();
  const add = ({ area, index }) => {
    if (!area.stages.length) return;
    areas.push(area);
    index.forEach((lesson) => {
      if (!lessons.has(lesson.id)) lessons.set(lesson.id, lesson);
    });
  };
  let typeLevel = {};
  // Every exercise the pages have now, by topic: a set task can tell one
  // taken off the site from one not done yet (exerciseGone).
  const exercises = new Map();
  // And each one's sticker name ("topicId/exerciseId" → its Hebrew
  // `cardTitle`, else its title): a task sent before shows the name it has
  // now (exerciseName).
  const names = new Map();
  const addExercises = (topic) => {
    exercises.set(topic.id, new Set([...(exercises.get(topic.id) || []), ...(topic.exercises || []).map((ex) => ex.id)]));
    (topic.exercises || []).forEach((ex) => names.set(`${topic.id}/${ex.id}`, ex.cardTitle || ex.title || ""));
  };
  try {
    const win = runFiles(ENGLISH_FILES);
    typeLevel = win.ENGLISH_TYPE_LEVEL || {};
    if (typeof win.ENGLISH_PRACTICE_SORT === "function") practiceSort = win.ENGLISH_PRACTICE_SORT;
    (win.ENGLISH_TOPICS || []).forEach(addExercises);
    const topics = new Map((win.ENGLISH_TOPICS || []).map((t) => [t.id, t]));
    const short = new Map((win.ENGLISH_SHORT_LESSONS || []).map((l) => [l.id, l]));
    add(buildArea("english", "אנגלית", win.ENGLISH_PATH || [], topics, short, typeLevel));
    // The topics as the pages have them, for the student's skills (lib/english-skills.js).
    catalog = { merged: win.ENGLISH_LESSON_MERGED || {}, englishTopics: win.ENGLISH_TOPICS || [] };
  } catch (err) {
    console.error("teacher diary: English lessons:", err.message);
    catalog = { merged: {}, englishTopics: [] };
  }
  try {
    const win = runFiles(SUBJECT_FILES, { location: { pathname: "/", search: "" }, document: { getElementById: () => null } });
    const short = new Map((win.SUBJECT_SHORT_LESSONS || []).map((l) => [l.id, l]));
    Object.entries(win.SUBJECT_AREAS || {}).forEach(([id, area]) => {
      area.topics.forEach(addExercises);
      const topics = new Map(area.topics.map((t) => [t.id, t]));
      add(buildArea(id, area.title, area.path, topics, short, typeLevel));
    });
  } catch (err) {
    console.error("teacher diary: subject lessons:", err.message);
  }
  catalog.areas = areas;
  catalog.lessons = lessons;
  catalog.exercises = exercises;
  catalog.names = names;
  return catalog;
}

// An exercise's sticker name now, or "" for one not on the site (a lesson,
// one taken off).
function exerciseName(topicId, exerciseId) {
  return loadCatalog().names.get(`${topicId}/${exerciseId}`) || "";
}

// "topicId/exerciseId" of an exercise taken off the site since the task was
// sent (typing, too hard: english-more.js LEFT_OUT). A topic the catalog
// doesn't know keeps all of its exercises.
function exerciseGone(key) {
  const at = String(key).indexOf("/");
  if (at < 1) return false;
  const ids = loadCatalog().exercises.get(key.slice(0, at));
  return !!ids && !ids.has(key.slice(at + 1));
}

// The picker's list: areas → stages → topics → lessons ({ id, title, name }).
function getCatalog() {
  return { areas: loadCatalog().areas };
}

// A site lesson by its id (a merged short lesson by the one it went into).
function siteLesson(id) {
  const { lessons, merged } = loadCatalog();
  return lessons.get(id) || lessons.get(merged[id]) || null;
}

// What the picker shows of a lesson before it is added: its names, where
// it opens (to look at it first) and the exercises to pick from, with the
// ones of its practice set marked.
function lessonDetail(id) {
  const lesson = siteLesson(str(id, 80));
  if (!lesson) throw fail("השיעור לא נמצא", 404);
  const set = new Set(lesson.practice?.ids || []);
  // The practice set's exercises first, then the rest (the letter drills).
  const exercises = [...lesson.choices.filter((ex) => set.has(ex.id)), ...lesson.choices.filter((ex) => !set.has(ex.id))];
  return {
    lesson: {
      id: lesson.id,
      name: lesson.name,
      title: lesson.title,
      topicId: lesson.topicId,
      topicTitle: lesson.topicTitle,
      areaTitle: lesson.areaTitle,
      page: lesson.page,
      exercises: exercises.map((ex) => ({ ...ex, set: set.has(ex.id) })),
    },
  };
}

// Every lesson of a topic as tasks, in the topic's order: "שליחה כמשימה"
// on a dot of the student's map (the teacher's file).
function topicTasks(area, topicId) {
  const lessons = [...loadCatalog().lessons.values()].filter((lesson) => lesson.area === String(area || "") && lesson.topicId === String(topicId || ""));
  return lessons.flatMap((lesson) => tasksOf({ lessonId: lesson.id }));
}

/* ── Storage ── */

function loadLocal() {
  try {
    if (fs.existsSync(DIARY_FILE)) return JSON.parse(fs.readFileSync(DIARY_FILE, "utf8")) || {};
  } catch {
    /* ignore */
  }
  return {};
}

function saveLocal(all) {
  fs.mkdirSync(path.dirname(DIARY_FILE), { recursive: true });
  fs.writeFileSync(DIARY_FILE, JSON.stringify(all, null, 2), "utf8");
}

function emptyDiary(uid) {
  return { uid, auto: false, target: "all", days: {}, updatedAt: null };
}

async function readDiary(uid) {
  const db = getFirestore();
  if (db) {
    const doc = await db.collection(COLLECTION).doc(uid).get();
    return doc.exists ? { ...emptyDiary(uid), ...doc.data() } : emptyDiary(uid);
  }
  return { ...emptyDiary(uid), ...loadLocal()[uid] };
}

// The oldest days go first once the diary holds MAX_DAYS of them.
function trimDays(diary) {
  const keys = Object.keys(diary.days).sort();
  keys.slice(0, Math.max(0, keys.length - MAX_DAYS)).forEach((k) => delete diary.days[k]);
}

async function editDiary(uid, mutate) {
  const db = getFirestore();
  if (db) {
    const ref = db.collection(COLLECTION).doc(uid);
    return db.runTransaction(async (tx) => {
      const doc = await tx.get(ref);
      const diary = doc.exists ? { ...emptyDiary(uid), ...doc.data() } : emptyDiary(uid);
      const result = mutate(diary);
      trimDays(diary);
      diary.updatedAt = new Date().toISOString();
      tx.set(ref, diary);
      return result;
    });
  }
  const all = loadLocal();
  const diary = { ...emptyDiary(uid), ...all[uid] };
  const result = mutate(diary);
  trimDays(diary);
  diary.updatedAt = new Date().toISOString();
  all[uid] = diary;
  saveLocal(all);
  return result;
}

function view(diary) {
  return { auto: !!diary.auto, target: diary.target || "all", days: diary.days || {} };
}

/* ── The teacher's side ── */

function cleanTarget(value, classIds) {
  const target = str(value, 40);
  return target !== "all" && classIds.includes(target) ? target : "all";
}

// A lesson the teacher made (/my-room "יצירת שיעור"): "my-<id>".
const MY_LESSON = /^my-([A-Za-z0-9_-]{6,40})$/;

// What a planned lesson keeps: the lesson's id and names, and once sent,
// when and to how many files. `pick`, what the teacher chose in the picker:
// `lesson: false` leaves the lesson itself out (`noLesson`), `items` the
// exercises (their ids) — kept only when they differ from the lesson's
// practice set, which goes as one task as before.
function lessonEntry(lessonId, myLessons, pick = {}) {
  const mine = String(lessonId).match(MY_LESSON);
  if (mine) {
    const own = myLessons.find((l) => l.id === mine[1]);
    if (!own) return null;
    return { lessonId, area: "mine", name: own.title || "השיעור שלי", topicTitle: "השיעורים שלי" };
  }
  const lesson = siteLesson(lessonId);
  if (!lesson) return null;
  const noLesson = pick?.lesson === false;
  let items = null;
  if (Array.isArray(pick?.items)) {
    const asked = new Set(pick.items.map((id) => str(id, 80)));
    const chosen = lesson.choices.map((ex) => ex.id).filter((id) => asked.has(id));
    const set = lesson.practice?.ids || [];
    const same = chosen.length === set.length && set.every((id) => asked.has(id));
    if (!same) items = chosen;
  }
  // Nothing to send: no lesson and no exercise.
  if (noLesson && (items ? !items.length : !lesson.practice)) return null;
  return {
    lessonId: lesson.id,
    area: lesson.area,
    name: lesson.name,
    topicTitle: lesson.topicTitle,
    ...(noLesson ? { noLesson: true } : {}),
    ...(items ? { items } : {}),
  };
}

// The tasks a planned lesson becomes on a student's file: the lesson, then
// its practice set as one task — or, when the teacher picked the exercises,
// each of them as a task of its own.
function tasksOf(entry) {
  const mine = entry.lessonId.match(MY_LESSON);
  if (mine) {
    return [{ topicId: "my-lessons", exerciseId: `lesson-${entry.lessonId}`, topicTitle: "השיעורים שלי", exerciseTitle: entry.name, type: "lesson" }];
  }
  const lesson = siteLesson(entry.lessonId);
  if (!lesson) return [];
  const tasks = entry.noLesson
    ? []
    : [{ topicId: lesson.topicId, exerciseId: `lesson-${lesson.id}`, topicTitle: lesson.topicTitle, exerciseTitle: lesson.name, type: "lesson", page: lesson.page }];
  if (Array.isArray(entry.items)) {
    const byId = new Map(lesson.choices.map((ex) => [ex.id, ex]));
    entry.items
      .map((id) => byId.get(id))
      .filter(Boolean)
      .forEach((ex) =>
        tasks.push({ topicId: lesson.topicId, exerciseId: ex.id, topicTitle: lesson.topicTitle, exerciseTitle: ex.title, type: ex.type, page: lesson.page })
      );
    return tasks;
  }
  if (lesson.practice) {
    tasks.push({
      topicId: lesson.topicId,
      exerciseId: lesson.practice.hash,
      topicTitle: lesson.topicTitle,
      exerciseTitle: `תרגול: ${lesson.name}`,
      type: "set",
      page: lesson.page,
      items: lesson.practice.items,
    });
  }
  return tasks;
}

module.exports = function createDiary({ studentProgress, classes, teacherLessons }) {
  async function classIdsOf(uid) {
    return (await classes.listClasses(uid)).map((c) => c.id);
  }

  // Sends the lessons of `days` that weren't sent yet — or, with `again`,
  // all of them, so files opened since get them too (a file that has a
  // lesson's tasks never gets them twice).
  async function sendDays(uid, days, { again = false } = {}) {
    const diary = await readDiary(uid);
    const wanted = new Set(days.filter((d) => DAY.test(d)));
    const lessons = [];
    Object.entries(diary.days)
      .filter(([day]) => wanted.has(day))
      .forEach(([day, entry]) =>
        (entry.lessons || []).forEach((l) => {
          if (again || !l.sentAt) lessons.push({ diaryId: l.id, opensOn: day, tasks: tasksOf(l) });
        })
      );
    const sendable = lessons.filter((l) => l.tasks.length);
    if (!sendable.length) return { lessons: 0, students: 0, diary: view(diary) };
    const classId = diary.target !== "all" && (await classIdsOf(uid)).includes(diary.target) ? diary.target : "";
    const { students } = await studentProgress.sendDiaryTasks(uid, { classId, lessons: sendable });
    const now = new Date().toISOString();
    const sentIds = new Set(sendable.map((l) => l.diaryId));
    const updated = await editDiary(uid, (d) => {
      Object.values(d.days).forEach((entry) =>
        (entry.lessons || []).forEach((l) => {
          if (!sentIds.has(l.id)) return;
          l.sentAt = now;
          l.sentTo = students;
        })
      );
      return view(d);
    });
    return { lessons: sendable.length, students, diary: updated };
  }

  async function get(uid) {
    return { diary: view(await readDiary(uid)) };
  }

  async function saveSettings(uid, fields = {}) {
    const classIds = await classIdsOf(uid);
    let turnedOn = false;
    await editDiary(uid, (diary) => {
      if ("auto" in fields) {
        turnedOn = fields.auto === true && !diary.auto;
        diary.auto = fields.auto === true;
      }
      if ("target" in fields) diary.target = cleanTarget(fields.target, classIds);
    });
    // Turning "send by itself" on sends what is planned from today on.
    if (turnedOn) {
      const today = israelToday();
      const days = Object.keys((await readDiary(uid)).days).filter((d) => d >= today);
      const sent = await sendDays(uid, days.slice(0, MAX_SEND_DAYS * 4));
      return { diary: sent.diary, sent: { lessons: sent.lessons, students: sent.students } };
    }
    return get(uid);
  }

  // A day as the teacher saved it: its goals (text) and its lessons, each
  // either one already planned ({ id }) or a new one ({ lessonId }). A sent
  // lesson that is taken off leaves the files of the students that didn't
  // start it.
  async function saveDay(uid, day, body = {}) {
    if (!DAY.test(String(day))) throw fail("תאריך לא תקין");
    const goals = (Array.isArray(body.goals) ? body.goals : [])
      .map((g) => str(typeof g === "string" ? g : g?.text, 200))
      .filter(Boolean)
      .slice(0, MAX_GOALS);
    const asked = (Array.isArray(body.lessons) ? body.lessons : []).slice(0, MAX_LESSONS);
    const needsMine = asked.some((l) => MY_LESSON.test(String(l?.lessonId || "")));
    const myLessons = needsMine ? await teacherLessons.listLessons(uid) : [];
    let removed = [];
    let fresh = [];
    const diary = await editDiary(uid, (d) => {
      const before = d.days[day]?.lessons || [];
      const kept = [];
      asked.forEach((l) => {
        const id = str(l?.id, 20);
        const old = ID.test(id) && before.find((b) => b.id === id);
        if (old) {
          kept.push(old);
          return;
        }
        const entry = lessonEntry(str(l?.lessonId, 80), myLessons, l);
        if (entry) kept.push({ id: newId(), ...entry, sentAt: null, sentTo: 0 });
      });
      removed = before.filter((b) => b.sentAt && !kept.some((k) => k.id === b.id)).map((b) => b.id);
      fresh = kept.filter((k) => !k.sentAt);
      if (!goals.length && !kept.length) delete d.days[day];
      else d.days[day] = { goals: goals.map((text) => ({ text })), lessons: kept };
      return d;
    });
    if (removed.length) await studentProgress.removeDiaryTasks(uid, removed);
    if (diary.auto && fresh.length) {
      const sent = await sendDays(uid, [day]);
      return { diary: sent.diary, sent: { lessons: sent.lessons, students: sent.students } };
    }
    return { diary: view(diary) };
  }

  // "שליחה לתלמידים" on a day or a week: `days` and whether to send again.
  async function send(uid, body = {}) {
    const days = (Array.isArray(body.days) ? body.days : []).map((d) => str(d, 10)).slice(0, MAX_SEND_DAYS);
    if (!days.length) throw fail("לא נבחר יום");
    const sent = await sendDays(uid, days, { again: body.again === true });
    return { diary: sent.diary, sent: { lessons: sent.lessons, students: sent.students } };
  }

  return { getCatalog, lessonDetail, get, saveSettings, saveDay, send, topicTasks };
};

module.exports.exerciseGone = exerciseGone;
module.exports.exerciseName = exerciseName;
module.exports.englishTopics = () => loadCatalog().englishTopics || [];
