/* My room — "היומן שלי": the teacher's diary, a week or a month at a time
   (lib/teacher-diary.js). Every school day has goals the teacher writes and
   lessons picked from the site's lessons (English, the school subjects) or
   the teacher's own. A planned lesson can be sent to the students: the
   lesson and its practice set land in their tasks, locked until the
   lesson's day. With "שליחה אוטומטית" on, every lesson goes out as the day
   is saved. my-room.js opens it in its dialog (BOX_BODIES.diary) and lends
   it the sign-in, the students and classes (window.MyRoom). */

(function () {
  // Saturday has no school: the week and the month show Sunday to Friday.
  const SHOW_SATURDAY = false;
  const MAX_LESSONS = 8;
  const MAX_GOALS = 8;
  // The goals are hidden (the user's request, 2026-12-09): the diary shows
  // and edits only lessons. Goals saved before stay in the data as they are
  // (a save sends them back unchanged).
  const GOALS_ENABLED = false;
  const goalsOf = (day) => (GOALS_ENABLED ? day.goals : []);
  const DAY_NAMES = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
  const DAY_LETTERS = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
  const MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
  const MINE = "mine";

  const SVG = {
    prev: '<path d="m9 6 6 6-6 6"/>',
    next: '<path d="m15 6-6 6 6 6"/>',
    lesson: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2V5z"/><path d="M4 20a2 2 0 0 0 2 2h13v-4"/>',
    goal: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    send: '<path d="M21 3 10 14"/><path d="M21 3 14.5 21l-4.5-7-7-4.5Z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  };

  // An exercise: a spiral notebook with its level on the page (as on the
  // topic page and the student's tasks).
  const notebook = (level) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2.5" width="15" height="19" rx="2.5"/><path d="M3 7h4M3 12h4M3 17h4"/><text x="12.5" y="16.4" text-anchor="middle" fill="currentColor" stroke="none" font-size="10" font-weight="900">${Number(level) || 1}</text></svg>`;

  function svg(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[name]}</svg>`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const room = () => window.MyRoom;

  /* ── Days: "YYYY-MM-DD" on the teacher's own clock ── */

  function keyOf(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function dateOf(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function todayKey() {
    return keyOf(new Date());
  }

  function addDays(key, n) {
    const d = dateOf(key);
    d.setDate(d.getDate() + n);
    return keyOf(d);
  }

  const schoolDay = (key) => SHOW_SATURDAY || dateOf(key).getDay() !== 6;
  // A day with no school stands for the next school day (Saturday → Sunday).
  const schoolKey = (key) => (schoolDay(key) ? key : addDays(key, 1));

  function weekDays(key) {
    const start = addDays(key, -dateOf(key).getDay());
    return Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter(schoolDay);
  }

  // The month as rows of weeks; a day of another month is null.
  function monthWeeks(key) {
    const first = dateOf(key);
    first.setDate(1);
    const month = first.getMonth();
    let day = addDays(keyOf(first), -first.getDay());
    const weeks = [];
    while (dateOf(day).getMonth() === month || weeks.length === 0) {
      weeks.push(Array.from({ length: 7 }, (_, i) => addDays(day, i)).filter(schoolDay).map((k) => (dateOf(k).getMonth() === month ? k : null)));
      day = addDays(day, 7);
    }
    return weeks;
  }

  function dayTitle(key) {
    const d = dateOf(key);
    return `יום ${DAY_NAMES[d.getDay()]}, ${d.getDate()} ב${MONTHS[d.getMonth()]}`;
  }

  function shortDate(key) {
    const d = dateOf(key);
    return `${d.getDate()}.${d.getMonth() + 1}`;
  }

  /* ── State ── */

  const state = {
    loaded: false,
    diary: { auto: false, target: "all", days: {} },
    view: "week",
    // The day on screen in the week (the month's own day in the month).
    anchor: todayKey(),
    pane: "",
    edit: null,
    // Opened from "הוספה" on the day's card: the picker only (openDay).
    quick: false,
    area: "english",
    query: "",
    catalog: null,
    index: new Map(),
    // A lesson's exercises and where it opens (/api/diary-catalog/lesson).
    details: new Map(),
    // The lesson being chosen: what of it goes to the day (choosePaneHtml).
    choose: null,
    pickScroll: 0,
    busy: false,
  };
  let dialog = null;
  let loading = null;

  const dayOf = (key) => state.diary.days[key] || { goals: [], lessons: [] };

  const selectedKey = () => schoolKey(state.anchor);

  function shownDays() {
    return state.view === "week" ? weekDays(selectedKey()) : monthWeeks(state.anchor).flat().filter(Boolean);
  }

  // The month of the chosen day (in the week) or of the month on screen.
  function rangeLabel() {
    const d = dateOf(state.view === "week" ? selectedKey() : state.anchor);
    return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }

  // The week or month on screen is not the one of today.
  function awayFromToday() {
    const today = schoolKey(todayKey());
    if (state.view === "week") return !weekDays(selectedKey()).includes(today);
    return today.slice(0, 7) !== state.anchor.slice(0, 7);
  }

  /* ── The server (or, in the preview, the page itself) ── */

  async function api(method, path, body) {
    const token = await room().token();
    if (!token) throw new Error("צריך להתחבר כדי להשתמש ביומן");
    const res = await fetch(`/api/my-diary${path}`, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "משהו השתבש — נסו שוב");
    return data;
  }

  // The preview (?preview=teacher on localhost) keeps the diary in the page.
  const preview = {
    newId: () => Math.random().toString(16).slice(2, 14).padEnd(12, "0"),
    send(days, again) {
      const now = new Date().toISOString();
      let lessons = 0;
      days.forEach((k) =>
        (state.diary.days[k]?.lessons || []).forEach((l) => {
          if (l.sentAt && !again) return;
          l.sentAt = now;
          l.sentTo = room().students().length;
          lessons++;
        })
      );
      return { diary: state.diary, sent: { lessons, students: lessons ? room().students().length : 0 } };
    },
    saveDay(key, body) {
      const before = dayOf(key).lessons;
      const fresh = ({ lesson, ...l }) => ({ id: preview.newId(), ...l, ...(lesson === false ? { noLesson: true } : {}), sentAt: null, sentTo: 0 });
      const lessons = body.lessons.map((l) => before.find((b) => b.id === l.id) || fresh(l));
      if (!body.goals.length && !lessons.length) delete state.diary.days[key];
      else state.diary.days[key] = { goals: body.goals.map((text) => ({ text })), lessons };
      return state.diary.auto ? preview.send([key], false) : { diary: state.diary };
    },
  };

  async function loadDiary() {
    if (room().preview()) {
      state.loaded = true;
      return;
    }
    const { diary } = await api("GET", "");
    state.diary = diary;
    state.loaded = true;
  }

  // The lessons to pick from (/api/diary-catalog), indexed by id for their
  // names; the teacher's own lessons are an area of their own.
  async function loadCatalog() {
    if (state.catalog) return state.catalog;
    const res = await fetch("/api/diary-catalog");
    const data = await res.json().catch(() => ({}));
    if (!data.ok) throw new Error(data.error || "לא הצלחנו לטעון את השיעורים");
    state.catalog = data.areas || [];
    state.catalog.forEach((area) =>
      area.stages.forEach((stage) =>
        stage.topics.forEach((topic) =>
          topic.lessons.forEach((lesson) => {
            if (!state.index.has(lesson.id)) state.index.set(lesson.id, { ...lesson, topicTitle: topic.title, areaTitle: area.title });
          })
        )
      )
    );
    return state.catalog;
  }

  function myLessonsArea() {
    const list = room().myLessons() || [];
    if (!list.length) return null;
    return {
      id: MINE,
      title: "השיעורים שלי",
      stages: [{ title: "", topics: [{ id: MINE, title: "השיעורים שיצרתי", lessons: list.map((l) => ({ id: `my-${l.id}`, title: l.title, name: l.title })) }] }],
    };
  }

  /* ── The students: who the lessons go to, and who finished their practice ── */

  function targetStudents() {
    const all = (room().students() || []).filter((s) => !s.blocked);
    const target = state.diary.target;
    return target && target !== "all" ? all.filter((s) => (s.classIds || []).includes(target)) : all;
  }

  // Students who did all of a lesson's exercises: its practice set, or each
  // exercise the teacher picked.
  function finishedCount(lesson) {
    return (room().students() || []).filter((s) => {
      const tasks = (s.homework || []).filter((hw) => hw.diaryId === lesson.id && hw.type !== "lesson");
      return tasks.length && tasks.every((hw) => hw.doneAt);
    }).length;
  }

  // What of a lesson goes to the students, when the teacher chose: "השיעור
  // ו־3 תרגילים", "רק 2 תרגילים", "רק השיעור". Empty for the lesson with its
  // whole practice (the usual).
  function whatText(l) {
    if (!Array.isArray(l.items) && !l.noLesson) return "";
    const n = Array.isArray(l.items) ? l.items.length : 0;
    const ex = n === 1 ? "תרגיל אחד" : `${n} תרגילים`;
    if (l.noLesson) return Array.isArray(l.items) ? `רק ${ex}` : "רק התרגול";
    return n ? `השיעור ו־${ex}` : "רק השיעור";
  }

  function studentsText(n) {
    return n === 1 ? "תלמיד אחד" : `${n} תלמידים`;
  }

  // What the toast says after a sending.
  function sentText(sent, days) {
    if (!sent) return "";
    if (!sent.lessons) return "אין שיעורים חדשים לשליחה";
    if (!sent.students) return "השיעורים נשמרו. עוד אין תלמידים לשלוח אליהם";
    const opens = days.length === 1 ? (days[0] > todayKey() ? ` · ייפתח להם ב־${shortDate(days[0])}` : " · פתוח להם כבר עכשיו") : "";
    return `נשלח ל־${studentsText(sent.students)}${opens}`;
  }

  /* ── The main view: a strip of the week's days and the chosen day, or
     the month ── */

  function stripHtml() {
    const today = todayKey();
    const chosen = selectedKey();
    const days = weekDays(chosen);
    return `
      <div class="dy-strip" style="--dy-cols: ${days.length}">
        ${days
          .map((key) => {
            const day = dayOf(key);
            const planned = goalsOf(day).length || day.lessons.length;
            const on = key === chosen;
            return `
              <button type="button" class="dy-sd${on ? " is-on" : ""}${key === today ? " is-today" : ""}${key < today ? " is-past" : ""}" data-select="${key}" aria-pressed="${on}" aria-label="${esc(dayTitle(key))}">
                <span class="dy-sd-letter">${DAY_LETTERS[dateOf(key).getDay()]}</span>
                <span class="dy-sd-num">${dateOf(key).getDate()}</span>
                <i class="dy-sd-dot${planned ? "" : " is-none"}" aria-hidden="true"></i>
              </button>`;
          })
          .join("")}
      </div>`;
  }

  function dayCardHtml() {
    const key = selectedKey();
    const today = todayKey();
    const { lessons } = dayOf(key);
    const goals = goalsOf(dayOf(key));
    const empty = !goals.length && !lessons.length;
    const rows = (list) => `<ul class="dy-rows">${list.join("")}</ul>`;
    return `
      <section class="dy-card${key === today ? " is-today" : ""}${key < today ? " is-past" : ""}" data-day="${key}" aria-label="${esc(dayTitle(key))}">
        <h3 class="dy-card-title"><span>${DAY_NAMES[dateOf(key).getDay()]} ${shortDate(key)}</span></h3>
        ${
          goals.length
            ? `<p class="dy-label">מטרות</p>${rows(goals.map((g) => `<li class="dy-row">${svg("goal")}<span class="dy-row-text"><span class="dy-row-name">${esc(g.text)}</span></span></li>`))}`
            : ""
        }
        ${
          lessons.length
            ? `<p class="dy-label">שיעורים</p>${rows(
                lessons.map(
                  (l) => `
                  <li class="dy-row">
                    ${svg("lesson")}
                    <span class="dy-row-text">
                      <span class="dy-row-name"><bdi>${esc(l.name)}</bdi></span>
                      ${whatText(l) ? `<span class="dy-row-meta">${esc(whatText(l))}</span>` : ""}
                      <span class="dy-row-meta">${esc(lessonStatus(l, key))}</span>
                    </span>
                  </li>`
                )
              )}`
            : ""
        }
        ${empty ? `<p class="dy-none">${GOALS_ENABLED ? "עוד אין שיעורים ומטרות ליום הזה." : "עוד אין שיעורים ליום הזה."}</p>` : ""}
        <button type="button" class="dy-card-add" data-day="${key}">${svg("plus")}<span>הוספה</span></button>
      </section>`;
  }

  function monthHtml() {
    const today = todayKey();
    const chosen = selectedKey();
    const head = [0, 1, 2, 3, 4, 5, 6]
      .filter((i) => SHOW_SATURDAY || i !== 6)
      .map((i) => `<span class="dy-month-wd">${DAY_LETTERS[i]}</span>`)
      .join("");
    const cells = monthWeeks(state.anchor)
      .flat()
      .map((key) => {
        if (!key) return `<span class="dy-cell is-out" aria-hidden="true"></span>`;
        const day = dayOf(key);
        const shown = day.lessons.slice(0, 2);
        const more = day.lessons.length - shown.length;
        const unsent = day.lessons.some((l) => !l.sentAt);
        const label = `${dayTitle(key)}${day.lessons.length ? ` — ${day.lessons.length === 1 ? "שיעור אחד" : `${day.lessons.length} שיעורים`}` : ""}`;
        return `
          <button type="button" class="dy-cell${key === chosen ? " is-on" : ""}${key === today ? " is-today" : ""}${key < today ? " is-past" : ""}${day.lessons.length || goalsOf(day).length ? " has-plan" : ""}" data-select="${key}" aria-label="${esc(label)}">
            <span class="dy-cell-num">${dateOf(key).getDate()}</span>
            ${shown.map((l) => `<span class="dy-cell-lesson${l.sentAt ? " is-sent" : ""}"><bdi>${esc(l.name)}</bdi></span>`).join("")}
            ${more > 0 ? `<span class="dy-cell-more">+${more}</span>` : ""}
            <span class="dy-cell-dots" aria-hidden="true">
              ${goalsOf(day).length ? `<i class="dy-dot dy-dot--goal"></i>` : ""}
              ${day.lessons.length ? `<i class="dy-dot${unsent ? "" : " dy-dot--sent"}"></i>` : ""}
            </span>
          </button>`;
      })
      .join("");
    return `
      <div class="dy-month${SHOW_SATURDAY ? " dy-month--7" : ""}">
        <div class="dy-month-head">${head}</div>
        <div class="dy-month-grid">${cells}</div>
      </div>`;
  }

  // Who gets the lessons, in a few words: "כל התלמידים" or "כיתה ה1".
  function targetName() {
    const cls = (room().classes() || []).find((c) => c.id === state.diary.target);
    return cls ? `כיתה ${cls.name}` : "כל התלמידים";
  }

  function mainHtml() {
    const week = state.view === "week";
    const unsent = shownDays().reduce((n, key) => n + dayOf(key).lessons.filter((l) => !l.sentAt).length, 0);
    const foot = state.diary.auto
      ? `<p class="dy-foot">${svg("send")}<span>נשלח אוטומטית ל${esc(targetName())}</span></p>`
      : unsent
        ? `<button type="button" class="dy-send-all" data-send-range aria-label="שליחת השיעורים ש${week ? "בשבוע" : "בחודש"} לתלמידים">${svg("send")}<span>שליחת ${unsent === 1 ? "השיעור" : `${unsent} שיעורים`} לתלמידים</span></button>`
        : "";
    return `
      <div class="dy-nav">
        <button type="button" class="dy-arrow" data-move="-1" aria-label="${week ? "השבוע הקודם" : "החודש הקודם"}">${svg("prev")}</button>
        <button type="button" class="dy-range" data-view="${week ? "month" : "week"}" aria-label="${week ? "הצגת החודש כולו" : "חזרה לשבוע"}">
          <span>${esc(rangeLabel())}</span>${svg(week ? "down" : "up")}
        </button>
        <button type="button" class="dy-arrow" data-move="1" aria-label="${week ? "השבוע הבא" : "החודש הבא"}">${svg("next")}</button>
        ${awayFromToday() ? `<button type="button" class="dy-today" data-today>היום</button>` : ""}
      </div>
      ${week ? `${stripHtml()}${dayCardHtml()}` : monthHtml()}
      ${foot}`;
  }

  /* ── A day: its goals and lessons ── */

  function lessonStatus(l, key) {
    if (!l.id) return "חדש · יישמר בלחיצה על שמירה";
    if (!l.sentAt) return "עוד לא נשלח לתלמידים";
    const done = finishedCount(l);
    const when = key > todayKey() ? ` · נפתח להם ב־${shortDate(key)}` : "";
    return `נשלח ל־${studentsText(l.sentTo || 0)}${when}${done ? ` · סיימו את התרגול: ${done}` : ""}`;
  }

  function dayPaneHtml() {
    const { key, goals, lessons } = state.edit;
    const auto = state.diary.auto;
    return `
      <div class="dy-pane">
        <div class="dy-pane-head">
          <button type="button" class="dy-back" data-back>${svg("prev")}<span>חזרה ליומן</span></button>
        </div>
        <h3 class="dy-pane-title"><span class="room-key">${esc(dayTitle(key))}</span></h3>
        ${GOALS_ENABLED ? `<section class="dy-part">
          <h4 class="dy-part-title">${svg("goal")}<span>מטרות</span></h4>
          ${
            goals.length
              ? `<ul class="dy-goal-list">${goals
                  .map(
                    (text, i) => `
                    <li>
                      <input type="text" class="room-create-input dy-goal-input" data-goal="${i}" value="${esc(text)}" maxlength="200" placeholder="למשל: התלמידים אומרים שלום באנגלית" aria-label="מטרה ${i + 1}" />
                      <button type="button" class="dy-x" data-del-goal="${i}" aria-label="מחיקת המטרה">${svg("close")}</button>
                    </li>`
                  )
                  .join("")}</ul>`
              : `<p class="dy-none">עוד אין מטרות ליום הזה.</p>`
          }
          ${goals.length < MAX_GOALS ? `<button type="button" class="dy-add" data-add-goal>${svg("plus")}<span>הוספת מטרה</span></button>` : ""}
        </section>` : ""}
        <section class="dy-part dy-part--plain" aria-label="שיעורים">
          ${
            lessons.length
              ? `<ul class="dy-lesson-list">${lessons
                  .map(
                    (l, i) => `
                    <li class="dy-lesson-row${l.sentAt ? " is-sent" : ""}">
                      <span class="dy-lesson-icon">${svg("lesson")}</span>
                      <span class="dy-lesson-text">
                        <span class="dy-lesson-name"><bdi>${esc(l.name)}</bdi></span>
                        <span class="dy-lesson-meta">${esc([l.areaTitle || l.topicTitle || "", whatText(l)].filter(Boolean).join(" · "))}</span>
                        <span class="dy-lesson-meta">${esc(lessonStatus(l, key))}</span>
                      </span>
                      <button type="button" class="dy-x" data-del-lesson="${i}" aria-label="הסרת השיעור">${svg("close")}</button>
                    </li>`
                  )
                  .join("")}</ul>`
              : ""
          }
          ${lessons.length < MAX_LESSONS ? `<button type="button" class="dy-plus" data-pick aria-label="הוספת שיעור" title="הוספת שיעור">${svg("plus")}</button>` : ""}
        </section>
        <div class="dy-actions">
          <button type="button" class="room-create-go dy-save" data-save>שמירה</button>
          ${!auto && lessons.length ? `<button type="button" class="dy-save-send" data-save-send>${svg("send")}<span>שמירה ושליחה לתלמידים</span></button>` : ""}
        </div>
      </div>`;
  }

  /* ── Picking a lesson: a subject, then its stages, topics and lessons; or
     a search over all of them ── */

  function pickAreas() {
    const mine = myLessonsArea();
    return [...(state.catalog || []), ...(mine ? [mine] : [])];
  }

  function pickListHtml() {
    const chosen = new Set(state.edit.lessons.map((l) => l.lessonId));
    const query = state.query.trim();
    const match = (text) => String(text || "").toLowerCase().includes(query.toLowerCase());
    const areas = query.length >= 2 ? pickAreas() : pickAreas().filter((a) => a.id === state.area);
    // Cards like the lessons library: a number on top, the lesson's name,
    // its subject and a yellow "הוספה". The color is the stage's.
    let num = 0;
    let tilt = 0;
    const cards = areas
      .flatMap((area) =>
        area.stages.flatMap((stage, si) =>
          stage.topics.flatMap((topic) =>
            (query.length >= 2 ? topic.lessons.filter((l) => match(topic.title) || match(l.title) || match(l.name)) : topic.lessons).map((l) => {
              const on = chosen.has(l.id);
              const n = area.id === MINE ? "" : `<span class="dy-lib-num">${++num}</span>`;
              return `
                <button type="button" class="dy-lib-card${on ? " is-on" : ""}" data-pick-lesson="${esc(l.id)}" data-area="${esc(area.id)}" data-tone="${si % 4}" data-tilt="${tilt++ % 4}"${on ? ' aria-pressed="true"' : ""}>
                  ${n}
                  <bdi class="dy-lib-title">${esc(l.title)}</bdi>
                  <span class="dy-lib-sub">${esc(area.title)}</span>
                  <span class="dy-lib-go">${on ? `${svg("check")}<span>נוסף</span>` : `${svg("plus")}<span>הוספה</span>`}</span>
                </button>`;
            })
          )
        )
      )
      .join("");
    const groups = cards ? `<div class="dy-lib">${cards}</div>` : "";
    return groups || `<p class="dy-none">${query.length >= 2 ? "לא מצאנו שיעור כזה." : "אין כאן שיעורים."}</p>`;
  }

  function pickPaneHtml() {
    if (!state.catalog) return `<div class="dy-pane"><p class="dy-loading">טוענים את השיעורים…</p></div>`;
    // The subject: one taped filter sticker like the library's (a list).
    const current = pickAreas().find((a) => a.id === state.area);
    // The search: a sticker icon beside the subject, its field opens on a
    // tap (the user's request, 2026-12-09); open while it holds a word.
    const searchOpen = Boolean(state.searchOpen || state.query);
    // The subjects' list: styled like the library's filter lists (not the
    // browser's plain one; the user's request, 2026-12-09).
    const options = pickAreas()
      .map(
        (area) =>
          `<li><button type="button" role="option" aria-selected="${area.id === state.area}" class="${area.id === state.area ? "is-on" : ""}" data-area-choice="${esc(area.id)}">${esc(area.title)}</button></li>`
      )
      .join("");
    return `
      <div class="dy-pane">
        <div class="dy-pane-head">
          <button type="button" class="dy-back" data-back-day>${svg("prev")}<span>${state.quick ? "חזרה ליומן" : "חזרה ליום"}</span></button>
        </div>
        <div class="dy-finder">
          <div class="dy-filter-wrap">
            <button type="button" class="dy-filter" data-area-toggle aria-haspopup="listbox" aria-expanded="false" aria-controls="dyAreaMenu">
              <span class="dy-filter-label">מקצוע</span>
              <span class="dy-filter-value">${esc(current?.title || "")}</span>
              ${svg("down")}
            </button>
            <ul class="dy-menu hidden" id="dyAreaMenu" role="listbox" aria-label="מקצוע">${options}</ul>
          </div>
          <button type="button" class="dy-search-btn" data-search-toggle aria-expanded="${searchOpen}" aria-controls="dySearch" aria-label="חיפוש שיעור" title="חיפוש">${svg("search")}</button>
        </div>
        <label class="dy-search${searchOpen ? "" : " hidden"}" id="dySearch">
          ${svg("search")}
          <input type="search" class="room-create-input" data-search value="${esc(state.query)}" placeholder="חיפוש בכל המקצועות" aria-label="חיפוש שיעור" />
        </label>
        <div class="dy-pick-list" id="dyPickList">${pickListHtml()}</div>
      </div>`;
  }

  /* ── A lesson picked: what of it goes to the day — the lesson itself and
     any of its exercises (its practice set at first) — each with "צפייה" to
     look at it before adding (the user's request, 2026-12-09) ── */

  async function loadDetail(id) {
    if (state.details.has(id)) return state.details.get(id);
    const res = await fetch(`/api/diary-catalog/lesson/${encodeURIComponent(id)}`);
    const data = await res.json().catch(() => ({}));
    if (!data.ok) throw new Error(data.error || "לא הצלחנו לטעון את השיעור");
    state.details.set(id, data.lesson);
    return data.lesson;
  }

  function chooseReady(detail) {
    const c = state.choose;
    c.detail = detail;
    c.items = new Set(detail.exercises.filter((ex) => ex.set).map((ex) => ex.id));
  }

  async function openChoose(id, area) {
    const mine = area === MINE;
    const own = mine ? (room().myLessons() || []).find((l) => `my-${l.id}` === id) : null;
    const info = mine ? null : state.index.get(id);
    state.pickScroll = dialog.scrollTop;
    state.choose = {
      id,
      area,
      mine,
      name: mine ? own?.title || "השיעור שלי" : info?.name || "",
      areaTitle: mine ? "השיעורים שלי" : info?.areaTitle || "",
      detail: null,
      lesson: true,
      items: new Set(),
    };
    if (mine) chooseReady({ exercises: [] });
    else if (state.details.has(id)) chooseReady(state.details.get(id));
    state.pane = "choose";
    render();
    dialog.scrollTop = 0;
    if (state.choose.detail) return;
    try {
      const detail = await loadDetail(id);
      if (state.pane !== "choose" || state.choose?.id !== id) return;
      chooseReady(detail);
      render();
    } catch (err) {
      room().toast(err.message);
      if (state.pane === "choose") backToPick();
    }
  }

  function backToPick() {
    state.pane = "pick";
    state.choose = null;
    render();
    dialog.scrollTop = state.pickScroll;
  }

  // "השיעור ו־5 תרגילים" under the add button.
  function chooseSummary(c) {
    const n = c.items.size;
    const ex = n === 1 ? "תרגיל אחד" : `${n} תרגילים`;
    if (c.lesson) return n ? `השיעור ו־${ex}` : "רק השיעור";
    return n ? `רק ${ex}` : "לא נבחר כלום";
  }

  function choosePaneHtml() {
    const c = state.choose;
    const head = `
      <div class="dy-pane-head">
        <button type="button" class="dy-back" data-back-pick>${svg("prev")}<span>חזרה לשיעורים</span></button>
      </div>
      <h3 class="dy-pane-title"><span class="room-key"><bdi>${esc(c.name)}</bdi></span></h3>
      ${c.areaTitle ? `<p class="dy-ch-sub">${esc(c.areaTitle)}</p>` : ""}`;
    if (!c.detail) return `<div class="dy-pane">${head}<p class="dy-loading">טוענים את השיעור…</p></div>`;
    const row = ({ key, on, icon, name, peekLabel }) => `
      <li class="dy-ch-row${on ? " is-on" : ""}">
        <button type="button" class="dy-ch-pick" data-ch-toggle="${esc(key)}" aria-pressed="${on}">
          <span class="dy-ch-box" aria-hidden="true">${svg("check")}</span>
          <span class="dy-ch-icon">${icon}</span>
          <bdi class="dy-ch-name">${esc(name)}</bdi>
        </button>
        <button type="button" class="dy-ch-peek" data-peek="${esc(key)}" aria-label="${esc(peekLabel)}">${svg("eye")}<span>צפייה</span></button>
      </li>`;
    const list = c.detail.exercises;
    const allOn = list.length && list.every((ex) => c.items.has(ex.id));
    const exercises = list.length
      ? `
        <div class="dy-ch-head">
          <span class="room-key">תרגילים</span>
          <button type="button" class="dy-ch-all" data-ch-all>${allOn ? "ניקוי הבחירה" : "בחירת הכול"}</button>
        </div>
        <ul class="dy-ch-list">${list
          .map((ex) => row({ key: `ex:${ex.id}`, on: c.items.has(ex.id), icon: notebook(ex.level), name: ex.title, peekLabel: `צפייה בתרגיל ${ex.title}` }))
          .join("")}</ul>`
      : "";
    const none = !c.lesson && !c.items.size;
    return `
      <div class="dy-pane dy-choose">
        ${head}
        <ul class="dy-ch-list">${row({ key: "lesson", on: c.lesson, icon: svg("lesson"), name: "השיעור", peekLabel: "צפייה בשיעור" })}</ul>
        ${exercises}
        <div class="dy-ch-foot">
          <button type="button" class="dy-ch-add" data-ch-add${none ? " disabled" : ""}>${svg("plus")}<span>הוספה</span></button>
          <span class="dy-ch-count">${esc(chooseSummary(c))}</span>
        </div>
      </div>`;
  }

  // Where "צפייה" opens: the lesson on its topic's page, an exercise in its
  // runner, the teacher's own lesson in the library's player (peek-window.js
  // adds ?peek=1, so nothing done there is saved).
  function peekUrl(key) {
    const c = state.choose;
    if (c.mine) return `/services/ready-lessons?mylesson=${encodeURIComponent(c.id.replace(/^my-/, ""))}`;
    const { page, topicId } = c.detail;
    const target = key === "lesson" ? `lesson-${c.id}` : key.slice(3);
    return `${page}#${encodeURIComponent(topicId)}/${encodeURIComponent(target)}`;
  }

  function isChosen(key) {
    const c = state.choose;
    return key === "lesson" ? c.lesson : c.items.has(key.slice(3));
  }

  function toggleChosen(key) {
    const c = state.choose;
    if (key === "lesson") c.lesson = !c.lesson;
    else {
      const id = key.slice(3);
      if (c.items.has(id)) c.items.delete(id);
      else c.items.add(id);
    }
  }

  // The look itself: the page full screen over the diary (a dialog of its
  // own, over the room's), with "סגירה" and the choice of what it shows.
  // The look itself: a small window in the middle, over the diary
  // (peek-window.js), with "בחירה" under it; the choice shows here after.
  function openPeek(key) {
    const c = state.choose;
    const ex = key === "lesson" ? null : c.detail.exercises.find((e) => `ex:${e.id}` === key);
    window.PleyiPeek?.open({
      url: peekUrl(key),
      title: ex ? ex.title : c.name,
      chosen: isChosen(key),
      pickLabel: ex ? "בחירת התרגיל" : "בחירת השיעור",
      onToggle: () => {
        toggleChosen(key);
        return isChosen(key);
      },
      onClose: () => {
        if (state.pane !== "choose") return;
        const top = dialog.scrollTop;
        render();
        dialog.scrollTop = top;
        root()?.querySelector(`[data-peek="${CSS.escape(key)}"]`)?.focus();
      },
    });
  }

  function addChosen() {
    const c = state.choose;
    if (!c?.detail || (!c.lesson && !c.items.size)) return;
    if (state.edit.lessons.some((l) => l.lessonId === c.id)) {
      backToPick();
      return;
    }
    if (state.edit.lessons.length >= MAX_LESSONS) {
      room().toast(`אפשר עד ${MAX_LESSONS} שיעורים ביום`);
      return;
    }
    const info = c.mine ? null : state.index.get(c.id);
    const list = c.detail.exercises;
    const items = list.filter((ex) => c.items.has(ex.id)).map((ex) => ex.id);
    const set = list.filter((ex) => ex.set).map((ex) => ex.id);
    // The practice set as it is: one task, as before. Anything else: the
    // exercises picked.
    const asSet = items.length === set.length && set.every((id) => c.items.has(id));
    state.edit.lessons.push({
      lessonId: c.id,
      name: c.name,
      topicTitle: c.mine ? "השיעורים שלי" : info?.topicTitle || "",
      areaTitle: c.areaTitle,
      area: c.mine ? MINE : c.area,
      ...(c.lesson ? {} : { noLesson: true }),
      ...(c.mine || asSet ? {} : { items }),
    });
    state.choose = null;
    dirty();
    if (state.quick) {
      // Straight from "הוספה": saved to the day at once, back to the diary
      // (the lessons stay on screen while it saves, and if it fails).
      state.pane = "pick";
      render();
      dialog.scrollTop = state.pickScroll;
      saveDay(false).then((saved) => {
        if (saved || !state.edit) return;
        state.edit.lessons.pop();
        dirty(false);
        render();
      });
      return;
    }
    state.pane = "day";
    render();
    room().toast("השיעור נוסף ליום");
  }

  /* ── Drawing and binding ── */

  function root() {
    return dialog?.querySelector("#roomDiary");
  }

  function render() {
    const el = root();
    if (!el) return;
    if (!state.loaded) {
      el.innerHTML = `<p class="dy-loading">טוענים את היומן…</p>`;
      return;
    }
    el.innerHTML =
      state.pane === "day" ? dayPaneHtml() : state.pane === "pick" ? pickPaneHtml() : state.pane === "choose" && state.choose ? choosePaneHtml() : mainHtml();
    el.dataset.pane = state.pane || "main";
    bindPane(el);
  }

  function dirty(on = true) {
    if (!dialog) return;
    if (on) dialog.dataset.dirty = "1";
    else delete dialog.dataset.dirty;
  }

  /* pick: "הוספה" on the day's card opens the lesson picker at once, not
     the day (the user's request, 2026-12-09); a lesson picked there is saved
     to the day right away, and "חזרה" goes back to the diary. */
  function openDay(key, { pick = false } = {}) {
    const day = dayOf(key);
    state.edit = {
      key,
      goals: day.goals.map((g) => g.text),
      lessons: day.lessons.map((l) => ({ ...l, areaTitle: state.index.get(l.lessonId)?.areaTitle || l.topicTitle || "" })),
    };
    state.quick = pick;
    dirty(false);
    if (pick) {
      openPick();
      return;
    }
    state.pane = "day";
    render();
    dialog.scrollTop = 0;
  }

  function backToMain() {
    if (!room().mayClose(dialog)) return;
    dirty(false);
    state.pane = "";
    state.edit = null;
    state.quick = false;
    render();
  }

  async function openPick() {
    readGoals();
    state.pane = "pick";
    state.query = "";
    state.searchOpen = false;
    render();
    dialog.scrollTop = 0;
    try {
      await loadCatalog();
      if (state.pane === "pick") render();
    } catch (err) {
      room().toast(err.message);
      if (state.quick) {
        backToMain();
        return;
      }
      state.pane = "day";
      render();
    }
  }

  function readGoals() {
    root()
      ?.querySelectorAll("[data-goal]")
      .forEach((input) => {
        state.edit.goals[Number(input.dataset.goal)] = input.value;
      });
  }

  function busy(on) {
    state.busy = on;
    root()
      ?.querySelectorAll("button, input, select")
      .forEach((el) => {
        el.disabled = on;
      });
  }

  async function saveDay(send) {
    if (state.busy) return;
    readGoals();
    const { key } = state.edit;
    const body = {
      goals: state.edit.goals.map((g) => g.trim()).filter(Boolean),
      lessons: state.edit.lessons.map((l) =>
        l.id
          ? { id: l.id }
          : {
              lessonId: l.lessonId,
              name: l.name,
              topicTitle: l.topicTitle,
              area: l.area,
              ...(l.noLesson ? { lesson: false } : {}),
              ...(Array.isArray(l.items) ? { items: l.items } : {}),
            }
      ),
    };
    busy(true);
    let saved = false;
    try {
      let res = room().preview() ? preview.saveDay(key, body) : await api("PUT", `/days/${key}`, body);
      state.diary = res.diary;
      if (send) res = room().preview() ? preview.send([key], true) : await api("POST", "/send", { days: [key], again: true });
      state.diary = res.diary;
      room().toast(sentText(res.sent, [key]) || (state.quick ? "השיעור נוסף ליום" : "היום נשמר ביומן"));
      dirty(false);
      state.pane = "";
      state.edit = null;
      state.quick = false;
      saved = true;
    } catch (err) {
      room().toast(err.message);
    }
    state.busy = false;
    render();
    return saved;
  }

  async function sendRange() {
    if (state.busy) return;
    const days = shownDays().filter((key) => dayOf(key).lessons.some((l) => !l.sentAt));
    const n = targetStudents().length;
    if (!confirm(`לשלוח את השיעורים ל־${studentsText(n)}?\nאצל התלמידים כל שיעור נעול עד היום שלו.`)) return;
    busy(true);
    try {
      const res = room().preview() ? preview.send(days, false) : await api("POST", "/send", { days });
      state.diary = res.diary;
      room().toast(sentText(res.sent, days));
    } catch (err) {
      room().toast(err.message);
    }
    state.busy = false;
    render();
  }

  function bindPane(el) {
    // The week or the month.
    // The month's name switches between the week and the month (of the
    // chosen day).
    el.querySelectorAll("[data-view]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.view = btn.dataset.view;
        render();
      })
    );
    el.querySelectorAll("[data-move]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const step = Number(btn.dataset.move);
        if (state.view === "week") state.anchor = addDays(selectedKey(), 7 * step);
        else {
          const d = dateOf(state.anchor);
          const first = keyOf(new Date(d.getFullYear(), d.getMonth() + step, 1));
          // Today's month opens on today, any other on its first day.
          state.anchor = todayKey().slice(0, 7) === first.slice(0, 7) ? todayKey() : first;
        }
        render();
      })
    );
    el.querySelector("[data-today]")?.addEventListener("click", () => {
      state.anchor = todayKey();
      render();
    });
    // A day of the strip or the month: it shows in the week.
    el.querySelectorAll("[data-select]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.anchor = btn.dataset.select;
        state.view = "week";
        render();
      })
    );
    // The chosen day's card: a tap anywhere on it opens the day to edit.
    el.querySelector(".dy-card")?.addEventListener("click", (e) => openDay(e.currentTarget.dataset.day));
    el.querySelector(".dy-card-add")?.addEventListener("click", (e) => {
      e.stopPropagation();
      openDay(e.currentTarget.dataset.day, { pick: true });
    });
    el.querySelector("[data-send-range]")?.addEventListener("click", sendRange);

    // A day.
    el.querySelector("[data-back]")?.addEventListener("click", backToMain);
    el.querySelectorAll("[data-goal]").forEach((input) => input.addEventListener("input", () => dirty()));
    el.querySelector("[data-add-goal]")?.addEventListener("click", () => {
      readGoals();
      state.edit.goals.push("");
      dirty();
      render();
      const inputs = root().querySelectorAll("[data-goal]");
      inputs[inputs.length - 1]?.focus();
    });
    el.querySelectorAll("[data-del-goal]").forEach((btn) =>
      btn.addEventListener("click", () => {
        readGoals();
        state.edit.goals.splice(Number(btn.dataset.delGoal), 1);
        dirty();
        render();
      })
    );
    el.querySelectorAll("[data-del-lesson]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const lesson = state.edit.lessons[Number(btn.dataset.delLesson)];
        if (lesson?.sentAt && !confirm("השיעור כבר נשלח לתלמידים.\nבשמירה הוא יוסר גם אצל מי שעוד לא התחיל אותו. להסיר?")) return;
        readGoals();
        state.edit.lessons.splice(Number(btn.dataset.delLesson), 1);
        dirty();
        render();
      })
    );
    el.querySelector("[data-pick]")?.addEventListener("click", openPick);
    el.querySelector("[data-save]")?.addEventListener("click", () => saveDay(false));
    el.querySelector("[data-save-send]")?.addEventListener("click", () => saveDay(true));

    // Picking a lesson.
    el.querySelector("[data-back-day]")?.addEventListener("click", () => {
      if (state.quick) {
        backToMain();
        return;
      }
      state.pane = "day";
      render();
    });
    const areaToggle = el.querySelector("[data-area-toggle]");
    const areaMenu = el.querySelector("#dyAreaMenu");
    const showAreas = (open) => {
      areaMenu.classList.toggle("hidden", !open);
      areaToggle.setAttribute("aria-expanded", String(open));
      if (open) areaMenu.querySelector(".is-on")?.scrollIntoView({ block: "nearest" });
    };
    areaToggle?.addEventListener("click", (e) => {
      e.stopPropagation();
      showAreas(areaMenu.classList.contains("hidden"));
    });
    // A tap anywhere else in the picker closes the list (on the pane, which
    // each render makes anew); Escape closes it (not the dialog).
    areaMenu?.closest(".dy-pane")?.addEventListener("click", (e) => {
      if (!areaMenu.contains(e.target)) showAreas(false);
    });
    areaMenu?.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      showAreas(false);
      areaToggle.focus();
    });
    el.querySelectorAll("[data-area-choice]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.area = btn.dataset.areaChoice;
        state.query = "";
        render();
        root()?.querySelector("[data-area-toggle]")?.focus();
      })
    );
    el.querySelector("[data-search-toggle]")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const box = root().querySelector("#dySearch");
      const input = box?.querySelector("[data-search]");
      if (!box || !input) return;
      const open = box.classList.contains("hidden");
      state.searchOpen = open;
      box.classList.toggle("hidden", !open);
      btn.setAttribute("aria-expanded", String(open));
      if (open) {
        input.focus();
      } else if (state.query) {
        // Closing clears the search: the whole subject is back.
        state.query = "";
        input.value = "";
        const list = root().querySelector("#dyPickList");
        list.innerHTML = pickListHtml();
        bindPickLessons(list);
      }
    });
    el.querySelector("[data-search]")?.addEventListener("input", (e) => {
      state.query = e.target.value;
      const list = root().querySelector("#dyPickList");
      list.innerHTML = pickListHtml();
      bindPickLessons(list);
    });
    bindPickLessons(el);

    // Choosing what of a lesson to add.
    el.querySelector("[data-back-pick]")?.addEventListener("click", backToPick);
    el.querySelectorAll("[data-ch-toggle]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const key = btn.dataset.chToggle;
        const top = dialog.scrollTop;
        toggleChosen(key);
        render();
        dialog.scrollTop = top;
        root()?.querySelector(`[data-ch-toggle="${CSS.escape(key)}"]`)?.focus();
      })
    );
    el.querySelector("[data-ch-all]")?.addEventListener("click", () => {
      const c = state.choose;
      const list = c.detail.exercises;
      const allOn = list.every((ex) => c.items.has(ex.id));
      c.items = new Set(allOn ? [] : list.map((ex) => ex.id));
      const top = dialog.scrollTop;
      render();
      dialog.scrollTop = top;
      root()?.querySelector("[data-ch-all]")?.focus();
    });
    el.querySelectorAll("[data-peek]").forEach((btn) => btn.addEventListener("click", () => openPeek(btn.dataset.peek)));
    el.querySelector("[data-ch-add]")?.addEventListener("click", addChosen);
  }

  // A lesson's card: what of it to add, with a look at it first.
  function bindPickLessons(el) {
    el.querySelectorAll("[data-pick-lesson]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickLesson;
        if (state.edit.lessons.some((l) => l.lessonId === id)) return;
        if (state.edit.lessons.length >= MAX_LESSONS) {
          room().toast(`אפשר עד ${MAX_LESSONS} שיעורים ביום`);
          return;
        }
        openChoose(id, btn.dataset.area);
      })
    );
  }

  window.RoomDiary = {
    html: () => `<div class="dy" id="roomDiary"><p class="dy-loading">טוענים את היומן…</p></div>`,
    // The dialog opened (or opened again) on the diary: the main view.
    bind(dlg) {
      dialog = dlg;
      // The site's background with its effects (side waves, falling dots)
      // under the diary (2026-12-09); ambient-bg.js is already on the page.
      const body = dlg.querySelector(".room-dlg-body");
      if (body && window.PleyiAmbient && !body.querySelector(":scope > .ambient-bg")) {
        body.prepend(window.PleyiAmbient.build());
      }
      state.pane = "";
      state.edit = null;
      state.choose = null;
      state.quick = false;
      if (state.loaded) {
        render();
        return;
      }
      loading ||= loadDiary().catch((err) => {
        loading = null;
        throw err;
      });
      loading.then(render, (err) => {
        const el = root();
        if (el) el.innerHTML = `<p class="dy-loading">${esc(err.message || "לא הצלחנו לטעון את היומן")}</p>`;
      });
      // The names of the lessons in the picker, ready by the time it opens.
      loadCatalog().catch(() => {});
    },
    // The room's lists loaded again (students, classes): the main view
    // redraws with them; a day being edited stays as it is.
    refresh() {
      if (dialog?.open && dialog.dataset.box === "diary" && !state.pane && state.loaded) render();
    },
  };
})();
