const { mergedBest } = require("./english-map");
const { englishTopics } = require("./teacher-diary");

/**
 * "במה אני חזק?" by skill (the user's ask, 2026-12-24): the student's English
 * exercises grouped by what they practice — vocabulary, listening, building
 * sentences, grammar, reading comprehension, speaking — from the kind of
 * each exercise. A skill's score is the average best score of the exercises
 * of its kinds the student finished; for every kind of the skill there is
 * one exercise to practice next (public/js/skill-radar.js draws them).
 */

const SKILLS = [
  { id: "vocab", title: "אוצר מילים" },
  { id: "listen", title: "האזנה" },
  { id: "build", title: "בניית משפטים" },
  { id: "grammar", title: "דקדוק" },
  { id: "read", title: "הבנת הנקרא" },
  { id: "speak", title: "דיבור" },
];

// A kind's name in the skill's window, in the practice page's order (easy
// to hard, english-more.js TYPE_RANK).
const TYPE_NAMES = {
  picture: "מילה ותמונה",
  "pick-picture": "בוחרים תמונה",
  match: "התאמה",
  choice: "בחירה",
  translate: "תרגום",
  truefalse: "נכון או לא נכון",
  listen: "האזנה",
  "sentence-choice": "בחירת משפט",
  order: "סידור משפט",
  speak: "דיבור",
  chat: "שיחה עם הבוט",
  "mini-read": "3 משפטים ושאלות",
  "word-hunt": "קוראים ומוצאים",
  reading: "קטע קריאה",
  exam: "מבחן הבנת הנקרא",
};
const TYPE_ORDER = Object.keys(TYPE_NAMES);

// From this score an exercise is strong: the next one to practice is a
// weaker one, or one not done yet.
const STRONG = 0.85;

// The skill of an exercise kind. Choosing, true/false and matching practice
// the words in a vocabulary topic and the rule in any other.
function skillOf(type, topic) {
  if (type === "picture" || type === "pick-picture" || type === "translate") return "vocab";
  if (type === "choice" || type === "truefalse" || type === "match") return topic.group === "vocab" ? "vocab" : "grammar";
  if (type === "listen") return "listen";
  if (type === "order" || type === "sentence-choice") return "build";
  if (type === "mini-read" || type === "word-hunt" || type === "reading" || type === "exam") return "read";
  if (type === "speak" || type === "chat") return "speak";
  return null;
}

// Topic id → { id, title, exercises: [{ id, type, skill, hidden }] }, once.
// A lesson topic's four passages are off its page (TOPIC_READINGS_ENABLED):
// their scores count, but they are never the one to practice.
let catalog = null;
function topicsCatalog() {
  if (catalog) return catalog;
  catalog = new Map(
    englishTopics().map((topic) => [
      topic.id,
      {
        id: topic.id,
        title: topic.title,
        exercises: (topic.exercises || [])
          .filter((ex) => !ex.drill && TYPE_NAMES[ex.type])
          .map((ex) => ({ id: ex.id, type: ex.type, skill: skillOf(ex.type, topic), hidden: ex.type === "reading" && topic.group !== "reading" }))
          .filter((ex) => ex.skill),
      },
    ])
  );
  return catalog;
}

// The next exercise of a kind: the weakest one under STRONG, else the first
// not done yet in a topic the student reached, else the weakest of all,
// else the first on the path.
function nextOf(kind) {
  const open = kind.items.filter((item) => !item.ex.hidden && (item.reached || item.ratio !== null));
  const byRatio = (a, b) => a.ratio - b.ratio;
  return (
    open.filter((item) => item.ratio !== null && item.ratio < STRONG).sort(byRatio)[0] ||
    open.find((item) => item.ratio === null) ||
    open.filter((item) => item.ratio !== null).sort(byRatio)[0] ||
    kind.items.find((item) => !item.ex.hidden) ||
    null
  );
}

const pct = (ratios) => (ratios.length ? Math.round((ratios.reduce((sum, r) => sum + r, 0) / ratios.length) * 100) : null);

// The student's skills: [{ id, title, pct, done, kinds: [{ type, name, pct,
// done, topicId, topicTitle, exerciseId }] }], every skill even with nothing
// done yet (pct null). `map` is the student's English map (studentMap): its
// order is the path's, and a topic with something done is "reached".
function studentSkills(student, map) {
  let topics;
  try {
    topics = topicsCatalog();
  } catch (err) {
    console.error("student skills:", err.message);
    return [];
  }
  if (!topics.size) return [];
  const best = mergedBest(student.best || {});
  const ratio = (entry) => (entry?.bestAt && entry.total > 0 ? Math.min(1, entry.score / entry.total) : null);
  const reached = new Set();
  const order = [];
  (map?.stages || []).forEach((stage) =>
    stage.topics.forEach((topic) => {
      if (topic.did > 0) reached.add(topic.id);
      if (topics.has(topic.id) && !order.includes(topic.id)) order.push(topic.id);
    })
  );
  // Topics off the path (none now) still count, after the path's.
  topics.forEach((_, id) => {
    if (!order.includes(id)) order.push(id);
  });
  const skills = new Map(SKILLS.map((skill) => [skill.id, { ...skill, kinds: new Map() }]));
  order.forEach((topicId) => {
    const topic = topics.get(topicId);
    topic.exercises.forEach((ex) => {
      const kinds = skills.get(ex.skill).kinds;
      const kind = kinds.get(ex.type) || { type: ex.type, items: [] };
      kind.items.push({ topic, ex, ratio: ratio(best[`${topic.id}/${ex.id}`]), reached: reached.has(topic.id) });
      kinds.set(ex.type, kind);
    });
  });
  return [...skills.values()].map((skill) => {
    const kinds = [...skill.kinds.values()].sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type));
    const ratios = kinds.flatMap((kind) => kind.items.map((item) => item.ratio).filter((r) => r !== null));
    return {
      id: skill.id,
      title: skill.title,
      pct: pct(ratios),
      done: ratios.length,
      kinds: kinds
        .map((kind) => {
          const next = nextOf(kind);
          const done = kind.items.map((item) => item.ratio).filter((r) => r !== null);
          return next
            ? { type: kind.type, name: TYPE_NAMES[kind.type], pct: pct(done), done: done.length, topicId: next.topic.id, topicTitle: next.topic.title, exerciseId: next.ex.id }
            : null;
        })
        .filter(Boolean),
    };
  });
}

module.exports = { studentSkills, SKILLS };
