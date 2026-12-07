/* The daily reminder on the phone ("תזכורת יומית").

   A student (or any visitor) turns it on from their page: the browser asks
   for permission to show notifications and gives a push address
   (subscription), which is kept here with the hour they picked. Every
   afternoon, Sunday to Thursday, whoever hasn't practiced yet that day gets
   one notification:
   - "הרצף שלך בסכנה" when they did the daily challenge yesterday and not yet
     today (the streak would break tonight);
   - "לא תרגלת היום" when they haven't practiced at all today.
   Nothing on Friday, Shabbat, a holiday or the day before one.

   Whether the student practiced comes from their file (a linked student,
   lib/student-progress.js) or from the page itself: a finished round posts
   /api/reminder/practiced (public/js/student-progress.js).

   The notifications go out from a timer in the server every few minutes. The
   free Render server sleeps when no one visits, so /api/reminder/run (with
   REMINDER_CRON_TOKEN) lets an outside cron service wake it and send.

   Keys (VAPID): VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY in the environment, or
   a pair made once and kept in Firestore (siteConfig/push) or, without
   Firestore, in data/push-keys.json. Subscriptions: Firestore `pushSubs`,
   or data/push-subs.json — the same split as the student files. */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const webpush = require("web-push");
const { getFirestore } = require("./firebase-admin");

const DATA_DIR = path.join(__dirname, "..", "data");
const SUBS_FILE = path.join(DATA_DIR, "push-subs.json");
const KEYS_FILE = path.join(DATA_DIR, "push-keys.json");
const COLLECTION = "pushSubs";
const CONFIG = ["siteConfig", "push"];

const HOURS = [16, 17, 18, 19];
const DEFAULT_HOUR = 17;
// Past this hour a late wake-up of the server sends nothing (too late in
// the evening).
const LAST_HOUR = 21;
const TICK_MS = 5 * 60 * 1000;
const MAX_SUBS = 20000;
const TEST_GAP_MS = 60 * 1000;
const SUBSCRIBE_GAP_MS = 3 * 1000;
const KEY_PATTERN = /^[A-Za-z0-9_-]{20,64}$/;

/* ── The device's time and the Jewish calendar ──
   Every subscription keeps the time zone of its device (`tz`), so "17:00"
   and "today" are the student's own — Israel, or abroad on the English
   site. Abroad, the second days of the holidays are quiet too. */

const ISRAEL = "Asia/Jerusalem";
const fmtCache = new Map();

function fmt(kind, tz) {
  const key = `${kind}|${tz}`;
  if (!fmtCache.has(key)) {
    const opts =
      kind === "day" ? { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }
      : kind === "clock" ? { timeZone: tz, hour: "2-digit", hour12: false, weekday: "short" }
      : { timeZone: tz, day: "numeric", month: "long" };
    const locale = kind === "day" ? "en-CA" : kind === "clock" ? "en-GB" : "en-u-ca-hebrew";
    fmtCache.set(key, new Intl.DateTimeFormat(locale, opts));
  }
  return fmtCache.get(key);
}

function cleanTz(value) {
  const tz = String(value || "");
  if (!/^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){0,2}$/.test(tz)) return ISRAEL;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return ISRAEL;
  }
}

function localDay(date = new Date(), tz = ISRAEL) {
  return fmt("day", tz).format(date);
}

function shiftDay(day, days) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function localClock(date = new Date(), tz = ISRAEL) {
  const parts = Object.fromEntries(fmt("clock", tz).formatToParts(date).map((p) => [p.type, p.value]));
  return { hour: +parts.hour % 24, weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday) };
}

// Holidays (in Israel) and the days before them — no reminder on them.
const QUIET_DAYS = new Set([
  "29 Elul", "1 Tishri", "2 Tishri", "9 Tishri", "10 Tishri", "14 Tishri", "15 Tishri", "21 Tishri", "22 Tishri",
  "14 Nisan", "15 Nisan", "20 Nisan", "21 Nisan", "5 Sivan", "6 Sivan",
]);
// Abroad, the holidays' second days.
const QUIET_ABROAD = new Set(["16 Tishri", "23 Tishri", "16 Nisan", "22 Nisan", "7 Sivan"]);

function hebrewDay(date, tz = ISRAEL) {
  const parts = Object.fromEntries(fmt("hebrew", tz).formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.day} ${parts.month}`;
}

// Sunday to Thursday, and not a holiday or the eve of one.
function isReminderDay(date = new Date(), tz = ISRAEL) {
  const { weekday } = localClock(date, tz);
  if (weekday < 0 || weekday > 4) return false;
  try {
    const day = hebrewDay(date, tz);
    return !QUIET_DAYS.has(day) && !(tz !== ISRAEL && QUIET_ABROAD.has(day));
  } catch {
    return true;
  }
}

/* ── Keys ── */

let keysPromise = null;

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2), "utf8");
}

async function loadKeys() {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
  }
  const db = getFirestore();
  if (db) {
    const ref = db.collection(CONFIG[0]).doc(CONFIG[1]);
    return db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const saved = snap.exists ? snap.data() : null;
      if (saved?.publicKey && saved?.privateKey) return { publicKey: saved.publicKey, privateKey: saved.privateKey };
      const made = webpush.generateVAPIDKeys();
      tx.set(ref, { ...made, at: new Date().toISOString() }, { merge: true });
      return made;
    });
  }
  const saved = readJson(KEYS_FILE, null);
  if (saved?.publicKey && saved?.privateKey) return saved;
  const made = webpush.generateVAPIDKeys();
  writeJson(KEYS_FILE, made);
  return made;
}

function keys() {
  keysPromise ||= loadKeys()
    .then((k) => {
      const contact = process.env.VAPID_CONTACT || "https://pleyschool.com";
      webpush.setVapidDetails(contact, k.publicKey, k.privateKey);
      return k;
    })
    .catch((err) => {
      keysPromise = null;
      throw err;
    });
  return keysPromise;
}

/* ── Subscriptions ── */

function subId(endpoint) {
  return crypto.createHash("sha256").update(String(endpoint)).digest("hex").slice(0, 40);
}

function fail(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

function cleanSubscription(raw) {
  const endpoint = String(raw?.endpoint || "");
  const p256dh = String(raw?.keys?.p256dh || "");
  const auth = String(raw?.keys?.auth || "");
  if (!/^https:\/\/[^\s]{10,900}$/.test(endpoint) || !/^[A-Za-z0-9_=-]{20,200}$/.test(p256dh) || !/^[A-Za-z0-9_=-]{8,100}$/.test(auth)) {
    throw fail("ההרשמה לתזכורת לא תקינה");
  }
  return { endpoint, keys: { p256dh, auth } };
}

// Where a tap on the notification opens: a page of this site only.
function cleanHome(value) {
  const home = String(value || "");
  return /^\/[A-Za-z0-9/_\-.?=&#%]{0,200}$/.test(home) && !home.startsWith("//") ? home : "/";
}

async function getSub(id) {
  const db = getFirestore();
  if (db) {
    const snap = await db.collection(COLLECTION).doc(id).get();
    return snap.exists ? snap.data() : null;
  }
  return readJson(SUBS_FILE, {})[id] || null;
}

async function putSub(id, record) {
  const db = getFirestore();
  if (db) return db.collection(COLLECTION).doc(id).set(record);
  const all = readJson(SUBS_FILE, {});
  if (!all[id] && Object.keys(all).length >= MAX_SUBS) throw fail("אי אפשר להירשם כרגע");
  all[id] = record;
  writeJson(SUBS_FILE, all);
}

async function patchSub(id, fields) {
  const db = getFirestore();
  if (db) return db.collection(COLLECTION).doc(id).set(fields, { merge: true });
  const all = readJson(SUBS_FILE, {});
  if (!all[id]) return;
  all[id] = { ...all[id], ...fields };
  writeJson(SUBS_FILE, all);
}

async function dropSub(id) {
  const db = getFirestore();
  if (db) return db.collection(COLLECTION).doc(id).delete();
  const all = readJson(SUBS_FILE, {});
  delete all[id];
  writeJson(SUBS_FILE, all);
}

async function allSubs() {
  const db = getFirestore();
  if (db) return (await db.collection(COLLECTION).get()).docs.map((d) => ({ id: d.id, ...d.data() }));
  return Object.entries(readJson(SUBS_FILE, {})).map(([id, s]) => ({ id, ...s }));
}

async function subscribe(body = {}) {
  const sub = cleanSubscription(body.subscription);
  const id = subId(sub.endpoint);
  const prev = await getSub(id);
  const hour = HOURS.includes(+body.hour) ? +body.hour : DEFAULT_HOUR;
  const key = KEY_PATTERN.test(String(body.key || "")) ? String(body.key) : "";
  const record = {
    sub,
    lang: body.lang === "en" ? "en" : "he",
    key,
    hour,
    tz: cleanTz(body.tz),
    home: cleanHome(body.home),
    createdAt: prev?.createdAt || new Date().toISOString(),
    lastPractice: prev?.lastPractice || "",
    lastDaily: prev?.lastDaily || "",
    streak: prev?.streak || 0,
    lastSent: prev?.lastSent || "",
    lastTest: prev?.lastTest || 0,
  };
  await putSub(id, record);
  return { hour };
}

async function unsubscribe(body = {}) {
  const endpoint = String(body.endpoint || "");
  if (endpoint) await dropSub(subId(endpoint));
  return {};
}

// The browser gave the device a new push address (sw.js
// pushsubscriptionchange): the same settings move to it.
async function renew(body = {}) {
  const sub = cleanSubscription(body.subscription);
  const oldId = subId(String(body.old || ""));
  const prev = body.old ? await getSub(oldId) : null;
  if (!prev) return { known: false };
  const newId = subId(sub.endpoint);
  await putSub(newId, { ...prev, sub });
  if (oldId !== newId) await dropSub(oldId);
  return { known: true };
}

// A round finished on this device: practiced today (and, after the daily
// challenge, the streak — kept here for visitors, who have no file).
async function practiced(body = {}) {
  const id = subId(String(body.endpoint || ""));
  const record = await getSub(id);
  if (!record) return { known: false };
  const today = localDay(new Date(), record.tz || ISRAEL);
  const fields = { lastPractice: today };
  if (body.lang === "en" || body.lang === "he") fields.lang = body.lang;
  if (body.daily && record.lastDaily !== today) {
    fields.lastDaily = today;
    fields.streak = record.lastDaily === shiftDay(today, -1) ? (record.streak || 0) + 1 : 1;
  }
  await patchSub(id, fields);
  return { known: true };
}

/* ── What to say ── */

const TEXT = {
  he: {
    streakTitle: "הרצף שלך בסכנה",
    streakBody: (n) => `יש לך ${n} ימים ברצף. עוד אתגר יומי אחד היום, והרצף נשמר.`,
    idleTitle: "לא תרגלת היום",
    tasksBody: (n) => (n === 1 ? "מחכה לך משימה אחת מהמורה." : `מחכות לך ${n} משימות מהמורה.`),
    idleBody: "כמה דקות של תרגול, וממשיכים להתקדם.",
    testTitle: "ככה תיראה התזכורת",
    testBody: "התזכורת פועלת. נתראה מחר!",
  },
  en: {
    streakTitle: "Your streak is in danger",
    streakBody: (n) => `You have a ${n}-day streak. Do one daily challenge today to keep it.`,
    idleTitle: "You haven't practiced today",
    tasksBody: (n) => (n === 1 ? "A task from your teacher is waiting for you." : `${n} tasks from your teacher are waiting for you.`),
    idleBody: "A few minutes of practice, and you keep moving forward.",
    testTitle: "This is how the reminder looks",
    testBody: "The reminder is on. See you tomorrow!",
  },
};

// The student's day as the file has it (a linked student), or null.
async function fileState(key) {
  if (!key) return null;
  try {
    // Required here, not on top: student-progress needs nothing from this
    // file, and this keeps the two from loading each other.
    return await require("./student-progress").reminderState(key);
  } catch {
    return null;
  }
}

// The notification for this subscription today, or null (nothing to say).
async function messageFor(record) {
  const t = TEXT[record.lang] || TEXT.he;
  const tz = record.tz || ISRAEL;
  const today = localDay(new Date(), tz);
  const yesterday = shiftDay(today, -1);
  const file = await fileState(record.key);
  let doneDaily;
  let practicedToday;
  let streak;
  let openTasks = 0;
  if (file) {
    doneDaily = !!file.daily.doneToday;
    streak = file.daily.streak || 0;
    practicedToday = (file.lastActiveAt && localDay(new Date(file.lastActiveAt), tz) === today) || record.lastPractice === today;
    openTasks = file.openTasks;
  } else {
    doneDaily = record.lastDaily === today;
    streak = record.lastDaily === yesterday ? record.streak || 0 : 0;
    practicedToday = record.lastPractice === today;
  }
  if (doneDaily) return null;
  if (streak >= 2) return { title: t.streakTitle, body: t.streakBody(streak) };
  if (practicedToday) return null;
  return { title: t.idleTitle, body: openTasks ? t.tasksBody(openTasks) : t.idleBody };
}

async function push(record, message) {
  await keys();
  const payload = JSON.stringify({ ...message, url: record.home || "/", lang: record.lang, tag: "pleyi-daily" });
  return webpush.sendNotification(record.sub, payload, { TTL: 4 * 3600, urgency: "normal" });
}

// A gone subscription (the app was removed, permission taken back).
function isGone(err) {
  return err && (err.statusCode === 404 || err.statusCode === 410);
}

async function sendTest(body = {}) {
  const id = subId(String(body.endpoint || ""));
  const record = await getSub(id);
  if (!record) throw fail("התזכורת לא מופעלת במכשיר הזה", 404);
  if (Date.now() - (record.lastTest || 0) < TEST_GAP_MS) throw fail("אפשר לשלוח תזכורת לדוגמה פעם בדקה", 429);
  const t = TEXT[record.lang] || TEXT.he;
  await patchSub(id, { lastTest: Date.now() });
  try {
    await push(record, { title: t.testTitle, body: t.testBody });
  } catch (err) {
    if (isGone(err)) await dropSub(id);
    throw fail("התזכורת לא נשלחה. נסו לכבות ולהפעיל אותה שוב.");
  }
  return {};
}

/* ── Sending ── */

let running = null;

// Sends today's reminders to every subscription whose hour came. `force`:
// any hour and any day (the owner's test run).
async function runBatch({ force = false } = {}) {
  if (running) return running;
  running = (async () => {
    const now = new Date();
    let sent = 0;
    let gone = 0;
    for (const record of await allSubs()) {
      // The device's own clock and day.
      const tz = record.tz || ISRAEL;
      const { hour } = localClock(now, tz);
      const today = localDay(now, tz);
      if (record.lastSent === today) continue;
      if (!force && (!isReminderDay(now, tz) || hour < (record.hour || DEFAULT_HOUR) || hour >= LAST_HOUR)) continue;
      let message = null;
      try {
        message = await messageFor(record);
        // Marked first, so a crash halfway never sends twice.
        await patchSub(record.id, { lastSent: today });
        if (!message) continue;
        await push(record, message);
        sent++;
      } catch (err) {
        if (isGone(err)) {
          gone++;
          await dropSub(record.id).catch(() => {});
        } else console.warn("[reminder]", err.statusCode || "", err.message);
      }
    }
    return { sent, gone };
  })().finally(() => {
    running = null;
  });
  return running;
}

let timer = null;

function startTimer() {
  if (timer) return;
  timer = setInterval(() => runBatch().catch((err) => console.warn("[reminder] run:", err.message)), TICK_MS);
  timer.unref?.();
}

/* ── Routes ── */

function mount(app) {
  const lastSubscribe = new Map();
  const route = (fn) => async (req, res) => {
    try {
      res.json({ ok: true, ...(await fn(req)) });
    } catch (err) {
      res.status(err.status || 400).json({ ok: false, error: err.message });
    }
  };

  app.get(
    "/api/reminder/key",
    route(async () => ({ publicKey: (await keys()).publicKey, hours: HOURS, defaultHour: DEFAULT_HOUR }))
  );

  app.post(
    "/api/reminder/subscribe",
    route((req) => {
      const ip = req.ip || "";
      if (Date.now() - (lastSubscribe.get(ip) || 0) < SUBSCRIBE_GAP_MS) throw fail("רגע, נסו שוב בעוד כמה שניות", 429);
      lastSubscribe.set(ip, Date.now());
      if (lastSubscribe.size > 5000) lastSubscribe.clear();
      return subscribe(req.body);
    })
  );
  app.post("/api/reminder/unsubscribe", route((req) => unsubscribe(req.body)));
  app.post("/api/reminder/renew", route((req) => renew(req.body)));
  app.post("/api/reminder/practiced", route((req) => practiced(req.body)));
  app.post("/api/reminder/test", route((req) => sendTest(req.body)));

  // For an outside cron service (cron-job.org …) every 15–30 minutes:
  // wakes the sleeping server and sends what is due.
  app.get(
    "/api/reminder/run",
    route(async (req) => {
      const token = process.env.REMINDER_CRON_TOKEN;
      if (!token || String(req.query.token || "") !== token) throw fail("אין הרשאה", 403);
      return runBatch();
    })
  );

  startTimer();
}

module.exports = { mount, runBatch, isReminderDay, messageFor, HOURS, DEFAULT_HOUR };
