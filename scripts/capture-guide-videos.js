/* Records the explanation videos ("סרטוני הסבר") of the site's panels: the
   real local site on a phone screen, a finger that shows where to tap, the
   part being explained lit (like the fox's guide), and the fox's caption in
   short Hebrew lines. No voice (Hebrew speech sounds bad), no sound.

   Run with the server up (npm start):
     node scripts/capture-guide-videos.js            all the videos
     node scripts/capture-guide-videos.js library    only these ones

   Writes public/videos/guides/<id>.mp4 and <id>.jpg (the still shown before
   it plays). After a new recording, bump the video's `v` in VIDEOS in
   public/js/site-fox.js — that table is also where a page gets its video.

   Uses the installed Chrome over the DevTools protocol and ffmpeg. */

const { spawn, spawnSync } = require("child_process");
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const WebSocket = require("ws");

// GV_HOST=http://localhost:3457 to record from another local server.
const HOST = process.env.GV_HOST || "http://localhost:3456";
const OUT = path.join(__dirname, "..", "public", "videos", "guides");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
// A phone screen, 9:16.
const W = 412;
const H = 732;
const DPR = 2;
const FPS = 30;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getJSON(url) {
  return new Promise((resolve, reject) =>
    http
      .get(url, (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => resolve(JSON.parse(body)));
      })
      .on("error", reject)
  );
}

/* ── What the page gets before it loads ──
   No cookie bar, no greeting, no guide, the site in Hebrew, no corner fox
   (the fox is in the caption). window.__gv draws the video's layer: the lit
   part, the caption, the finger, the opening and closing cards. The layer
   hangs on <html>, not <body> (every child of <body> is moved by the
   background, styles.css). */
const PRELOAD = `
try {
  localStorage.setItem("gameclass-cookies-v1", "accepted");
  localStorage.setItem("pleyi-fox-greeted", "1");
  localStorage.setItem("pleyi-owl-greeted", "1");
  localStorage.setItem("pleyi-tour-off", "1");
  localStorage.setItem("pleyi-lang", "he");
} catch (e) {}
(function () {
  const CSS = \`
  .site-fox-dock, .site-fox-bubble, .cookie-banner, #cookieBanner { display: none !important; }
  .gv-layer { position: fixed !important; inset: 0; z-index: 2147483000 !important; pointer-events: none;
    font-family: var(--font-sans, "Heebo", system-ui, sans-serif); direction: rtl; color: #000; }
  .gv-hole { position: absolute; border-radius: 16px; opacity: 0;
    box-shadow: 0 0 0 3px #ffe066, 0 0 22px 8px rgba(255, 224, 102, 0.55), 0 0 0 200vmax rgba(0, 0, 0, 0.5);
    transition: opacity 0.35s ease; }
  .gv-hole.is-on { opacity: 1; }
  .gv-card { position: absolute; left: 12px; right: 12px; box-sizing: border-box;
    display: grid; grid-template-columns: 58px 1fr; gap: 2px 12px; align-items: center;
    padding: 14px 16px; background: #eaf5ff; border: 3px solid #000; border-radius: 20px;
    box-shadow: 5px 6px 0 #000; opacity: 0; translate: 0 14px;
    transition: opacity 0.3s ease, translate 0.3s ease, top 0.4s ease; }
  .gv-card.is-on { opacity: 1; translate: 0 0; }
  .gv-card.is-pop { animation: gv-pop 0.35s ease; }
  @keyframes gv-pop { 40% { scale: 1.04; } }
  .gv-fox { grid-row: span 2; width: 58px; }
  .gv-fox svg { display: block; width: 100%; height: auto; }
  .gv-title { margin: 0; font-size: 22px; font-weight: 900; line-height: 1.25; }
  .gv-key { padding: 0 0.2em; border-radius: 6px; background: color-mix(in srgb, #00e5cc 45%, #fff); }
  .gv-text { margin: 0; font-size: 19px; font-weight: 700; line-height: 1.4; }
  .gv-text span { display: block; }
  .gv-finger { position: absolute; width: 38px; height: 38px; margin: -19px 0 0 -19px; border-radius: 50%;
    background: rgba(255, 255, 255, 0.6); border: 3px solid #000; box-shadow: 2px 3px 0 #000; opacity: 0;
    transition: left 0.7s cubic-bezier(0.4, 0, 0.2, 1), top 0.7s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease, scale 0.12s ease, background 0.12s ease; }
  .gv-finger.is-on { opacity: 1; }
  .gv-finger.is-down { scale: 0.72; background: rgba(0, 229, 204, 0.85); }
  .gv-ring { position: absolute; width: 38px; height: 38px; margin: -19px 0 0 -19px; border-radius: 50%;
    border: 4px solid #00e5cc; animation: gv-ring 0.6s ease-out forwards; }
  @keyframes gv-ring { from { scale: 0.6; opacity: 1; } to { scale: 2.4; opacity: 0; } }
  .gv-cover { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px;
    background: #2ee6d0; opacity: 1; transition: opacity 0.45s ease; }
  .gv-cover.is-out { opacity: 0; }
  .gv-cover-card { width: 100%; box-sizing: border-box; padding: 26px 20px 30px; text-align: center;
    background: #eaf5ff; border: 3px solid #000; border-radius: 26px; box-shadow: 7px 8px 0 #000; }
  .gv-cover-fox { width: 120px; margin: 0 auto 10px; }
  .gv-cover-fox svg { display: block; width: 100%; height: auto; }
  .gv-cover-key { display: inline-block; margin: 0 0 12px; font-size: 22px; font-weight: 900; }
  .gv-cover-title { margin: 0; font-size: 38px; font-weight: 900; line-height: 1.15; }
  .gv-cover-sub { margin: 12px 0 0; font-size: 21px; font-weight: 700; line-height: 1.4; }
  \`;
  function fox() {
    try { return window.PleyiFox ? window.PleyiFox.svg : ""; } catch (e) { return ""; }
  }
  function visible(el) {
    if (!el || el.closest("[hidden], .hidden")) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.opacity !== "0";
  }
  // spec: a selector, or { css, text, within } — the first one on screen
  // whose text has it, inside the first "within" (another spec) on screen.
  function find(spec) {
    const css = typeof spec === "string" ? spec : spec.css;
    const text = typeof spec === "string" ? "" : spec.text || "";
    const root = spec.within ? find(spec.within) : document;
    if (!root) return null;
    return [...root.querySelectorAll(css)].find(
      (el) => visible(el) && (!text || el.textContent.replace(/\\s+/g, " ").includes(text))
    ) || null;
  }
  // lit: the part shown lit; aim: where the finger goes (the caption keeps off both).
  let layer, hole, card, finger, lit = null, aim = null;
  function setup() {
    if (layer) return;
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.append(style);
    layer = document.createElement("div");
    layer.className = "gv-layer";
    layer.innerHTML = '<div class="gv-hole"></div><div class="gv-card"><span class="gv-fox"></span><p class="gv-title"><span class="gv-key"></span></p><p class="gv-text"></p></div><div class="gv-finger"></div>';
    document.documentElement.append(layer);
    hole = layer.querySelector(".gv-hole");
    card = layer.querySelector(".gv-card");
    finger = layer.querySelector(".gv-finger");
    card.addEventListener("animationend", () => card.classList.remove("is-pop"));
    requestAnimationFrame(follow);
  }
  // The lit box and the caption follow the page as it scrolls.
  function follow() {
    const vh = innerHeight;
    if (lit && lit.isConnected) {
      const r = lit.getBoundingClientRect();
      const pad = 6;
      const l = Math.max(4, r.left - pad), t = Math.max(4, r.top - pad);
      const rr = Math.min(innerWidth - 4, r.right + pad), b = Math.min(vh - 4, r.bottom + pad);
      Object.assign(hole.style, { left: l + "px", top: t + "px", width: Math.max(0, rr - l) + "px", height: Math.max(0, b - t) + "px" });
    }
    const keep = [lit, aim].filter((el) => el && el.isConnected).map((el) => el.getBoundingClientRect());
    if (card.classList.contains("is-on")) {
      const ch = card.offsetHeight;
      const top = Math.min(...keep.map((r) => r.top - 6), vh);
      const bottom = Math.max(...keep.map((r) => r.bottom + 6), 0);
      // At the bottom; over what is shown when that is low, or under it.
      let y = vh - ch - 16;
      if (keep.length && bottom > y - 12) y = top > ch + 28 ? Math.max(12, top - ch - 18) : (bottom + ch + 30 < vh ? bottom + 18 : 12);
      card.style.top = y + "px";
    }
    requestAnimationFrame(follow);
  }
  window.__gv = {
    find: (spec) => !!find(spec),
    visible: (spec) => !!find(spec),
    center(spec) {
      const el = find(spec);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, r.top, r.bottom];
    },
    scroll(spec, block) {
      const el = find(spec);
      if (!el) return false;
      el.scrollIntoView({ behavior: "smooth", block: block || "center" });
      return true;
    },
    click(spec) {
      const el = find(spec);
      if (el) el.click();
      return !!el;
    },
    say(title, lines) {
      setup();
      card.querySelector(".gv-fox").innerHTML = fox();
      card.querySelector(".gv-key").textContent = title;
      const text = card.querySelector(".gv-text");
      text.replaceChildren(...[].concat(lines || []).map((line) => {
        const s = document.createElement("span");
        s.textContent = line;
        return s;
      }));
      const was = card.classList.contains("is-on");
      card.classList.add("is-on");
      if (was) { card.classList.remove("is-pop"); void card.offsetWidth; card.classList.add("is-pop"); }
    },
    quiet() { setup(); card.classList.remove("is-on"); },
    spot(spec) {
      setup();
      lit = spec ? find(spec) : null;
      aim = null;
      hole.classList.toggle("is-on", !!lit);
      return !!lit;
    },
    aim(spec) { aim = spec ? find(spec) : null; },
    finger(x, y) {
      setup();
      finger.style.left = x + "px";
      finger.style.top = y + "px";
      finger.classList.add("is-on");
    },
    jump(x, y) {
      setup();
      finger.style.transition = "none";
      finger.style.left = x + "px";
      finger.style.top = y + "px";
      void finger.offsetWidth;
      finger.style.transition = "";
    },
    down(on) {
      if (!finger) return;
      finger.classList.toggle("is-down", on);
      if (!on) {
        const ring = document.createElement("div");
        ring.className = "gv-ring";
        ring.style.left = finger.style.left;
        ring.style.top = finger.style.top;
        layer.append(ring);
        setTimeout(() => ring.remove(), 700);
      }
    },
    hideFinger() { if (finger) finger.classList.remove("is-on"); },
    cover(key, title, sub) {
      setup();
      layer.querySelector(".gv-cover")?.remove();
      const el = document.createElement("div");
      el.className = "gv-cover";
      el.innerHTML = '<div class="gv-cover-card"><div class="gv-cover-fox"></div><p class="gv-cover-key gv-key"></p><p class="gv-cover-title"></p><p class="gv-cover-sub"></p></div>';
      el.querySelector(".gv-cover-fox").innerHTML = fox();
      el.querySelector(".gv-cover-key").textContent = key;
      el.querySelector(".gv-cover-title").textContent = title;
      el.querySelector(".gv-cover-sub").textContent = sub || "";
      layer.append(el);
    },
    uncover() {
      const el = layer && layer.querySelector(".gv-cover");
      if (!el) return;
      el.classList.add("is-out");
      setTimeout(() => el.remove(), 500);
    },
  };
  // The finger starts under the caption, in the middle.
  document.addEventListener("DOMContentLoaded", () => { setup(); window.__gv.jump(innerWidth / 2, innerHeight - 140); });
})();
`;

/* ── The videos ──
   Each one: the page it starts on, what must be on screen before it starts,
   and the steps. v.say(title, lines) puts up the caption and waits long
   enough to read it; v.tap(spec) moves the finger there and taps (a real
   click); v.spot(spec) lights a part; v.scroll(spec) brings it to the
   middle. A spec is a selector, or { css, text }. */

// The exercise the "exercise" video does: multiple choice, one round long
// (so it is done — coloured, with a star — after that round).
const EXERCISE = { topic: "greetings", id: "greetings-polite", title: "תודה, בבקשה, סליחה" };
const EXERCISE_STICKER = `.eng-stk-link[href="#${EXERCISE.topic}/${EXERCISE.id}"]`;

// The answer button of the question on screen: the right one, or a wrong
// one (found by its sentence in the exercise's data, ENGLISH_TOPICS).
async function answerSpec(v, right) {
  const answer = await v.js(`(() => {
    const ex = (window.ENGLISH_TOPICS || []).find((t) => t.id === ${JSON.stringify(EXERCISE.topic)})?.exercises.find((e) => e.id === ${JSON.stringify(EXERCISE.id)});
    const norm = (s) => String(s || "").replace(/___/g, "").replace(/[\\s\\u00a0]+/g, "");
    const shown = norm(document.querySelector(".eng-exercise-view #engSentence")?.textContent);
    return ex?.questions.find((q) => norm(q.text) === shown)?.answer ?? null;
  })()`);
  if (answer == null) throw new Error(`exercise: no answer found for the question on screen`);
  const option = `[data-option=${JSON.stringify(answer)}]`;
  return `.eng-exercise-view .js-answer${right ? option : `:not(${option})`}`;
}

const VIDEOS = {
  library: {
    title: "ספריית השיעורים",
    sub: "איך מוצאים שיעור ומציגים אותו",
    url: "/services/ready-lessons",
    ready: ".svc-lesson-card[data-lesson] .js-lesson-open",
    async play(v) {
      await v.say("שיעורים", ["כאן כל השיעורים", "מוכנים להצגה בכיתה"]);
      await v.scroll("#lessonFilters");
      await v.spot("#lessonFilters");
      await v.say("סינון", ["בוחרים מקצוע, כיתה ונושא", "ורואים רק את מה שצריך"]);
      await v.spot(null);
      await v.tap("#filterSubjectTrigger");
      await v.hold(900);
      await v.tap({ css: "#filterSubjectMenu [data-subject]", text: "מדעים" }, { say: ["מקצוע", "לוחצים על המקצוע שרוצים"] });
      await v.hold(1200);
      await v.scroll(".svc-lesson-card[data-lesson]");
      await v.spot(".svc-lesson-card[data-lesson]");
      await v.say("שיעור", "כל כרטיס הוא שיעור");
      await v.spot(null);
      await v.tap(".svc-lesson-card[data-lesson] .svc-lesson-info-toggle", { say: ["הכפתור i", "הכרטיס מתהפך ומראה על מה השיעור"] });
      await v.hold(2200);
      await v.tap(".svc-lesson-card[data-lesson] .svc-lesson-more", { say: ["עוד", "כאן יש עוד אפשרויות"] });
      await v.waitFor("#lessonInfoOpenBtn");
      await v.hold(1200);
      await v.spot("#lessonInfoShareBtn");
      await v.say("שיתוף", "שולחים את השיעור לתלמידים");
      await v.spot("#lessonInfoFavBtn");
      await v.say("שמירה", "שומרים את השיעור לפעם אחרת");
      await v.spot(null);
      await v.tap("#lessonInfoOpenBtn", { say: ["פתיחה", "לוחצים ונכנסים לנושא"] });
      // The topic's page loads.
      await v.waitFor(".eng-lesson-card .eng-lesson-open", 10000);
      await v.hold(600);
      await v.say("הנושא", ["כאן השיעורים של הנושא", "ואחריהם תרגילים"]);
      await v.tap(".eng-lesson-card .eng-lesson-open", { say: ["פתיחת השיעור", "לוחצים ומתחילים"] });
      await v.waitFor("#lessonPlayer:not(.hidden) #lessonPlayerSlide", 8000);
      await v.hold(2500);
      await v.tap(["#lessonPlayerNextMobile", "#lessonPlayerNext"], { say: ["שקופיות", "עוברים לשקופית הבאה"] });
      await v.hold(1800);
      await v.tap(["#lessonPlayerNextMobile", "#lessonPlayerNext"]);
      await v.hold(1800);
      await v.tap("#lessonPlayerClose", { say: ["סגירה", "בסוף סוגרים את השיעור"] });
      await v.hold(1200);
    },
  },

  english: {
    title: "לומדים אנגלית",
    sub: "שלבים, נושאים, שיעור ותרגול",
    url: "/services/english",
    ready: "#engTopicGrid .eng-topic-card",
    play: (v) => learnPath(v, { hello: ["כאן לומדים אנגלית", "צעד אחר צעד"], topic: "ברכות" }),
  },

  subject: {
    title: "לומדים מקצוע",
    sub: "שלבים, נושאים, שיעור ותרגול",
    url: "/services/math",
    ready: "#engTopicGrid .eng-topic-card",
    play: (v) => learnPath(v, { hello: ["כאן לומדים ומתרגלים", "צעד אחר צעד"] }),
  },

  exercise: {
    title: "איך מתרגלים",
    sub: "עונים, רואים ציון, מתרגלים שוב",
    url: "/services/english#greetings",
    ready: EXERCISE_STICKER,
    async play(v) {
      await v.scroll(".eng-stk-level--1");
      await v.spot(".eng-stk-level--1");
      await v.say("תרגילים", ["כל מדבקה היא תרגיל", "רמה 1 הכי קלה"]);
      await v.spot(".eng-stk-level--1 .eng-stk-label");
      await v.say("רמות", "התרגילים מסודרים לפי רמות");
      await v.spot(null);
      await v.tap(EXERCISE_STICKER, { say: ["פתיחה", "לוחצים על מדבקה ומתחילים"] });
      await v.waitFor(".eng-exercise-view .js-answer", 8000);
      await v.hold(900);
      await v.spot(".eng-exercise-view .eng-instructions");
      await v.say("מה עושים?", "כאן כתוב מה צריך לעשות");
      await v.spot("#engProgress");
      await v.say("הפס", "כאן רואים כמה שאלות נשארו");
      await v.spot(null);
      // A right answer goes on by itself.
      await v.tap(await answerSpec(v, true), { say: ["עונים", "לוחצים על התשובה"], spot: false });
      await v.hold(150);
      await v.say("נכון!", "התשובה הנכונה נצבעת בירוק");
      // A wrong one shows the right one and waits for "הבא".
      await v.waitFor(unanswered, 6000);
      await v.hold(500);
      await v.tap(await answerSpec(v, false), { say: ["ואם טועים?", "בואו נראה"], spot: false });
      await v.hold(150);
      // (Lit, so the caption keeps off the right answer shown there.)
      await v.spot("#engFeedback");
      await v.say("טעות?", ["לא נורא", "רואים מה נכון וממשיכים"]);
      await v.spot(null);
      if (await v.has("#engNext")) await v.tap("#engNext", { say: ["הבא", "ממשיכים לשאלה הבאה"] });
      await v.waitFor(unanswered, 6000);
      await v.say("עוד שאלה", "וכך עד סוף התרגיל", { hold: 1800 });
      // The other questions, off camera, answered right.
      await v.cut(async () => {
        for (let i = 0; i < 60 && !(await v.has(".eng-results")); i++) {
          if (await v.has("#engNext")) await v.js(`window.__gv.click("#engNext")`);
          else if (await v.has(unanswered)) await v.js(`window.__gv.click(${JSON.stringify(await answerSpec(v, true))})`);
          await v.hold(900);
        }
        await v.waitFor(".eng-results", 8000);
        await v.hold(300);
      });
      // The cheer with confetti (celebrate.js) comes over the results.
      const cheer = await v.waitFor(".pc-cheer-card", 3000).catch(() => null);
      if (cheer) {
        await v.hold(900);
        await v.spot(".pc-cheer-card");
        await v.say("כל הכבוד!", ["על כל הצלחה", "יש חגיגה קטנה"]);
        await v.spot(null);
        await v.tap(".pc-cheer-more", { say: ["המשך", "סוגרים ורואים את הציון"] });
        await v.hold(700);
      }
      await v.spot(".eng-results .eng-grade");
      await v.say("הציון", "בסוף רואים כמה הצלחתם");
      if (await v.has("#engEarned .eng-earned-pill")) {
        await v.spot("#engEarned .eng-earned-pill");
        await v.say("נקודות", "על כל תרגול מקבלים נקודות");
      }
      if (await v.has("#engRetryMistakes")) {
        await v.spot("#engRetryMistakes");
        await v.say("הטעויות", "מתרגלים רק את מה שטעיתם בו");
      }
      await v.spot("#engAgain");
      await v.say("סבב חדש", "מתרגלים שוב, עם שאלות חדשות");
      await v.spot(null);
      await v.tap(".eng-runner-top .eng-back", { say: ["יציאה", "חוזרים לנושא"] });
      await v.waitFor(EXERCISE_STICKER, 8000);
      await v.hold(600);
      // Back on the topic's page: the sticker shows how it went.
      const sticker = { css: ".eng-stk", text: EXERCISE.title };
      await v.scroll(sticker);
      await v.spot(sticker);
      if (await v.has(".eng-stk.is-done")) await v.say("סיימתם!", ["המדבקה נצבעת", "ומקבלת כוכב"]);
      else await v.say("התחלתם", ["המדבקה זוכרת איפה עצרתם", "כשמסיימים היא נצבעת"]);
      await v.spot(null);
    },
  },

  "class-games": {
    title: "משחקים לכיתה",
    sub: "משחקים עם כל הכיתה על הלוח",
    url: "/services/class-games",
    ready: "#classGamesGrid .cg-card .cg-card-play",
    async play(v) {
      await v.say("משחקים", ["כאן משחקים עם כל הכיתה", "על הלוח בכיתה"]);
      await v.scroll("#cgFilters");
      await v.spot("#cgFilters");
      await v.say("סינון", "בוחרים סוג משחק ורמה");
      await v.spot("#classGamesGrid .cg-card");
      await v.say("משחק", "כל כרטיס הוא משחק");
      await v.spot(null);
      await v.tap("#classGamesGrid .cg-card-info", { say: ["הכפתור i", "קוראים איך משחקים"] });
      await v.waitFor("#cgInfoPlay");
      await v.hold(2600);
      await v.tap("#cgInfoPlay", { say: ["שחק", "פותחים את המשחק"] });
      await v.waitFor(".cg-runner .cg-instr", 6000);
      await v.hold(900);
      await v.spot(".cg-runner .cg-instr");
      await v.say("מה עושים", "כאן כתוב מה עושים עכשיו");
      await v.spot(null);
      await v.tap({ css: ".cg-runner button", text: "הבא" }, { say: ["הבא", "עוברים לשאלה הבאה"] });
      await v.hold(1600);
      await v.tap({ css: ".cg-runner button", text: "הבא" });
      await v.hold(1600);
      await v.spot('.cg-runner [data-act="fullscreen"]');
      await v.say("מסך מלא", "מגדילים את המשחק לכל הלוח");
      await v.spot(null);
      await v.tap('.cg-runner [data-act="close"]', { say: ["יציאה", "סוגרים את המשחק"] });
      await v.hold(1200);
    },
  },

  family: {
    title: "הורים וילדים",
    sub: "משחקים ביחד על טלפון אחד",
    url: "/services/family",
    ready: ".fg-card-info",
    async play(v) {
      await v.say("הורים וילדים", ["משחקים ביחד", "הורה וילד על טלפון אחד"]);
      await v.scroll("#fgFilters");
      await v.spot("#fgFilters");
      await v.say("סינון", "בוחרים סוג משחק וגיל");
      await v.spot(null);
      await v.tap(".fg-card-info", { say: ["הכפתור i", "הכרטיס מתהפך ומראה איך משחקים"] });
      await v.hold(2600);
      await v.tap(".fg-card-info");
      await v.hold(700);
      await v.tap({ css: ".cg-card .btn", text: "שחק", within: { css: ".cg-card", text: "ארבע בשורה" } }, { say: ["שחק", "פותחים את המשחק"] });
      await v.waitFor(".fg-four-col", 6000);
      await v.hold(900);
      await v.spot(".cg-runner .cg-instr");
      await v.say("תורות", "כאן כתוב של מי התור");
      await v.spot(null);
      const col = (n) => `.fg-four-col:nth-child(${n})`;
      await v.tap(col(4), { say: ["הילד", "בוחר טור"], spot: false });
      await v.hold(900);
      await v.tap(col(3), { say: ["ההורה", "בוחר טור"], spot: false });
      await v.hold(900);
      await v.tap(col(5));
      await v.hold(900);
      await v.tap(col(5));
      await v.hold(1200);
      await v.tap('.cg-runner [data-act="close"]', { say: ["יציאה", "סוגרים את המשחק"] });
      await v.hold(1200);
    },
  },

  courses: {
    title: "קורסים",
    sub: "שיעור אחרי שיעור, מבחן ותעודה",
    url: "/services/courses",
    ready: ".crs-card-face",
    async play(v) {
      await v.say("קורסים", ["קורסים קצרים", "לומדים שיעור אחרי שיעור"]);
      await v.scroll("#crsFilters");
      await v.spot("#crsFilters");
      await v.say("סינון", "בוחרים תחום ורמה");
      await v.spot(null);
      await v.tap(".crs-card-info", { say: ["הכפתור i", "הכרטיס מתהפך ומראה מה לומדים"] });
      await v.hold(2600);
      await v.tap(".crs-card-info");
      await v.hold(700);
      await v.tap(".crs-card-face", { say: ["קורס", "לוחצים ונכנסים לקורס"] });
      await v.waitFor("#crsCourse.visible", 6000);
      await v.hold(1000);
      await v.scroll(".crs-progress-card", "start");
      await v.spot(".crs-progress-card");
      await v.say("ההתקדמות שלי", ["כאן רואים כמה שיעורים עשיתם", "בסוף יש מבחן ותעודה"]);
      await v.spot(null);
      await v.tap({ css: ".crs-progress-card .btn", text: "מתחילים" }, { say: ["מתחילים", "השיעור הראשון נפתח"] });
      await v.waitFor("#lessonPlayer:not(.hidden) #lessonPlayerSlide", 8000);
      await v.hold(2500);
      await v.tap(["#lessonPlayerNextMobile", "#lessonPlayerNext"], { say: ["שקופיות", "עוברים לשקופית הבאה"] });
      await v.hold(1800);
      await v.tap("#lessonPlayerClose", { say: ["סגירה", "סוגרים וממשיכים בפעם הבאה"] });
      await v.hold(1200);
    },
  },
};

// A question not answered yet: no answer on it is marked right.
const unanswered = { css: ".eng-exercise-view .js-answer", within: { css: ".eng-exercise-view .eng-runner-card:not(:has(.is-right))" } };

// The English path and the school subjects: the stages, a topic, its page.
async function learnPath(v, { hello, topic }) {
  const card = topic ? { css: "#engTopicGrid .eng-topic-card", text: topic } : "#engTopicGrid .eng-topic-card";
  await v.say("שלום!", hello);
  if (await v.has(".eng-place-btn")) {
    await v.spot(".eng-place-btn");
    await v.say("מבחן מיון", ["לא יודעים מאיפה להתחיל?", "המבחן מוצא לכם את השלב"]);
  }
  if (await v.has("#engToc summary")) {
    await v.spot("#engToc summary");
    await v.say("תוכן עניינים", "כל השלבים והנושאים ברשימה אחת");
  }
  await v.scroll("#engTopicGrid .eng-path-title", "start");
  await v.spot("#engTopicGrid .eng-path-title");
  await v.say("שלבים", ["הנושאים מסודרים בשלבים", "מתחילים בשלב 1"]);
  if (await v.has("#engGradeTrigger")) {
    await v.scroll("#engGradeTrigger");
    await v.spot("#engGradeTrigger");
    await v.say("כיתה", "בוחרים כיתה ורואים רק את הנושאים שלה");
  }
  await v.scroll(card);
  await v.spot(card);
  await v.say("נושא", "כל כרטיס הוא נושא");
  await v.spot(null);
  await v.tap({ css: "[data-card-flip]", within: card }, { say: ["הכפתור i", "הכרטיס מתהפך ומראה מה לומדים"] });
  await v.hold(2400);
  await v.tap({ css: "[data-card-flip]", within: card });
  await v.hold(700);
  await v.tap({ css: ".eng-topic-open", within: card }, { say: ["כניסה", "לוחצים ונכנסים לנושא"] });
  await v.waitFor(".eng-lesson-card .eng-lesson-open", 8000);
  await v.hold(900);
  await v.spot(".eng-lesson-card");
  await v.say("שיעור", ["קודם רואים את השיעור", "שקופיות קצרות וברורות"]);
  // The practice: stickers by level (a topic of practice sets: its notes).
  const practice = [".eng-stk-level", ".eng-set-notes .eng-set-note"];
  await v.scroll(practice);
  await v.spot(practice);
  const stickers = await v.has(".eng-stk-level");
  await v.say("תרגילים", ["אחרי השיעור מתרגלים", stickers ? "כל מדבקה היא תרגיל" : "לכל שיעור יש תרגול משלו"]);
  if (stickers && (await v.has(".eng-stk-level .eng-stk-label"))) {
    await v.spot(".eng-stk-level .eng-stk-label");
    await v.say("רמות", ["התרגילים מסודרים לפי רמות", "מתחילים ברמה 1"]);
  }
  if (await v.has(".eng-ex-card--topic-test")) {
    await v.scroll(".eng-ex-card--topic-test");
    await v.spot(".eng-ex-card--topic-test");
    await v.say("מבחן", ["בסוף יש מבחן", "על כל הנושא"]);
  }
  if (await v.has(".eng-ex-card--game")) {
    await v.scroll(".eng-ex-card--game");
    await v.spot(".eng-ex-card--game");
    await v.say("משחקים", "משחקים עם המילים של הנושא");
  }
  if (await v.has(".eng-next-topic")) {
    await v.scroll(".eng-next-topic");
    await v.spot(".eng-next-topic");
    await v.say("הנושא הבא", "סיימתם? ממשיכים לנושא הבא");
  }
  await v.spot(null);
}

/* ── The recorder ── */

async function record(send, on, id, video) {
  const frames = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `guide-video-${id}-`));
  const js = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`${id}: ${expression}\n${JSON.stringify(r.exceptionDetails.exception?.description)}`);
    return r.result.value;
  };
  const q = (spec) => JSON.stringify(spec);
  // The first spec of a list that is on screen.
  // (While a new page loads, there is no __gv yet.)
  const pick = async (specs) => {
    for (const spec of [].concat(specs)) {
      if (await js(`!!(window.__gv && window.__gv.visible(${q(spec)}))`).catch(() => false)) return spec;
    }
    return null;
  };
  const readMs = (title, lines) => 1200 + 50 * [title].concat(lines || []).join(" ").length;

  // While a cut is on, no frames are kept, and the time it took is taken
  // off the frames after it.
  let recording = false;
  let cutAt = 0;
  let cutOff = 0;

  const v = {
    hold: (ms) => sleep(ms),
    js,
    // Is it on screen now? (no waiting)
    has: async (specs) => Boolean(await pick(specs)),
    // Does fn off camera: the video jumps from before it to after it.
    async cut(fn) {
      await js("window.__gv.hideFinger(); window.__gv.spot(null); window.__gv.quiet()").catch(() => {});
      await sleep(400);
      recording = false;
      cutAt = Date.now() / 1000;
      await fn();
      await sleep(300);
      cutOff += Date.now() / 1000 - cutAt;
      recording = true;
    },
    async waitFor(specs, ms = 6000) {
      for (let t = 0; t < ms; t += 150) {
        const spec = await pick(specs);
        if (spec) return spec;
        await sleep(150);
      }
      throw new Error(`${id}: not on screen: ${JSON.stringify(specs)}`);
    },
    async say(title, lines, { hold } = {}) {
      await js(`window.__gv.say(${q(title)}, ${q(lines)})`);
      await sleep(hold ?? readMs(title, lines));
    },
    quiet: () => js("window.__gv.quiet()"),
    async spot(specs) {
      const spec = specs ? await v.waitFor(specs) : null;
      await js(`window.__gv.spot(${q(spec)})`);
      if (spec) await sleep(450);
    },
    // Brings the part to the middle, if it isn't well on screen.
    async scroll(specs, block = "center") {
      const spec = await v.waitFor(specs);
      const [, , top, bottom] = await js(`window.__gv.center(${q(spec)})`);
      if (top >= 70 && bottom <= H - 200) return;
      await js(`window.__gv.scroll(${q(spec)}, ${q(block)})`);
      await sleep(900);
    },
    // say: [title, ...lines] shown while the finger goes there.
    async tap(specs, { say, spot = Boolean(say) } = {}) {
      const spec = await v.waitFor(specs);
      await v.scroll(spec);
      if (spot) await js(`window.__gv.spot(${q(spec)})`);
      if (say) await js(`window.__gv.say(${q(say[0])}, ${q(say.slice(1))})`);
      const [x, y] = await js(`window.__gv.center(${q(spec)})`);
      await js(`window.__gv.aim(${q(spec)}); window.__gv.finger(${x}, ${y})`);
      await sleep(say ? Math.max(900, readMs(say[0], say.slice(1)) - 300) : 850);
      if (spot) await js("window.__gv.spot(null)");
      // A real tap holds the press a moment (scripts' instant clicks miss bugs).
      await js("window.__gv.down(true)");
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
      await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 });
      await sleep(150);
      await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", buttons: 0, clickCount: 1 });
      // (The tap may have opened another page.)
      await js("window.__gv.down(false); setTimeout(() => window.__gv.hideFinger(), 450)").catch(() => {});
      await sleep(350);
    },
  };

  on("Page.screencastFrame", (p) => {
    send("Page.screencastFrameAck", { sessionId: p.sessionId });
    if (!recording) return;
    const file = path.join(dir, `f${String(frames.length).padStart(5, "0")}.jpg`);
    fs.writeFileSync(file, Buffer.from(p.data, "base64"));
    frames.push({ file, t: p.metadata.timestamp - cutOff });
  });

  await send("Page.navigate", { url: HOST + video.url });
  await sleep(1500);
  await v.waitFor(video.ready, 15000);
  await sleep(800);
  await js(`window.__gv.cover("סרטון הסבר", ${q(video.title)}, ${q(video.sub || "")})`);
  await sleep(300);
  recording = true;
  await send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: W * DPR, maxHeight: H * DPR, everyNthFrame: 1 });
  await sleep(2400);
  await js("window.__gv.uncover()");
  await sleep(600);
  try {
    await video.play(v);
  } catch (err) {
    // What was on screen when it got stuck.
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const shot = path.join(os.tmpdir(), `guide-video-${id}-stuck.png`);
    fs.writeFileSync(shot, Buffer.from(data, "base64"));
    await send("Page.stopScreencast");
    const url = await js("location.href").catch(() => "?");
    throw new Error(`${err.message}\n  screen: ${shot}\n  page: ${url}`);
  }
  await js("window.__gv.hideFinger(); window.__gv.spot(null); window.__gv.quiet()");
  await sleep(300);
  await js(`window.__gv.cover("זהו!", "עכשיו תורכם", "")`);
  await sleep(2000);
  const end = Date.now() / 1000 - cutOff;
  await send("Page.stopScreencast");
  recording = false;
  if (frames.length < 2) throw new Error(`${id}: no frames`);

  // Each frame stays until the next one came (the screen sends a frame only
  // when something changed).
  // (Frame times are seconds since 1970, like Date.now() / 1000.)
  const last = frames[frames.length - 1];
  const wallEnd = Math.max(last.t + 0.5, end);
  const lines = ["ffconcat version 1.0"];
  frames.forEach((f, i) => {
    const next = i + 1 < frames.length ? frames[i + 1].t : wallEnd;
    lines.push(`file '${path.basename(f.file)}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
  });
  lines.push(`file '${path.basename(last.file)}'`);
  fs.writeFileSync(path.join(dir, "list.txt"), lines.join("\n"));

  const mp4 = path.join(OUT, `${id}.mp4`);
  const jpg = path.join(OUT, `${id}.jpg`);
  const run = (args) => {
    const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { cwd: dir, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`${id}: ffmpeg failed\n${r.stderr}`);
  };
  run(["-f", "concat", "-safe", "0", "-i", "list.txt", "-vf", `fps=${FPS},scale=${W * DPR}:${H * DPR}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-tune", "animation", "-movflags", "+faststart", "-an", mp4]);
  run(["-ss", "1", "-i", mp4, "-frames:v", "1", "-vf", `scale=${W}:${H}`, "-q:v", "5", jpg]);
  fs.rmSync(dir, { recursive: true, force: true });
  const secs = frames[frames.length - 1].t - frames[0].t;
  console.log(`saved ${id}.mp4  ${(fs.statSync(mp4).size / 1e6).toFixed(1)} MB, ~${Math.round(secs)}s, ${frames.length} frames`);
}

async function main() {
  const ids = process.argv.slice(2);
  const unknown = ids.filter((id) => !VIDEOS[id]);
  if (unknown.length) throw new Error(`No such video: ${unknown.join(", ")} (there are: ${Object.keys(VIDEOS).join(", ")})`);
  fs.mkdirSync(OUT, { recursive: true });
  const port = 9300 + Math.floor(Math.random() * 500);
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, "--no-first-run", "--hide-scrollbars", "--mute-audio", `--user-data-dir=${os.tmpdir()}/guide-videos-${port}`, "about:blank"], { stdio: "ignore" });
  try {
    let targets;
    for (let i = 0; i < 40 && !targets; i++) targets = await getJSON(`http://127.0.0.1:${port}/json`).catch(() => sleep(250));
    const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((resolve) => ws.on("open", resolve));
    let msgId = 0;
    const pending = new Map();
    const handlers = new Map();
    ws.on("message", (m) => {
      const msg = JSON.parse(m);
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg.result || { exceptionDetails: msg.error });
        pending.delete(msg.id);
      } else if (msg.method && handlers.has(msg.method)) handlers.get(msg.method)(msg.params);
    });
    const send = (method, params = {}) => new Promise((resolve) => { pending.set(++msgId, resolve); ws.send(JSON.stringify({ id: msgId, method, params })); });
    const on = (method, fn) => handlers.set(method, fn);

    await send("Page.enable");
    await send("Network.enable");
    // Firebase's CDN doesn't load from here (the page would hang on it).
    await send("Network.setBlockedURLs", { urls: ["*gstatic.com*", "*googletagmanager.com*", "*google-analytics.com*"] });
    await send("Page.addScriptToEvaluateOnNewDocument", { source: PRELOAD });
    await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: DPR, mobile: true });
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

    for (const id of ids.length ? ids : Object.keys(VIDEOS)) {
      // Every video starts fresh: nothing saved from the one before.
      await send("Page.navigate", { url: `${HOST}/robots.txt` });
      await sleep(400);
      await send("Runtime.evaluate", { expression: "try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}" });
      await record(send, on, id, VIDEOS[id]);
    }
    ws.close();
  } finally {
    chrome.kill();
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
