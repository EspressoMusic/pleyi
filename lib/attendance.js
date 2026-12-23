const fs = require("fs");
const path = require("path");
const { getFirestore } = require("./firebase-admin");

/**
 * Attendance ("נוכחות" in /my-room's "דוח הכיתה", user's ask 2026-12-23):
 * every school day, the students the teacher marked absent. A day with a
 * record was taken (an empty list = everyone was there); a day without one
 * wasn't.
 *
 * One record per teacher: Firestore `teacherAttendance/{uid}` when a
 * service account is configured, else the local data/attendance.json — the
 * same split as lib/teacher-diary.js.
 */

const FILE = path.join(__dirname, "..", "data", "attendance.json");
const COLLECTION = "teacherAttendance";
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const STUDENT_ID = /^[A-Za-z0-9_-]{1,64}$/;
const MAX_DAYS = 400;
const MAX_ABSENT = 200;

function fail(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

function israelToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
}

function loadLocal() {
  try {
    if (fs.existsSync(FILE)) return JSON.parse(fs.readFileSync(FILE, "utf8")) || {};
  } catch {
    /* ignore */
  }
  return {};
}

function saveLocal(all) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(all, null, 2), "utf8");
}

function empty(uid) {
  return { uid, days: {}, updatedAt: null };
}

async function read(uid) {
  const db = getFirestore();
  if (db) {
    const doc = await db.collection(COLLECTION).doc(uid).get();
    return doc.exists ? { ...empty(uid), ...doc.data() } : empty(uid);
  }
  return { ...empty(uid), ...loadLocal()[uid] };
}

// The oldest days go first once the record holds MAX_DAYS of them.
function trim(rec) {
  const keys = Object.keys(rec.days).sort();
  keys.slice(0, Math.max(0, keys.length - MAX_DAYS)).forEach((k) => delete rec.days[k]);
}

async function edit(uid, mutate) {
  const db = getFirestore();
  if (db) {
    const ref = db.collection(COLLECTION).doc(uid);
    return db.runTransaction(async (tx) => {
      const doc = await tx.get(ref);
      const rec = doc.exists ? { ...empty(uid), ...doc.data() } : empty(uid);
      mutate(rec);
      trim(rec);
      rec.updatedAt = new Date().toISOString();
      tx.set(ref, rec);
      return rec;
    });
  }
  const all = loadLocal();
  const rec = { ...empty(uid), ...all[uid] };
  mutate(rec);
  trim(rec);
  rec.updatedAt = new Date().toISOString();
  all[uid] = rec;
  saveLocal(all);
  return rec;
}

function view(rec) {
  return { days: rec.days || {}, today: israelToday() };
}

async function get(uid) {
  return { attendance: view(await read(uid)) };
}

// A day as the teacher marked it: the ids of the students who weren't there.
// No day after today.
async function saveDay(uid, day, body = {}) {
  if (!DAY.test(String(day))) throw fail("תאריך לא תקין");
  if (day > israelToday()) throw fail("אי אפשר לסמן נוכחות ליום שעוד לא הגיע");
  const absent = [...new Set((Array.isArray(body.absent) ? body.absent : []).map((id) => String(id ?? "").trim()))]
    .filter((id) => STUDENT_ID.test(id))
    .slice(0, MAX_ABSENT);
  const rec = await edit(uid, (r) => {
    r.days[day] = { absent, at: new Date().toISOString() };
  });
  return { attendance: view(rec) };
}

module.exports = { get, saveDay };
