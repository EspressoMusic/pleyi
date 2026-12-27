require("dotenv").config();

// First, so the developer panel keeps every warning and error from the start.
const devPanel = require("./lib/dev-panel");
const express = require("express");
const http = require("http");
const fs = require("fs");
const crypto = require("crypto");
const { Server } = require("socket.io");
const path = require("path");
const bookingsLib = require("./lib/bookings");
const miniGames = require("./lib/mini-games");
const roomsLib = require("./lib/rooms");
const { parseLearningContent, normalizeLearningContent } = require("./lib/parse-content");
const { compatibleRoomGames } = require("./lib/room-games");
const premiumLib = require("./lib/premium");
const studentProgress = require("./lib/student-progress");
const aiLesson = require("./lib/ai-lesson");
const englishPractice = require("./lib/english-practice");
const teacherLessons = require("./lib/teacher-lessons");
const classes = require("./lib/classes");
const teacherDiary = require("./lib/teacher-diary")({ studentProgress, classes, teacherLessons });
const attendance = require("./lib/attendance");
const seo = require("./lib/seo");
const siteSearch = require("./lib/site-search");
const foxChat = require("./lib/fox-chat");
const lessonAsk = require("./lib/lesson-ask");
const together = require("./lib/together");
const liveLessons = require("./lib/live-lessons");
const duelOnline = require("./lib/duel-online");
const newsletter = require("./lib/newsletter");
const presence = require("./lib/presence");
const devAuth = require("./lib/dev-auth");
const siteStats = require("./lib/site-stats");
const { extractText } = require("./lib/extract-text");
const { verifyIdToken } = require("./lib/firebase-admin");
const multer = require("multer");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Payments are on hold — the business isn't registered ("עוסק") yet, so we
// can't legally collect money. Flip back to true once that's sorted.
const PAYMENTS_ENABLED = false;

// The parents' page (/p/<key>) is off for now: the page says so, and no new
// parents' links can be made. Turn back on together with PARENTS_ENABLED in
// public/js/admin-students.js.
const PARENTS_ENABLED = false;

const materialUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

app.use(express.json());

// The courses aren't open yet (COURSES_ENABLED in lib/seo.js): their page
// sends visitors to the lessons.
app.get(["/services/courses", "/services/courses.html"], (_req, res, next) =>
  seo.COURSES_ENABLED ? next() : res.redirect(302, "/services/ready-lessons")
);

// Speed: a page that needs one subject's lessons gets only that part of
// subject-lessons.js (?only=road). Before site-i18n, which would send the
// whole file; the part is translated there in English mode.
const lessonSlices = require("./lib/lesson-slices");
lessonSlices.mount(app);

// The site in English (the "EN" button): pages and scripts come translated
// from i18n/en.json; the English lessons and the Hebrew subjects are left out.
require("./lib/site-i18n").mount(app);

const servicePages = ["ready-lessons", "english", "english-worksheet", "worksheets", "class-games", "family", "courses", "printables", "game-builder", "holidays"];
servicePages.forEach((slug) => {
  app.get(`/services/${slug}`, (_req, res) => {
    res.sendFile(path.join(__dirname, "public", "services", `${slug}.html`));
  });
});

// The school subjects' learning areas — one page, which reads the subject
// from its address (public/js/subject-practice.js). Each page loads only its
// own subject's lessons (lib/lesson-slices.js).
const subjectPages = ["math", "hebrew", "lashon", "science", "geography", "history", "lifeskills", "body", "health"];
subjectPages.forEach((slug) => {
  app.get(`/services/${slug}`, (req, res) => lessonSlices.subjectPage(req, res, slug));
});

// זהירות בדרכים — a mini site of its own (lessons, games and exercises),
// part of Pleyi (public/road-safety.html).
app.get("/road-safety", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "road-safety.html"));
});

// אנגלית — the English mini site, built like the road-safety one
// (public/learn-english.html). /english is the guide for search engines.
app.get("/learn-english", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "learn-english.html"));
});

const blogPosts = [
  "english-games-for-classroom",
  "quick-lesson-plan-guide",
  "printable-english-worksheets-guide",
  "digital-vs-frontal-classroom-games",
  "family-english-practice-at-home",
  "substitute-teacher-lesson-plan",
  "choosing-game-by-age-level",
  "english-classroom-games-faq",
];
app.get("/blog", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "blog", "index.html"));
});
blogPosts.forEach((slug) => {
  app.get(`/blog/${slug}`, (_req, res) => {
    res.sendFile(path.join(__dirname, "public", "blog", `${slug}.html`));
  });
});

// The English guide as plain HTML (/english/...), /sitemap.xml and /llms.txt.
seo.mount(app);
siteSearch.mount(app);
// "תזכורת יומית": a notification on the phone on days the student hasn't
// practiced yet (lib/daily-reminder.js).
require("./lib/daily-reminder").mount(app);
// "שאלו את השועל": the fox points to lessons and exercises (lib/fox-chat.js).
foxChat.mount(app, clientIp);
// "שאלו על השקופית": questions about the slide in any lesson (lib/lesson-ask.js).
lessonAsk.mount(app, clientIp);

// Play together is off for now, so its page file isn't served either.
app.get("/together.html", (_req, res, next) => (together.ENABLED ? next() : res.redirect(302, "/services/class-games")));

// The audio clips never change under the same address (speech.js has ?v=N).
app.use("/audio", express.static(path.join(__dirname, "public", "audio"), { maxAge: "30d", immutable: true }));

// Speed: a file asked for with ?v=N (every script and style tag has one)
// stays in the browser for 30 days without asking the server again — a new
// version gets a new ?v=N, so it still comes right away. Pictures and fonts
// without ?v=N are kept for a day. Pages themselves are always checked.
const LONG_CACHE = "public, max-age=2592000, immutable";
app.use(
  express.static(path.join(__dirname, "public"), {
    setHeaders(res, filePath) {
      if (/\.html?$/i.test(filePath)) return;
      if (res.req && res.req.query && res.req.query.v) res.setHeader("Cache-Control", LONG_CACHE);
      else if (/\.(webp|png|jpe?g|gif|svg|ico|woff2?|ttf)$/i.test(filePath)) res.setHeader("Cache-Control", "public, max-age=86400");
    },
  })
);

app.get("/join", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "join.html"));
});

app.get("/games", (_req, res) => {
  res.redirect(302, "/room");
});

app.get("/my-room", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "my-room.html"));
});

app.get("/lesson-plans", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "lesson-plans.html"));
});

app.get("/room", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "room.html"));
});

// Play together — one on one or group survival (lib/together.js). While
// it's off, the page sends to the class games page.
app.get("/together", (_req, res) => {
  if (!together.ENABLED) return res.redirect(302, "/services/class-games");
  res.sendFile(path.join(__dirname, "public", "together.html"));
});

// The owner's private English lessons — who they're for, how to start, and
// WhatsApp / email (public/private-lessons.html).
app.get("/private-lessons", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "private-lessons.html"));
});

app.get("/premium", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "premium.html"));
});

app.get("/admin", (_req, res) => {
  res.redirect(302, "/admin/students");
});

app.get("/admin/students", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin-students.html"));
});

// A student's personal homework page — the link the teacher sends.
app.get("/s/:key", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "student.html"));
});

// A live lesson (lib/live-lessons.js): students type the teacher's code, or
// open /live/<code>, and see the slide the teacher shows.
app.get(["/live", "/live/:code"], (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "live.html"));
});

// A class's join link — the teacher sends it to the whole class.
app.get("/c/:code", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "class.html"));
});

// The parents' page — a second link the teacher sends, that only shows.
app.get("/p/:key", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "parent.html"));
});

// The app manifest (public/js/pwa.js). The installed app opens where it was
// installed from — pwa.js names that page in ?start=; only a student's own
// page, the English page (with the student's key) and the teacher's student
// list are taken. Anything else opens /app, which still sends a student
// whose link this phone opened to their page (public/app.html).
function appStartUrl(start) {
  const value = String(start || "");
  const allowed = /^\/s\/[A-Za-z0-9_-]{20,64}$/.test(value)
    || /^\/services\/english(\?s=[A-Za-z0-9_-]{20,64})?$/.test(value)
    || value === "/admin/students";
  return allowed ? value : "/app";
}

// Pictures of the app for the phone's install window (Android shows them
// like an app store).
const APP_SCREENSHOTS = [
  ["/images/news/english-lessons.webp", "618x1372", "narrow", "שיעורי אנגלית"],
  ["/images/news/reading-exam.webp", "618x1372", "narrow", "קטעי קריאה"],
  ["/images/news/mistakes.webp", "618x1372", "narrow", "חזרה על הטעויות"],
  ["/images/news/leaderboard.webp", "618x1372", "narrow", "טבלת השיאים"],
  ["/images/demo/library.webp", "1536x960", "wide", "ספריית השיעורים"],
  ["/images/demo/exercise.webp", "1536x960", "wide", "תרגול"],
  ["/images/demo/student-map.webp", "1536x960", "wide", "המפה של התלמיד"],
];

app.get("/manifest.webmanifest", (req, res) => {
  res.set("Cache-Control", "no-cache");
  res.type("application/manifest+json").send(JSON.stringify({
    id: "/",
    name: "Pleyi — לימוד דרך משחקים",
    short_name: "Pleyi",
    description: "שיעורים, תרגולים ומשחקי למידה — בלחיצה אחת מהמסך של הטלפון.",
    categories: ["education", "kids"],
    lang: "he",
    dir: "rtl",
    start_url: appStartUrl(req.query.start),
    scope: "/",
    display: "standalone",
    background_color: "#e0fbf8",
    theme_color: "#00C9B7",
    icons: [
      // The fox (scripts/make-app-icons.js).
      { src: "/icons/icon-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: APP_SCREENSHOTS.map(([src, sizes, form_factor, label]) => ({ src, sizes, type: "image/webp", form_factor, label })),
  }));
});

// The page that installs the app — every page's phone menu and footer link
// to it (public/js/pwa.js).
app.get("/download", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "download.html"));
});

/* The Android app on Google Play opens the site in Chrome without the
   browser bars (a Trusted Web Activity, made with Bubblewrap in the
   pleyi-android folder next to this project). Android shows it bar-free only
   when the site vouches for the app here: its package name and the SHA-256
   fingerprints of the keys it is signed with — our upload key, and Google
   Play's own signing key (Play Console → App integrity), which goes in
   TWA_APP_FINGERPRINTS or on the server as TWA_SHA256 (comma-separated). */
const TWA_PACKAGE = "com.pleyschool.app";
const TWA_APP_FINGERPRINTS = [
  // The upload key (pleyi-upload.keystore).
  "6E:4A:C9:A1:F9:B7:F7:6F:12:C0:C5:77:71:30:10:56:A4:01:BB:FB:98:7A:49:EA:D4:BC:C7:92:4F:BB:CA:D7",
];

app.get("/.well-known/assetlinks.json", (req, res) => {
  const fingerprints = [...TWA_APP_FINGERPRINTS, ...String(process.env.TWA_SHA256 || "").split(",")]
    .map((f) => f.trim().toUpperCase())
    .filter((f) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f));
  res.set("Cache-Control", "no-cache");
  res.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: TWA_PACKAGE, sha256_cert_fingerprints: [...new Set(fingerprints)] },
    },
  ]);
});

// Where the Android app opens: a student whose link this phone already
// opened goes straight to their page (public/app.html), anyone else home.
app.get("/app", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "app.html"));
});

app.get("/play/:gameId", (req, res) => {
  const valid = [
    "word-runner", "spot-diff", "candy-match", "word-shop",
    // No "spelling-bee": no game where you type the word (2026-12-14).
    "vocabulary-duel", "word-memory", "hangman", "sentence-scramble",
    "tower-stack",
    "math-blitz", "math-duel", "math-memory", "math-tower", "math-runner", "math-shop",
  ];
  if (!valid.includes(req.params.gameId)) {
    return res.status(404).send("Game not found");
  }
  res.sendFile(path.join(__dirname, "public", "play.html"));
});

function getFirebaseConfig() {
  if (process.env.FIREBASE_API_KEY) {
    return {
      apiKey: process.env.FIREBASE_API_KEY,
      authDomain: process.env.FIREBASE_AUTH_DOMAIN,
      projectId: process.env.FIREBASE_PROJECT_ID,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.FIREBASE_APP_ID,
    };
  }
  const configPath = path.join(__dirname, "data", "firebase.json");
  if (fs.existsSync(configPath)) {
    try {
      return JSON.parse(fs.readFileSync(configPath, "utf8"));
    } catch {
      /* ignore */
    }
  }
  return {};
}

app.get("/api/firebase-config", (_req, res) => {
  res.json(getFirebaseConfig());
});

/* ── Premium subscription API ── */
app.get("/api/premium/plans", (_req, res) => {
  const bookingSettings = bookingsLib.getSettings();
  res.json({
    ok: true,
    plans: premiumLib.PLANS,
    premiumGames: premiumLib.PREMIUM_GAMES,
    freeWeeklyCustomGames: premiumLib.FREE_WEEKLY_CUSTOM_GAMES,
    creditsByPlan: premiumLib.CREDITS_BY_PLAN,
    defaultCredits: premiumLib.DEFAULT_CREDITS,
    aiGameCreditCost: premiumLib.AI_GAME_CREDIT_COST,
    settings: {
      bitPhone: bookingSettings.bitPhone,
      bitPayName: bookingSettings.bitPayName,
      currencySymbol: bookingSettings.currencySymbol || "₪",
    },
  });
});

// Premium status/activation act on a uid — never trust one supplied by the
// client. Require a real Firebase ID token and use the uid it verifies to.
function bearerToken(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : null;
}

async function requireAuth(req, res, next) {
  const decoded = await verifyIdToken(bearerToken(req));
  if (!decoded) return res.status(401).json({ ok: false, error: "יש להתחבר מחדש" });
  req.uid = decoded.uid;
  req.userEmail = decoded.email;
  req.isOwner = isOwnerAccount(decoded);
  next();
}

// The site owner's private pages (the math lessons) open only for these
// Google accounts — any other signed-in teacher gets a 403.
const OWNER_EMAILS = (process.env.OWNER_EMAILS || "shilohdhd1@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

function isOwnerAccount(decoded) {
  return !!decoded?.email && decoded.emailVerified && OWNER_EMAILS.includes(decoded.email.toLowerCase());
}

function requireOwner(req, res, next) {
  requireAuth(req, res, () => {
    if (!req.isOwner) return res.status(403).json({ ok: false, error: "הדף פתוח רק למנהל האתר" });
    next();
  });
}

// Lives outside public/, so the only way in is this owner-checked route.
const PRIVATE_DIR = path.join(__dirname, "private");

app.get("/admin/math-lessons", (_req, res) => {
  res.sendFile(path.join(PRIVATE_DIR, "math-lessons", "index.html"));
});

app.get("/api/admin/math-lessons/data.js", requireOwner, (_req, res) => {
  res.set("Cache-Control", "private, no-store");
  res.type("application/javascript");
  res.sendFile(path.join(PRIVATE_DIR, "math-lessons", "math-lessons-data.js"));
});

// Every kind of English exercise, one card each, for the owner to decide
// what stays (2026-12-24). Not linked anywhere; its data is the site's own
// public scripts, and the decisions stay in the owner's browser.
app.get("/admin/exercise-types", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.sendFile(path.join(PRIVATE_DIR, "exercise-types", "index.html"));
});

// The developer panel — a password page (lib/dev-auth.js); the page holds no data.
app.get("/admin/dev", (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.sendFile(path.join(PRIVATE_DIR, "dev-panel", "index.html"));
});

app.get("/api/admin/dev/overview", requireOwner, async (req, res) => {
  res.set("Cache-Control", "private, no-store");
  try {
    res.json({
      ok: true,
      you: req.userEmail,
      live: presence.live(),
      ...(await devPanel.overview({ ownerEmails: OWNER_EMAILS, models: englishPractice.modelStatus() })),
    });
  } catch (err) {
    console.error("[dev-panel]", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// The panel's password sign-in (lib/dev-auth.js, DEV_PANEL_PASSWORD).
devAuth.mount(app);

// Who's on the site right now (lib/presence.js) — the panel asks every few seconds.
// Also the most opened lessons, games and sheets (lib/site-stats.js).
app.get("/api/admin/dev/live", devAuth.requireDevPassword, async (_req, res) => {
  res.set("Cache-Control", "private, no-store");
  res.json({ ok: true, live: presence.live(), stats: await siteStats.top(5) });
});

// Every open page says "here" (public/js/presence.js), and what it opened
// (public/js/site-stats.js).
presence.mount(app);
siteStats.mount(app);

app.get("/api/premium/status", requireAuth, async (req, res) => {
  res.json({ ok: true, ...(await premiumLib.getStatus(req.uid)) });
});

app.post("/api/premium/subscribe", requireAuth, async (req, res) => {
  if (!PAYMENTS_ENABLED) {
    return res.status(503).json({ ok: false, error: "רכישת מנוי אינה זמינה כרגע" });
  }
  try {
    const { planId, method } = req.body || {};
    const email = req.userEmail || req.body?.email || "";
    const record = await premiumLib.activateSubscription(req.uid, email, planId, method);
    res.json({
      ok: true,
      ...(await premiumLib.getStatus(req.uid)),
      paymentId: record.paymentId,
    });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

/* ── AI lesson → game content ── */
app.get("/api/ai/status", (_req, res) => {
  res.json({
    ok: true,
    configured: aiLesson.isConfigured(),
    provider: aiLesson.getProvider(),
  });
});

app.post("/api/ai/generate-game", async (req, res) => {
  try {
    const { lessonText, subject } = req.body || {};
    const result = await aiLesson.generateGameFromLesson({ lessonText, subject });
    res.json({ ok: true, ...result });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

/* ── Learn English: new practice items for an exercise ── */
function clientIp(req) {
  return String(req.get("x-forwarded-for") || req.socket.remoteAddress || "").split(",")[0].trim();
}

function practiceRoute(handler) {
  return async (req, res) => {
    try {
      const { topicId, exerciseId, seen } = req.body || {};
      res.json({ ok: true, ...(await handler({ topicId, exerciseId, seen, ip: clientIp(req) })) });
    } catch (e) {
      res.status(e.status || 500).json({ ok: false, error: e.message });
    }
  };
}

app.post("/api/english/practice", practiceRoute(englishPractice.getPractice));
app.post("/api/english/practice/prepare", practiceRoute(englishPractice.preparePractice));

/* ── Newsletter sign-up (Brevo list) ── */
app.get("/api/newsletter/status", (_req, res) => {
  res.json({ ok: true, enabled: newsletter.isConfigured() });
});

app.post("/api/newsletter", async (req, res) => {
  try {
    // "website" is a hidden field only bots fill in: pretend it worked.
    if (req.body?.website) return res.json({ ok: true, subscribed: true });
    res.json({ ok: true, ...(await newsletter.subscribe({ email: req.body?.email, ip: clientIp(req) })) });
  } catch (e) {
    res.status(e.status || 500).json({ ok: false, error: e.message });
  }
});

app.post("/api/extract-text", (req, res) => {
  materialUpload.single("file")(req, res, async (err) => {
    if (err) {
      const msg = err.code === "LIMIT_FILE_SIZE" ? "הקובץ גדול מדי (מקסימום 8MB)" : err.message;
      return res.status(400).json({ ok: false, error: msg });
    }
    if (!req.file) {
      return res.status(400).json({ ok: false, error: "לא צורף קובץ" });
    }
    try {
      const text = await extractText({ buffer: req.file.buffer, originalname: req.file.originalname });
      res.json({ ok: true, text });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });
});

app.post("/api/lesson-plans/generate", async (req, res) => {
  try {
    const { topic, material, durationMinutes, gradeLevel } = req.body || {};
    const result = await aiLesson.generateLessonPlan({ topic, material, durationMinutes, gradeLevel });
    res.json({ ok: true, plan: result });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

/* ── Booking API ── */
function teacherAuth(req, res, next) {
  const pin = req.headers["x-teacher-pin"];
  if (!bookingsLib.verifyTeacherPin(pin)) {
    return res.status(401).json({ ok: false, error: "קוד מורה שגוי" });
  }
  next();
}

app.get("/api/booking/settings", (_req, res) => {
  const s = bookingsLib.getSettings();
  res.json({
    ok: true,
    pricePerLesson: s.pricePerLesson,
    currency: s.currency,
    currencySymbol: s.currencySymbol,
    lessonDurationMinutes: s.lessonDurationMinutes,
    lessonName: s.lessonName,
    bitPhone: s.bitPhone,
    whatsappPhone: s.whatsappPhone || s.bitPhone,
    bitPayName: s.bitPayName,
    paymentMode: process.env.STRIPE_SECRET_KEY ? "stripe" : "bit",
  });
});

app.get("/api/booking/month", (req, res) => {
  const year = Number(req.query.year);
  const month = Number(req.query.month);
  if (!year || !month) return res.status(400).json({ ok: false, error: "שנה וחודש חובה" });
  const settings = bookingsLib.getSettings();
  const days = bookingsLib.getMonthAvailability(year, month, settings, bookingsLib.getBookings());
  res.json({ ok: true, days });
});

app.get("/api/booking/slots", (req, res) => {
  const date = req.query.date;
  if (!date) return res.status(400).json({ ok: false, error: "תאריך חובה" });
  const settings = bookingsLib.getSettings();
  const slots = bookingsLib.generateSlotsForDate(date, settings, bookingsLib.getBookings());
  res.json({ ok: true, slots, settings: { pricePerLesson: settings.pricePerLesson, currencySymbol: settings.currencySymbol, lessonDurationMinutes: settings.lessonDurationMinutes } });
});

app.post("/api/bookings", (req, res) => {
  try {
    const booking = bookingsLib.createBooking(req.body);
    io.to("teacher-dashboard").emit("booking:new", booking);
    res.json({ ok: true, booking });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

app.post("/api/bookings/:id/pay", (req, res) => {
  if (!PAYMENTS_ENABLED) {
    return res.status(503).json({ ok: false, error: "תשלום אינו זמין כרגע" });
  }
  try {
    const method = req.body?.method || "bit";
    const booking =
      method === "card"
        ? bookingsLib.processDemoPayment(req.params.id)
        : bookingsLib.processBitPayment(req.params.id);
    io.to("teacher-dashboard").emit("booking:paid", booking);
    res.json({ ok: true, booking });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

app.get("/api/teacher/bookings", teacherAuth, (_req, res) => {
  res.json({ ok: true, bookings: bookingsLib.getTeacherBookings() });
});

app.patch("/api/teacher/bookings/:id", teacherAuth, (req, res) => {
  try {
    const { status } = req.body;
    if (!["paid", "cancelled", "completed"].includes(status)) {
      return res.status(400).json({ ok: false, error: "סטטוס לא תקין" });
    }
    const booking = bookingsLib.updateBookingStatus(req.params.id, status);
    io.to("teacher-dashboard").emit("booking:updated", booking);
    res.json({ ok: true, booking });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

/* ── Student files (the teacher opens one per student and sends its link) ── */

// Errors from the store carry their own status (404 for an unknown file or
// link); anything else is a bad request.
function studentRoute(fn) {
  return async (req, res) => {
    try {
      res.json({ ok: true, ...(await fn(req)) });
    } catch (e) {
      res.status(e.status || 400).json({ ok: false, error: e.message });
    }
  };
}

function pick(body, fields) {
  return Object.fromEntries(fields.filter((f) => body?.[f] !== undefined).map((f) => [f, body[f]]));
}

// Student side: the secret link key is the only credential — no sign-in.
app.get("/api/student/:key", studentRoute(async (req) => {
  const student = await studentProgress.getPortal(req.params.key);
  if (!student) throw Object.assign(new Error("הקישור לא תקין"), { status: 404 });
  return { student };
}));

// Signing in on the site as a student (the login dialog's "תלמיד"): Google,
// or an email + password, with the email the teacher wrote on the file. The
// email must be verified — it's the student's own — and the answer is the
// file's link key, so from there on it's the same as opening /s/<key>.
app.post("/api/student-login", studentRoute(async (req) => {
  const decoded = await verifyIdToken(bearerToken(req));
  if (!decoded?.email) throw Object.assign(new Error("יש להתחבר מחדש"), { status: 401 });
  if (!decoded.emailVerified) {
    throw Object.assign(new Error("צריך קודם לאשר את המייל — לחצו על הקישור שקיבלתם במייל"), { status: 403 });
  }
  const students = await studentProgress.findByEmail(decoded.email);
  if (!students.length) {
    throw Object.assign(new Error("המייל הזה עוד לא רשום אצל המורה. בקשו מהמורה להוסיף אותו לתיק שלכם"), { status: 404 });
  }
  return { students };
}));

app.post("/api/progress", studentRoute(async (req) => {
  const key = req.get("x-student-key") || req.body?.key;
  const { activity, points, daily, achievements } = await studentProgress.recordActivity(key, req.body?.activity);
  return { id: activity.id, earned: activity.points || 0, points, ...(daily ? { daily } : {}), ...(achievements?.length ? { achievements } : {}) };
}));

// The parents' page (/p/<key>): read only.
app.get("/api/parent/:key", studentRoute(async (req) => {
  if (!PARENTS_ENABLED) throw Object.assign(new Error("הדף להורים לא זמין כרגע"), { status: 410 });
  const view = await studentProgress.getParentView(req.params.key);
  if (!view) throw Object.assign(new Error("הקישור לא תקין"), { status: 404 });
  return { view };
}));

// "צריך עזרה" — shows up in the teacher's bell on /my-room.
app.post("/api/help", studentRoute((req) => studentProgress.askHelp(req.get("x-student-key"), req.body?.text)));

// "בקשת מבחן חוזר" — shows on the test in the teacher's file and in the bell.
app.post("/api/test-retake", studentRoute((req) => studentProgress.askRetake(req.get("x-student-key"), String(req.body?.testId || ""))));

// The student's class leaderboard (every file of the same teacher), with
// the student's own cheer stickers.
app.get("/api/leaderboard", studentRoute((req) => studentProgress.getLeaderboard(req.get("x-student-key"))));

// "כל הכבוד!!!" shown on a student's screen (celebrate.js): kept as stickers.
app.post("/api/cheers", studentRoute((req) => studentProgress.recordCheers(req.get("x-student-key"), req.body?.items)));

// The profile picture the student picks in the personal area: one of the
// app's ready pictures (lib/profile-pics.js), shown next to the name.
app.post("/api/profile-pic", studentRoute((req) => studentProgress.setPic(req.get("x-student-key"), req.body?.pic ?? null)));

// What the student's 3D rider wears and rides (lib/rider.js), picked in
// the personal area; null brings back the default one.
app.post("/api/rider", studentRoute((req) => studentProgress.setRider(req.get("x-student-key"), req.body?.rider ?? null)));

// The student's mistake bank ("my mistakes" on the Learn English page).
app.get("/api/review", studentRoute((req) => studentProgress.getReview(req.get("x-student-key"))));
app.post("/api/review", studentRoute((req) => studentProgress.recordReview(req.get("x-student-key"), req.body?.ops)));

// The student's flashcards ("כרטיסיות מילים" on the Learn English page).
app.get("/api/cards", studentRoute((req) => studentProgress.getCards(req.get("x-student-key"))));
app.post("/api/cards", studentRoute((req) => studentProgress.recordCards(req.get("x-student-key"), req.body?.ops)));

// A class's join page (/c/<code>): the class's name, and — when this device
// is linked to a file of the same teacher — whose file it is.
async function classByCode(code) {
  const cls = await classes.findByCode(code);
  if (!cls) throw Object.assign(new Error("הקישור לכיתה לא תקין"), { status: 404 });
  return cls;
}

app.get("/api/class/:code", studentRoute(async (req) => {
  const cls = await classByCode(req.params.code);
  const key = req.get("x-student-key");
  return {
    class: { name: cls.name, teacherName: cls.teacherName || "", open: !!cls.open },
    me: key ? await studentProgress.classGuest(cls, key) : null,
  };
}));

app.post("/api/class/:code/join", studentRoute(async (req) => {
  const cls = await classByCode(req.params.code);
  return studentProgress.joinClass(cls, { key: req.get("x-student-key"), name: req.body?.name });
}));

// "סיימתי" on a task from the class (the student page's "הכיתה שלי").
app.post("/api/class-done", studentRoute((req) =>
  studentProgress.markClassPost(req.get("x-student-key"), String(req.body?.postId || ""), req.body?.done !== false)
));

// Teacher side: signed in (Google or email). Every file belongs to the teacher who
// opened it, so each call is scoped to the verified uid.
const studentAdmin = express.Router();
studentAdmin.use(requireAuth);

studentAdmin.get("/", studentRoute(async (req) => ({
  students: await studentProgress.listStudents(req.uid),
  storage: studentProgress.storageMode(),
  isOwner: req.isOwner,
  unclaimed: bookingsLib.getSettings().teacherPin ? await studentProgress.countUnowned() : 0,
})));

studentAdmin.post("/", studentRoute(async (req) => ({
  student: await studentProgress.createStudent({ uid: req.uid, email: req.userEmail }, pick(req.body, ["name"])),
})));

// Files opened before Google sign-in have no owner; the teacher PIN proves
// it's the site owner taking them over. A wrong PIN is a 403, not 401 — the
// teacher is still signed in.
// The weekly report — before "/:id", which would take "report" for a file id.
studentAdmin.get("/report", studentRoute(async (req) => ({
  report: await studentProgress.weeklyReport(req.uid, req.query.week),
})));

// The daily report (every student, day by day) — before "/:id" too.
studentAdmin.get("/days", studentRoute(async (req) => ({
  report: await studentProgress.daysReport(req.uid, req.query.from, req.query.to),
})));

// The class at a glance — before "/:id" too.
studentAdmin.get("/class", studentRoute(async (req) => ({
  class: await studentProgress.classView(req.uid),
})));

studentAdmin.post("/claim", studentRoute((req) => {
  if (!bookingsLib.verifyTeacherPin(req.get("x-teacher-pin"))) {
    throw Object.assign(new Error("קוד מורה שגוי"), { status: 403 });
  }
  return studentProgress.claimUnowned({ uid: req.uid, email: req.userEmail });
}));

studentAdmin.get("/:id", studentRoute(async (req) => {
  const student = await studentProgress.getStudent(req.uid, req.params.id);
  if (!student) throw Object.assign(new Error("התלמיד לא נמצא"), { status: 404 });
  return { student };
}));

studentAdmin.patch("/:id", studentRoute((req) =>
  studentProgress.updateDetails(req.uid, req.params.id, pick(req.body, ["name", "focus", "email", "blocked"]))
));

studentAdmin.delete("/:id", studentRoute(async (req) => {
  await studentProgress.deleteStudent(req.uid, req.params.id);
  return {};
}));

// The student's profile picture (avatar.js): only the teacher sets it, in
// the student's file (the user's ask, 2026-12-16). It drives the map's car
// instead of the fox; { avatar: null } brings the fox back.
studentAdmin.post("/:id/avatar", studentRoute((req) =>
  studentProgress.setAvatar(req.uid, req.params.id, req.body?.avatar)
));

studentAdmin.post("/:id/key", studentRoute((req) =>
  studentProgress.regenerateKey(req.uid, req.params.id)
));

// The parents' link: made the first time it's asked for; `renew` replaces it.
studentAdmin.post("/:id/parent-key", studentRoute(async (req) => {
  if (!PARENTS_ENABLED) throw Object.assign(new Error("הקישור להורים לא זמין כרגע"), { status: 410 });
  return studentProgress.parentLink(req.uid, req.params.id, !!req.body?.renew);
}));

studentAdmin.post("/:id/notes", studentRoute(async (req) => ({
  note: await studentProgress.addNote(req.uid, req.params.id, req.body?.text),
})));

studentAdmin.delete("/:id/notes/:noteId", studentRoute((req) =>
  studentProgress.deleteNote(req.uid, req.params.id, req.params.noteId)
));

studentAdmin.post("/:id/homework", studentRoute((req) =>
  studentProgress.addHomework(req.uid, req.params.id, req.body?.items, pick(req.body, ["dueDate", "note", "expireHours"]))
));

// "שליחה כמשימה" on a topic of the student's map (his file): the topic's
// lessons and their practice sets, as the diary sends them, open at once.
studentAdmin.post("/:id/topic-tasks", studentRoute((req) =>
  studentProgress.addTopicTasks(req.uid, req.params.id, teacherDiary.topicTasks(req.body?.area, req.body?.topicId))
));

studentAdmin.delete("/:id/homework/:homeworkId", studentRoute((req) =>
  studentProgress.deleteHomework(req.uid, req.params.id, req.params.homeworkId)
));

studentAdmin.post("/:id/tests", studentRoute((req) =>
  studentProgress.addTest(req.uid, req.params.id, pick(req.body, ["topics", "title", "dueDate", "note"]))
));

studentAdmin.delete("/:id/tests/:testId", studentRoute((req) =>
  studentProgress.deleteTest(req.uid, req.params.id, req.params.testId)
));

// { allow: true } opens the test once more; false turns the request down.
studentAdmin.post("/:id/tests/:testId/retake", studentRoute((req) =>
  studentProgress.answerRetake(req.uid, req.params.id, req.params.testId, !!req.body?.allow)
));

app.use("/api/admin/students", studentAdmin);

// Lessons the teacher creates on /my-room (the AI writes them) or copies
// from the lessons library, and edits. The list, creating, editing and
// deleting are the teacher's own; a lesson itself opens by its id for anyone
// who has it — the teacher, or a student given it as a task.
const myLessons = express.Router();
myLessons.use(requireAuth);
myLessons.get("/", studentRoute(async (req) => ({ lessons: await teacherLessons.listLessons(req.uid) })));
myLessons.post("/", studentRoute((req) => teacherLessons.createLesson(req.uid, pick(req.body, ["subject", "topic"]))));
myLessons.post("/copy", studentRoute((req) => teacherLessons.copyLesson(req.uid, pick(req.body, ["lessonId"]))));
myLessons.get("/:id", studentRoute((req) => teacherLessons.getOwnLesson(req.uid, req.params.id)));
myLessons.put("/:id", studentRoute((req) => teacherLessons.saveLesson(req.uid, req.params.id, pick(req.body, ["name", "slides", "discuss"]))));
myLessons.delete("/:id", studentRoute((req) => teacherLessons.deleteLesson(req.uid, req.params.id)));
app.use("/api/my-lessons", myLessons);

// The teacher's classes on /my-room ("הכיתות שלי"): each has a join link and
// the updates the teacher posts to it. The students in a class are the
// teacher's student files that joined it (/api/admin/students).
const myClasses = express.Router();
myClasses.use(requireAuth);
myClasses.get("/", studentRoute(async (req) => ({ classes: await classes.listClasses(req.uid) })));
myClasses.post("/", studentRoute(async (req) => ({
  class: await classes.createClass({ uid: req.uid, email: req.userEmail }, pick(req.body, ["name", "teacherName"])),
})));
myClasses.patch("/:id", studentRoute(async (req) => ({ class: await classes.updateClass(req.uid, req.params.id, pick(req.body, ["name", "open"])) })));
myClasses.post("/:id/code", studentRoute(async (req) => ({ class: await classes.newCode(req.uid, req.params.id) })));
myClasses.delete("/:id", studentRoute(async (req) => {
  await classes.deleteClass(req.uid, req.params.id);
  await studentProgress.dropClass(req.uid, req.params.id);
  return {};
}));
myClasses.post("/:id/posts", studentRoute(async (req) => ({
  class: await classes.addPost(req.uid, req.params.id, pick(req.body, ["kind", "title", "text", "dueDate", "link", "task"])),
})));
myClasses.delete("/:id/posts/:postId", studentRoute(async (req) => ({ class: await classes.deletePost(req.uid, req.params.id, req.params.postId) })));
// "הוספת תלמידים": files from the teacher's student list into the class.
myClasses.post("/:id/members", studentRoute(async (req) =>
  studentProgress.addStudentsToClass(req.uid, await classes.getOwn(req.uid, req.params.id), req.body?.ids)
));
myClasses.delete("/:id/members/:studentId", studentRoute((req) => studentProgress.leaveClass(req.uid, req.params.studentId, req.params.id)));
app.use("/api/my-classes", myClasses);

app.get("/api/lessons/custom/:id", studentRoute((req) => teacherLessons.getLesson(req.params.id)));

// The teacher's diary on /my-room ("היומן שלי"): lessons and goals for every
// day, and the lessons' tasks sent to the students, locked until their day.
// The lessons to pick from are the site's own, so anyone may list them.
app.get("/api/diary-catalog", studentRoute(async () => teacherDiary.getCatalog()));
// One lesson before it is added: where to look at it, and its exercises.
app.get("/api/diary-catalog/lesson/:id", studentRoute(async (req) => teacherDiary.lessonDetail(req.params.id)));
const myDiary = express.Router();
myDiary.use(requireAuth);
myDiary.get("/", studentRoute((req) => teacherDiary.get(req.uid)));
myDiary.patch("/", studentRoute((req) => teacherDiary.saveSettings(req.uid, pick(req.body, ["auto", "target"]))));
myDiary.put("/days/:day", studentRoute((req) => teacherDiary.saveDay(req.uid, req.params.day, pick(req.body, ["goals", "lessons"]))));
myDiary.post("/send", studentRoute((req) => teacherDiary.send(req.uid, pick(req.body, ["days", "again"]))));
app.use("/api/my-diary", myDiary);

// "נוכחות" in /my-room's "דוח הכיתה" (2026-12-23): who was absent, day by day.
const myAttendance = express.Router();
myAttendance.use(requireAuth);
myAttendance.get("/", studentRoute((req) => attendance.get(req.uid)));
myAttendance.put("/days/:day", studentRoute((req) => attendance.saveDay(req.uid, req.params.day, pick(req.body, ["absent"]))));
app.use("/api/my-attendance", myAttendance);

const rooms = new Map();

function generateCode() {
  let code;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (rooms.has(code));
  return code;
}

function scheduleTeacherGrace(code) {
  const room = getRoom(code);
  if (!room) return;
  if (room.teacherGraceTimer) clearTimeout(room.teacherGraceTimer);
  room.teacherId = null;
  room.teacherGraceTimer = setTimeout(() => {
    const r = getRoom(code);
    if (r && !r.teacherId) {
      rooms.delete(code);
      io.to(`room:${code}`).emit("room:closed", { reason: "המורה התנתק" });
    }
  }, 60000);
}

function clearTeacherGrace(room) {
  if (room?.teacherGraceTimer) {
    clearTimeout(room.teacherGraceTimer);
    room.teacherGraceTimer = null;
  }
}

function closeRoom(code, reason) {
  const room = getRoom(code);
  if (!room) return;
  clearTeacherGrace(room);
  rooms.delete(code);
  io.to(`room:${code}`).emit("room:closed", { reason });
}

function getRoom(code) {
  return rooms.get(String(code));
}

function roomSummary(room) {
  return roomsLib.roomSummary(room);
}

function emitRoom(code) {
  const room = getRoom(code);
  if (!room) return;
  io.to(`room:${code}`).emit("room:update", roomSummary(room));
}

function getRole(room, socketId) {
  return roomsLib.getRole(room, socketId);
}

function bothConnected(room) {
  return roomsLib.hasStudents(room);
}

function scorePlayer(room, socketId, role, points) {
  roomsLib.addScore(room, socketId, role, points);
}

/* ── Vocabulary bank ── */
const VOCAB = [
  { en: "apple", he: "תפוח", hint: "A red or green fruit" },
  { en: "book", he: "ספר", hint: "You read it" },
  { en: "house", he: "בית", hint: "Where you live" },
  { en: "water", he: "מים", hint: "You drink it every day" },
  { en: "friend", he: "חבר", hint: "Someone you like" },
  { en: "school", he: "בית ספר", hint: "Where students learn" },
  { en: "happy", he: "שמח", hint: "Feeling good" },
  { en: "run", he: "לרוץ", hint: "Move fast on foot" },
  { en: "blue", he: "כחול", hint: "Color of the sky" },
  { en: "cat", he: "חתול", hint: "Meow!" },
  { en: "dog", he: "כלב", hint: "Woof!" },
  { en: "eat", he: "לאכול", hint: "What you do with food" },
  { en: "sleep", he: "לישון", hint: "What you do at night" },
  { en: "big", he: "גדול", hint: "Not small" },
  { en: "small", he: "קטן", hint: "Not big" },
  { en: "learn", he: "ללמוד", hint: "What we do in class" },
  { en: "write", he: "לכתוב", hint: "Use a pen" },
  { en: "read", he: "לקרוא", hint: "Look at words in a book" },
  { en: "sun", he: "שמש", hint: "Bright in the sky" },
  { en: "rain", he: "גשם", hint: "Water from clouds" },
  { en: "family", he: "משפחה", hint: "Parents and siblings" },
  { en: "teacher", he: "מורה", hint: "Teaches students" },
  { en: "student", he: "תלמיד", hint: "Learns at school" },
  { en: "beautiful", he: "יפה", hint: "Very pretty" },
  { en: "quickly", he: "מהר", hint: "In a fast way" },
];

const SENTENCES = [
  { words: ["I", "love", "English"], he: "אני אוהב אנגלית" },
  { words: ["She", "reads", "a", "book"], he: "היא קוראת ספר" },
  { words: ["We", "go", "to", "school"], he: "אנגלית: We go to school" },
  { words: ["The", "cat", "is", "sleeping"], he: "החתול ישן" },
  { words: ["My", "friend", "is", "happy"], he: "החבר שלי שמח" },
  { words: ["It", "is", "raining", "today"], he: "יורד גשם היום" },
  { words: ["Please", "drink", "water"], he: "בבקשה שתו מים" },
  { words: ["The", "sun", "is", "big"], he: "השמש גדולה" },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom(arr, n) {
  return shuffle(arr).slice(0, n);
}

function getRoomLearningItems(room) {
  if (room.learningMaterial?.trim()) {
    const items = parseLearningContent(room.learningMaterial);
    room.learningItems = items;
    return items;
  }
  return room.learningItems || [];
}

function getRoomVocab(room) {
  const items = getRoomLearningItems(room);
  if (items.length) return items;
  return VOCAB;
}

function makeQuizQuestion(vocab, exclude = new Set()) {
  const pool = vocab.filter((v) => !exclude.has(v.en));
  if (!pool.length) return makeQuizQuestion(vocab);
  const correct = pool[Math.floor(Math.random() * pool.length)];

  if (correct.options?.length >= 2) {
    return {
      word: correct.en,
      hint: correct.hint || "",
      correct: correct.he,
      options: shuffle([...correct.options]),
      custom: true,
    };
  }

  const wrongPool = vocab.filter((v) => v.en !== correct.en);
  const wrong = pickRandom(wrongPool, Math.min(3, wrongPool.length));
  const options = shuffle([correct.he, ...wrong.map((w) => w.he)]);
  return {
    word: correct.en,
    hint: correct.hint,
    correct: correct.he,
    options,
  };
}

function makeMemoryPairs(vocab) {
  const count = Math.min(6, vocab.length);
  const items = pickRandom(vocab, count);
  const cards = [];
  items.forEach((item, i) => {
    cards.push({ id: `en-${i}`, pairId: i, text: item.en, type: "en" });
    cards.push({ id: `he-${i}`, pairId: i, text: item.he, type: "he" });
  });
  return shuffle(cards);
}

function makeHangmanWord(vocab) {
  const item = vocab[Math.floor(Math.random() * vocab.length)];
  return { word: item.en.toUpperCase(), hint: item.hint, he: item.he };
}

function makeScramble(vocab) {
  const sentences = vocab.filter((v) => String(v.en || "").includes(" "));
  if (sentences.length) {
    const s = sentences[Math.floor(Math.random() * sentences.length)];
    const words = s.en.split(/\s+/).filter(Boolean);
    return {
      words: shuffle([...words]),
      answer: words.join(" "),
      he: s.he,
    };
  }
  const s = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
  return {
    words: shuffle([...s.words]),
    answer: s.words.join(" "),
    he: s.he,
  };
}

function makeSpellingRound(vocab) {
  const item = vocab[Math.floor(Math.random() * vocab.length)];
  return { word: item.en, hint: item.hint, he: item.he };
}

function resetGameState(room, gameId) {
  const vocab = getRoomVocab(room);
  room.activeGame = gameId;
  room.gameState = { phase: "ready", round: 0 };

  if (gameId === "vocabulary-duel") {
    room.gameState = {
      phase: "playing",
      round: 1,
      maxRounds: 8,
      question: makeQuizQuestion(vocab),
      answers: {},
      roundWinner: null,
    };
  } else if (gameId === "word-memory") {
    const cards = makeMemoryPairs(vocab);
    room.gameState = {
      phase: "playing",
      cards: cards.map((c) => ({ ...c, matched: false, faceUp: false })),
      turn: "teacher",
      flipped: [],
      pairsFound: { teacher: 0, student: 0 },
    };
  } else if (gameId === "hangman") {
    const { word, hint, he } = makeHangmanWord(vocab);
    room.gameState = {
      phase: "playing",
      word,
      hint,
      he,
      guessed: [],
      wrongGuesses: 0,
      maxWrong: 7,
      won: false,
      lost: false,
    };
  } else if (gameId === "sentence-scramble") {
    const s = makeScramble(vocab);
    room.gameState = {
      phase: "playing",
      round: 1,
      maxRounds: 5,
      scrambled: s.words,
      answer: s.answer,
      he: s.he,
      submissions: {},
      submissionIds: {},
      roundWinner: null,
      roundWinnerId: null,
    };
  } else if (gameId === "spelling-bee") {
    room.gameState = {
      phase: "playing",
      round: 1,
      maxRounds: 6,
      current: makeSpellingRound(vocab),
      submissions: {},
      submissionIds: {},
      roundWinner: null,
      roundWinnerId: null,
    };
  } else if (gameId === "spot-diff") {
    room.gameState = miniGames.makeSpotDiffState(vocab);
  } else if (gameId === "word-runner") {
    room.gameState = miniGames.makeRunnerState(vocab);
  } else if (gameId === "candy-match") {
    room.gameState = miniGames.makeCandyState(vocab);
  } else if (gameId === "word-shop") {
    room.gameState = miniGames.makeShopState(vocab);
  }
}

function broadcastGame(code) {
  const room = getRoom(code);
  if (!room) return;
  io.to(`room:${code}`).emit("game:state", {
    activeGame: room.activeGame,
    state: room.gameState,
    scores: roomSummary(room).scores,
  });
}

function sendGameStateToSocket(socket, room) {
  if (!room?.activeGame || !room.gameState) return;
  socket.emit("game:state", {
    activeGame: room.activeGame,
    state: room.gameState,
    scores: roomSummary(room).scores,
  });
}

if (together.ENABLED) together.mount(io);
liveLessons.mount(io);
duelOnline.mount(io, { identity: studentProgress.duelIdentity, classmate: studentProgress.duelClassmate });

io.on("connection", (socket) => {
  socket.data.roomCode = null;
  socket.data.role = null;

  socket.on("teacher:subscribe", ({ pin }, cb) => {
    if (!bookingsLib.verifyTeacherPin(pin)) {
      return cb?.({ ok: false, error: "קוד מורה שגוי" });
    }
    socket.join("teacher-dashboard");
    socket.data.teacherAuthed = true;
    cb?.({ ok: true, bookings: bookingsLib.getTeacherBookings() });
  });

  socket.on("room:create", ({ name, learningMaterial }, cb) => {
    const code = generateCode();
    const teacherToken = crypto.randomBytes(16).toString("hex");
    const room = roomsLib.createRoom(code, socket.id, name, teacherToken);

    const text = String(learningMaterial || "").trim();
    if (text) {
      const { items, normalized } = normalizeLearningContent(text);
      if (items.length) {
        room.learningMaterial = normalized;
        room.learningItems = items;
      }
    }

    rooms.set(code, room);
    socket.data.roomCode = code;
    socket.data.role = "teacher";
    socket.join(`room:${code}`);
    cb?.({ ok: true, teacherToken, ...roomSummary(room), role: "teacher" });
  });

  socket.on("room:host-rejoin", ({ code, token }, cb) => {
    const room = getRoom(code);
    if (!room || room.teacherToken !== token) {
      return cb?.({ ok: false, error: "חדר לא נמצא — פתחו חדר חדש מהדף הראשי" });
    }
    clearTeacherGrace(room);
    room.teacherId = socket.id;
    room.managerId = socket.id;
    socket.data.roomCode = code;
    socket.data.role = "teacher";
    socket.join(`room:${code}`);
    cb?.({
      ok: true,
      ...roomSummary(room),
      role: "teacher",
      gameState: room.activeGame ? room.gameState : null,
    });
    emitRoom(code);
  });

  socket.on("room:leave-teacher", (_payload, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (room && socket.data.role === "teacher") {
      closeRoom(code, "החדר נסגר");
    }
    socket.data.roomCode = null;
    socket.data.role = null;
    cb?.({ ok: true });
  });

  socket.on("room:join", ({ code, name }, cb) => {
    const room = getRoom(code);
    if (!room) return cb?.({ ok: false, error: "חדר לא נמצא. בדקו את הקוד." });
    if (room.students.has(socket.id)) {
      return cb?.({ ok: false, error: "כבר מחובר/ת לחדר זה." });
    }
    const studentName = (name || "תלמיד").trim().slice(0, 24);
    if (Array.from(room.students.values()).some((s) => s.name === studentName)) {
      return cb?.({ ok: false, error: "השם תפוס — בחרו שם אחר." });
    }
    if (room.students.size >= 30) {
      return cb?.({ ok: false, error: "החדר מלא (30 תלמידים)." });
    }

    room.students.set(socket.id, { name: studentName, score: 0, suspended: false });
    socket.data.roomCode = code;
    socket.data.role = "student";
    socket.data.playerId = socket.id;
    socket.join(`room:${code}`);

    cb?.({
      ok: true,
      ...roomSummary(room),
      role: "student",
      playerId: socket.id,
      gameState: room.activeGame ? room.gameState : null,
    });
    emitRoom(code);
    sendGameStateToSocket(socket, room);
    io.to(`room:${code}`).emit("room:student-joined", { name: studentName, id: socket.id });
  });

  socket.on("game:start", async ({ gameId, idToken }, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (!room || !roomsLib.isManager(room, socket.id)) {
      return cb?.({ ok: false, error: "רק המורה יכול להתחיל משחק" });
    }
    if (premiumLib.isPremiumGame(gameId)) {
      const decoded = idToken ? await verifyIdToken(idToken) : null;
      const premium = decoded ? await premiumLib.getStatus(decoded.uid) : { isPremium: false };
      if (!premium.isPremium) {
        return cb?.({ ok: false, error: "משחק פרימיום — נדרש מנוי פעיל" });
      }
    }
    const items = getRoomLearningItems(room);
    if (items.length) {
      const allowed = compatibleRoomGames(items);
      if (!allowed.includes(gameId)) {
        return cb?.({ ok: false, error: "משחק זה לא מתאים לחומר הלימודי שהוגדר" });
      }
    }
    resetGameState(room, gameId);
    room.scores = { teacher: 0 };
    room.students.forEach((s) => {
      s.score = 0;
    });
    cb?.({ ok: true });
    broadcastGame(code);
  });

  socket.on("game:action", (payload, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (!room || !room.activeGame) return cb?.({ ok: false });

    const role = getRole(room, socket.id);
    if (!role) return cb?.({ ok: false });
    if (role === "student" && roomsLib.isSuspended(room, socket.id)) {
      return cb?.({ ok: false, error: "הושהיתם על ידי המורה" });
    }
    if (role === "student" && room.studentsCanPlay !== true) {
      return cb?.({ ok: false, error: "מצב צפייה — רק המורה משחק" });
    }

    const { action, data } = payload;
    const state = room.gameState;

    if (room.activeGame === "vocabulary-duel" && action === "answer") {
      const pk = roomsLib.playerKey(room, socket.id, role);
      if (state.answers[pk] || state.phase !== "playing") return cb?.({ ok: false });
      state.answers[pk] = data.answer;
      const correct = data.answer === state.question.correct;
      if (correct) scorePlayer(room, socket.id, role, 10);
      broadcastGame(code);
      emitRoom(code);
      return cb?.({ ok: true, correct });
    }

    if (room.activeGame === "vocabulary-duel" && action === "next-round") {
      if (socket.data.role !== "teacher") return cb?.({ ok: false });
      const vocab = getRoomVocab(room);
      if (state.round >= state.maxRounds) {
        state.phase = "finished";
        broadcastGame(code);
        return cb?.({ ok: true });
      }
      state.round++;
      state.question = makeQuizQuestion(vocab);
      state.answers = {};
      state.roundWinner = null;
      state.phase = "playing";
      broadcastGame(code);
      return cb?.({ ok: true });
    }

    if (room.activeGame === "word-memory" && action === "flip") {
      if (state.phase !== "playing") return cb?.({ ok: false });
      if (role === "student" && room.studentsCanPlay !== true) {
        return cb?.({ ok: false, error: "מצב צפייה — רק המורה משחק" });
      }
      const activeTurn = room.studentsCanPlay === true ? state.turn : "teacher";
      if (activeTurn !== role) return cb?.({ ok: false });
      const cardId = data.cardId;
      const card = state.cards.find((c) => c.id === cardId);
      if (!card || card.matched || card.faceUp) return cb?.({ ok: false });

      card.faceUp = true;
      state.flipped.push(cardId);

      if (state.flipped.length === 2) {
        const [a, b] = state.flipped.map((id) => state.cards.find((c) => c.id === id));
        if (a.pairId === b.pairId) {
          a.matched = true;
          b.matched = true;
          state.pairsFound[role]++;
          scorePlayer(room, socket.id, role, 15);
          state.flipped = [];
          if (state.cards.every((c) => c.matched)) {
            state.phase = "finished";
            const t = state.pairsFound.teacher;
            const s = state.pairsFound.student;
            state.winner = t > s ? "teacher" : s > t ? "student" : "tie";
          }
        } else {
          state.phase = "checking";
          setTimeout(() => {
            a.faceUp = false;
            b.faceUp = false;
            state.flipped = [];
            state.turn = room.studentsCanPlay === true ? (state.turn === "teacher" ? "student" : "teacher") : "teacher";
            state.phase = "playing";
            broadcastGame(code);
          }, 900);
        }
      }
      broadcastGame(code);
      return cb?.({ ok: true });
    }

    if (room.activeGame === "hangman" && action === "guess") {
      if (state.won || state.lost) return cb?.({ ok: false });
      const letter = (data.letter || "").toUpperCase();
      if (!letter || letter.length !== 1 || state.guessed.includes(letter)) {
        return cb?.({ ok: false });
      }
      state.guessed.push(letter);
      if (!state.word.includes(letter)) {
        state.wrongGuesses++;
        if (state.wrongGuesses >= state.maxWrong) {
          state.lost = true;
          state.phase = "finished";
        }
      } else {
        const allFound = [...state.word.replace(/ /g, "")].every(
          (ch) => state.guessed.includes(ch)
        );
        if (allFound) {
          state.won = true;
          state.phase = "finished";
          scorePlayer(room, room.teacherId, "teacher", 20);
          room.students.forEach((_s, sid) => scorePlayer(room, sid, "student", 20));
        }
      }
      broadcastGame(code);
      return cb?.({ ok: true });
    }

    if (room.activeGame === "hangman" && action === "new-word") {
      if (socket.data.role !== "teacher") return cb?.({ ok: false });
      const vocab = getRoomVocab(room);
      const { word, hint, he } = makeHangmanWord(vocab);
      Object.assign(state, {
        word,
        hint,
        he,
        guessed: [],
        wrongGuesses: 0,
        won: false,
        lost: false,
        phase: "playing",
      });
      broadcastGame(code);
      return cb?.({ ok: true });
    }

    if (room.activeGame === "sentence-scramble" && action === "submit") {
      if (state.submissions[role]) return cb?.({ ok: false });
      const attempt = (data.sentence || "").trim();
      state.submissionIds = state.submissionIds || {};
      state.submissionIds[role] = socket.id;
      state.submissions[role] = attempt;
      const correct = attempt.toLowerCase() === state.answer.toLowerCase();
      if (correct) {
        scorePlayer(room, socket.id, role, 12);
        state.roundWinner = role;
        state.roundWinnerId = socket.id;
        state.phase = "round-end";
        broadcastGame(code);
        return cb?.({ ok: true, correct: true });
      }
      const other = role === "teacher" ? "student" : "teacher";
      if (state.submissions[other] !== undefined) {
        const tOk = state.submissions.teacher.toLowerCase() === state.answer.toLowerCase();
        const sOk = state.submissions.student.toLowerCase() === state.answer.toLowerCase();
        if (tOk && !sOk) {
          state.roundWinner = "teacher";
          state.roundWinnerId = state.submissionIds.teacher || room.teacherId;
        } else if (sOk && !tOk) {
          state.roundWinner = "student";
          state.roundWinnerId = state.submissionIds.student || null;
        } else if (tOk && sOk) state.roundWinner = "tie";
        else state.roundWinner = "none";
        state.phase = "round-end";
      }
      broadcastGame(code);
      return cb?.({ ok: true, correct: false });
    }

    if (room.activeGame === "sentence-scramble" && action === "next-round") {
      if (socket.data.role !== "teacher") return cb?.({ ok: false });
      const vocab = getRoomVocab(room);
      if (state.round >= state.maxRounds) {
        state.phase = "finished";
        broadcastGame(code);
        return cb?.({ ok: true });
      }
      const s = makeScramble(vocab);
      state.round++;
      state.scrambled = s.words;
      state.answer = s.answer;
      state.he = s.he;
      state.submissions = {};
      state.submissionIds = {};
      state.roundWinner = null;
      state.roundWinnerId = null;
      state.phase = "playing";
      broadcastGame(code);
      return cb?.({ ok: true });
    }

    if (room.activeGame === "spelling-bee" && action === "submit") {
      if (state.submissions[role]) return cb?.({ ok: false });
      const attempt = (data.spelling || "").trim().toLowerCase();
      state.submissionIds = state.submissionIds || {};
      state.submissionIds[role] = socket.id;
      state.submissions[role] = attempt;
      const correct = attempt === state.current.word.toLowerCase();
      if (correct) {
        scorePlayer(room, socket.id, role, 10);
        state.roundWinner = role;
        state.roundWinnerId = socket.id;
        state.phase = "round-end";
        broadcastGame(code);
        return cb?.({ ok: true, correct: true });
      }
      const other = role === "teacher" ? "student" : "teacher";
      if (state.submissions[other] !== undefined) {
        const tOk = state.submissions.teacher === state.current.word.toLowerCase();
        const sOk = state.submissions.student === state.current.word.toLowerCase();
        if (tOk && !sOk) {
          state.roundWinner = "teacher";
          state.roundWinnerId = state.submissionIds.teacher || room.teacherId;
        } else if (sOk && !tOk) {
          state.roundWinner = "student";
          state.roundWinnerId = state.submissionIds.student || null;
        } else if (tOk && sOk) state.roundWinner = "tie";
        else state.roundWinner = "none";
        state.phase = "round-end";
      }
      broadcastGame(code);
      return cb?.({ ok: true, correct: false });
    }

    if (room.activeGame === "spelling-bee" && action === "next-round") {
      if (socket.data.role !== "teacher") return cb?.({ ok: false });
      const vocab = getRoomVocab(room);
      if (state.round >= state.maxRounds) {
        state.phase = "finished";
        broadcastGame(code);
        return cb?.({ ok: true });
      }
      state.round++;
      state.current = makeSpellingRound(vocab);
      state.submissions = {};
      state.submissionIds = {};
      state.roundWinner = null;
      state.roundWinnerId = null;
      state.phase = "playing";
      broadcastGame(code);
      return cb?.({ ok: true });
    }

    const addScoreFn = (r, pts) => {
      const sid = r === "teacher" ? room.teacherId : socket.id;
      scorePlayer(room, sid, r, pts);
    };
    let miniResult = null;

    const teacherOnly = room.studentsCanPlay !== true;
    const vocab = getRoomVocab(room);

    if (room.activeGame === "spot-diff") {
      miniResult = miniGames.handleSpotDiff(state, role, action, data, addScoreFn, vocab, teacherOnly);
      if (action === "next-round" && socket.data.role !== "teacher") return cb?.({ ok: false });
    } else if (room.activeGame === "word-runner") {
      miniResult = miniGames.handleRunner(state, role, action, data, addScoreFn, vocab, teacherOnly);
      if (action === "next-round" && socket.data.role !== "teacher") return cb?.({ ok: false });
    } else if (room.activeGame === "candy-match") {
      miniResult = miniGames.handleCandy(state, role, action, data, addScoreFn, vocab, teacherOnly);
    } else if (room.activeGame === "word-shop") {
      miniResult = miniGames.handleShop(state, role, action, data, addScoreFn, vocab, teacherOnly);
      if (action === "next-round" && socket.data.role !== "teacher") return cb?.({ ok: false });
    }

    if (miniResult) {
      if (state.phase === "finished" && room.activeGame === "candy-match") {
        const t = room.scores.teacher;
        const s = room.scores.student;
        state.winner = t > s ? "teacher" : s > t ? "student" : "tie";
      }
      broadcastGame(code);
      return cb?.(miniResult);
    }

    if (action === "leave-game") {
      room.activeGame = null;
      room.gameState = {};
      emitRoom(code);
      io.to(`room:${code}`).emit("game:left");
      return cb?.({ ok: true });
    }

    cb?.({ ok: false });
  });

  socket.on("room:chat", ({ emoji }, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (!room) return cb?.({ ok: false });

    const role = getRole(room, socket.id);
    if (!role) return cb?.({ ok: false });
    if (role === "student" && roomsLib.isSuspended(room, socket.id)) {
      return cb?.({ ok: false, error: "הושהיתם" });
    }
    if (role === "student" && room.enableReactions === false) {
      return cb?.({ ok: false, error: "תגובות כבויות בחדר זה" });
    }

    const allowed = ["😀", "👍", "🎉", "❤️", "😂", "🔥", "👏", "🤔", "😮", "🙌", "💪", "⭐"];
    const e = String(emoji || "").trim();
    if (!allowed.includes(e)) return cb?.({ ok: false });

    const fromName =
      role === "teacher" ? room.teacherName || "מורה" : room.students.get(socket.id)?.name || "תלמיד";
    const msg = roomsLib.addChatMessage(room, {
      fromId: socket.id,
      fromName,
      role,
      emoji: e,
    });
    if (room.enableChat !== false) {
      io.to(`room:${code}`).emit("room:chat", msg);
    } else {
      if (room.teacherId) io.to(room.teacherId).emit("room:chat", msg);
      if (role === "student") io.to(socket.id).emit("room:chat", msg);
    }
    cb?.({ ok: true });
  });

  socket.on("room:kick", ({ studentId }, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (!room || socket.data.role !== "teacher") return cb?.({ ok: false, error: "אין הרשאה" });
    if (!studentId || !room.students.has(studentId)) return cb?.({ ok: false, error: "תלמיד לא נמצא" });

    const student = room.students.get(studentId);
    room.students.delete(studentId);
    io.to(studentId).emit("room:kicked", { reason: "הוצאתם מהחדר על ידי המורה" });
    const kickedSocket = io.sockets.sockets.get(studentId);
    if (kickedSocket) {
      kickedSocket.leave(`room:${code}`);
      kickedSocket.data.roomCode = null;
      kickedSocket.data.role = null;
    }
    if (room.students.size === 0) {
      room.activeGame = null;
      room.gameState = {};
      io.to(`room:${code}`).emit("game:left");
    }
    emitRoom(code);
    io.to(`room:${code}`).emit("room:student-left", { name: student?.name || "תלמיד", id: studentId });
    cb?.({ ok: true });
  });

  socket.on("room:suspend", ({ studentId, suspend }, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (!room || socket.data.role !== "teacher") return cb?.({ ok: false, error: "אין הרשאה" });
    const student = room.students.get(studentId);
    if (!student) return cb?.({ ok: false, error: "תלמיד לא נמצא" });

    student.suspended = suspend !== false;
    io.to(studentId).emit("room:suspended", { suspended: student.suspended });
    emitRoom(code);
    cb?.({ ok: true, suspended: student.suspended });
  });

  socket.on("room:update-settings", (payload, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (!room || !roomsLib.isManager(room, socket.id)) {
      return cb?.({ ok: false, error: "אין הרשאה" });
    }
    if (typeof payload.showParticipantsToGuests === "boolean") {
      room.showParticipantsToGuests = payload.showParticipantsToGuests;
    }
    if (typeof payload.enableReactions === "boolean") {
      room.enableReactions = payload.enableReactions;
    }
    if (typeof payload.enableChat === "boolean") {
      room.enableChat = payload.enableChat;
    }
    if (typeof payload.enableGameSound === "boolean") {
      room.enableGameSound = payload.enableGameSound;
    }
    if ("studentsCanPlay" in payload) {
      room.studentsCanPlay = payload.studentsCanPlay === true;
      if (room.studentsCanPlay !== true && room.gameState?.turn) {
        room.gameState.turn = "teacher";
      }
    }
    emitRoom(code);
    if (room.studentsCanPlay !== true && room.activeGame) {
      broadcastGame(code);
    }
    cb?.({
      ok: true,
      showParticipantsToGuests: room.showParticipantsToGuests !== false,
      enableReactions: room.enableReactions !== false,
      enableChat: room.enableChat !== false,
      enableGameSound: room.enableGameSound !== false,
      studentsCanPlay: room.studentsCanPlay === true,
    });
  });

  socket.on("room:update-learning-material", ({ content }, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (!room || !roomsLib.isManager(room, socket.id)) {
      return cb?.({ ok: false, error: "אין הרשאה" });
    }

    const text = String(content || "").trim();
    if (!text) {
      room.learningMaterial = "";
      room.learningItems = [];
      emitRoom(code);
      return cb?.({
        ok: true,
        learningMaterial: "",
        learningItemCount: 0,
        compatibleGames: compatibleRoomGames([]),
      });
    }

    const { items, normalized } = normalizeLearningContent(text);
    if (!items.length) {
      return cb?.({
        ok: false,
        error: "לא הצלחנו לזהות פריטים — נסו להדביק זוגות מילים, למשל: apple=תפוח",
      });
    }

    room.learningMaterial = normalized;
    room.learningItems = items;
    emitRoom(code);
    cb?.({
      ok: true,
      learningMaterial: room.learningMaterial,
      learningItemCount: items.length,
      compatibleGames: compatibleRoomGames(items),
    });
  });

  socket.on("room:transfer-manager", ({ targetId }, cb) => {
    const code = socket.data.roomCode;
    const room = getRoom(code);
    if (!room || !roomsLib.isManager(room, socket.id)) {
      return cb?.({ ok: false, error: "רק מנהל/ת החדר יכול/ה להעביר ניהול" });
    }
    if (!targetId || targetId === socket.id || !room.students.has(targetId)) {
      return cb?.({ ok: false, error: "משתתף/ת לא נמצא/ה" });
    }

    const newManagerSocket = io.sockets.sockets.get(targetId);
    if (!newManagerSocket) {
      return cb?.({ ok: false, error: "המשתתף/ת לא מחובר/ת" });
    }

    const oldManagerId = socket.id;
    const newTeacherToken = crypto.randomBytes(16).toString("hex");

    room.students.delete(targetId);
    room.teacherId = targetId;
    room.managerId = targetId;
    room.teacherToken = newTeacherToken;

    newManagerSocket.data.role = "teacher";
    newManagerSocket.data.roomCode = code;
    delete newManagerSocket.data.playerId;

    socket.data.role = null;
    socket.data.roomCode = null;
    socket.leave(`room:${code}`);

    newManagerSocket.emit("room:manager-transferred", {
      demoted: false,
      role: "teacher",
      teacherToken: newTeacherToken,
      code,
      message: "קיבלת/י את ניהול החדר!",
    });

    socket.emit("room:manager-transferred", {
      demoted: true,
      code,
      message: "העברת את ניהול החדר. אפשר להצטרף מחדש כמשתתף/ת.",
    });

    emitRoom(code);
    cb?.({ ok: true });
  });

  socket.on("disconnect", () => {
    const code = socket.data.roomCode;
    if (!code) return;
    const room = getRoom(code);
    if (!room) return;

    const role = getRole(room, socket.id);
    if (role === "teacher") {
      scheduleTeacherGrace(code);
    } else if (role === "student") {
      const student = room.students.get(socket.id);
      room.students.delete(socket.id);
      if (room.students.size === 0) {
        room.activeGame = null;
        room.gameState = {};
      }
      io.to(`room:${code}`).emit("room:student-left", {
        name: student?.name || "תלמיד",
        id: socket.id,
      });
      emitRoom(code);
    }
  });
});

const PORT = process.env.PORT || 3456;
server.listen(PORT, () => {
  console.log(`Pleyi → http://localhost:${PORT}`);
  studentProgress
    .unblockAllOnce()
    .then((n) => n && console.log(`Student logins turned back on: ${n}`))
    .catch((err) => console.error("Turning student logins back on failed:", err.message));
});
