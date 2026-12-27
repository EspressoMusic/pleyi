/* Student page (/s/<key>) — the personal link the teacher sends.
   The page shows the tasks the teacher left the student. A bar of squares
   on top opens the rest: the class's updates from the teacher (when the
   student joined a class), the daily challenge, "my map" — the English
   learning path from the first letters to reading an unseen, with what the
   student did on it (lib/english-map.js) — "my prizes" — a certificate to
   print for every stage of the path and the stickers (lib/stickers.js) —
   and the library — the site's lesson library (/services/ready-lessons).
   Opening the page links this device to the
   student's file, so whatever they solve on the site is saved there. */

(function () {
  const app = document.getElementById("stuApp");
  const key = decodeURIComponent(location.pathname.split("/")[2] || "");
  // The teacher's "מפת ההתקדמות" (?view=teacher): the map alone, and this
  // device stays unlinked from the student's file.
  const teacherView = new URLSearchParams(location.search).get("view") === "teacher";
  // Due dates and "באיחור" are off for now (and in the teacher's forms);
  // true brings them back.
  const DUE_DATES = false;
  // Tasks that disappear after 24 hours / two days are off (the user's ask,
  // 2026-12-23): a task stays until the teacher deletes it. True brings it
  // back (with admin-students.js and lib/student-progress.js).
  const EXPIRING_HOMEWORK = false;

  const ICONS = {
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h8v6a4 4 0 0 1-8 0V3z"/><path d="M8 5H4.5A3.5 3.5 0 0 0 8 10.5M16 5h3.5A3.5 3.5 0 0 1 16 10.5"/><path d="M12 13v4M8 21h8M9.5 17h5"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke-width="1.6"/><path d="M12 11v8.5"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22c4.1 0 7-2.8 7-6.8 0-3.6-2.3-6-4.1-8.2-.4 2-1.4 3.3-2.6 3.8.3-3.1-1-6.3-3.8-8.3.1 3.2-1.6 5.4-3.2 7.4C4.2 11.5 5 13.6 5 15.2 5 19.2 7.9 22 12 22Z"/><path d="M12 22c-1.7 0-3-1.3-3-3 0-1.8 1.4-3 2.2-4.3.5 1 1.3 1.6 2 1.8.4-1 .3-2 0-3 1.4 1.1 2.8 2.8 2.8 4.9 0 2.1-1.6 3.6-4 3.6Z"/></svg>`,
    cards: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8.5 3.6 9.2 2.5a1.6 1.6 0 0 1 1.1 2L15.6 20"/><rect x="3.5" y="6.5" width="11" height="15" rx="1.8"/><path d="M6.5 11h5M6.5 14h3.5"/></svg>`,
    // A rosette with two ribbons: a certificate.
    ribbon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><circle cx="12" cy="9" r="2.6"/><path d="m8.4 13.8-2 7.2 3.4-1.6 2.2 2.6M15.6 13.8l2 7.2-3.4-1.6-2.2 2.6"/></svg>`,
    print: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>`,
    share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.7 7.4-4.3M8.3 13.3l7.4 4.3"/></svg>`,
    // Books on a shelf, the last one leaning: the library.
    library: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="4.5" height="16" rx="1"/><rect x="9" y="6" width="4.5" height="13" rx="1"/><rect x="15.2" y="6" width="4.5" height="13" rx="1" transform="rotate(-14 17.45 12.5)"/><path d="M3 7.5h4.5M9 10h4.5M2 21.5h20"/></svg>`,
    // A folded map with a winding road on it.
    map: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20Z"/><path d="M8.5 4v13.5M15.5 6.5V20"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
    go: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>`,
    test: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 4.5h-2a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-13a2 2 0 0 0-2-2h-2"/><rect x="8.5" y="2.5" width="7" height="4" rx="1.2"/><path d="m8.5 13.5 2.3 2.3 4.7-4.8"/></svg>`,
    bubble: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>`,
    // A task's tag: a checked circle (done), a clock (late) — as the topic page's.
    statusDone: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="m7 12.5 3.3 3.3L17 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function fmtDue(day) {
    const [y, m, d] = day.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long" });
  }

  function exerciseUrl(hw) {
    // A lesson the teacher created ("lesson-my-<id>") plays in the library's player.
    if (hw.topicId === "my-lessons") {
      return `/services/ready-lessons?from=student&mylesson=${encodeURIComponent(hw.exerciseId.replace(/^lesson-my-/, ""))}&s=${encodeURIComponent(key)}`;
    }
    // A task from the teacher's diary may be in a school subject's area (`page`).
    const page = /^\/[a-z/-]+$/.test(hw.page || "") ? hw.page : "/services/english";
    // &from=tasks: leaving the exercise, or finishing it, comes back here to
    // the tasks, not to the topic's page (english-learning.js, user request
    // 2026-12-09).
    return `${page}?s=${encodeURIComponent(key)}&from=tasks#${encodeURIComponent(hw.topicId)}/${encodeURIComponent(hw.exerciseId)}`;
  }

  // A task from the teacher's diary opens on its lesson's day (`opensOn`):
  // until then it shows locked, under "נפתח בקרוב".
  function isLocked(hw) {
    return !hw.doneAt && !!hw.opensOn && hw.opensOn > todayKey();
  }

  // Open work first (soonest due date first), then what's done.
  function sorted(list) {
    const open = list.filter((hw) => !hw.doneAt && !isLocked(hw)).sort((a, b) => (a.opensOn || "").localeCompare(b.opensOn || "") || (a.dueDate || "9999").localeCompare(b.dueDate || "9999") || a.assignedAt.localeCompare(b.assignedAt));
    const done = list.filter((hw) => hw.doneAt).sort((a, b) => b.doneAt.localeCompare(a.doneAt));
    return [...open, ...done];
  }

  // The locked tasks, the soonest day first; a day's in the order they were
  // sent (each lesson, then its practice).
  function lockedTasks(list) {
    return list.filter(isLocked).sort((a, b) => a.opensOn.localeCompare(b.opensOn) || a.assignedAt.localeCompare(b.assignedAt));
  }

  function opensLabel(day) {
    const [y, m, d] = day.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (date.toDateString() === tomorrow.toDateString()) return "נפתח מחר";
    return `נפתח ב${date.toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" })}`;
  }

  function hwLate(hw) {
    return DUE_DATES && !hw.doneAt && !!hw.dueDate && hw.dueDate < todayKey();
  }

  // A task the teacher sent for 24 hours / two days (`expiresAt`): the
  // server leaves it out once its time passed; this hides it on a page that
  // stayed open.
  function hwExpired(hw) {
    return EXPIRING_HOMEWORK && !!hw.expiresAt && Date.parse(hw.expiresAt) <= Date.now();
  }

  // "נעלם בעוד 5 שעות", on an open task with a time limit.
  function expireLeftText(hw) {
    if (!EXPIRING_HOMEWORK) return "";
    const ms = Date.parse(hw.expiresAt) - Date.now();
    if (hw.doneAt || !(ms > 0)) return "";
    const h = Math.ceil(ms / 3600e3);
    return ms < 3600e3 ? "נעלם בעוד פחות משעה" : h === 2 ? "נעלם בעוד שעתיים" : `נעלם בעוד ${h} שעות`;
  }

  // The exercise type's own icon, as on the topic page's stickers
  // (english-learning.js ICONS) — no number on it (the user's ask,
  // 2026-12-15). Any other type: the pencil (TASK_ICONS.exercise).
  const svgIcon = (body, width = 2.2) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const PICTURE_ICON = svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>');
  const READING_ICON = svgIcon('<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5V5.5Z"/><path d="M12 6v13.5"/><path d="M5 9h3.5M5 12h3.5M15.5 9H19M15.5 12H19"/>');
  const LETTERS_ICON = svgIcon('<rect x="2" y="6" width="9" height="12" rx="2"/><rect x="13" y="6" width="9" height="12" rx="2"/><path d="m4.5 15 2-6 2 6M5.2 13h2.6M15.5 9h2.2a1.5 1.5 0 0 1 0 3h-2.2V9Zm0 3h2.6a1.5 1.5 0 0 1 0 3h-2.6v-3Z"/>');
  const TYPE_ICONS = {
    choice: svgIcon('<rect x="3" y="4" width="18" height="5" rx="2"/><rect x="3" y="13" width="18" height="5" rx="2"/><path d="m14 6.5 1.5 1.5 3-3"/>'),
    truefalse: svgIcon('<path d="m3 12 3 3 5-6"/><path d="m14 9 6 6M20 9l-6 6"/>', 2.4),
    write: svgIcon('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>'),
    order: svgIcon('<rect x="2" y="8" width="6" height="8" rx="1.5"/><rect x="9" y="8" width="6" height="8" rx="1.5"/><rect x="16" y="8" width="6" height="8" rx="1.5"/>'),
    picture: PICTURE_ICON,
    "pick-picture": PICTURE_ICON,
    listen: svgIcon('<path d="M4 9v6h4l5 5V4L8 9H4Z"/><path d="M16.2 8.8a5 5 0 0 1 0 6.4"/><path d="M18.8 6.2a9 9 0 0 1 0 11.6"/>', 2.3),
    match: svgIcon('<circle cx="5" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 6 16.5 18M7.5 18 16.5 6"/>'),
    translate: svgIcon('<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>'),
    "find-error": svgIcon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 8.5l5 4M13 8.5l-5 4"/>'),
    "sentence-choice": svgIcon('<rect x="2.5" y="3.5" width="19" height="5" rx="2"/><rect x="2.5" y="10" width="19" height="5" rx="2"/><path d="M5.5 6h10M5.5 12.5h7"/><path d="m3.5 19.5 2 2 4-4M12 19.5h8"/>'),
    letters: LETTERS_ICON,
    drill: LETTERS_ICON,
    dictation: svgIcon('<path d="M3 8v5h3l4 4V4L6 8H3Z"/><path d="M13.5 8.5a4 4 0 0 1 0 4"/><path d="M14 21h3l5-5-3-3-5 5v3Z"/>'),
    speak: svgIcon('<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>', 2.3),
    reading: READING_ICON,
    "word-hunt": READING_ICON,
    "mini-read": READING_ICON,
  };

  // A star on the sticker's star row, as on the topic page.
  const DONE_STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8L12 2.8Z"/></svg>`;

  // A done task gets one to three stars by its grade (the user's ask,
  // 2026-12-11), as on the progress map: 3 from 90%, 2 from 70%, else 1.
  // A lesson has no grade: seen is all of it, so 3.
  function doneStars(hw) {
    if (!(hw.total > 0)) return hw.type === "lesson" ? 3 : 1;
    const pct = (hw.score / hw.total) * 100;
    return pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
  }

  // Room for three stars on their own row at the sticker's foot (2026-12-14,
  // the user's ask — not stuck on the corner): empty until done, then gold.
  function starSlotsHtml(n) {
    return `<span class="stu-ex-slots" aria-hidden="true">${[1, 2, 3].map((i) => `<span class="stu-ex-slot${i <= n ? " is-on" : ""}">${DONE_STAR}</span>`).join("")}</span>`;
  }

  // A task is a die-cut sticker, as the exercises on the topic page
  // (english-learning.js stickerCard; the user's ask, 2026-12-09): the
  // type's icon and the name, no button and no "i". Gray until
  // done, then green (a lesson: blue) and its stars. "באיחור" / "נפתח ב…" is
  // a tag on the sticker's top edge.
  // A lesson's practice from the diary (type "set") has a notebook pile for
  // an icon, and once started, how many of its exercises are done.
  // A task's name in Hebrew only (the user's ask, 2026-12-16): an English
  // task loses its English words (exercise-stickers.js). A school subject
  // keeps its x and pH, and a lesson the teacher made keeps their name.
  function taskName(hw) {
    const english = hw.topicId !== "my-lessons" && (!hw.page || /^\/(services\/english|learn-english)(\/|$)/.test(hw.page));
    return english && window.ExerciseStickers ? window.ExerciseStickers.name(hw.exerciseTitle, hw.type) : hw.exerciseTitle;
  }

  // A test's name in Hebrew only too ("מבחן: <topic>" — 2026-12-16).
  function testName(test) {
    return window.ExerciseStickers ? window.ExerciseStickers.name(test.title, "test") : test.title;
  }

  function homeworkCard(hw) {
    const late = hwLate(hw);
    const lesson = hw.type === "lesson";
    const set = hw.type === "set";
    const locked = isLocked(hw);
    const done = !!hw.doneAt;
    const left = hw.expiresAt ? expireLeftText(hw) : "";
    const tag = locked
      ? `<span class="stu-ex-tag is-locked">${ICONS.lock}<span>${esc(opensLabel(hw.opensOn))}</span></span>`
      : late
        ? `<span class="stu-ex-tag is-late">${ICONS.clock}<span>באיחור</span></span>`
        : left
          ? `<span class="stu-ex-tag is-late">${ICONS.clock}<span>${esc(left)}</span></span>`
          : "";
    // No levels (2026-12-15, the user's ask): every exercise is green once done.
    const level = lesson ? "lesson" : 1;
    // The picture as the student bar's (exercise-stickers.js, 2026-12-16).
    const kind = lesson ? "lesson" : set ? "set" : hw.type;
    const icon = window.ExerciseStickers?.icon(kind) || (lesson ? TASK_ICONS.lesson : set ? TASK_ICONS.set : TYPE_ICONS[hw.type] || TASK_ICONS.exercise);
    const name = taskName(hw);
    const total = set ? (hw.items || []).length : 0;
    const did = set ? (hw.parts || []).length : 0;
    const progress = set && !done && !locked && did ? `<span class="stu-ex-sub">${did} מתוך ${total} תרגילים</span>` : "";
    const stars = done ? doneStars(hw) : 0;
    const doneSr = done ? `<span class="stu-ex-sr">${lesson ? " (צפית)" : ` (בוצע, ${stars === 1 ? "כוכב אחד" : `${stars} כוכבים`})`}</span>` : "";
    const title = locked
      ? `<span class="stu-ex-title">${esc(name)}</span>`
      : `<a class="stu-ex-title" href="${esc(exerciseUrl(hw))}">${esc(name)}${doneSr}</a>`;
    return `
      <li class="stu-ex-card stu-ex-card--${level}${done ? " is-done" : ""}${locked ? " is-locked" : ""}">
        ${tag}
        <span class="stu-ex-icon">${icon}</span>
        <span class="stu-ex-text">
          ${title}
          ${progress}
        </span>
        ${starSlotsHtml(stars)}
      </li>`;
  }

  /* ── The bar on top, above the name: a square for each thing beside the
     tasks. The flame (the daily challenge: five short questions a day on
     the English page, and the streak of days in a row), the map and the
     prizes open in place of the tasks; the books open the lesson library. ── */

  const DAY_LETTERS = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];

  // The squares' own pictures, and the bar itself: student-bar.js, which
  // the library pages draw it with too.
  const TILE_ICONS = window.StudentBar.ICONS;

  // The daily challenge's tab: the streak, the last 7 days, and the way to
  // today's round on the English page (#daily/go).
  function dailyHtml(daily) {
    const streak = daily.streak
      ? daily.streak === 1 ? "רצף: יום אחד" : `רצף: ${daily.streak} ימים`
      : "התחילו רצף היום!";
    const days = (daily.week || [])
      .map((d, i, week) => {
        const letter = DAY_LETTERS[new Date(`${d.day}T12:00:00Z`).getUTCDay()];
        return `<li class="${d.done ? "is-done" : ""}${i === week.length - 1 ? " is-today" : ""}" aria-label="${letter}: ${d.done ? "עשית את האתגר" : "בלי אתגר"}"><i aria-hidden="true">${d.done ? ICONS.check : ""}</i><span aria-hidden="true">${letter}</span></li>`;
      })
      .join("");
    return `
      <section class="stu-daily stu-daily-page">
        <p class="stu-daily-line">20 שאלות קצרות בכל יום.</p>
        <p class="stu-daily-line">חזרה על הרבה נושאים ביחד.</p>
        <p class="stu-daily-line">עושים את האתגר כל יום, והרצף גדל.</p>
        <div class="stu-daily-flame">${TILE_ICONS.flame}${daily.streak ? `<span>${daily.streak}</span>` : ""}</div>
        <p class="stu-daily-big">${esc(streak)}</p>
        <ol class="stu-daily-week" aria-label="7 הימים האחרונים">${days}</ol>
        ${daily.best > 1 ? `<p class="stu-daily-line">השיא שלך: ${daily.best} ימים</p>` : ""}
        ${daily.doneToday ? `<p class="stu-daily-line">עשית את האתגר של היום!</p>` : ""}
        <a class="btn ${daily.doneToday ? "" : "btn-primary "}btn-candy stu-btn stu-daily-go" href="/services/english?s=${encodeURIComponent(key)}#daily/go">${daily.doneToday ? "סבב נוסף" : "להתחיל"}</a>
      </section>`;
  }

  // The two top stickers are cut around the icon and the name together, not
  // a square (the user's ask, 2026-12-16): an SVG filter grows the ink into
  // a rounded coloured "paper", a black edge round it and the hard shadow.
  // One filter a colour — yellow tasks, orange daily, green once done.
  // The cut is rough, not exact (the user's ask, same day): a wide blur fills
  // the dips round the letters and the icon, and a slow noise bends the edge
  // like scissors by hand — its own bend in each colour (the seed).
  const DIE_CUT_COLORS = { yellow: ["#ffd23f", 3], orange: ["#ffc58f", 8], green: ["#b2f2bb", 8] };

  function dieCutDefs() {
    const filters = Object.entries(DIE_CUT_COLORS)
      .map(
        ([name, [color, seed]]) => `
        <filter id="stuDieCut-${name}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="16" result="wide"/>
          <feGaussianBlur in="wide" stdDeviation="14" result="soft"/>
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed="${seed}" result="noise"/>
          <feDisplacementMap in="soft" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" result="bent"/>
          <feGaussianBlur in="bent" stdDeviation="3" result="smooth"/>
          <feComponentTransfer in="smooth" result="paper"><feFuncA type="linear" slope="30" intercept="-12"/></feComponentTransfer>
          <feMorphology in="paper" operator="dilate" radius="3" result="edge"/>
          <feOffset in="edge" dx="3" dy="4" result="shadow"/>
          <feFlood flood-color="${color}"/>
          <feComposite in2="paper" operator="in" result="fill"/>
          <feMerge><feMergeNode in="shadow"/><feMergeNode in="edge"/><feMergeNode in="fill"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>`
      )
      .join("");
    return `<svg class="stu-die-cut-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${filters}</defs></svg>`;
  }

  // The daily challenge — twenty short questions that go over many topics
  // together (english-learning.js #daily/go) — a sticker on the top left,
  // the tasks' sticker on its right (the user's ask, 2026-12-16).
  // Orange until today's round is done, then green; the streak a chip under
  // the name. &from=tasks: leaving or finishing it comes back here.
  function dailyTaskHtml(daily) {
    if (!daily) return "";
    const streak = daily.streak ? (daily.streak === 1 ? "רצף: יום אחד" : `רצף: ${daily.streak} ימים`) : "";
    return `
      <section class="stu-box stu-box--top-sq" aria-label="האתגר היומי">
        <a class="stu-top-sq stu-daily-sq${daily.doneToday ? " is-done" : ""}" href="/services/english?s=${encodeURIComponent(key)}&from=tasks#daily/go">
          <span class="stu-top-sq-icon" aria-hidden="true">${TILE_ICONS.flame}</span>
          <span class="stu-top-sq-name">האתגר היומי</span>
          ${streak ? `<span class="stu-top-sq-chip">${esc(streak)}</span>` : ""}
        </a>
      </section>`;
  }

  /* ── The word cards (#cards on the English page): how many wait today. ── */

  // Hidden for now; true brings the tile back to the tasks tab.
  const SHOW_CARDS_TILE = false;

  function cardsHtml(cards) {
    if (!SHOW_CARDS_TILE || !cards) return "";
    const line = cards.due
      ? cards.due === 1 ? "כרטיס אחד מחכה לך היום." : `${cards.due} כרטיסים מחכים לך היום.`
      : cards.seen ? "סיימת את הכרטיסים של היום!" : "לומדים מילים חדשות בכרטיסים.";
    return `
      <section class="stu-daily stu-cards">
        <div class="stu-daily-head">
          <span class="stu-daily-icon" aria-hidden="true">${ICONS.cards}</span>
          <div class="stu-daily-text">
            <h2 class="stu-daily-title"><span class="stu-key">כרטיסיות מילים</span></h2>
            <p class="stu-daily-line">${esc(line)}</p>
            ${cards.learned ? `<p class="stu-daily-line"><b>${cards.learned === 1 ? "למדת מילה אחת" : `למדת ${cards.learned} מילים`}</b></p>` : ""}
          </div>
        </div>
        <a class="btn ${cards.due || !cards.seen ? "btn-primary " : ""}btn-candy stu-btn" href="/services/english?s=${encodeURIComponent(key)}#cards">לכרטיסיות</a>
      </section>`;
  }

  // A new sticker since the student last looked at their prizes.
  function newPrizeHtml(student) {
    const fresh = STICKERS_ON ? newStickers(student) : [];
    if (!fresh.length) return "";
    return `
      <a class="stu-new-prize" href="#prizes">
        ${stickerArtHtml(fresh[0])}
        <span class="stu-new-prize-text">
          <b>${fresh.length === 1 ? "קיבלת מדבקה חדשה!" : `קיבלת ${fresh.length} מדבקות חדשות!`}</b>
          <span>לפרסים שלי</span>
        </span>
      </a>`;
  }

  /* ── "הכיתה שלי" (#class): the updates the teacher posted to the classes
     the student joined (lib/classes.js) — a message, a task, an assignment,
     a guide — as a WhatsApp-like chat (class-chat.css). A task or an assignment has a "סיימתי" button,
     and the teacher sees who finished. Updates newer than the last visit
     to the tab are new: a dot on the class's square, and a note on the
     tasks. ── */

  const POST_KINDS = { note: "הודעה", exercise: "תרגיל", task: "משימה", assignment: "מטלה", guide: "הדרכה" };
  const DONE_KINDS = ["task", "assignment"];
  const CLASS_SEEN_KEY = "pleyi-class-seen";

  function allPosts(student) {
    return (student.classes || []).flatMap((c) => c.posts).sort((a, b) => b.at.localeCompare(a.at));
  }

  function classSeenAt() {
    try {
      return (JSON.parse(localStorage.getItem(CLASS_SEEN_KEY)) || {})[key] || "";
    } catch {
      return "";
    }
  }

  function markClassSeen(student) {
    const newest = allPosts(student)[0]?.at;
    if (!newest) return;
    try {
      const all = JSON.parse(localStorage.getItem(CLASS_SEEN_KEY)) || {};
      all[key] = newest;
      localStorage.setItem(CLASS_SEEN_KEY, JSON.stringify(all));
    } catch {
      /* ignore */
    }
  }

  function newPosts(student) {
    const seen = classSeenAt();
    return allPosts(student).filter((p) => p.at > seen);
  }

  // Older updates had a title; a chat message is just its words.
  function postLabel(post) {
    if (post.kind === "exercise" && post.task) return taskName(post.task);
    return post.title || String(post.text || "").split("\n")[0].slice(0, 80);
  }

  const chatDay = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });

  // The day chip between the messages, as in WhatsApp.
  function chatDayLabel(iso) {
    if (chatDay(iso) === chatDay(new Date().toISOString())) return "היום";
    if (chatDay(iso) === chatDay(new Date(Date.now() - 86400000).toISOString())) return "אתמול";
    return new Date(iso).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jerusalem" });
  }

  function chatTime(iso) {
    return new Date(iso).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jerusalem" });
  }

  // A page of the site opens here; any other address in a new tab.
  function postLinkHtml(link) {
    if (!link) return "";
    const outside = !link.startsWith("/");
    return `<a class="btn btn-candy stu-btn stu-btn--again" href="${esc(link)}"${outside ? ' target="_blank" rel="noopener noreferrer"' : ""}>פתיחת הקישור</a>`;
  }

  const TASK_ICONS = {
    exercise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>',
    // Two notebooks, one on the other, with a check: a lesson's practice.
    set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3.5h10a2 2 0 0 1 2 2v11"/><rect x="4" y="6.5" width="13" height="15" rx="2"/><path d="m7.5 14 2.5 2.5 4-4.5"/></svg>',
    lesson: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  };

  // An exercise the teacher sent the class: its name and topic, and the
  // button that opens it — done once solved after it was sent (the server
  // works that out), with the score.
  function classTaskHtml(post) {
    const task = post.task;
    const lesson = task.type === "lesson";
    const url = exerciseUrl(task);
    const action = post.doneAt
      ? `<span class="stu-hw-done">${ICONS.check} ${lesson ? "צפית!" : `בוצע!${post.total ? ` <span dir="ltr">${post.score}/${post.total}</span>` : ""}`}</span>
         <a class="btn btn-candy stu-btn stu-btn--again" href="${esc(url)}">${lesson ? "לצפות שוב" : "לתרגל שוב"}</a>`
      : `<a class="btn btn-primary btn-candy stu-btn" href="${esc(url)}">${lesson ? "לשיעור" : "להתחלה"}</a>`;
    return {
      card: `
        <span class="cc-task">
          <span class="cc-task-icon">${lesson ? TASK_ICONS.lesson : TASK_ICONS.exercise}</span>
          <span class="cc-task-text">
            <b><bdi>${esc(taskName(task))}</bdi></b>
            <small><bdi>${esc(task.topicTitle)}</bdi></small>
          </span>
        </span>`,
      action,
    };
  }

  // One message from the teacher: a chip for a task / an assignment / a
  // guide / an exercise, the words, the due date, and "סיימתי" on a task
  // (an exercise has its own button).
  function chatMsgHtml(post, tail) {
    const exercise = post.kind === "exercise" && post.task ? classTaskHtml(post) : null;
    const canDone = DONE_KINDS.includes(post.kind);
    const late = DUE_DATES && (canDone || exercise) && !post.doneAt && !!post.dueDate && post.dueDate < todayKey();
    const done = exercise
      ? exercise.action
      : canDone
      ? post.doneAt
        ? `<span class="stu-hw-done">${ICONS.check} סיימתי!</span>
           <button type="button" class="stu-post-undo" data-post-done="${esc(post.id)}" data-done="0">ביטול</button>`
        : `<button type="button" class="btn btn-primary btn-candy stu-btn" data-post-done="${esc(post.id)}" data-done="1">סיימתי</button>`
      : "";
    return `
      <li class="cc-msg is-in is-${esc(post.kind)}${tail ? " has-tail" : ""}${post.doneAt ? " is-done" : ""}">
        ${post.kind !== "note" ? `<span class="cc-kind">${esc(POST_KINDS[post.kind] || POST_KINDS.note)}</span>` : ""}
        ${exercise ? exercise.card : ""}
        ${post.title ? `<p class="cc-title">${esc(post.title)}</p>` : ""}
        ${post.text ? `<p class="cc-text">${esc(post.text)}</p>` : ""}
        ${DUE_DATES && post.dueDate ? `<span class="cc-due${late ? " is-late" : ""}">${ICONS.calendar}${late ? "באיחור — " : ""}עד ${esc(fmtDue(post.dueDate))}</span>` : ""}
        ${post.link || done ? `<div class="cc-actions">${postLinkHtml(post.link)}${done}</div>` : ""}
        <span class="cc-meta"><span class="cc-time">${esc(chatTime(post.at))}</span></span>
      </li>`;
  }

  // The messages oldest first, a day chip where the day changes, and a
  // "הודעות חדשות" bar before the first one since the last visit.
  function chatLogHtml(posts, seen) {
    let lastDay = "";
    let unread = false;
    return [...posts]
      .sort((a, b) => a.at.localeCompare(b.at))
      .map((post) => {
        let head = "";
        if (chatDay(post.at) !== lastDay) {
          lastDay = chatDay(post.at);
          head += `<li class="cc-day"><span>${esc(chatDayLabel(post.at))}</span></li>`;
        }
        if (seen && post.at > seen && !unread) {
          unread = true;
          head += `<li class="cc-unread" data-unread><span>הודעות חדשות</span></li>`;
        }
        return head + chatMsgHtml(post, !!head);
      })
      .join("");
  }

  // Each class the student joined is a chat, as in a WhatsApp group where
  // only the teacher writes. `seen`: the newest update shown on the last
  // visit, read before this visit marks everything seen.
  function classHtml(student, seen) {
    return liveHtml() + (student.classes || [])
      .map(
        (c) => `
        <section class="stu-class class-chat" data-chat="${esc(c.id)}">
          <header class="cc-head">
            <span class="cc-avatar" aria-hidden="true">${TILE_ICONS.board}</span>
            <span class="cc-head-text">
              <b class="cc-name"><bdi>${esc(c.name)}</bdi></b>
              ${c.teacherName ? `<span class="cc-sub">המורה: <bdi>${esc(c.teacherName)}</bdi></span>` : ""}
            </span>
          </header>
          <ol class="cc-log" aria-label="ההודעות מהמורה">
            ${c.posts.length ? chatLogHtml(c.posts, seen) : `<li class="cc-notice">המורה עוד לא שלח הודעות לכיתה</li>`}
          </ol>
          <p class="cc-locked">${ICONS.lock}רק המורה שולח הודעות בכיתה</p>
        </section>`
      )
      .join("");
  }

  // The chat opens at the new messages, or at the newest; after "סיימתי"
  // it stays where it was.
  let chatScroll = null;

  function bindClass() {
    app.querySelectorAll(".class-chat").forEach((chat) => {
      const log = chat.querySelector(".cc-log");
      const kept = chatScroll?.[chat.dataset.chat];
      if (kept !== undefined) log.scrollTop = kept;
      else {
        const unread = log.querySelector("[data-unread]");
        log.scrollTop = unread ? unread.offsetTop - 8 : log.scrollHeight;
      }
    });
    chatScroll = null;
    app.querySelectorAll("[data-post-done]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        chatScroll = Object.fromEntries([...app.querySelectorAll(".class-chat")].map((chat) => [chat.dataset.chat, chat.querySelector(".cc-log").scrollTop]));
        try {
          const res = await fetch("/api/class-done", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-student-key": key },
            body: JSON.stringify({ postId: btn.dataset.postDone, done: btn.dataset.done === "1" }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) throw new Error(data.error || "לא הצלחנו לשמור — נסו שוב");
          const post = allPosts(current).find((p) => p.id === btn.dataset.postDone);
          if (post) post.doneAt = data.doneAt;
          render(current);
        } catch (err) {
          btn.disabled = false;
          btn.insertAdjacentHTML("afterend", `<span class="stu-test-error" role="alert">${esc(err.message)}</span>`);
        }
      })
    );
  }

  // On the tasks (the student's own area): the way into the class, for a
  // student in one — what's new from the teacher while updates wait.
  function newClassHtml(student) {
    const classes = student.classes || [];
    if (!classes.length) return "";
    const fresh = newPosts(student);
    const title = fresh.length ? (fresh.length === 1 ? "עדכון חדש מהמורה!" : `${fresh.length} עדכונים חדשים מהמורה!`) : "חדר הכיתה";
    const line = fresh.length ? postLabel(fresh[0]) : classes.length === 1 ? classes[0].name : `${classes.length} כיתות`;
    return `
      <a class="stu-new-prize stu-new-class${fresh.length ? " is-fresh" : ""}" href="#class">
        <span class="stu-new-class-art">${TILE_ICONS.board}</span>
        <span class="stu-new-prize-text">
          <b>${title}</b>
          <span><bdi>${esc(line)}</bdi></span>
        </span>
        ${fresh.length ? `<i class="stu-top-dot" aria-hidden="true"></i>` : ""}
      </a>`;
  }

  /* ── Tests the teacher sent: each opens on the English page (#test/<id>).
     Once handed in it shows its grade and a way to ask for a retake; a
     retake the teacher opened shows as a test to take again. ── */

  function testUrl(test) {
    return `/services/english?s=${encodeURIComponent(key)}#test/${encodeURIComponent(test.id)}`;
  }

  function testIsOpen(test) {
    return (test.attempts || []).length < (test.allowed || 1);
  }

  // Open tests first (soonest due first), then the handed-in ones, newest first.
  function sortedTests(list) {
    const lastAt = (t) => String(t.attempts?.[t.attempts.length - 1]?.at || "");
    const open = list.filter(testIsOpen).sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999") || a.assignedAt.localeCompare(b.assignedAt));
    const done = list.filter((t) => !testIsOpen(t)).sort((a, b) => lastAt(b).localeCompare(lastAt(a)));
    return [...open, ...done];
  }

  function testLate(test) {
    return DUE_DATES && testIsOpen(test) && !test.attempts?.length && !!test.dueDate && test.dueDate < todayKey();
  }

  // The test's picture, drawn as the progress map's drawings (progress-
  // road.js CHEST; the user's ask, 2026-12-11): flat colours, no ink, a
  // light edge and a shade side, a soft shadow under it. A clipboard with a
  // test on it — open: empty boxes and a pencil; handed in: every box ticked.
  function testArt(done) {
    const rows = [18.5, 27.5, 36.5]
      .map(
        (y) => `<rect x="36" y="${y}" width="6.5" height="6.5" rx="1.4" fill="#fff" stroke="#8a96a1" stroke-width="1.6"/>
      <path d="M18 ${y + 3.2}h14" stroke="#c9d0d6" stroke-width="2.6" stroke-linecap="round"/>${
        done ? `<path d="m37.4 ${y + 3.4} 1.9 1.9 3.9-4.1" fill="none" stroke="#2fb344" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>` : ""
      }`
      )
      .join("");
    const pencil = done
      ? ""
      : `<g transform="translate(46 39) rotate(30)">
        <rect x="-3.2" y="-22" width="6.4" height="5.5" rx="1.6" fill="#ff8fab"/>
        <rect x="-3.2" y="-17.5" width="6.4" height="3" fill="#c9d0d6"/>
        <rect x="-3.2" y="-14.5" width="6.4" height="16.5" fill="#ffb800"/>
        <rect x="-3.2" y="-22" width="2.2" height="24" fill="#fff" opacity=".45"/>
        <rect x="1" y="-22" width="2.2" height="24" fill="#000" opacity=".15"/>
        <path d="M-3.2 2 0 9.4 3.2 2z" fill="#f4d3ad"/>
        <path d="M-1.2 6.6 0 9.4 1.2 6.6z" fill="#3d3d3d"/>
      </g>`;
    return `<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false">
      <ellipse cx="30" cy="56.6" rx="22" ry="2.6" fill="#000" opacity=".13"/>
      <rect x="9" y="8" width="42" height="47" rx="5" fill="#c98a4b"/>
      <rect x="14" y="14" width="32" height="36" rx="2.5" fill="#fffdf5"/>
      ${rows}
      <path d="M11.8 13v37" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>
      <path d="M30 8h16a5 5 0 0 1 5 5v37a5 5 0 0 1-5 5H30z" fill="#000" opacity=".14"/>
      <rect x="21" y="3.5" width="18" height="10" rx="3" fill="#ffc93c"/>
      <path d="M23.5 6h5" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M30 3.5h6a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-6z" fill="#000" opacity=".16"/>
      <circle cx="30" cy="8.5" r="1.9" fill="#6b4a1e"/>
      ${pencil}
    </svg>`;
  }

  // A test is a special sticker (the user's ask, 2026-12-11): warm gold, so
  // it stands out from the exercise stickers — no shine, no sparkles and no
  // moving light at all (the user's ask, 2026-12-11). It says little: its name
  // and one small chip (the date, or the grade once handed in) — no
  // teacher's note on it (the user's ask, 2026-12-11). Open, the whole
  // sticker leads into the test; the topics show inside it.
  function testCard(test) {
    const attempts = test.attempts || [];
    const last = attempts[attempts.length - 1];
    const open = testIsOpen(test);
    const late = testLate(test);
    const grade = last?.total ? Math.round((last.score / last.total) * 100) : 0;
    const [y, m, d] = (test.dueDate || "").split("-").map(Number);
    const chip = !open
      ? `<span class="stu-test-chip is-grade">ציון <b dir="ltr">${grade}</b></span>${
          !test.retakeAt && test.retakeDeclinedAt ? `<span class="stu-test-chip">לא נפתח מבחן חוזר</span>` : ""
        }`
      : late
        ? `<span class="stu-test-chip is-late">באיחור</span>`
        : DUE_DATES && test.dueDate
          ? `<span class="stu-test-chip">${ICONS.calendar}עד ${esc(new Date(y, m - 1, d).toLocaleDateString("he-IL", { day: "numeric", month: "long" }))}</span>`
          : "";
    const title = open
      ? `<a class="stu-test-name" href="${esc(testUrl(test))}">${esc(testName(test))}<span class="stu-ex-sr"> (${last ? "מבחן חוזר" : "התחלת המבחן"})</span></a>`
      : `<span class="stu-test-name">${esc(testName(test))}</span>`;
    const action = open
      ? ""
      : test.retakeAt
        ? `<span class="stu-test-asked">ביקשת מבחן חוזר</span>`
        : `<button type="button" class="btn btn-candy stu-btn stu-btn--again" data-retake="${esc(test.id)}">בקשת מבחן חוזר</button>`;
    return `
      <li class="stu-test-stk${open ? "" : " is-done"}${late ? " is-late" : ""}">
        <span class="stu-test-icon" aria-hidden="true">${testArt(!open)}</span>
        <span class="stu-test-text">
          ${title}
          ${chip ? `<span class="stu-test-meta">${chip}</span>` : ""}
        </span>
        ${action ? `<span class="stu-test-action">${action}</span>` : ""}
      </li>`;
  }

  // On this computer only (never the live site): a test among the tasks
  // when the teacher sent none, to see how a test looks (the user's ask,
  // 2026-12-11). Remove once a real test is there to look at.
  function demoTest(student) {
    if ((student.tests || []).length) return;
    student.tests = [
      { id: "demo", title: "מבחן: פועל להיות", topics: [], dueDate: "", note: "", assignedAt: new Date().toISOString(), allowed: 1, attempts: [], retakeAt: null },
    ];
  }

  /* ── The tasks tab: under one title, the tests when the teacher sent
     any, then the homework (tasksHtml). ── */

  function bindTasks() {
    app.querySelectorAll("[data-retake]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        const res = await window.StudentProgress.askRetake(btn.dataset.retake);
        const test = (current?.tests || []).find((t) => t.id === btn.dataset.retake);
        if (res.ok && test) {
          Object.assign(test, res.test);
          render(current);
          return;
        }
        btn.disabled = false;
        btn.insertAdjacentHTML("afterend", `<span class="stu-test-error" role="alert">${esc(res.error)}</span>`);
      })
    );
    // The tasks are in a window the button opens (the user's ask,
    // 2026-12-16). It stays open when the page draws itself again (a live
    // lesson starts, a retake is asked).
    const dlg = app.querySelector("#stuTasksDlg");
    const openBtn = app.querySelector("#stuTasksOpen");
    if (dlg && openBtn) {
      const show = () => {
        dlg.showModal();
        tasksDlgOpen = true;
        fitTasksBox();
        hideCutTasks(dlg.querySelector(".stu-tasks-scroll"));
      };
      openBtn.addEventListener("click", show);
      dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
      dlg.addEventListener("close", () => {
        tasksDlgOpen = false;
      });
      if (tasksDlgOpen) show();
    }
    // Inside the window the tasks scroll, and never a task cut in two — the
    // list stops on a task's top edge (scroll-snap), the area ends under a
    // whole task, and once the list rests, a task its edge would still cut
    // hides until it moves.
    const box = app.querySelector(".stu-tasks-scroll");
    if (box) {
      let rest = 0;
      box.addEventListener(
        "scroll",
        () => {
          box.classList.add("is-moving");
          clearTimeout(rest);
          rest = setTimeout(() => {
            hideCutTasks(box);
            box.classList.remove("is-moving");
          }, 140);
        },
        { passive: true }
      );
      new ResizeObserver(() => hideCutTasks(box)).observe(box);
      fitTasksBox();
      hideCutTasks(box);
    }
  }

  const TASK_ITEMS = ".stu-test-stk, .stu-ex-card";

  // Where a task's own box starts and ends, its tilt left out (the tilted
  // corners stick out a little; the area's padding has room for them).
  function taskEdges(el) {
    const r = el.getBoundingClientRect();
    const mid = (r.top + r.bottom) / 2;
    return { top: mid - el.offsetHeight / 2, bottom: mid + el.offsetHeight / 2 };
  }

  function hideCutTasks(box) {
    const b = box.getBoundingClientRect();
    box.querySelectorAll(TASK_ITEMS).forEach((el) => {
      const e = taskEdges(el);
      el.classList.toggle("is-cut", e.top < b.top - 1 || e.bottom > b.bottom + 1);
    });
  }

  // Whether the tasks' window is open (bindTasks opens it again after a
  // new draw).
  let tasksDlgOpen = false;

  function fitTasksBox() {
    const dlg = app.querySelector("#stuTasksDlg");
    const box = dlg?.querySelector(".stu-tasks-scroll");
    if (!box || !dlg.open) return;
    // The window is at most 86% of the screen; the list gets what its
    // title leaves.
    box.style.maxHeight = "none";
    const head = dlg.querySelector(".stu-tasks-dlg-head");
    const frame = dlg.offsetHeight - dlg.clientHeight;
    const room = window.innerHeight * 0.86 - (head ? head.offsetHeight : 60) - frame - 8;
    const max = Math.max(160, Math.min(room, 640));
    box.style.maxHeight = `${max}px`;
    if (box.scrollHeight <= max) return;
    // More tasks than room: the area ends under the last whole task.
    const b = box.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(box).paddingBottom) || 0;
    let fit = 0;
    for (const el of box.querySelectorAll(TASK_ITEMS)) {
      const end = taskEdges(el).bottom - b.top + box.scrollTop + pad;
      if (end > max) break;
      fit = end;
    }
    if (fit) box.style.maxHeight = `${Math.ceil(fit)}px`;
  }

  window.addEventListener("resize", fitTasksBox);
  document.fonts?.ready.then(fitTasksBox);

  /* ── A live lesson the teacher opened to the student's class (lib/
     live-lessons.js): on top of the personal area and the class, a button
     into it (/live/<code>). It comes and goes as the teacher starts and
     ends it — the page listens on the live line. ── */
  let liveNow = [];
  const LIVE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M8.2 15.8a5.4 5.4 0 0 1 0-7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.3 18.7a9.5 9.5 0 0 1 0-13.4M18.7 5.3a9.5 9.5 0 0 1 0 13.4"/></svg>`;

  function liveHtml() {
    return liveNow
      .map(
        (l) => `
      <a class="stu-new-prize stu-live-now" href="/live/${encodeURIComponent(l.code)}">
        <span class="stu-live-art">${LIVE_ICON}</span>
        <span class="stu-new-prize-text">
          <b>המורה מציג שיעור עכשיו!</b>
          <span><bdi>${esc(l.title || "לוחצים ונכנסים לשיעור")}</bdi></span>
        </span>
        <span class="stu-live-go">הצטרפות</span>
      </a>`
      )
      .join("");
  }

  function setLive(list) {
    const next = (Array.isArray(list) ? list : []).filter((l) => /^\d{4}$/.test(String(l?.code || "")));
    if (JSON.stringify(next) === JSON.stringify(liveNow)) return;
    liveNow = next;
    if (current && ["tasks", "class"].includes(currentTab())) render(current);
  }

  function watchLive(student) {
    if (teacherView || !(student.classes || []).length || window.__stuLiveWatch) return;
    window.__stuLiveWatch = true;
    const s = document.createElement("script");
    s.src = "/socket.io/socket.io.js";
    s.onload = () => {
      const socket = window.io();
      socket.on("connect", () => {
        socket.emit("live:watch", { key }, (res) => {
          if (res?.ok) setLive(res.live);
        });
      });
      socket.on("live:class", setLive);
    };
    document.head.appendChild(s);
  }

  function tasksHtml(student) {
    const all = (student.homework || []).filter((hw) => !hwExpired(hw));
    const list = sorted(all);
    const tests = sortedTests(student.tests || []);
    const locked = lockedTasks(all);
    // Everything the teacher left is closed in one button (the user's ask,
    // 2026-12-16): a tap opens it in a window — the tests first, then the
    // homework stickers, then what opens in the coming days. No count on
    // the button (the user's ask, 2026-12-16).
    const inside = list.length || tests.length
      ? `${tests.length ? `<ul class="stu-tests-list">${tests.map(testCard).join("")}</ul>` : ""}
         ${list.length ? `<ul class="stu-ex-grid">${list.map(homeworkCard).join("")}</ul>` : ""}`
      : `<p class="stu-box-none stu-tasks-none">${locked.length ? "אין משימות פתוחות היום" : "המורה לא השאיר משימות בינתיים"}</p>`;
    const soon = locked.length
      ? `<h3 class="stu-tasks-soon"><span class="stu-key">נפתח בקרוב</span></h3>
         <ul class="stu-ex-grid">${locked.map(homeworkCard).join("")}</ul>`
      : "";
    // A square on the right, the daily challenge's on its left, both under
    // the level's points bar (the user's ask, 2026-12-16).
    const homework = `
      <section class="stu-box stu-box--top-sq stu-box--tasks-btn" aria-label="משימות">
        <button type="button" class="stu-top-sq stu-tasks-btn" id="stuTasksOpen" aria-haspopup="dialog">
          <span class="stu-top-sq-icon stu-tasks-btn-icon" aria-hidden="true">${testArt(false)}</span>
          <span class="stu-top-sq-name stu-tasks-btn-name">משימות</span>
        </button>
        <dialog class="stu-dlg stu-tasks-dlg" id="stuTasksDlg" aria-labelledby="stuTasksDlgTitle">
          <div class="stu-tasks-dlg-head">
            <h2 class="stu-dlg-title" id="stuTasksDlgTitle"><span class="stu-key">משימות</span></h2>
            <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
          </div>
          <div class="stu-tasks-scroll" tabindex="0" aria-label="המטלות">
            ${inside}
            ${soon}
          </div>
        </dialog>
      </section>`;
    return `
      ${liveHtml()}
      ${newClassHtml(student)}
      ${levelHtml(student)}
      <div class="stu-top-pair">
        ${dieCutDefs()}
        ${homework}
        ${dailyTaskHtml(student.daily)}
      </div>
      ${newPrizeHtml(student)}
      ${cardsHtml(student.cards)}
      <div class="stu-reminder" id="stuReminder"></div>`;
  }

  /* ── The student's level (the user's ask, 2026-12-16; student-level.js):
     in the middle of the personal area, the level's character, big, and
     "רמה N", with how far it is to the next one. The points are the class
     board's all-time points — an old file without them gets them from the
     board (which counts them). A tap on the character shows every level's
     character: the ones reached, and the ones still ahead as shadows. ── */

  const LEVEL_SEEN_KEY = "pleyi-level-seen";

  // The student's own 3D rider in the middle, in place of the level's
  // character (the user's ask, 2026-12-16; rider-3d.js): a tap opens his
  // items to swap — helmet, shirt, trousers, shoes, bag, bike. false = the
  // level characters (student-level.js) and their window again.
  // Hidden for now (the user's ask, 2026-12-24): no rider in the middle,
  // no "הדמות שלי" window, and the fox on the map. true brings him back.
  const RIDER_3D = false;
  // In the middle instead of the character (the user's ask, 2026-12-24):
  // a circle that fills as the teacher's tasks get done — full, with a
  // tick, once they all are. A tap opens the tasks. false = the character.
  const TASK_RING = true;
  // "רמה N" and its bar under the circle, and the "עלית לרמה" cheer —
  // hidden for now (the user's ask, 2026-12-24). true shows them again.
  const LEVEL_SHOWN = false;
  // The fox drives the map, not the picture the teacher made (the user's
  // ask, 2026-12-24 — "for now"). false = his picture's car again.
  const MAP_FOX = true;
  // Each built character's still picture (rider-3d.js CHARS; made by
  // `node scripts/capture-level-model.js rider`): it shows while he is
  // drawn, and in the row of characters on top of "הדמות שלי".
  const charArt = (id) => `/images/rider/${id}.webp?v=2`;
  const RIDER_ART = charArt("rider");
  const riderOn = () => RIDER_3D && !!window.PleyiRider && !!window.PleyiModel;
  // The 3D characters the user uploaded (the level characters) don't show
  // at all (the user's ask, 2026-12-17): no row of characters on top of
  // "הדמות שלי", and a pick saved before is ignored, so he and the map show
  // his own rider. true brings the row back.
  const CHARS_ROW = false;
  let levelModel = null; // the 3D in the middle, to show a saved outfit
  let levelPoints = null; // his all-time points, once known: the characters ahead stay locked

  // The 3D characters the user uploaded (student-level.js, the level
  // characters) can still be picked instead of the rider he dresses (the
  // user's ask, 2026-12-16): saved as the rider's `pick` (lib/rider.js).
  // → that LEVELS row, or null for his own rider.
  const mapRider = (rider) => {
    if (!rider || CHARS_ROW || !rider.pick) return rider || null;
    const { pick, ...rest } = rider;
    return rest;
  };
  const pickedChar = (rider) => (CHARS_ROW && rider?.pick && window.PleyiLevel?.LEVELS.find((lv) => lv.id === rider.pick)) || null;

  function myPoints(student) {
    const p = student.progress?.points;
    return p ? p.total || 0 : null;
  }

  // The teacher's tasks (the "משימות" window's): the open and done homework
  // — not what opens in the coming days — and the tests.
  function taskCount(student) {
    const hw = sorted((student?.homework || []).filter((hw) => !hwExpired(hw)));
    const tests = student?.tests || [];
    return {
      done: hw.filter((h) => h.doneAt).length + tests.filter((t) => !testIsOpen(t)).length,
      total: hw.length + tests.length,
    };
  }

  // The circle in the middle (TASK_RING): grey, it fills with green from
  // the bottom by how many tasks are done; "2/5" in it, a tick once full.
  function taskRingHtml() {
    const { done, total } = taskCount(current);
    const all = total > 0 && done >= total;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const label = !total ? "אין משימות בינתיים" : all ? "כל המשימות בוצעו" : `בוצעו ${done} מתוך ${total} משימות`;
    const mid = all
      ? `<span class="stu-ring-check">${ICONS.check}</span>`
      : `<span class="stu-ring-num" dir="ltr">${done}/${total}</span><span class="stu-ring-word">משימות</span>`;
    return `
      <button type="button" class="stu-level-art stu-task-ring${all ? " is-full" : ""}" id="stuLevelArt" aria-haspopup="dialog" aria-label="${label}">
        <span class="stu-ring-disc" aria-hidden="true">
          ${pct ? `<span class="stu-ring-fill" style="height:${pct}%"></span>` : ""}
          <span class="stu-ring-mid">${mid}</span>
        </span>
      </button>`;
  }

  function levelInnerHtml(points) {
    const L = window.PleyiLevel.of(points || 0);
    const rider = riderOn();
    const pick = rider ? pickedChar(current?.rider) : null;
    // The character he picked (the rider, the skater…) and how big he shows.
    const zoom = pick ? pick.zoom || 1 : rider ? window.PleyiRider.view(current?.rider).zoom : L.zoom;
    const art = pick ? pick.art : rider ? charArt(window.PleyiRider.charOf(current?.rider)) : L.art;
    // "רמה N" under the character, right over the bar, and no "עוד X
    // נקודות לרמה…" line under the bar (the user's asks, 2026-12-16).
    const charHtml = TASK_RING
      ? taskRingHtml()
      : `
      <button type="button" class="stu-level-art" id="stuLevelArt" style="--lvl-zoom:${zoom}" aria-haspopup="dialog" aria-label="${rider ? "הדמות שלי: החלפת דמות ופריטים" : "הדמויות של כל הרמות"}">
        <img src="${esc(art)}" alt="" decoding="async">
      </button>`;
    if (!LEVEL_SHOWN) return charHtml;
    return `${charHtml}
      <span class="stu-level-num">רמה <b>${L.level}</b></span>
      <span class="stu-level-bar" role="progressbar" aria-label="ההתקדמות לרמה הבאה" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${L.pct}"><span style="width:${L.pct}%"></span></span>`;
  }

  function levelHtml(student) {
    if (!window.PleyiLevel) return "";
    const points = myPoints(student);
    return `
      <section class="stu-level${points == null ? " is-loading" : ""}" id="stuLevel" aria-label="הרמה שלי">
        ${levelInnerHtml(points)}
      </section>
      <dialog class="stu-dlg stu-levels-dlg" id="stuLevelsDlg" aria-labelledby="stuLevelsTitle"></dialog>
      <dialog class="stu-dlg stu-rider-dlg" id="stuRiderDlg" aria-labelledby="stuRiderTitle"></dialog>`;
  }

  /* ── The rider's items (rider-3d.js): the 3D on top, the six items under
     it, then the chosen item's shapes and colours. A change shows at once;
     "שמירה" keeps it, closing without it leaves him as he was. ── */

  const RIDER_ICONS = {
    helmet: `<path d="M3.5 17.5V13a8.5 8.5 0 0 1 17 0v4.5z"/><path d="M12.5 11h8v4h-8z"/>`,
    shirt: `<path d="M8.5 3.5 3 6.8l2 4.2 2.5-1.3v10.8h9V9.7l2.5 1.3 2-4.2-5.5-3.3a3.5 3.5 0 0 1-7 0z"/>`,
    pants: `<path d="M6 3.5h12l1.4 17h-5L12 10.5l-2.4 10h-5z"/>`,
    shoes: `<path d="M3 18V9h5l2.2 3.2 6.3 1.6c2.8.7 4.5 2 4.5 3.2V18z"/><path d="M3 15h18"/>`,
    bag: `<rect x="5" y="7" width="14" height="13.5" rx="3.5"/><path d="M9 7V5.8a3 3 0 0 1 6 0V7M8.5 14h7"/>`,
    bike: `<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9.5 10h5l4 6.5M14.5 10l-1.6-3.5h-2.6"/>`,
    // The other characters' items (rider-3d.js CHARS, a part's `icon`).
    cap: `<path d="M4.5 16a7.5 7.5 0 0 1 15 0z"/><path d="M19.5 16h3M12 8.5V7"/>`,
    glasses: `<circle cx="7" cy="13" r="3.5"/><circle cx="17" cy="13" r="3.5"/><path d="M10.5 13h3M3.5 13 2 10M20.5 13 22 10"/>`,
    board: `<rect x="2.5" y="9.5" width="19" height="4" rx="2"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/>`,
    spray: `<rect x="6" y="9" width="8" height="12" rx="1.5"/><path d="M8 9V6.5h4V9M10 6.5V5h2.5M17 4.5h.01M19.5 6.5h.01M19.5 2.8h.01M17 8.5h.01"/>`,
    hair: `<circle cx="12" cy="13" r="7.5"/><path d="M4.6 12.2C5.3 7.6 8.3 5.5 12 5.5s6.7 2.1 7.4 6.7c-2.6-1.6-4.9-2-7.4-.7-2.5-1.3-4.8-.9-7.4.7z"/>`,
    band: `<circle cx="12" cy="12.5" r="8"/><path d="M4.4 10h15.2M4.2 13.6h15.6"/>`,
    tank: `<path d="M8.5 3.5 7.5 8C6.9 9.6 5.5 10.4 5 11v9.5h14V11c-.5-.6-1.9-1.4-2.5-3l-1-4.5a3.5 3.5 0 0 1-7 0z"/>`,
    ball: `<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17M6.2 5.8c2.9 3.2 2.9 9.2 0 12.4M17.8 5.8c-2.9 3.2-2.9 9.2 0 12.4"/>`,
    socks: `<path d="M8 3h6v9l4.3 3.3a3 3 0 0 1-3.6 4.8L9 16.3a3 3 0 0 1-1-2.2z"/><path d="M8 6.5h6"/>`,
    suit: `<circle cx="12" cy="6" r="3.5"/><path d="M6 21v-6a6 6 0 0 1 12 0v6z"/><path d="M9.5 15.5h5"/>`,
    visor: `<circle cx="12" cy="12" r="8.5"/><path d="M6.5 11.5c0-2.2 2.5-4 5.5-4s5.5 1.8 5.5 4v1c0 2-2.5 3.5-5.5 3.5s-5.5-1.5-5.5-3.5z"/>`,
    pack: `<rect x="5" y="3.5" width="5.5" height="13" rx="2.75"/><rect x="13.5" y="3.5" width="5.5" height="13" rx="2.75"/><path d="M7.75 17v3.5M16.25 17v3.5"/>`,
    flame: `<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.7 3-5.8 4-9.3 2.6 1.6 3.6 3.8 3.4 6 1-.6 1.7-1.6 2-2.8 1.9 1.6 3.6 3.9 3.6 6.4 0 3.4-2.7 5.9-6.5 5.9z"/>`,
    gloves: `<path d="M7.5 21v-4L5 12.6a1.6 1.6 0 0 1 2.7-1.7L9.5 13V5.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V6.5a1.5 1.5 0 0 1 3 0V16a5 5 0 0 1-2 4v1z"/>`,
    boots: `<path d="M6 3h7v10l5.5 2.2a2.5 2.5 0 0 1 1.5 2.3V20H6z"/><path d="M6 17h14"/>`,
  };
  const COLOR_NAMES = {
    black: "שחור", white: "לבן", grey: "אפור", red: "אדום", orange: "כתום", yellow: "צהוב", green: "ירוק", teal: "טורקיז",
    blue: "כחול", navy: "כחול כהה", purple: "סגול", brown: "חום", beige: "בז׳", khaki: "חאקי", denim: "ג׳ינס",
    blond: "בלונד", ginger: "ג׳ינג׳י", gold: "זהב", silver: "כסף", lime: "ירוק בהיר", sky: "תכלת",
  };

  // The characters on top of the window (the user's ask, 2026-12-17): the
  // boys built in rider-3d.js — the rider, the skater, the basketball and
  // football players, the space flyer — each dressed with his own items
  // below; and, with CHARS_ROW, the uploaded ones (one ahead of his level
  // is a dark shadow with the points it opens at).
  function riderCharsHtml(charId, pickId) {
    const built = window.PleyiRider.CHARS.map((ch) => {
      const on = !pickId && ch.id === charId;
      return `
        <button type="button" class="stu-rider-char${on ? " is-on" : ""}" data-char="${ch.id}" aria-pressed="${on}">
          <img src="${esc(charArt(ch.id))}" alt="" decoding="async"><span${ch.label.length > 7 ? ' class="is-long"' : ""}>${esc(ch.label)}</span>
        </button>`;
    }).join("");
    if (!CHARS_ROW) return `<div class="stu-rider-chars is-built">${built}</div>`;
    const ready = window.PleyiLevel.LEVELS.filter((lv) => lv.id && lv.model)
      .map((lv) => {
        const open = lv.from === 0 || lv.id === pickId || (levelPoints != null && levelPoints >= lv.from);
        const on = lv.id === pickId;
        const label = open
          ? esc(lv.name)
          : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>${lv.from.toLocaleString("he-IL")} נק׳`;
        return `
        <button type="button" class="stu-rider-char${on ? " is-on" : ""}${open ? "" : " is-locked"}" data-pick="${esc(lv.id)}" aria-pressed="${on}"${open ? "" : ` disabled aria-label="${esc(lv.name)}: נפתח ב־${lv.from.toLocaleString("he-IL")} נקודות"`}>
          <img src="${esc(lv.art)}" alt="" decoding="async"><span>${label}</span>
        </button>`;
      })
      .join("");
    return `<div class="stu-rider-chars">${built}${ready}</div>`;
  }

  // One character's six item stickers.
  function riderPartsHtml(charId) {
    const ch = window.PleyiRider.CHARS.find((c) => c.id === charId) || window.PleyiRider.CHARS[0];
    return ch.parts
      .map(
        (p) => `
        <button type="button" class="stu-rider-part" data-part="${p.id}" aria-pressed="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RIDER_ICONS[p.icon || p.id] || ""}</svg>
          <span${p.label.length > 6 ? ' class="is-long"' : ""}>${esc(p.label)}</span>
        </button>`
      )
      .join("");
  }

  function riderDialogHtml(charId, pickId) {
    return `
      <div class="stu-dlg-body stu-rider-body">
        <div class="stu-dlg-head">
          <h2 class="stu-dlg-title" id="stuRiderTitle"><span class="stu-key">הדמות שלי</span></h2>
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        ${riderCharsHtml(charId, pickId)}
        <div class="stu-rider-stage" id="stuRiderStage"><img src="${esc(charArt(charId))}" alt="" decoding="async"></div>
        <div class="stu-rider-dress" id="stuRiderDress">
          <div class="stu-rider-parts" id="stuRiderParts">${riderPartsHtml(charId)}</div>
          <div class="stu-rider-opts" id="stuRiderOpts"></div>
        </div>
        <p class="stu-rider-msg" id="stuRiderMsg" role="status" hidden></p>
        <button type="button" class="stu-rider-save" id="stuRiderSave">שמירה</button>
      </div>`;
  }

  function riderOptsHtml(part, item) {
    const styles = part.styles
      .map(([id, label]) => `<button type="button" class="stu-rider-style${item.style === id ? " is-on" : ""}" data-style="${id}" aria-pressed="${item.style === id}">${esc(label)}</button>`)
      .join("");
    const swatches = (list, chosen, attr) =>
      list
        .map((c) => `<button type="button" class="stu-rider-color${chosen === c ? " is-on" : ""}" data-${attr}="${c}" style="--c:${window.PleyiRider.COLORS[c]}" aria-pressed="${chosen === c}" aria-label="${COLOR_NAMES[c] || c}"></button>`)
        .join("");
    // Nothing worn (no bag, no cap): no colour to pick for it.
    const colors = item.style === "none" ? "" : `<div class="stu-rider-row stu-rider-colors">${swatches(part.colors, item.color, "color")}</div>`;
    const accents = part.accents
      ? `<span class="stu-rider-label"><span class="stu-key">${esc(part.accentLabel || "פסים")}</span></span><div class="stu-rider-row stu-rider-colors">${swatches(part.accents, item.accent, "accent")}</div>`
      : "";
    // A part with colours only (the ball, the flame) has no shapes row.
    return `${styles ? `<div class="stu-rider-row">${styles}</div>` : ""}${colors}${accents}`;
  }

  function openRider() {
    const dlg = app.querySelector("#stuRiderDlg");
    if (!dlg || !current || !riderOn()) return;
    const R = window.PleyiRider;
    // His whole outfit: the character he picked and every character's items.
    let draft = R.clean(current.rider);
    let charId = R.charOf(draft);
    // The uploaded character picked (a LEVELS row's id), or "".
    let pickId = pickedChar(current.rider)?.id || "";
    const partsOf = () => (R.CHARS.find((c) => c.id === charId) || R.CHARS[0]).parts;
    let partId = partsOf()[0].id;
    dlg.innerHTML = riderDialogHtml(charId, pickId);
    const stage = dlg.querySelector("#stuRiderStage");
    const dress = dlg.querySelector("#stuRiderDress");
    const partsBox = dlg.querySelector("#stuRiderParts");
    const opts = dlg.querySelector("#stuRiderOpts");
    const msg = dlg.querySelector("#stuRiderMsg");
    const save = dlg.querySelector("#stuRiderSave");
    let view = null;

    // The stage shows the character picked: a built one (the items under
    // it dress him), or an uploaded one (nothing to dress, the items hide).
    const showChar = () => {
      const lv = pickedChar({ pick: pickId });
      for (const b of dlg.querySelectorAll(".stu-rider-char")) {
        const on = lv ? b.dataset.pick === pickId : b.dataset.char === charId;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      }
      dress.hidden = !!lv;
      view?.destroy();
      stage.querySelector("img").src = lv ? lv.art : charArt(charId);
      view = window.PleyiModel.mount(stage, lv ? lv.model : R.build(draft), lv ? {} : { yaw: R.view(draft).yaw });
    };
    dlg.querySelector(".stu-rider-chars").addEventListener("click", (e) => {
      const b = e.target.closest("[data-char], [data-pick]");
      if (!b || b.disabled) return;
      if (b.dataset.pick) {
        if (b.dataset.pick === pickId) return;
        pickId = b.dataset.pick;
      } else {
        if (!pickId && b.dataset.char === charId) return;
        pickId = "";
        charId = b.dataset.char;
        draft = R.clean({ ...draft, char: charId });
        partId = partsOf()[0].id;
        partsBox.innerHTML = riderPartsHtml(charId);
        showPart();
      }
      msg.hidden = true;
      showChar();
    });

    const showPart = () => {
      for (const b of dlg.querySelectorAll(".stu-rider-part")) {
        const on = b.dataset.part === partId;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      }
      opts.innerHTML = riderOptsHtml(partsOf().find((p) => p.id === partId), R.itemsOf(draft, charId)[partId]);
    };
    const redraw = () => {
      showPart();
      view?.setModel(R.build(draft));
    };

    partsBox.addEventListener("click", (e) => {
      const b = e.target.closest("[data-part]");
      if (!b) return;
      partId = b.dataset.part;
      showPart();
    });
    opts.addEventListener("click", (e) => {
      const b = e.target.closest("[data-style], [data-color], [data-accent]");
      if (!b) return;
      const items = R.itemsOf(draft, charId);
      const item = { ...items[partId] };
      if (b.dataset.style) item.style = b.dataset.style;
      if (b.dataset.color) item.color = b.dataset.color;
      if (b.dataset.accent) item.accent = b.dataset.accent;
      draft = R.withItems(draft, charId, { ...items, [partId]: item });
      msg.hidden = true;
      redraw();
    });
    save.addEventListener("click", async () => {
      save.disabled = true;
      // Every character's items stay kept, for when he goes back to one.
      const chosen = pickId ? { ...draft, pick: pickId } : draft;
      const res = await window.StudentProgress.setRider(chosen);
      save.disabled = false;
      if (!res.ok) {
        msg.textContent = res.error;
        msg.hidden = false;
        return;
      }
      const was = pickedChar(current.rider)?.id || "";
      const wasChar = R.charOf(current.rider);
      current.rider = res.rider || chosen;
      // The same character: only his items change. Another one: drawn anew
      // (his own size and turn).
      if (!was && !pickId && wasChar === charId) levelModel?.setModel(R.build(current.rider));
      else showLevelChar();
      dlg.close();
    });
    dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
    dlg.onclick = (e) => {
      if (e.target === dlg) dlg.close();
    };
    dlg.onclose = () => {
      view?.destroy();
      view = null;
    };

    showPart();
    dlg.showModal();
    showChar();
  }

  function levelsDialogHtml(points) {
    const L = window.PleyiLevel.of(points || 0);
    const rows = window.PleyiLevel.LEVELS.map((lv, i) => {
      const n = i + 1;
      const got = n <= L.level;
      const note = n === L.level ? "הרמה שלך" : got ? "עברת" : `${lv.from.toLocaleString("he-IL")} נק׳`;
      return `
        <li class="stu-levels-item${got ? " is-got" : ""}${n === L.level ? " is-now" : ""}">
          <img src="${esc(lv.art)}" alt="" decoding="async">
          <b>רמה ${n}</b>
          <span>${esc(note)}</span>
        </li>`;
    }).join("");
    return `
      <div class="stu-dlg-body">
        <div class="stu-dlg-head">
          <h2 class="stu-dlg-title" id="stuLevelsTitle"><span class="stu-key">הדמויות של הרמות</span></h2>
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        <ul class="stu-levels-list${window.PleyiLevel.LEVELS.length <= 6 ? " is-few" : ""}">${rows}</ul>
      </div>`;
  }

  // A new level since this device last showed it: confetti and a cheer
  // (celebrate.js — it becomes a sticker too). The first look only notes it.
  function cheerLevel(level) {
    if (!LEVEL_SHOWN || teacherView || new URLSearchParams(location.search).has("peek")) return;
    try {
      const all = JSON.parse(localStorage.getItem(LEVEL_SEEN_KEY)) || {};
      const seen = all[key];
      // The level now, not the highest ever: when the points a level needs
      // go up (level 2 moved from 400 to 3,000, 2026-12-16), the cheer still
      // comes once he really gets there.
      all[key] = level;
      localStorage.setItem(LEVEL_SEEN_KEY, JSON.stringify(all));
      if (seen && level > seen) window.PleyiCelebrate?.show([{ icon: "trophy", lead: `עלית לרמה ${level}`, title: "קיבלת דמות חדשה" }]);
    } catch {
      /* ignore */
    }
  }

  async function bindLevel(student) {
    const box = app.querySelector("#stuLevel");
    const dlg = app.querySelector("#stuLevelsDlg");
    if (!box || !dlg) return;
    let points = myPoints(student);
    levelPoints = points;
    // On the box, so it still works when the character inside is redrawn.
    box.addEventListener("click", (e) => {
      if (!e.target.closest("#stuLevelArt")) return;
      if (TASK_RING) {
        app.querySelector("#stuTasksOpen")?.click();
        return;
      }
      if (riderOn()) {
        if (!teacherView) openRider();
        return;
      }
      dlg.innerHTML = levelsDialogHtml(points);
      dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
      dlg.showModal();
      dlg.querySelector(".stu-levels-item.is-now")?.scrollIntoView({ block: "center" });
    });
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
    if (points == null) {
      const board = await window.StudentProgress?.leaderboard();
      const me = board?.rows?.find((r) => r.isMe);
      points = me ? me.total || 0 : 0;
      if (!box.isConnected) return;
      levelPoints = points;
      box.innerHTML = levelInnerHtml(points);
      box.classList.remove("is-loading");
    }
    mountLevelModel(box, points);
    cheerLevel(window.PleyiLevel.of(points).level);
  }

  // The character in the middle again, after "הדמות שלי" saved another one.
  function showLevelChar() {
    const box = app.querySelector("#stuLevel");
    if (!box) return;
    levelModel?.destroy();
    box.innerHTML = levelInnerHtml(levelPoints);
    mountLevelModel(box, levelPoints);
  }

  // The level's 3D character (model-spin.js, the user's ask 2026-12-16): a
  // drag turns him round, a tap still opens the levels window. His picture
  // shows until he's drawn, and stays if the phone can't draw 3D.
  function mountLevelModel(box, points) {
    const L = window.PleyiLevel.of(points || 0);
    const art = box.querySelector("#stuLevelArt");
    levelModel = null;
    if (TASK_RING) return;
    if (art && riderOn()) {
      // An uploaded character he picked, or his own dressed rider.
      const pick = pickedChar(current?.rider);
      levelModel = pick
        ? window.PleyiModel.mount(art, pick.model, { intro: true })
        : window.PleyiModel.mount(art, window.PleyiRider.build(current?.rider), { intro: true, yaw: window.PleyiRider.view(current?.rider).yaw });
      return;
    }
    if (!art || !L.model || !window.PleyiModel) return;
    window.PleyiModel.mount(art, L.model, { intro: true });
  }

  /* ── "My map": the learning path, a stage at a time. On top, how far the
     student got on the whole path; under it a card for every stage, up to
     the goal — reading an unseen — and the vocabulary topics after it. One
     stage is open: the one the student practiced in last. An open stage
     shows its topics as numbered dots, coloured by what the student did,
     and the topic picked under them — how far they got and the way into
     it; its lessons and the exercises they solved open in a dialog.
     Every subject the student practiced has a map of its own: with more
     than one, buttons on top pick it — at first the one practiced last. ── */

  // What the page can show, by the link's #hash; the tasks when there's none.
  const VIEWS = ["tasks", "class", "daily", "map", "prizes", "board", "me", "library"];

  // The map as one winding road with a dot per topic (progress-road.js) —
  // the same map the teacher sees in the student's file. false brings back
  // the stage cards below.
  const ROAD_MAP = true;

  const STATUS = {
    done: { node: "סיימת", about: "סיימת את כל הנושא — כל הכבוד!" },
    started: { node: "התחלת", about: "התחלת את הנושא." },
    skipped: { node: "דילגת", about: "דילגת על הנושא הזה.\nאפשר לחזור אליו מתי שרוצים." },
    ahead: { node: "עוד לא", about: "עוד לא הגעת לנושא הזה." },
  };

  let current = null;

  // The subject the map shows ({ id, title, map }), and the one the student
  // picked on its buttons.
  let shown = null;
  let pickedSubject = null;

  // Where a subject's topics are; the school subjects are /services/<id>.
  const SUBJECT_PAGES = { english: "/services/english", "road-safety": "/road-safety" };

  // The daily challenge and the prizes are off the bar for now
  // (StudentBar.ALL_TABS): their #hash opens the student's own area.
  const HIDDEN_VIEWS = window.StudentBar.ALL_TABS ? [] : ["daily", "prizes"];

  function currentTab() {
    const tab = location.hash.slice(1);
    return VIEWS.includes(tab) && !HIDDEN_VIEWS.includes(tab) ? tab : "tasks";
  }

  // Coming in through the link from outside the site (a message, a saved
  // link, the app), the page always opens on the student's own area, even
  // with an old #hash on it; from the site's own pages (the bar on a library
  // page), the back button or a reload it keeps the #hash.
  (() => {
    if (!location.hash || location.hash === "#tasks" || teacherView) return;
    const nav = performance.getEntriesByType?.("navigation")?.[0];
    if (nav && nav.type !== "navigate") return;
    let fromSite = false;
    try {
      fromSite = !!document.referrer && new URL(document.referrer).origin === location.origin;
    } catch {
      /* ignore */
    }
    if (!fromSite) history.replaceState(null, "", location.pathname + location.search);
  })();

  // The map's links tell the page they open (english-learning.js) that the
  // student came from the map: leaving the lesson or exercise, or finishing
  // it, goes back here (user request, 2026-12-09). Not on the teacher's screen.
  const FROM_MAP = teacherView ? "" : "&from=map";

  function topicUrl(topic) {
    const page = SUBJECT_PAGES[shown.id] || `/services/${shown.id}`;
    return `${page}?s=${encodeURIComponent(key)}${FROM_MAP}#${encodeURIComponent(topic.id)}`;
  }

  // A tap on a topic on the map: its lesson, open over the topic's page
  // (english-learning.js #<topic>/lesson-<id>, as a lesson task's link).
  // On the teacher's screen without ?s=, which would link it to the student.
  function lessonUrl(topic, lesson) {
    const page = SUBJECT_PAGES[shown.id] || `/services/${shown.id}`;
    const linked = teacherView ? "" : `?s=${encodeURIComponent(key)}${FROM_MAP}`;
    return `${page}${linked}#${encodeURIComponent(topic.id)}/lesson-${encodeURIComponent(lesson.id)}`;
  }

  function percent(topic) {
    return topic.items ? Math.round((topic.did / topic.items) * 100) : 0;
  }

  // The share of the lessons and exercises the student did in these topics.
  function share(topics) {
    const items = topics.reduce((sum, topic) => sum + topic.items, 0);
    const did = topics.reduce((sum, topic) => sum + topic.did, 0);
    return items ? Math.round((did / items) * 100) : 0;
  }

  // Each stage's first topic number: they run on along the whole path, as
  // on the Learn English page.
  function firstNums(stages) {
    let num = 1;
    return stages.map((stage) => {
      const first = num;
      num += stage.topics.length;
      return first;
    });
  }

  // The topic a stage shows when it opens: the first one not done yet.
  function firstOpen(stage) {
    return Math.max(0, stage.topics.findIndex((topic) => topic.status !== "done"));
  }

  // The stage the placement test (#placement on the English page) said to
  // start in, while the student hasn't practiced since; -1 otherwise. Only
  // the English map has one (lib/english-map.js).
  function placedStage(map) {
    const placed = map.placement;
    if (!placed?.stageId) return -1;
    const last = lastPractice(map);
    if (last && last > placed.at) return -1;
    return map.stages.findIndex((stage) => stage.id === placed.stageId);
  }

  // The stage open with the map, and its topic: just after a placement test
  // its stage, else where the student practiced last, or else the first
  // topic they haven't finished. None once every topic is done.
  function startPoint(map) {
    const stages = map.stages;
    const placed = placedStage(map);
    if (placed >= 0) return { stage: placed, topic: firstOpen(stages[placed]) };
    let stage = stages.findIndex((s) => s.topics.some((topic) => topic.id === map.here));
    if (stage >= 0) return { stage, topic: stages[stage].topics.findIndex((topic) => topic.id === map.here) };
    stage = stages.findIndex((s) => s.topics.some((topic) => topic.status !== "done"));
    return { stage, topic: stage >= 0 ? firstOpen(stages[stage]) : 0 };
  }

  // "השוואה: bigger, the biggest" → its Hebrew name and its English words,
  // each on a line of its own (mixed on one line, they come out jumbled).
  function titleParts(title) {
    const match = /^(.+?)(?::\s+|\s+[–-]\s+|(?<=\?)\s+)([A-Za-z].*)$/.exec(title);
    return match ? [match[1], match[2]] : [title, ""];
  }

  // A topic's dot: its number (a check once it's done), coloured by what
  // the student did. The topic they practiced last glows.
  function stepHtml(topic, i, num, picked, here) {
    const pct = percent(topic);
    return `
      <button type="button" class="stu-step is-${topic.status}${picked ? " is-picked" : ""}${here ? " is-here" : ""}" data-step="${i}" style="--p:${pct}" aria-pressed="${picked}"
        aria-label="נושא ${num}: ${esc(topic.title)} — ${esc(STATUS[topic.status].node)}${topic.status === "started" ? ` ${pct}%` : ""}">${topic.status === "done" ? ICONS.check : num}</button>`;
  }

  // The picked topic: its name and the way into it. The teacher has an "i"
  // too, with its lessons and the exercises the student solved.
  function focusHtml(topic) {
    const [name, en] = titleParts(topic.title);
    const more = teacherView
      ? `<button type="button" class="stu-focus-more" data-topic="${esc(topic.id)}" aria-haspopup="dialog" aria-label="שיעורים ותרגילים" title="שיעורים ותרגילים">${ICONS.info}</button>`
      : "";
    return `
      <div class="stu-focus">
        <h3 class="stu-focus-title">
          ${esc(name)}
          ${en ? `<span class="stu-focus-en" dir="ltr" lang="en">${esc(en)}</span>` : ""}
        </h3>
        <div class="stu-focus-acts">
          <a class="btn btn-primary btn-candy stu-btn" href="${esc(topicUrl(topic))}">${topic.did ? "להמשיך" : "להתחיל"}</a>
          ${more}
        </div>
      </div>`;
  }

  // An open stage: its topics as dots on a line — green up to the furthest
  // one the student did something in — and the picked topic under them.
  // The vocabulary topics have no order, so no line.
  function stageBodyHtml(stage, first, picked, here) {
    const topics = stage.topics;
    const last = topics.reduce((end, topic, i) => (topic.did ? i : end), -1);
    const walked =
      !stage.side && last > 0 ? `<span class="stu-steps-walked" style="width:calc((100% - 36px) * ${last / (topics.length - 1)})"></span>` : "";
    return `
      <div class="stu-steps${stage.side ? " is-loose" : ""}">
        ${walked}
        ${topics.map((topic, i) => stepHtml(topic, i, first + i, i === picked, topic.id === here)).join("")}
      </div>
      ${focusHtml(topics[picked])}`;
  }

  // A stage's card: its name, and a ring with its number that fills with
  // how much of it is done. Tapping the card opens it. Green once every
  // topic is done, yellow for the stage the student goes on in — that card
  // also says where to go on, with a way straight into it. (Certificates
  // are on the prizes tab.)
  function stageHtml(stages, index, first, open, picked, here, next) {
    const { stage, num } = stageName(stages, index);
    const done = stage.topics.filter((topic) => topic.status === "done").length;
    const total = stage.topics.length;
    const pct = share(stage.topics);
    const goOn = next && stage.topics.includes(next);
    const mark = next ? goOn : stage.topics.some((topic) => topic.id === here);
    const tint = done === total ? "#e4f8ea" : mark ? "#fff4d6" : "#eaf5ff";
    const ring =
      done === total
        ? `<span class="stu-ring is-full" aria-hidden="true">${ICONS.check}</span>`
        : `<span class="stu-ring${pct ? "" : " is-zero"}" style="--p:${pct}" aria-hidden="true">${num || ICONS.cards}</span>`;
    const [nextName] = goOn ? titleParts(next.title) : [""];
    return `
      <section class="stu-stage${open ? " is-open" : ""}${goOn ? " is-next" : ""}" data-stage="${index}" style="--tint:${tint}">
        <div class="stu-stage-head">
          ${ring}
          <h2 class="stu-stage-title">
            <button type="button" class="stu-stage-open" aria-expanded="${open}" aria-controls="stuStage${index}"
              aria-label="${esc(stage.title)} — ${num ? `שלב ${num}` : "לאורך כל הדרך"}, ${done} מתוך ${total} נושאים">${esc(stage.title)}</button>
            ${goOn ? `<span class="stu-stage-next">${next.did ? "ממשיכים מכאן" : "הצעד הבא"}: <b>${esc(nextName)}</b></span>` : ""}
          </h2>
          ${goOn ? `<a class="stu-stage-go" href="${esc(topicUrl(next))}" aria-label="${next.did ? "ממשיכים מכאן" : "הצעד הבא"}: ${esc(nextName)}">${ICONS.go}</a>` : ""}
          <span class="stu-stage-chev" aria-hidden="true">${ICONS.chevron}</span>
        </div>
        <div class="stu-stage-body" id="stuStage${index}"${open ? "" : " hidden"}>${stageBodyHtml(stage, first, picked, here)}</div>
      </section>`;
  }

  // The subjects on the map: English and the school subjects the student
  // did something in (lib/english-map.js) — English alone when there's none.
  function mapSubjects(student) {
    const english = { id: "english", title: "אנגלית", map: student.map };
    const list = [english, ...(student.subjects || [])].filter((subject) => subject.map?.here);
    return list.length ? list : [english];
  }

  // The map's sign switches to any subject: the ones above first, then the
  // ones not started yet (the user's ask, 2026-12-09).
  function signSubjects(student) {
    const english = { id: "english", title: "אנגלית", map: student.map };
    const all = [...mapSubjects(student), english, ...(student.subjects || []), ...(student.moreSubjects || [])];
    return all.filter((subject, i) => subject.map?.stages?.length && all.findIndex((other) => other.id === subject.id) === i);
  }

  function lastPractice(map) {
    return map.stages.flatMap((stage) => stage.topics).reduce((last, topic) => (topic.lastAt > last ? topic.lastAt : last), "");
  }

  function subjectShare(subject) {
    return share(subject.map.stages.flatMap((stage) => stage.topics));
  }

  // The whole path: a box that fills with moving liquid up to the share of
  // its lessons and exercises the student did, the subject's name and that
  // share on it. The student's page has its title on top ("ההתקדמות שלי").
  // A tap on it lists every subject the student started, to switch to.
  function summaryHtml(subject) {
    const pct = subjectShare(subject);
    const title = [teacherView ? "ההתקדמות" : "", subject.title].filter(Boolean).join(" · ");
    return `
      <button type="button" class="stu-map-sum stu-tank" style="--p:${pct}" aria-haspopup="dialog" aria-label="${esc(title)}: עשית ${pct}% מהדרך. החלפת מקצוע">
        <span class="stu-tank-liquid" aria-hidden="true"></span>
        <span class="stu-tank-text" aria-hidden="true">
          <span class="stu-tank-name">${esc(title)}</span>
          <b class="stu-tank-pct" dir="ltr">${pct}%</b>
        </span>
      </button>`;
  }

  // The subjects the student started, each with how far they got; the one
  // shown is teal.
  function subjectsDialogHtml(list) {
    return `
      <div class="stu-dlg-body">
        <div class="stu-dlg-head">
          <span class="stu-dlg-num"></span>
          <button type="button" class="stu-dlg-close" id="stuDlgClose" aria-label="סגירה">${ICONS.close}</button>
        </div>
        <h2 class="stu-dlg-title" id="stuDlgTitle"><span class="stu-key">המקצועות שלי</span></h2>
        <ul class="stu-subj-list">
          ${list
            .map((subject) => {
              const pct = subjectShare(subject);
              return `
            <li>
              <button type="button" class="stu-subj${subject === shown ? " is-on" : ""}" data-subject="${esc(subject.id)}" aria-pressed="${subject === shown}" style="--p:${pct}">
                <span class="stu-subj-name">${esc(subject.title)}</span>
                <span class="stu-subj-bar" aria-hidden="true"><i></i></span>
                <b class="stu-subj-pct" dir="ltr">${pct}%</b>
              </button>
            </li>`;
            })
            .join("")}
        </ul>
        ${list.length < 2 ? `<p class="stu-dlg-none">כשמתחילים לתרגל מקצוע נוסף,<br>הוא יופיע כאן.</p>` : ""}
      </div>`;
  }

  // The end of the road: a finish gate — a checkered banner on two striped
  // posts with waving flags — and under it the trophy on a podium, stars
  // twinkling around it; how many topics are left under the words. Once
  // every topic is done the trophy is a button and confetti falls
  // (bindFinish).
  const FINISH_SPARK = (x, y, s, delay) =>
    `<g transform="translate(${x} ${y})"><path class="stu-gate-spark" style="animation-delay:${delay}s" d="M0 ${-s}Q0 0 ${s} 0Q0 0 0 ${s}Q0 0 ${-s} 0Q0 0 0 ${-s}Z"/></g>`;

  const FINISH_GATE = `<svg class="stu-gate-art" viewBox="0 0 320 200" aria-hidden="true">
      <defs>
        <pattern id="stuGateChk" width="18" height="18" patternUnits="userSpaceOnUse" x="14" y="34">
          <rect width="18" height="18" fill="#fff"/>
          <rect width="9" height="9" fill="#000"/>
          <rect x="9" y="9" width="9" height="9" fill="#000"/>
        </pattern>
        <pattern id="stuGatePole" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <rect width="16" height="16" fill="#eaf5ff"/>
          <rect width="16" height="8" fill="#3aa7ef"/>
        </pattern>
      </defs>
      <g stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M32 36V6M288 36V6" stroke-width="4"/>
        <path class="stu-gate-flag" d="M34 8 64 17 34 26Z" fill="#ff5a5f"/>
        <path class="stu-gate-flag is-right" d="M286 8 256 17 286 26Z" fill="#FFE135"/>
        <rect x="27" y="44" width="16" height="152" rx="5" fill="#000" stroke="none"/>
        <rect x="283" y="44" width="16" height="152" rx="5" fill="#000" stroke="none"/>
        <rect x="24" y="40" width="16" height="152" rx="5" fill="url(#stuGatePole)"/>
        <rect x="280" y="40" width="16" height="152" rx="5" fill="url(#stuGatePole)"/>
        <rect x="17" y="38" width="292" height="36" rx="8" fill="#000" stroke="none"/>
        <rect x="14" y="34" width="292" height="36" rx="8" fill="url(#stuGateChk)"/>
        <rect x="121" y="170" width="84" height="26" rx="6" fill="#000" stroke="none"/>
        <rect x="118" y="166" width="84" height="26" rx="6" fill="#eaf5ff"/>
        <path d="m160 172 2.4 4.8 5.3.8-3.8 3.7.9 5.2-4.8-2.5-4.8 2.5.9-5.2-3.8-3.7 5.3-.8Z" fill="#FFE135" stroke-width="2"/>
        <g fill="#FFE135" stroke-width="2">
          ${FINISH_SPARK(98, 104, 11, 0)}${FINISH_SPARK(224, 96, 13, -0.6)}${FINISH_SPARK(116, 146, 7, -1.1)}${FINISH_SPARK(208, 144, 8, -1.5)}
        </g>
      </g>
    </svg>`;

  const FINISH_CUP = `<svg viewBox="0 0 48 48" aria-hidden="true" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 10H8a6.5 6.5 0 0 0 8 9M34 10h6a6.5 6.5 0 0 1-8 9" fill="none"/>
      <path d="M13 5h22v13a11 11 0 0 1-22 0V5Z" fill="#FFE135"/>
      <path d="M20 29h8l1 7h-10l1-7Z" fill="#FFE135"/>
      <rect x="14" y="36" width="20" height="7" rx="2" fill="#FFE135"/>
      <path d="m24 10 1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6Z" fill="#fff" stroke-width="2"/>
    </svg>`;

  function finishHtml(map) {
    const topics = map.stages.flatMap((stage) => stage.topics);
    const left = topics.filter((topic) => topic.status !== "done").length;
    if (!topics.length || left)
      return `
      <section class="stu-finish" aria-label="היעד הסופי">
        <span class="stu-gate">
          ${FINISH_GATE}
          <span class="stu-finish-cup">${FINISH_CUP}</span>
        </span>
        <b class="stu-finish-text"><span class="stu-key">היעד הסופי</span></b>
        ${left ? `<span class="stu-finish-left">${left === 1 ? "עוד נושא אחד לגביע" : `עוד ${left} נושאים לגביע`}</span>` : ""}
      </section>`;
    return `
      <section class="stu-finish is-done" aria-label="הגעת ליעד הסופי">
        <span class="stu-confetti" aria-hidden="true"></span>
        <span class="stu-gate">
          ${FINISH_GATE}
          <button type="button" class="stu-finish-cup" aria-label="עוד קונפטי">${FINISH_CUP}</button>
        </span>
        <b class="stu-finish-text"><span class="stu-key">הגעת ליעד! כל הכבוד!</span></b>
      </section>`;
  }

  // Confetti over the finish once it comes into view, and again on every
  // tap on the trophy.
  const CONFETTI_COLORS = ["#FFE135", "#00E5CC", "#3aa7ef", "#1f9d55", "#ff9f1c", "#fff"];

  function burstConfetti(layer) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    layer.innerHTML = Array.from({ length: 46 }, (_, i) => {
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      const style = [
        `--x:${(Math.random() * 100).toFixed(1)}%`,
        `--drift:${Math.round(Math.random() * 80 - 40)}px`,
        `--spin:${Math.round(Math.random() * 720 - 360)}deg`,
        `--delay:${(Math.random() * 0.6).toFixed(2)}s`,
        `--dur:${(1.8 + Math.random() * 1.4).toFixed(2)}s`,
        `background:${color}`,
      ].join(";");
      return `<i class="${i % 3 === 0 ? "is-round" : ""}" style="${style}"></i>`;
    }).join("");
  }

  function bindFinish(box) {
    const finish = box.querySelector(".stu-finish.is-done");
    if (!finish) return;
    const layer = finish.querySelector(".stu-confetti");
    finish.querySelector(".stu-finish-cup").addEventListener("click", () => burstConfetti(layer));
    if (!("IntersectionObserver" in window)) return burstConfetti(layer);
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      burstConfetti(layer);
    }, { threshold: 0.6 });
    seen.observe(finish);
  }

  // Where to go on: the topic the student practiced last while it isn't
  // done, or else the next one on the road that isn't (progress-road.js).
  function nextTopic(map) {
    return window.ProgressRoad.nextTopic(map);
  }

  // No "הדמות שלי" sticker for the student any more (the user's ask,
  // 2026-12-16): only the teacher sets the student's profile picture, in
  // the student's file (admin-students.js); it drives the map's car.
  function mapHtml(student) {
    return `
      <div class="stu-map${ROAD_MAP ? " is-road" : ""}">${mapBodyHtml(student)}</div>
      <dialog class="stu-dlg" id="stuTopicDlg" aria-labelledby="stuDlgTitle"></dialog>`;
  }

  function mapBodyHtml(student) {
    const list = mapSubjects(student);
    shown =
      signSubjects(student).find((subject) => subject.id === pickedSubject) ||
      list.reduce((last, subject) => (lastPractice(subject.map) > lastPractice(last.map) ? subject : last));
    const map = shown.map;
    if (!map?.stages?.length) return `<p class="stu-lead">לא הצלחנו לטעון את המפה. נסו לרענן.</p>`;
    if (ROAD_MAP) return `<div id="stuRoad"></div>`;
    const start = startPoint(map);
    const firsts = firstNums(map.stages);
    // Where the student goes on: its stage's card says so (not the teacher's).
    const next = teacherView ? null : nextTopic(map);
    const stages = (side) =>
      map.stages
        .map((stage, index) =>
          !!stage.side === side
            ? stageHtml(map.stages, index, firsts[index], index === start.stage, index === start.stage ? start.topic : firstOpen(stage), map.here, next)
            : ""
        )
        .join("");
    return `
      ${summaryHtml(shown)}
      ${stages(false)}
      ${stages(true)}
      ${finishHtml(map)}`;
  }

  function topicInfoHtml(topic, num, here) {
    const [name, en] = titleParts(topic.title);
    const lessons = topic.lessons.length
      ? `<h3 class="stu-dlg-sub">שיעורים</h3>
         <ul class="stu-dlg-list">
           ${topic.lessons
             .map(
               (lesson) => `
             <li class="stu-dlg-row${lesson.seen ? " is-on" : ""}">
               <span class="stu-dlg-mark" aria-hidden="true">${lesson.seen ? ICONS.check : ""}</span>
               <span class="stu-dlg-name">${esc(lesson.title)}</span>
               <span class="stu-dlg-val">${lesson.seen ? "צפית" : "עוד לא"}</span>
             </li>`
             )
             .join("")}
         </ul>`
      : "";
    // The exercises solved: closed in a rectangle that opens on a tap.
    const solvedHead = `תרגילים · פתרת <span dir="ltr">${topic.done.length}/${topic.exercises}</span>`;
    const solved = topic.done.length
      ? `<details class="stu-fold">
         <summary class="stu-dlg-sub stu-fold-sum">${solvedHead}<span class="stu-box-chev" aria-hidden="true">${ICONS.chevron}</span></summary>
         <ul class="stu-dlg-list">
           ${topic.done
             .map(
               (ex) => `
             <li class="stu-dlg-row is-on">
               <span class="stu-dlg-mark" aria-hidden="true">${ICONS.check}</span>
               <span class="stu-dlg-name"><bdi>${esc(ex.title)}</bdi></span>
               <span class="stu-dlg-val" dir="ltr">${ex.score}/${ex.total}</span>
             </li>`
             )
             .join("")}
         </ul>
         </details>`
      : `<h3 class="stu-dlg-sub">${solvedHead}</h3>
         <p class="stu-dlg-none">עוד לא פתרת תרגילים בנושא הזה.</p>`;
    const about = STATUS[topic.status].about.split("\n");
    if (topic.status === "started") about.push(`עשית ${topic.did} מתוך ${topic.items}.`);
    if (here) about.push("כאן תרגלת בפעם האחרונה.");
    return `
      <div class="stu-dlg-head">
        <span class="stu-dlg-num">נושא ${num}</span>
        <button type="button" class="stu-dlg-close" id="stuDlgClose" aria-label="סגירה">${ICONS.close}</button>
      </div>
      <h2 class="stu-dlg-title" id="stuDlgTitle">
        <span class="stu-key">${esc(name)}</span>
        ${en ? `<span class="stu-dlg-en" dir="ltr" lang="en">${esc(en)}</span>` : ""}
      </h2>
      <div class="stu-dlg-status is-${topic.status}">${about.map((line) => `<p>${esc(line)}</p>`).join("")}</div>
      ${lessons}
      ${solved}
      <div class="stu-dlg-foot">
        <a class="btn btn-primary btn-candy stu-btn stu-dlg-go" href="${esc(topicUrl(topic))}">${topic.did ? "להמשיך בנושא" : "להתחיל את הנושא"}</a>
      </div>`;
  }

  // The road (progress-road.js) of the subject shown; the subject on top of
  // it switches to another one the student practiced.
  function mountRoad(student) {
    const host = document.getElementById("stuRoad");
    if (!host) return;
    window.ProgressRoad.mount(host, shown.map, {
      who: teacherView ? "teacher" : "student",
      topicUrl,
      lessonUrl,
      // A stage's stop: its summary test (english-learning.js #stage-test),
      // for the student only — on the teacher's screen ?s= would link it.
      testUrl:
        teacherView || shown.id !== "english"
          ? null
          : (test) => `/services/english?s=${encodeURIComponent(key)}${FROM_MAP}#stage-test/${encodeURIComponent(test.id)}`,
      subjects: signSubjects(student).map(({ id, title }) => ({ id, title })),
      subject: shown.id,
      avatar: MAP_FOX ? null : student.avatar,
      // His 3D rider rides the road instead of the fox (the user's ask,
      // 2026-12-16), as he dressed him in the personal area.
      // A picked uploaded character is ignored while their row is hidden
      // (CHARS_ROW): his own rider rides.
      rider: RIDER_3D ? mapRider(student.rider) : undefined,
      onSubject: (id) => {
        pickedSubject = id;
        app.querySelector(".stu-map").innerHTML = mapBodyHtml(student);
        mountRoad(student);
      },
    });
  }

  function setStageOpen(card, open) {
    card.classList.toggle("is-open", open);
    card.querySelector(".stu-stage-open").setAttribute("aria-expanded", String(open));
    card.querySelector(".stu-stage-body").hidden = !open;
  }

  function bindMap(student) {
    const box = app.querySelector(".stu-map");
    const dialog = document.getElementById("stuTopicDlg");
    if (box) bindFinish(box);
    if (ROAD_MAP) mountRoad(student);
    box?.addEventListener("click", (e) => {
      // The box on top: the subjects the student started, to switch to.
      if (e.target.closest(".stu-tank") && dialog) {
        dialog.innerHTML = subjectsDialogHtml(mapSubjects(student));
        document.getElementById("stuDlgClose").addEventListener("click", () => dialog.close());
        dialog.showModal();
        return;
      }
      const map = shown.map;
      const firsts = firstNums(map.stages);
      const card = e.target.closest(".stu-stage");
      if (!card) return;
      const index = Number(card.dataset.stage);
      const stage = map.stages[index];
      // A stage opens, and the one that was open closes.
      if (e.target.closest(".stu-stage-open")) {
        const open = !card.classList.contains("is-open");
        box.querySelectorAll(".stu-stage.is-open").forEach((other) => setStageOpen(other, false));
        setStageOpen(card, open);
        if (open) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }
      const step = e.target.closest("[data-step]");
      if (step) {
        const picked = Number(step.dataset.step);
        card.querySelector(".stu-stage-body").innerHTML = stageBodyHtml(stage, firsts[index], picked, map.here);
        card.querySelector(`[data-step="${picked}"]`)?.focus();
        return;
      }
      const more = e.target.closest(".stu-focus-more");
      if (more && dialog) {
        const i = stage.topics.findIndex((topic) => topic.id === more.dataset.topic);
        dialog.innerHTML = `<div class="stu-dlg-body">${topicInfoHtml(stage.topics[i], firsts[index] + i, stage.topics[i].id === map.here)}</div>`;
        document.getElementById("stuDlgClose").addEventListener("click", () => dialog.close());
        dialog.showModal();
      }
    });
    // A tap on the dimmed page around the dialog closes it. A subject in
    // it: its map in place of this one.
    dialog?.addEventListener("click", (e) => {
      if (e.target === dialog) return dialog.close();
      const pick = e.target.closest("[data-subject]");
      if (!pick) return;
      dialog.close();
      if (pick.dataset.subject === shown?.id) return;
      pickedSubject = pick.dataset.subject;
      box.innerHTML = mapBodyHtml(student);
      bindFinish(box);
      if (ROAD_MAP) mountRoad(student);
      box.querySelector(".stu-tank")?.focus();
    });
  }

  /* ── Certificates: one for every stage of the path, earned once every
     topic in it is ready (lib/english-map.js). An earned one opens as a
     picture (certificate.js) to download, share or print; a locked one
     tells what is missing. ── */

  function fmtDay(iso) {
    return new Date(iso).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jerusalem" });
  }

  // The vocabulary stage isn't a step on the road, so it has no number.
  function stageName(stages, index) {
    const stage = stages[index];
    const num = stage.side ? 0 : stages.filter((s) => !s.side).indexOf(stage) + 1;
    return { stage, num, label: num ? `שלב ${num}: ${stage.title}` : stage.title };
  }

  // The picture prints alone: a copy of it goes into a box that only the
  // print shows.
  async function printCertificate(src) {
    let box = document.getElementById("stuCertPrint");
    if (!box) {
      box = document.createElement("div");
      box.id = "stuCertPrint";
      document.body.appendChild(box);
    }
    box.innerHTML = `<img alt="" src="${src}" />`;
    await box.firstChild.decode().catch(() => {});
    document.documentElement.classList.add("stu-printing-cert");
    window.addEventListener("afterprint", () => document.documentElement.classList.remove("stu-printing-cert"), { once: true });
    window.print();
  }

  function downloadFile(file) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  async function openCertificate(student, cert, index) {
    const dialog = document.getElementById("stuCertDlg");
    if (!dialog || !cert?.earned) return;
    dialog.innerHTML = `
      <div class="stu-dlg-body">
        <div class="stu-dlg-head">
          <h2 class="stu-dlg-title"><span class="stu-key">התעודה שלי</span></h2>
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        <div class="stu-cert-pic"><p class="stu-cert-wait">מכינים את התעודה…</p></div>
        <div class="stu-cert-actions">
          <button type="button" class="btn btn-primary btn-candy stu-btn stu-cert-act" id="stuCertSave" disabled>${ICONS.download}<span>הורדה</span></button>
          <button type="button" class="btn btn-candy stu-btn stu-cert-act hidden" id="stuCertShare" disabled>${ICONS.share}<span>שיתוף</span></button>
          <button type="button" class="btn btn-candy stu-btn stu-cert-act stu-cert-print" id="stuCertPrintBtn" disabled>${ICONS.print}<span>הדפסה</span></button>
        </div>
      </div>
      <dialog class="stu-cert-full" id="stuCertFull" aria-label="התעודה מקרוב">
        <button type="button" class="stu-dlg-close stu-cert-full-close" data-full-close aria-label="סגירה">${ICONS.close}</button>
        <div class="stu-cert-full-scroll"></div>
      </dialog>`;
    dialog.showModal();

    const canvas = await window.PleyiCertificate.draw({
      name: student.name,
      line: cert.line,
      stage: cert.title,
      stageEn: cert.en || "",
      date: fmtDay(cert.at || new Date().toISOString()),
    });
    const src = canvas.toDataURL("image/png");
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    const file = new File([blob], `pleyi-certificate-${index + 1}.png`, { type: "image/png" });
    const alt = `תעודת הצטיינות של ${esc(student.name)}: ${esc(cert.title)}`;
    dialog.querySelector(".stu-cert-pic").innerHTML = `
      <button type="button" class="stu-cert-zoom" aria-label="לראות את התעודה מקרוב"><img src="${src}" alt="${alt}" /></button>`;
    // A tap on the certificate: it fills the screen, big, to look at up close
    // (dragged around when it's bigger than the screen).
    const full = document.getElementById("stuCertFull");
    const scroller = full.querySelector(".stu-cert-full-scroll");
    scroller.innerHTML = `<img src="${src}" alt="${alt}" />`;
    dialog.querySelector(".stu-cert-zoom").addEventListener("click", () => {
      full.showModal();
      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
      scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) / 2;
    });
    full.addEventListener("click", (e) => {
      if (e.target.closest("[data-full-close]") || e.target === scroller) full.close();
    });

    const save = document.getElementById("stuCertSave");
    const share = document.getElementById("stuCertShare");
    const print = document.getElementById("stuCertPrintBtn");
    [save, share, print].forEach((btn) => (btn.disabled = false));
    save.addEventListener("click", () => downloadFile(file));
    print.addEventListener("click", () => printCertificate(src));
    // Only the picture is shared — never the student's own link.
    if (navigator.canShare?.({ files: [file] })) {
      share.classList.remove("hidden");
      share.addEventListener("click", () =>
        navigator.share({ files: [file], title: "התעודה שלי", text: `${cert.shareText} pleyschool.com` }).catch(() => {})
      );
    }
  }

  function certInfoHtml(cert) {
    const count = (label) => `<p class="stu-sticker-have">${label}: <b dir="ltr">${cert.have.toLocaleString("en-US")}/${cert.need.toLocaleString("en-US")}</b></p>`;
    const how =
      cert.kind === "stage"
        ? `<p class="stu-cert-how">בכל נושא בשלב:</p>
           <ul class="stu-cert-steps">
             <li>לראות את כל השיעורים</li>
             <li>לקבל 80 ומעלה ב־3 מכל 4 תרגילים</li>
           </ul>
           ${count("נושאים מוכנים")}`
        : cert.kind === "all"
          ? `<p class="stu-cert-how">לקבל את התעודות של כל ${cert.need} השלבים באנגלית.</p>
             ${count("תעודות של שלבים")}`
          : `<p class="stu-cert-how">${esc(cert.how)}</p>
             ${count("עד עכשיו")}`;
    return `
      <div class="stu-dlg-body stu-sticker-info">
        <div class="stu-dlg-head">
          <span class="stu-dlg-num">${esc(cert.tag)}</span>
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        <span class="stu-cert-badge" aria-hidden="true">${ICONS.lock}</span>
        <h2 class="stu-dlg-title" id="stuPrizeTitle"><span class="stu-key">${esc(cert.title)}</span></h2>
        ${how}
      </div>`;
  }

  function bindCertButtons(student) {
    const dialog = document.getElementById("stuCertDlg");
    if (!dialog) return;
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
    });
    const certs = certGroups(student).flatMap((group) => group.certs);
    app.querySelectorAll("[data-cert]").forEach((btn) => {
      const index = Number(btn.dataset.cert);
      btn.addEventListener("click", () => openCertificate(student, certs[index], index));
    });
    // A locked certificate: what it takes.
    const info = document.getElementById("stuPrizeDlg");
    app.querySelectorAll("[data-cert-info]").forEach((btn) => {
      btn.addEventListener("click", () => {
        info.innerHTML = certInfoHtml(certs[Number(btn.dataset.certInfo)]);
        info.showModal();
      });
    });
  }

  /* ── The library is a page of its own: the English area for a student who
     learns English only, else the site's lesson library (StudentBar.
     libraryUrl, student-bar.js). Off the bar since 2026-12-09 — the
     leaderboard took its square; an old #library link still goes there. ── */

  /* ── The bar's trophy panel (#board): "במה אני חזק?" — a battery for each
     topic the student practiced and "כדאי לתרגל" under them (the user's
     ask, 2026-12-24; on "הפירוט שלי" before). A trophy on the side opens
     the class leaderboard in a window: every student of the same teacher,
     by the points they earned (leaderboard.js draws the day / week /
     all-time tabs and the rows; StudentProgress.leaderboard() loads them). ── */

  function boardHtml(student) {
    return `
      <div class="stu-self stu-str-page">
        <button type="button" class="stu-board-open" id="stuBoardOpen" aria-haspopup="dialog" aria-label="טבלת השיאים" title="טבלת השיאים">${TILE_ICONS.trophy}</button>
        ${strengthHtml(myStrengthAreas(student))}
      </div>
      <dialog class="stu-dlg stu-board-dlg" id="stuBoardDlg" aria-labelledby="stuBoardDlgTitle">
        <div class="stu-dlg-body stu-board-dlg-body">
          <div class="stu-dlg-head">
            <h2 class="stu-dlg-title" id="stuBoardDlgTitle"><span class="stu-key">טבלת השיאים</span></h2>
            <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
          </div>
          <section class="stu-board" aria-label="טבלת השיאים">
            <div class="stu-board-list" id="stuBoard"><p class="lb-empty">טוען את הטבלה…</p></div>
          </section>
        </div>
      </dialog>
      <dialog class="stu-dlg stu-mate-dlg" id="stuMateDlg" aria-labelledby="stuMateTitle"></dialog>`;
  }

  // Whole rows only (user's ask, 2026-12-11): a scroll area is cut to the
  // number of rows that fit in it, and its scroll snaps row by row (CSS), so
  // no sticker is ever cut at its edge. Rows are one height (leaderboard.css,
  // the stickers' grid), measured by layout, so the tilt doesn't count.
  function fitWholeRows(scroller, selector) {
    if (!scroller) return;
    scroller.style.flex = "";
    scroller.style.height = "";
    scroller.style.scrollPaddingTop = "";
    const items = [...scroller.querySelectorAll(selector)];
    const room = scroller.clientHeight;
    if (!items.length || scroller.scrollHeight <= room) return;
    const tops = [...new Set(items.map((el) => el.offsetTop))].sort((a, b) => a - b);
    const rowH = Math.max(...items.filter((el) => el.offsetTop === tops[0]).map((el) => el.offsetHeight));
    const pitch = tops.length > 1 ? tops[1] - tops[0] : rowH;
    const last = items[items.length - 1];
    const padTop = tops[0];
    const padBottom = Math.max(0, scroller.scrollHeight - last.offsetTop - last.offsetHeight);
    const rows = Math.max(1, Math.floor((room - padTop - padBottom - rowH) / pitch) + 1);
    scroller.style.flex = "none";
    scroller.style.height = `${padTop + (rows - 1) * pitch + rowH + padBottom}px`;
    scroller.style.scrollPaddingTop = `${padTop}px`;
    scroller.dataset.rowPitch = pitch;
    rowByRowWheel(scroller);
  }

  // A mouse wheel jumps past rows even with scroll-snap-stop, so a wheel
  // turn here moves exactly one row (a trackpad: a row every 280 ms).
  // Touch scrolling is the browser's own, snapping row by row (CSS).
  function rowByRowWheel(scroller) {
    if (scroller.dataset.wheelRows) return;
    scroller.dataset.wheelRows = "1";
    let last = 0;
    scroller.addEventListener(
      "wheel",
      (e) => {
        const pitch = Number(scroller.dataset.rowPitch);
        if (!pitch || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
        e.preventDefault();
        const now = Date.now();
        if (now - last < 280) return;
        last = now;
        scroller.scrollBy({ top: Math.sign(e.deltaY) * pitch, behavior: "smooth" });
      },
      { passive: false }
    );
  }

  function fitBoardRows() {
    fitWholeRows(document.querySelector("#stuBoard .lb-board"), ".lb-row");
  }

  window.addEventListener("resize", () => {
    if (document.getElementById("stuBoardDlg")?.open) fitBoardRows();
  });

  // The student's own row in the middle of the board's scroll.
  function showMyRow(box) {
    const scroller = box.querySelector(".lb-board");
    const me = scroller?.querySelector(".lb-row.is-me");
    if (!me) return;
    const offset = me.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    scroller.scrollTop = Math.max(0, offset - (scroller.clientHeight - me.offsetHeight) / 2);
  }

  // A newer render (a hash change, a live update) drops an older load.
  let boardRun = 0;

  /* ── TEMP demo (localhost only, never the live site, 2026-12-11): a full
     class board and a sheet of stickers, to see how they look. Remove with
     the button above once real ones are there. ── */
  const BOARD_DEMO = ["localhost", "127.0.0.1"].includes(location.hostname);

  const DEMO_CLASS = [
    ["דוד לוי", 340, 2150],
    ["יונתן כהן", 295, 1980],
    ["איתן מזרחי", 210, 1720],
    ["משה פרץ", 185, 1410],
    ["עידו ביטון", 150, 1260],
    ["יהודה אברהם", 120, 990],
    ["בנימין דהן", 95, 870],
    ["שמואל אזולאי", 60, 540],
    ["אליה פרידמן", 35, 310],
  ];

  const DEMO_CHEERS = [
    { icon: "star", lead: "ציון 100", title: "צבעים · רמה 1" },
    { icon: "book", lead: "סיימת את השיעור", title: "מספרים 1–10" },
    { icon: "trophy", lead: "3 כוכבים במשחק", title: "חנוכה · חידון" },
    { icon: "flag", lead: "סיימת את הנושא", title: "חיות" },
    { icon: "medal", lead: "קיבלת תעודה חדשה", title: "שלב 1 במפה" },
    { icon: "flame", lead: "האתגר היומי", title: "5 ימים ברצף" },
    { icon: "star", lead: "ציון 95", title: "משפחה · רמה 2" },
    { icon: "book", lead: "סיימת את השיעור", title: "אותיות A–Z" },
    { icon: "trophy", lead: "3 כוכבים במשחק", title: "זיכרון מילים" },
    { icon: "star", lead: "ציון 90", title: "מבחן בגדים" },
  ];

  function demoBoard(data) {
    const me = data?.rows?.find((row) => row.isMe) || { name: "תלמיד לדוגמה", isMe: true };
    const stats = (i) => ({ finished: 60 - i * 5, rounds: 24 - i * 2, practiceSec: (300 - i * 25) * 60, games: 12 - i, cheers: Math.max(0, 18 - i * 2) });
    const mateCheers = (i) => DEMO_CHEERS.slice(i % 4, (i % 4) + Math.min(6, Math.max(0, 18 - i * 2))).map((cheer, j) => ({ ...cheer, n: 17 - i * 2 - j }));
    const rows = DEMO_CLASS.map(([name, week, total], i) => ({ name, week, total, isMe: false, ref: `demo${i}`, stats: stats(i), cheers: mateCheers(i) }));
    // Profile pictures on the demo boys (profile-pics.js), one without.
    const demoPics = ["lion", "sport-football", "plane", "dog", "", "sport-guitar", "helicopter", "cat", "rainbow"];
    rows.forEach((row, i) => (row.pic = demoPics[i] || null));
    rows.splice(2, 0, { ...me, week: 250, total: 1850, stats: me.stats || stats(2) });
    const day = 86400000;
    const cheers = DEMO_CHEERS.map((cheer, i) => ({ ...cheer, at: new Date(Date.now() - i * day).toISOString() }));
    return { ...(data || {}), rows, cheers: data?.cheers?.length ? data.cheers : cheers };
  }

  function bindBoard(student) {
    const run = ++boardRun;
    bindStrengthSection(myStrengthAreas(student));
    const open = document.getElementById("stuBoardOpen");
    const dialog = document.getElementById("stuBoardDlg");
    const box = document.getElementById("stuBoard");
    if (!open || !dialog || !box) return;
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
    });
    // The board loads at once, so it is there by the trophy's tap; it is
    // drawn in the open window (whole rows need its size).
    let data;
    const draw = () => {
      if (data === undefined || !dialog.open) return;
      if (box.dataset.drawn) {
        fitBoardRows();
        showMyRow(box);
        return;
      }
      box.dataset.drawn = "1";
      if (!data || !window.Leaderboard) {
        box.innerHTML = `<p class="lb-empty">לא הצלחנו לטעון את הטבלה. בדקו את החיבור ונסו שוב.</p>`;
        return;
      }
      // Every draw (a tab switch too): whole rows, the student's own row in
      // the middle.
      const onDraw = () => {
        fitWholeRows(box.querySelector(".lb-board"), ".lb-row");
        showMyRow(box);
      };
      const onMe = () => {
        dialog.close();
        location.hash = "#me";
      };
      const onRow = (row) => openMate(row, data.rows);
      window.Leaderboard.bind(box, data.rows, { onDraw, onMe, onRow });
    };
    Promise.resolve(window.StudentProgress?.leaderboard())
      .catch(() => null)
      .then((loaded) => {
        if (run !== boardRun || !box.isConnected) return;
        data = BOARD_DEMO ? demoBoard(loaded) : loaded || null;
        draw();
      });
    open.addEventListener("click", () => {
      dialog.showModal();
      dialog.querySelector(".stu-dlg-close")?.focus({ preventScroll: true });
      draw();
    });
  }

  /* ── A classmate's window (the user's ask, 2026-12-16): a tap on their
     row on the board opens their details and achievements — their place,
     points, practice, their newest stickers — and a button that invites
     them to a duel: the English page opens the duel (english-duel.js) set
     to invite them (#duel/invite/<ref>/<name>); their pages hear the invite
     (duel-invite.js, lib/duel-online.js). ── */

  function mateStatsHtml(row, rows) {
    const stats = row.stats || {};
    const place = row.total > 0 ? String(1 + rows.filter((r) => r.total > row.total).length) : "—";
    const num = (n) => (n || 0).toLocaleString("he-IL");
    const list = [
      ["trophy", place, "המקום בכיתה"],
      ["star", num(row.week), "נקודות השבוע"],
      ["coin", num(row.total), "נקודות בסך הכול"],
      ["clock", practiceTime(stats.practiceSec), "זמן תרגול"],
      ["target", num(stats.finished), "תרגילים שפתר"],
      ["game", num(stats.games), "משחקים"],
    ];
    return `<ul class="stu-self-stats stu-mate-stats">${list.map(mineStatHtml).join("")}</ul>`;
  }

  function mateCheersHtml(row) {
    const cheers = row.cheers || [];
    const count = row.stats?.cheers || cheers.length;
    if (!count) return `<p class="stu-mate-none">עוד אין לו מדבקות</p>`;
    return `
      <ul class="stu-mate-cheers">
        ${cheers
          .map((cheer) => {
            const label = cheer.lead ? `${cheer.lead} — ${cheer.title}` : cheer.title;
            return `<li class="stu-mate-cheer" style="--stk:${window.CheerArt?.color(cheer.n) || "#ffec99"}" title="${esc(label)}">${window.CheerArt?.svg(cheer.n, "stu-cheer-art") || ""}<span class="stu-sr">${esc(label)}</span></li>`;
          })
          .join("")}
      </ul>`;
  }

  function mateHtml(row, rows) {
    const face = row.avatar && window.PleyiAvatar ? window.PleyiAvatar.headSvg(row.avatar) : "";
    const count = row.stats?.cheers || (row.cheers || []).length;
    return `
      <div class="stu-dlg-body stu-mate">
        <div class="stu-dlg-head stu-mate-head">
          ${face ? `<span class="stu-mate-face" aria-hidden="true">${face}</span>` : ""}
          <h2 class="stu-dlg-title" id="stuMateTitle"><span class="stu-key"><bdi dir="auto">${esc(row.name)}</bdi></span></h2>
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        ${mateStatsHtml(row, rows)}
        <h3 class="stu-mate-sub">המדבקות שלו${count ? ` · <bdi>${count.toLocaleString("he-IL")}</bdi>` : ""}</h3>
        ${mateCheersHtml(row)}
        ${row.ref ? `<a class="stu-mate-duel" href="/services/english?s=${encodeURIComponent(key)}#duel/invite/${encodeURIComponent(row.ref)}/${encodeURIComponent(row.name)}"><span class="stu-mate-vs" aria-hidden="true">VS</span><span>הזמנה לדו-קרב</span></a>` : ""}
      </div>`;
  }

  function openMate(row, rows) {
    const dialog = document.getElementById("stuMateDlg");
    if (!dialog) return;
    if (!dialog.dataset.bound) {
      dialog.dataset.bound = "1";
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
      });
    }
    dialog.innerHTML = mateHtml(row, rows);
    if (!dialog.open) dialog.showModal();
    dialog.querySelector(".stu-dlg-close")?.focus({ preventScroll: true });
  }

  /* ── "הפירוט שלי" (#me, the user's ask, 2026-12-16): a tap on the
     student's own row on the board opens it — their place and points, what
     they practiced, the certificates they earned and every sticker: one for
     each "כל הכבוד!!!" they got (celebrate.js → the file's `cheers`, newest
     first; a side tab's window before). A sticker is only its picture,
     every one different (cheer-art.js); a tap opens a small window with
     what it was for, where and when. ── */

  // All of them at once, in the page; only the first ones pop in one after
  // another.
  const CHEERS_POP = 24;

  function cheerDate(iso) {
    const date = new Date(iso);
    return isNaN(date) ? "" : date.toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jerusalem" });
  }

  // The n-th sticker counted from the student's first, so it keeps its
  // picture when new ones come (the list is newest first).
  function cheerHtml(cheer, i, total) {
    const n = total - 1 - i;
    const lead = cheer.lead || cheer.title;
    const sub = cheer.lead ? cheer.title : "";
    return `
      <li class="stu-cheer" style="--i:${Math.min(i, CHEERS_POP)};--stk:${window.CheerArt?.color(n) || "#ffec99"}">
        <button type="button" class="stu-cheer-btn" data-cheer="${i}" aria-label="${esc(sub ? `${lead} — ${sub}` : lead)}">${window.CheerArt?.svg(n, "stu-cheer-art") || ""}</button>
      </li>`;
  }

  // The window a tap opens: the sticker big, what it was for, where, when.
  function cheerInfoHtml(cheer, n) {
    const lead = cheer.lead || cheer.title;
    const sub = cheer.lead ? cheer.title : "";
    const date = cheerDate(cheer.at);
    return `
      <div class="stu-dlg-body stu-sticker-info stu-cheer-info">
        <div class="stu-dlg-head">
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        <span class="stu-cheer-big" style="--stk:${window.CheerArt?.color(n) || "#ffec99"}">${window.CheerArt?.svg(n, "stu-cheer-art") || ""}</span>
        <p class="stu-cheer-why">קיבלת אותה על</p>
        <h2 class="stu-dlg-title" id="stuCheerDlgTitle"><span class="stu-key"><bdi dir="auto">${esc(lead)}</bdi></span></h2>
        ${sub ? `<p class="stu-cheer-where"><bdi dir="auto">${esc(sub)}</bdi></p>` : ""}
        ${date ? `<p class="stu-cheer-when">${esc(date)}</p>` : ""}
      </div>`;
  }

  // How long, in words: "שעתיים ו-15 דקות".
  function practiceTime(sec) {
    const min = Math.round((sec || 0) / 60);
    if (!sec) return "0 דקות";
    if (min < 1) return "פחות מדקה";
    const h = Math.floor(min / 60);
    const m = min % 60;
    if (!h) return m === 1 ? "דקה אחת" : `${m} דקות`;
    const hours = h === 1 ? "שעה" : h === 2 ? "שעתיים" : `${h} שעות`;
    if (!m) return hours;
    return m === 1 ? `${hours} ודקה` : `${hours} ו-${m} דקות`;
  }

  function mineHtml() {
    return `
      <div class="stu-self">
        <div class="stu-self-head">
          <a class="stu-self-back" href="#board" aria-label="חזרה">${ICONS.arrow}<span>חזרה</span></a>
          <h1 class="stu-self-title"><span class="stu-cheers-sticker">הפירוט שלי</span></h1>
        </div>
        <div class="stu-self-body" id="stuMineBody"><p class="lb-empty">טוען…</p></div>
      </div>
      <dialog class="stu-dlg" id="stuCheerDlg" aria-labelledby="stuCheerDlgTitle"></dialog>
      <dialog class="stu-dlg" id="stuPrizeDlg" aria-labelledby="stuPrizeTitle"></dialog>
      <dialog class="stu-dlg stu-cert-dlg" id="stuCertDlg" aria-label="תעודה"></dialog>`;
  }

  // "הפירוט שלי"'s numbers and the certificates' medal, drawn like the
  // student bar's map / house / trophy (the user's ask, 2026-12-16): no ink
  // outline, flat colour, a dark shade on the right half, a light touch on
  // the left and a soft shadow on the ground.
  const flatSvg = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
  const flatGround = (rx, cy = 44.5, cx = 24) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="2.3" fill="#000" opacity=".13"/>`;
  const flatShade = (d, o = 0.16) => `<path fill="#000" opacity="${o}" d="${d}"/>`;
  const flatLight = (d) => `<path fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round" d="${d}"/>`;
  const flatCoin = (x, y) =>
    `<path fill="#f0a020" d="M${x - 15} ${y}v5a15 5.5 0 0 0 30 0v-5Z"/>` +
    `<ellipse cx="${x}" cy="${y}" rx="15" ry="5.5" fill="#ffd23f"/>` +
    `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="3.1" fill="none" stroke="#f0a020" stroke-width="1.8"/>` +
    flatShade(`M${x} ${y - 5.5}a15 5.5 0 0 1 15 5.5v5a15 5.5 0 0 1-15 5.5Z`);
  const FLAT_ART = {
    trophy: TILE_ICONS.trophy,
    // A gold star.
    star: flatSvg(
      flatGround(14) +
        `<path fill="#ffd23f" d="M24 4.5l5.8 11.8 13 1.9-9.4 9.2 2.2 12.9L24 34.2l-11.6 6.1 2.2-12.9-9.4-9.2 13-1.9Z"/>` +
        flatShade("M24 4.5l5.8 11.8 13 1.9-9.4 9.2 2.2 12.9L24 34.2Z") +
        flatLight("M10.4 19.6l5.4-.8M18.6 14.6l2.6-5.2")
    ),
    // A stack of three gold coins.
    coin: flatSvg(flatGround(16, 44.6) + flatCoin(23, 33) + flatCoin(25.5, 24.5) + flatCoin(23, 16) + flatLight("M10 35.5v3M12.5 27v3M10 18.5v3")),
    // A target with an arrow in its middle.
    target: flatSvg(
      flatGround(14, 44.6, 22) +
        `<circle cx="22" cy="25" r="17" fill="#ff5a4d"/>` +
        `<circle cx="22" cy="25" r="12" fill="#fff6dc"/>` +
        `<circle cx="22" cy="25" r="7" fill="#ff5a4d"/>` +
        `<circle cx="22" cy="25" r="2.6" fill="#fff6dc"/>` +
        flatShade("M22 8a17 17 0 0 1 0 34Z", 0.14) +
        `<path fill="none" stroke="#a0764c" stroke-width="3" stroke-linecap="round" d="M22.5 24.5 40 8"/>` +
        `<path fill="none" stroke="#4d9dff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M40 8V2.8M40 8h5.2M37 10.8V5.6M37 10.8h5.2"/>` +
        flatLight("M8.4 20q1.8-6 7.2-9")
    ),
    // A clock: a blue rim, a light face, two hands.
    clock: flatSvg(
      flatGround(15, 44.8) +
        `<circle cx="24" cy="24" r="18" fill="#4d9dff"/>` +
        `<circle cx="24" cy="24" r="13.5" fill="#fff6dc"/>` +
        flatShade("M24 6a18 18 0 0 1 0 36Z") +
        `<g fill="#3d4548"><circle cx="24" cy="13.8" r="1.5"/><circle cx="34.2" cy="24" r="1.5"/><circle cx="24" cy="34.2" r="1.5"/><circle cx="13.8" cy="24" r="1.5"/></g>` +
        `<path fill="none" stroke="#3d4548" stroke-width="3" stroke-linecap="round" d="M24 24v-8.5M24 24l6 4"/>` +
        `<circle cx="24" cy="24" r="2.3" fill="#ff5a4d"/>` +
        flatLight("M9.6 19q1.6-5.6 6.4-8.6")
    ),
    // A violet game controller.
    game: flatSvg(
      flatGround(18, 42.5) +
        `<path fill="#9775fa" d="M14 12h20a10 10 0 0 1 9.9 11.4l-1.3 8.6a5 5 0 0 1-8.6 2.7L30 30H18l-4 4.7a5 5 0 0 1-8.6-2.7l-1.3-8.6A10 10 0 0 1 14 12Z"/>` +
        flatShade("M24 12h10a10 10 0 0 1 9.9 11.4l-1.3 8.6a5 5 0 0 1-8.6 2.7L30 30h-6Z") +
        `<path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" d="M14 18v8M10 22h8"/>` +
        `<circle cx="32.5" cy="19.5" r="2.5" fill="#ffd23f"/><circle cx="37" cy="24" r="2.5" fill="#ff5a4d"/>` +
        flatLight("M8.4 16.6q1.6-2.4 4.6-3")
    ),
    // A gold medal with a star, on a blue and a red ribbon.
    medal: flatSvg(
      flatGround(12, 45.2) +
        `<path fill="#4d9dff" d="M16 24 11 41l6.5-2.5L21 44l4-14Z"/>` +
        `<path fill="#ff5a4d" d="M32 24l5 17-6.5-2.5L27 44l-4-14Z"/>` +
        flatShade("M32 24l5 17-6.5-2.5L27 44l-4-14Z", 0.14) +
        `<circle cx="24" cy="18" r="14" fill="#ffd23f"/>` +
        `<circle cx="24" cy="18" r="10" fill="#ffc21a"/>` +
        `<path fill="#ff8f1c" d="M24 11l2.06 4.17 4.6.67-3.33 3.25.79 4.58L24 21.5l-4.12 2.17.79-4.58-3.33-3.25 4.6-.67Z"/>` +
        flatShade("M24 4a14 14 0 0 1 0 28Z") +
        flatLight("M13.6 14q1.4-4.4 5.4-6.4")
    ),
  };

  // A die-cut sticker per number: a drawing, the number big, what it is.
  function mineStatHtml([icon, value, label], i) {
    return `
      <li class="stu-self-stat is-c${i % 6}">
        <span class="stu-self-stat-art">${FLAT_ART[icon] || FLAT_ART.star}</span>
        <span class="stu-self-stat-num"><bdi>${esc(value)}</bdi></span>
        <span class="stu-self-stat-label">${esc(label)}</span>
      </li>`;
  }

  function mineStatsHtml(rows) {
    const me = rows.find((row) => row.isMe);
    if (!me) return "";
    const stats = me.stats || {};
    // The place on the all-time board; equal points share a place.
    const place = me.total > 0 ? String(1 + rows.filter((row) => row.total > me.total).length) : "—";
    const num = (n) => (n || 0).toLocaleString("he-IL");
    const list = [
      ["trophy", place, "המקום שלי בכיתה"],
      ["star", num(me.week), "נקודות השבוע"],
      ["coin", num(me.total), "נקודות בסך הכול"],
      ["clock", practiceTime(stats.practiceSec), "זמן תרגול"],
    ];
    return `<ul class="stu-self-stats">${list.map(mineStatHtml).join("")}</ul>`;
  }

  // Only the certificates the student earned; none yet — one gray sticker.
  function mineCertsHtml(student) {
    const fresh = new Set(window.StudentProgress?.newCertificates(student) || []);
    const tiles = certGroups(student)
      .flatMap((group) => group.certs)
      .map((cert, index) => ({ cert, index }))
      .filter(({ cert }) => cert.earned)
      .map(({ cert, index }, i) => certTileHtml(cert, index, i, fresh.has(cert.id)))
      .join("");
    return tiles
      ? `<ul class="stu-cert-tiles stu-self-certs">${tiles}</ul>`
      : `<div class="stu-cheers-empty">
          <span class="stu-cheer-icon">${FLAT_ART.medal}</span>
          <p>עוד אין תעודות.</p>
        </div>`;
  }

  function mineCheersHtml(cheers) {
    return cheers.length
      ? `<ul class="stu-cheer-grid" id="stuCheerGrid">${cheers.map((cheer, i) => cheerHtml(cheer, i, cheers.length)).join("")}</ul>`
      : `<div class="stu-cheers-empty">
          <span class="stu-cheer-icon">${FLAT_ART.star}</span>
          <p>עוד אין מדבקות.</p>
        </div>`;
  }

  /* ── "במה אני חזק?" (the user's ask, 2026-12-16; on the bar's trophy
     panel #board since 2026-12-24, "הפירוט שלי" before): a battery for each
     topic the student practiced (the user picked "סוללות" over the first
     3D shape), as full as their average best score in it, strongest first,
     in its level's colour. A tap on a battery opens the topic's exercises
     and scores. Under it, "כדאי לתרגל": the weak topics, weakest first,
     each straight into its weakest exercise (?from=me: leaving or finishing
     it comes back here, english-learning.js). ── */

  // Batteries at most: the weakest half and the strongest half.
  const STRENGTH_MAX = 8;
  // Fewer topics than this: no batteries yet.
  const STRENGTH_MIN = 1;
  // From this score a topic is strong (green); from OK_PCT "כמעט" (yellow);
  // below it, it needs practice (red).
  const STRONG_PCT = 85;
  const OK_PCT = 60;
  // Weak topics listed under the shape.
  const WEAK_LIST = 5;

  const LEVELS = {
    strong: { word: "חזק", color: "#51cf66" },
    ok: { word: "כמעט", color: "#ffd43b" },
    weak: { word: "צריך חיזוק", color: "#ff6b6b" },
  };

  function strengthLevel(pct) {
    return pct >= STRONG_PCT ? "strong" : pct >= OK_PCT ? "ok" : "weak";
  }

  // The areas the student practiced in: English, then the school subjects.
  function strengthAreas(student) {
    const areas = [{ id: "english", title: "אנגלית", map: student.map }, ...(student.subjects || [])];
    return areas.map((area) => ({ ...area, topics: strengthTopics(area) })).filter((area) => area.topics.length);
  }

  // Every topic of an area with a finished exercise, in the path's order:
  // its average best score and its weakest exercise.
  function strengthTopics(area) {
    const page = SUBJECT_PAGES[area.id] || `/services/${area.id}`;
    const list = [];
    (area.map?.stages || []).forEach((stage) =>
      stage.topics.forEach((topic) => {
        const done = (topic.done || []).filter((ex) => ex.total > 0);
        if (!done.length) return;
        const ratio = (ex) => ex.score / ex.total;
        const pct = Math.round((done.reduce((sum, ex) => sum + ratio(ex), 0) / done.length) * 100);
        const weakest = done.reduce((low, ex) => (ratio(ex) < ratio(low) ? ex : low));
        const hash = weakest.id ? `${encodeURIComponent(topic.id)}/${encodeURIComponent(weakest.id)}` : encodeURIComponent(topic.id);
        list.push({
          id: topic.id,
          title: topic.title,
          pct,
          level: strengthLevel(pct),
          done,
          url: `${page}?s=${encodeURIComponent(key)}&from=me#${hash}`,
        });
      })
    );
    return list;
  }

  // The topics shown: all of them, or the weakest and the strongest halves
  // of STRENGTH_MAX, back in the path's order.
  function shapeTopics(topics) {
    if (topics.length <= STRENGTH_MAX) return topics;
    const byPct = [...topics].sort((a, b) => a.pct - b.pct);
    const half = STRENGTH_MAX / 2;
    const keep = new Set([...byPct.slice(0, half), ...byPct.slice(-half)]);
    return topics.filter((topic) => keep.has(topic));
  }

  // On this computer only (never the live site, as BOARD_DEMO): a few
  // practiced topics, to see the batteries before real ones are there.
  function demoStrengthAreas(student) {
    const scores = [96, 88, 52, 74, 100, 41, 67, 91, 58, 83];
    const topics = (student.map?.stages || [])
      .filter((stage) => !stage.side)
      .flatMap((stage) => stage.topics)
      .slice(0, scores.length)
      .map((topic, i) => {
        const pct = scores[i];
        const done = [{ title: "תרגול", score: pct, total: 100 }];
        return { id: topic.id, title: topic.title, pct, level: strengthLevel(pct), done, url: `/services/english?s=${encodeURIComponent(key)}&from=me#${encodeURIComponent(topic.id)}` };
      });
    return topics.length ? [{ id: "english", title: "אנגלית", topics }] : [];
  }

  // The student's areas, or the demo ones on this computer before any.
  // English shows its skills (the 3D radar) when there are some.
  function myStrengthAreas(student) {
    let areas = strengthAreas(student);
    if (BOARD_DEMO && !areas.some((area) => area.topics.length >= STRENGTH_MIN)) areas = demoStrengthAreas(student);
    const english = areas.find((area) => area.id === "english");
    if (english) english.skills = mySkills(student);
    return areas;
  }

  // "במה אני חזק?" by skill (the user's ask, 2026-12-24): vocabulary,
  // listening, sentences, grammar, reading, speaking — from the server
  // (lib/english-skills.js), drawn by skill-radar.js. On this computer only,
  // demo scores while the test student has fewer than 3 skills practiced.
  function mySkills(student) {
    const skills = Array.isArray(student.skills) ? student.skills : [];
    if (skills.length < 3) return null;
    if (!BOARD_DEMO || skills.filter((skill) => skill.done).length >= 3) return skills;
    const scores = [88, 93, 71, 64, 52, 40];
    return skills.map((skill, i) => {
      const pct = scores[i % scores.length];
      return {
        ...skill,
        pct,
        done: 4,
        kinds: skill.kinds.map((kind, j) => (j % 3 === 2 ? { ...kind, pct: null, done: 0 } : { ...kind, pct: Math.max(25, Math.min(100, pct + (j % 2 ? 8 : -6))), done: 2 })),
      };
    });
  }

  const hasSkills = (area) => !!window.SkillRadar && !!area?.skills?.some((skill) => skill.done);

  // "כדאי לחזק" under the radar: the weakest practiced skill under
  // STRONG_PCT, else the first one not practiced yet.
  function skillTipHtml(skills) {
    const practiced = skills.map((skill, i) => ({ skill, i })).filter(({ skill }) => skill.done && skill.pct < STRONG_PCT);
    const weak = practiced.sort((a, b) => a.skill.pct - b.skill.pct)[0];
    const fresh = skills.map((skill, i) => ({ skill, i })).find(({ skill }) => !skill.done && skill.kinds.length);
    const pick = weak || fresh;
    if (!pick) return "";
    const { skill, i } = pick;
    return `
      <button type="button" class="skr-tip" data-skill-tip="${i}">
        <span class="skr-tip-icon">${window.SkillRadar.icon(skill.id)}</span>
        <span class="skr-tip-main">
          <span class="skr-tip-lead">${weak ? "כדאי לחזק" : "עוד לא ניסית"}</span>
          <span class="skr-tip-name">${esc(skill.title)}${weak ? ` · <bdi>${skill.pct}%</bdi>` : ""}</span>
        </span>
        <span class="stu-str-go">לתרגל${ICONS.go}</span>
      </button>`;
  }

  // A skill's window: its score and a row for every kind of exercise in it,
  // each straight into that kind's next exercise (?from=me: back here).
  function skillInfoHtml(skill) {
    const radar = window.SkillRadar;
    const level = radar.LEVELS[radar.levelOf(skill.pct)];
    const badge = skill.pct == null ? "עוד לא תרגלת" : `<bdi>${skill.pct}%</bdi> · ${esc(level.word)}`;
    const rows = skill.kinds
      .map((kind) => {
        const lv = radar.LEVELS[radar.levelOf(kind.pct)];
        const url = `/services/english?s=${encodeURIComponent(key)}&from=me#${encodeURIComponent(kind.topicId)}/${encodeURIComponent(kind.exerciseId)}`;
        return `
          <li>
            <a class="skr-kind" href="${esc(url)}" style="--lv:${lv.color};--p:${kind.pct || 0}">
              <span class="skr-kind-main">
                <span class="skr-kind-name">${esc(kind.name)}</span>
                <span class="skr-kind-topic">${esc(shortTitle(kind.topicTitle))}</span>
              </span>
              <span class="skr-kind-pct${kind.pct == null ? " is-new" : ""}">${kind.pct == null ? "חדש" : `<bdi>${kind.pct}%</bdi>`}</span>
              <span class="skr-kind-go" aria-hidden="true">${ICONS.go}</span>
            </a>
          </li>`;
      })
      .join("");
    return `
      <div class="stu-dlg-body stu-str-info skr-info">
        <div class="stu-dlg-head">
          <span class="stu-str-badge" style="--lv:${level.color}">${badge}</span>
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        <h2 class="stu-dlg-title skr-info-title" id="stuStrDlgTitle"><span class="skr-info-icon">${radar.icon(skill.id)}</span><span class="stu-key">${esc(skill.title)}</span></h2>
        <p class="stu-str-info-lead">בחרו סוג תרגיל:</p>
        <ul class="skr-kinds">${rows}</ul>
      </div>`;
  }

  function strengthHtml(areas) {
    const title = `<h2 class="stu-prizes-title is-out"><span class="stu-key">במה אני חזק?</span></h2>`;
    if (!areas.some((area) => area.topics.length >= STRENGTH_MIN)) {
      return `
        ${title}
        <div class="stu-cheers-empty">
          <svg class="stu-cheer-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${STICKER_ART.target}</svg>
          <p>עוד לא פתרת תרגילים. אחרי התרגיל הראשון תופיע כאן הסוללה שלך.</p>
        </div>
        <div id="stuStrWeak"></div>`;
    }
    // More than one subject: a sticker for each, above the batteries.
    const picker =
      areas.length > 1
        ? `<div class="stu-str-areas" role="tablist">${areas
            .map((area, i) => `<button type="button" class="stu-str-area" role="tab" data-area="${i}" aria-selected="false">${esc(area.title)}</button>`)
            .join("")}</div>`
        : "";
    return `
      ${title}
      <div class="stu-str-card">
        ${picker}
        <div class="stu-str-bats" id="stuStrStage"></div>
        <ul class="stu-str-legend" id="stuStrLegend"></ul>
        <p class="stu-str-note" id="stuStrNote"></p>
        <div id="stuStrTip"></div>
      </div>
      <div id="stuStrWeak"></div>
      <dialog class="stu-dlg" id="stuStrDlg" aria-labelledby="stuStrDlgTitle"></dialog>`;
  }

  // "כדאי לתרגל": the topics under STRONG_PCT, weakest first; none — a
  // green sticker that says so.
  function weakListHtml(topics) {
    const weak = topics.filter((topic) => topic.pct < STRONG_PCT).sort((a, b) => a.pct - b.pct).slice(0, WEAK_LIST);
    if (!topics.length) return "";
    const title = `<h2 class="stu-prizes-title is-out"><span class="stu-key">כדאי לתרגל</span></h2>`;
    if (!weak.length) {
      return `${title}
        <div class="stu-cheers-empty stu-str-allgood">
          <svg class="stu-cheer-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${STICKER_ART.trophy}</svg>
          <p>כל הנושאים שתרגלת חזקים. כל הכבוד!</p>
        </div>`;
    }
    const rows = weak
      .map(
        (topic) => `
        <li>
          <a class="stu-str-row is-${topic.level}" href="${esc(topic.url)}" style="--p:${topic.pct};--lv:${LEVELS[topic.level].color}">
            <span class="stu-str-row-pct"><bdi>${topic.pct}%</bdi></span>
            <span class="stu-str-row-main">
              <span class="stu-str-row-name">${esc(topic.title)}</span>
              <span class="stu-str-bar" aria-hidden="true"><span></span></span>
            </span>
            <span class="stu-str-go">לתרגל${ICONS.go}</span>
          </a>
        </li>`
      )
      .join("");
    return `${title}<ul class="stu-str-weak">${rows}</ul>`;
  }

  // A topic's window: its score, the exercises solved in it, the way in.
  function strengthInfoHtml(topic) {
    const level = LEVELS[topic.level];
    const rows = [...topic.done]
      .sort((a, b) => a.score / a.total - b.score / b.total)
      .map((ex) => {
        const pct = Math.round((ex.score / ex.total) * 100);
        return `
          <li class="stu-str-ex" style="--p:${pct};--lv:${LEVELS[strengthLevel(pct)].color}">
            <span class="stu-str-ex-name"><bdi dir="auto">${esc(ex.title || "תרגיל")}</bdi></span>
            <span class="stu-str-bar" aria-hidden="true"><span></span></span>
            <span class="stu-str-ex-pct"><bdi>${pct}%</bdi></span>
          </li>`;
      })
      .join("");
    return `
      <div class="stu-dlg-body stu-str-info">
        <div class="stu-dlg-head">
          <span class="stu-str-badge" style="--lv:${level.color}"><bdi>${topic.pct}%</bdi> · ${esc(level.word)}</span>
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        <h2 class="stu-dlg-title" id="stuStrDlgTitle"><span class="stu-key"><bdi dir="auto">${esc(topic.title)}</bdi></span></h2>
        <p class="stu-str-info-lead">${topic.done.length === 1 ? "התרגיל שפתרת" : "התרגילים שפתרת"}:</p>
        <ul class="stu-str-exs">${rows}</ul>
        <a class="stu-str-practice" href="${esc(topic.url)}">${topic.level === "strong" ? "לתרגל שוב" : "לתרגל עכשיו"}${ICONS.go}</a>
      </div>`;
  }

  // A battery's name: "צירופי אותיות: sh, ch…" → "צירופי אותיות", "קריאה:
  // חיות" → "חיות"; a short head ("יש: There is…") keeps it all.
  function shortTitle(title) {
    const [head, ...rest] = String(title).split(":");
    if (!rest.length) return title;
    if (head.trim() === "קריאה") return rest.join(":").trim();
    return head.trim().length > 4 ? head.trim() : title;
  }

  // The area's topics as batteries, strongest first; a tap opens the
  // topic's window.
  function bindStrength(box, topics, dialog) {
    const order = topics.map((topic, i) => ({ topic, i })).sort((a, b) => b.topic.pct - a.topic.pct || a.i - b.i);
    box.innerHTML = order
      .map(
        ({ topic, i }) => `
        <button type="button" class="stu-str-bat is-${topic.level}" data-str="${i}" style="--p:${topic.pct};--lv:${LEVELS[topic.level].color}" aria-label="${esc(`${topic.title}: ${topic.pct}%`)}">
          <span class="stu-str-bat-head">
            <span class="stu-str-bat-name">${esc(shortTitle(topic.title))}</span>
            <span class="stu-str-bat-pct"><bdi>${topic.pct}%</bdi></span>
          </span>
          <span class="stu-str-bat-cell" aria-hidden="true"><span></span></span>
        </button>`
      )
      .join("");
    box.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-str]");
      if (!btn) return;
      dialog.innerHTML = strengthInfoHtml(topics[Number(btn.dataset.str)]);
      dialog.showModal();
    });
  }

  // The batteries of an area (a sticker each when there are more), and the
  // weak topics of all areas under it.
  function bindStrengthSection(areas) {
    const weakBox = document.getElementById("stuStrWeak");
    if (weakBox) weakBox.innerHTML = weakListHtml(areas.flatMap((area) => area.topics));
    const stage = document.getElementById("stuStrStage");
    const dialog = document.getElementById("stuStrDlg");
    if (!stage || !dialog) return;
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
    });
    const shapes = areas.filter((area) => area.topics.length >= STRENGTH_MIN);
    const buttons = [...document.querySelectorAll(".stu-str-area")];
    const legend = document.getElementById("stuStrLegend");
    const note = document.getElementById("stuStrNote");
    const tip = document.getElementById("stuStrTip");
    let shownSkills = null;
    const openSkill = (skill) => {
      if (!skill) return;
      dialog.innerHTML = skillInfoHtml(skill);
      dialog.showModal();
    };
    tip?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-skill-tip]");
      if (btn && shownSkills) openSkill(shownSkills[Number(btn.dataset.skillTip)]);
    });
    const show = (area) => {
      buttons.forEach((btn) => {
        const on = areas[Number(btn.dataset.area)] === area;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-selected", String(on));
      });
      // A fresh box, so the old one's click goes with it.
      const fresh = stage.cloneNode(false);
      const old = document.getElementById("stuStrStage");
      old.replaceWith(fresh);
      // English by skill: the 3D radar (skill-radar.js); else a battery
      // for each topic.
      const radar = hasSkills(area);
      shownSkills = radar ? area.skills : null;
      fresh.className = radar ? "stu-str-radar" : "stu-str-bats";
      const levels = radar ? Object.values(window.SkillRadar.LEVELS) : Object.values(LEVELS);
      if (legend) legend.innerHTML = levels.map((level) => `<li><span class="stu-str-dot" style="--lv:${level.color}"></span>${esc(level.word)}</li>`).join("");
      if (note) note.textContent = radar ? "לחצו על מיומנות ובחרו תרגיל" : "סוללה מלאה = נושא שאני חזק בו";
      if (tip) tip.innerHTML = radar ? skillTipHtml(area.skills) : "";
      if (radar) window.SkillRadar.draw(fresh, area.skills, { onPick: (i) => openSkill(area.skills[i]) });
      else bindStrength(fresh, shapeTopics(area.topics), dialog);
    };
    buttons.forEach((btn) => {
      const area = areas[Number(btn.dataset.area)];
      if (area.topics.length < STRENGTH_MIN) btn.hidden = true;
      btn.addEventListener("click", () => show(area));
    });
    if (shapes.length < 2) buttons.forEach((btn) => (btn.hidden = true));
    show(shapes[0]);
  }

  async function bindMine(student) {
    const run = ++boardRun;
    const box = document.getElementById("stuMineBody");
    let data = await window.StudentProgress?.leaderboard();
    if (run !== boardRun || !box?.isConnected) return;
    if (BOARD_DEMO) data = demoBoard(data);
    if (!data) {
      box.innerHTML = `<p class="lb-empty">לא הצלחנו לטעון. בדקו את החיבור ונסו שוב.</p>`;
      return;
    }
    const cheers = data.cheers || [];
    // "במה אני חזק?" moved to the bar's trophy panel (#board, 2026-12-24).
    box.innerHTML = `
      ${mineStatsHtml(data.rows || [])}
      <h2 class="stu-prizes-title is-out"><span class="stu-key">התעודות שלי</span></h2>
      ${mineCertsHtml(student)}
      <h2 class="stu-prizes-title is-out"><span class="stu-key">המדבקות שלי</span></h2>
      ${mineCheersHtml(cheers)}`;
    bindCertButtons(student);
    window.StudentProgress?.markCertificatesSeen(student);
    const dialog = document.getElementById("stuCheerDlg");
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
    });
    document.getElementById("stuCheerGrid")?.addEventListener("click", (e) => {
      const i = Number(e.target.closest("[data-cheer]")?.dataset.cheer);
      if (!cheers[i]) return;
      dialog.innerHTML = cheerInfoHtml(cheers[i], cheers.length - 1 - i);
      dialog.showModal();
    });
  }

  /* ── "My prizes": the certificates, then the stickers. A sticker the
     student earned since they last opened this tab is marked new (this
     device remembers what it showed). ── */

  const SEEN_KEY = "pleyi-stickers-seen";

  // The stickers are hidden for now (2026-11-23): only the certificates show.
  const STICKERS_ON = false;

  // On this computer only (never the live site): a few certificates earned,
  // to see how the tiles look. Remove once real ones are there to look at.
  const CERT_DEMO = ["localhost", "127.0.0.1"].includes(location.hostname);

  function demoCertificates(student) {
    (student.map?.stages || []).forEach((stage, i) => {
      if (!stage.cert) return;
      const need = stage.cert.need || 1;
      if ([0, 1, 3, 8].includes(i)) Object.assign(stage.cert, { earned: true, have: need });
      else if (i === 2 || i === 4) Object.assign(stage.cert, { have: Math.max(1, Math.floor(need / 2)) });
    });
  }

  // Each sticker's drawing, by its `icon` (lib/stickers.js).
  const STICKER_ART = {
    flag: `<path d="M8 27V6"/><path d="M8 6h15l-3 5 3 5H8"/>`,
    notebook: `<rect x="9" y="5" width="15" height="22" rx="2.5"/><path d="M6 10h5M6 16h5M6 22h5M14 11h6M14 16h6"/>`,
    trophy: `<path d="M10 6h12v6a6 6 0 0 1-12 0V6Z"/><path d="M10 8H6.5a4 4 0 0 0 4 5M22 8h3.5a4 4 0 0 1-4 5M16 18v4M11 27h10M12.5 22h7l.5 5h-8l.5-5Z"/>`,
    crown: `<path d="M5 24 3.5 10l7 5L16 6l5.5 9 7-5L27 24Z"/><path d="M6 27.5h20"/>`,
    star: `<path d="M16 4.5l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8L16 22.9l-7.2 3.8 1.4-8-5.9-5.7 8.1-1.1Z"/>`,
    target: `<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="6.5"/><circle cx="16" cy="16" r="2" fill="currentColor"/>`,
    screen: `<rect x="4" y="6" width="24" height="16" rx="2.5"/><path d="M16 22v5M11 27h10"/><path d="m14 11 5 3-5 3Z" fill="currentColor"/>`,
    book: `<path d="M3.5 8C7 6 11 6 16 8.5c5-2.5 9-2.5 12.5-.5v17c-3.5-2-7.5-2-12.5.5-5-2.5-9-2.5-12.5-.5Z"/><path d="M16 8.5v17"/>`,
    bulb: `<path d="M11.5 21.5c0-3-4-5-4-10a8.5 8.5 0 0 1 17 0c0 5-4 7-4 10Z"/><path d="M12 25h8M13.5 28.5h5"/>`,
    flame: `<path d="M16 29c5.5 0 9.3-3.7 9.3-9 0-4.8-3-8-5.4-10.9-.6 2.7-1.9 4.4-3.5 5 .4-4.1-1.3-8.4-5-11 .1 4.2-2.1 7.2-4.2 9.8-1.7 2.2-1.6 5-1.6 7.1 0 5.3 3.9 9 10.4 9Z"/>`,
    calendar: `<rect x="5" y="7" width="22" height="20" rx="2.5"/><path d="M5 13h22M11 4v6M21 4v6"/><path d="m11.5 20 3 3 6-6"/>`,
    // A stack of coins (a coin with a mark on its face could read as a symbol).
    coin: `<ellipse cx="16" cy="8.5" rx="9" ry="3.5"/><path d="M7 8.5v5c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5v-5"/><path d="M7 13.5v5c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5v-5"/><path d="M7 18.5v4.5c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5v-4.5"/>`,
    gem: `<path d="M9 6h14l5 7-12 14L4 13Z"/><path d="M4 13h24M12.5 6 16 13l3.5-7M16 13v14"/>`,
    review: `<path d="M26 14.5a10 10 0 0 0-17.9-6.1L6 10.5"/><path d="M6 4.5v6h6"/><path d="M6 17.5a10 10 0 0 0 17.9 6.1l2.1-2.1"/><path d="M26 27.5v-6h-6"/>`,
    cards: `<path d="m11.5 4.5 12.3 3.3a2 2 0 0 1 1.4 2.5L21 26.5"/><rect x="5" y="8.5" width="14.5" height="19.5" rx="2.2"/><path d="M9 15h6.5M9 19h4.5"/>`,
    game: `<path d="M9 10h14a6 6 0 0 1 6 6.5l-.6 5.5a3.5 3.5 0 0 1-6.2 1.9L19.5 21h-7l-2.7 2.9a3.5 3.5 0 0 1-6.2-1.9L3 16.5A6 6 0 0 1 9 10Z"/><path d="M10 14v5M7.5 16.5h5"/><circle cx="21" cy="15" r="1.3" fill="currentColor"/><circle cx="24" cy="18" r="1.3" fill="currentColor"/>`,
    medal: `<circle cx="16" cy="19" r="8"/><path d="m16 15 1.4 2.8 3 .4-2.2 2.1.5 3L16 21.9l-2.7 1.4.5-3-2.2-2.1 3-.4Z"/><path d="M11 12 7 4h6l3 6M21 12l4-8h-6l-3 6"/>`,
    mountain: `<path d="M3 27 12 11l5 8 3-5 9 13Z"/><path d="M12 11V4l6 2.5L12 9"/>`,
  };

  function stickerArtHtml(sticker) {
    return `
      <span class="stu-sticker-art is-${esc(sticker.color)}${sticker.earned ? "" : " is-locked"}" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${STICKER_ART[sticker.icon] || STICKER_ART.star}</svg>
        ${sticker.earned ? "" : `<span class="stu-sticker-lock">${ICONS.lock}</span>`}
      </span>`;
  }

  function seenStickers() {
    try {
      const all = JSON.parse(localStorage.getItem(SEEN_KEY)) || {};
      return new Set(all[key] || []);
    } catch {
      return new Set();
    }
  }

  function markStickersSeen(ids) {
    try {
      const all = JSON.parse(localStorage.getItem(SEEN_KEY)) || {};
      all[key] = ids;
      localStorage.setItem(SEEN_KEY, JSON.stringify(all));
    } catch {
      /* ignore */
    }
  }

  // Earned and not shown yet. The first visit to the page shows nothing as
  // new, so a student who had stickers already doesn't get them all at once.
  function newStickers(student) {
    const earned = (student.stickers || []).filter((s) => s.earned);
    let all = null;
    try {
      all = JSON.parse(localStorage.getItem(SEEN_KEY)) || {};
    } catch {
      return [];
    }
    if (!all[key]) {
      markStickersSeen(earned.map((s) => s.id));
      return [];
    }
    const seen = seenStickers();
    return earned.filter((s) => !seen.has(s.id));
  }

  // Every certificate, in groups: English — its stages and the whole road —
  // then every school subject the student practiced, a certificate per
  // stage, then the achievements (lib/certificates.js). Each: { id, kind
  // ("stage" | "all" | "achievement"), title, en, tag, num | words | icon,
  // have, need, earned, at, line (on the certificate), shareText }.
  function certGroups(student) {
    const stages = student.map?.stages || [];
    const more = student.moreCerts || [];
    const english = stages
      .filter((stage) => stage.cert)
      .map((stage) => {
        const { num } = stageName(stages, stages.indexOf(stage));
        return {
          ...stage.cert,
          id: stage.titleEn,
          kind: "stage",
          title: stage.title,
          en: stage.titleEn || "",
          tag: num ? `שלב ${num}` : "לאורך הדרך",
          num,
          words: !num,
          line: num ? `על סיום שלב ${num} במסלול האנגלית` : "על סיום שלב אוצר המילים במסלול האנגלית",
          shareText: "קיבלתי תעודה באנגלית!",
        };
      });
    const all = more.find((cert) => cert.kind === "all");
    if (all) {
      english.push({ ...all, en: "The whole English path", tag: "כל הדרך", icon: "mountain", line: "על סיום כל מסלול האנגלית", shareText: "סיימתי את כל מסלול האנגלית!" });
    }
    const subjects = (student.subjects || []).map((subject) => ({
      title: subject.title,
      certs: subject.map.stages
        .filter((stage) => stage.cert)
        .map((stage, i) => ({
          ...stage.cert,
          kind: "stage",
          title: stage.title,
          en: "",
          tag: `שלב ${i + 1}`,
          num: i + 1,
          line: `על סיום שלב ${i + 1} במסלול ${subject.title}`,
          shareText: `קיבלתי תעודה ב${subject.title}!`,
        })),
    }));
    const achievements = more
      .filter((cert) => cert.kind === "achievement")
      .map((cert) => ({ ...cert, en: "", tag: "הישג", line: "על הישג מיוחד", shareText: "קיבלתי תעודת הישג!" }));
    return [{ title: "אנגלית", certs: english }, ...subjects, { title: "הישגים", certs: achievements }].filter((group) => group.certs.length);
  }

  // A small tile per certificate, each in its own color: the stage's number
  // in a circle with a lock ("ABC" for the words, a drawing for the rest)
  // and how far the student got; once earned, a medal instead. Tapping it
  // opens the certificate or, while locked, what it takes. `index`: its
  // place in all the certificates, `color` in its group.
  function certTileHtml(cert, index, color, fresh) {
    const { have, need, earned } = cert;
    const inside = cert.num
      ? cert.num
      : cert.words
        ? "ABC"
        : `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${STICKER_ART[cert.icon] || STICKER_ART.star}</svg>`;
    const art = earned
      ? `<span class="stu-cert-tile-medal" aria-hidden="true">${FLAT_ART.medal}</span>`
      : `<span class="stu-cert-tile-num${cert.words ? " is-words" : ""}${!cert.num && !cert.words ? " is-icon" : ""}" dir="ltr" aria-hidden="true">${inside}<i>${ICONS.lock}</i></span>`;
    const label = cert.kind === "stage" ? `${cert.tag}: ${cert.title}` : cert.title;
    return `
      <li>
        <button type="button" class="stu-cert-tile is-c${color % 6}${earned ? " is-earned" : ""}" ${earned ? "data-cert" : "data-cert-info"}="${index}" aria-label="${esc(label)}${earned ? " — יש תעודה" : ""}">
          ${fresh ? `<span class="stu-sticker-new">חדש!</span>` : ""}
          ${art}
          <span class="stu-cert-tile-name">${esc(cert.title)}</span>
          <span class="stu-cert-tile-bar" aria-label="עד עכשיו: ${have} מתוך ${need}"><i style="width:${Math.round((have / Math.max(1, need)) * 100)}%"></i></span>
        </button>
      </li>`;
  }

  function prizesHtml(student) {
    const stickers = student.stickers || [];
    const fresh = new Set(newStickers(student).map((s) => s.id));
    const freshCerts = new Set(window.StudentProgress?.newCertificates(student) || []);
    let index = 0;
    const groups = certGroups(student)
      .map(
        (group) => `
      <h2 class="stu-prizes-title is-out"><span class="stu-key">${esc(group.title)}</span></h2>
      <section class="stu-prizes is-certs" aria-label="${esc(group.title)}">
        <ul class="stu-cert-tiles">${group.certs.map((cert, i) => certTileHtml(cert, index++, i, freshCerts.has(cert.id))).join("")}</ul>
      </section>`
      )
      .join("");
    return `
      ${groups}
      ${STICKERS_ON ? stickersHtml(stickers, fresh) : ""}
      <dialog class="stu-dlg" id="stuPrizeDlg" aria-labelledby="stuPrizeTitle"></dialog>
      <dialog class="stu-dlg stu-cert-dlg" id="stuCertDlg" aria-label="תעודה"></dialog>`;
  }

  function stickersHtml(stickers, fresh) {
    return `
      <section class="stu-prizes">
        <h2 class="stu-prizes-title"><span class="stu-key">המדבקות שלי</span></h2>
        <ul class="stu-stickers">
          ${stickers
            .map(
              (s, i) => `
            <li>
              <button type="button" class="stu-sticker${s.earned ? " is-earned" : ""}" data-sticker="${i}">
                ${fresh.has(s.id) ? `<span class="stu-sticker-new">חדש!</span>` : ""}
                ${stickerArtHtml(s)}
                <span class="stu-sticker-name">${esc(s.title)}</span>
              </button>
            </li>`
            )
            .join("")}
        </ul>
      </section>`;
  }

  function stickerInfoHtml(s) {
    return `
      <div class="stu-dlg-body stu-sticker-info">
        <div class="stu-dlg-head">
          <span class="stu-dlg-num${s.earned ? " stu-sticker-cheer" : ""}">${s.earned ? "קיבלת!" : "עוד לא"}</span>
          <button type="button" class="stu-dlg-close" data-close aria-label="סגירה">${ICONS.close}</button>
        </div>
        ${stickerArtHtml(s)}
        <h2 class="stu-dlg-title" id="stuPrizeTitle"><span class="stu-key">${esc(s.title)}</span></h2>
        <p class="stu-sticker-how">איך מקבלים: ${esc(s.how)}</p>
        <p class="stu-sticker-have">${s.earned ? `קיבלת את המדבקה הזאת.<span class="stu-sticker-cheer">כל הכבוד!</span>` : `עד עכשיו: <b dir="ltr">${s.have.toLocaleString("en-US")}/${s.need.toLocaleString("en-US")}</b>`}</p>
      </div>`;
  }

  function bindPrizes(student) {
    const dialog = document.getElementById("stuPrizeDlg");
    dialog?.addEventListener("click", (e) => {
      if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
    });
    app.querySelectorAll("[data-sticker]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = student.stickers[Number(btn.dataset.sticker)];
        if (!s || !dialog) return;
        dialog.innerHTML = stickerInfoHtml(s);
        dialog.showModal();
      });
    });
    bindCertButtons(student);
    // What this tab showed is no longer new (a certificate's dot on the
    // Learn English page's medal goes too).
    markStickersSeen((student.stickers || []).filter((s) => s.earned).map((s) => s.id));
    window.StudentProgress?.markCertificatesSeen(student);
  }

  // The hello on top is in the page itself (student.html), with the fox
  // perched on it; only its words change.
  // No text: the line is hidden (the tabs have no title on top).
  // `student`: the profile picture next to the name (the user's ask,
  // 2026-12-16) — the ready picture the student picked (profile-pics.js),
  // else the character the teacher made in the file (avatar.js). On the
  // personal area it is a button: a tap opens the pictures to pick from,
  // also when there is none yet.
  const PERSON_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg>`;
  // Off for a while, back on the same day (the user's ask, 2026-12-16) with
  // sticker pictures for big kids (profile-pics.js). false = no picture by
  // the hello and no picking one.
  const HELLO_PIC = true;

  function setHello(text, student = null) {
    const line = document.getElementById("stuHello");
    if (!line) return;
    line.textContent = text || "";
    const head = line.closest(".stu-hello");
    if (!head) return;
    head.hidden = !text;
    if (!HELLO_PIC) {
      head.classList.remove("has-face");
      head.querySelector(".stu-hello-face")?.remove();
      return;
    }
    const pics = window.PleyiPics;
    const art = text && student ? (pics ? pics.artHtml(student) : student.avatar && window.PleyiAvatar ? window.PleyiAvatar.headSvg(student.avatar) : "") : "";
    const editable = !!text && !!student && !teacherView && !!pics;
    let face = head.querySelector(".stu-hello-face");
    head.classList.toggle("has-face", !!(art || editable));
    if (!art && !editable) {
      face?.remove();
      return;
    }
    const tag = editable ? "BUTTON" : "SPAN";
    if (face && face.tagName !== tag) {
      face.remove();
      face = null;
    }
    if (!face) {
      face = document.createElement(tag.toLowerCase());
      face.className = "stu-hello-face";
      if (editable) {
        face.type = "button";
        face.setAttribute("aria-haspopup", "dialog");
        face.addEventListener("click", () => openPicPicker());
      } else face.setAttribute("aria-hidden", "true");
      head.prepend(face);
    }
    face.classList.toggle("is-empty", !art);
    if (editable) face.setAttribute("aria-label", art ? "החלפת תמונת הפרופיל" : "בחירת תמונת פרופיל");
    face.innerHTML = art || PERSON_ICON;
  }

  // The pictures' window; a pick is saved at once and shows by the name.
  function openPicPicker() {
    if (!current || !window.PleyiPics) return;
    window.PleyiPics.open({
      pic: current.pic || null,
      avatar: current.avatar || null,
      save: (pic) => window.StudentProgress.setPic(pic),
      onDone: (pic) => {
        current.pic = pic;
        if (currentTab() === "tasks") setHello(`שלום, ${current.name}!`, current);
      },
    });
  }

  function render(student) {
    current = student;
    document.title = `${student.name} — Pleyi`;
    if (teacherView) {
      setHello(student.name);
      app.innerHTML = mapHtml(student);
      bindMap(student);
      return;
    }
    // No daily challenge in the file (an old server), or no class: that tab
    // is the tasks.
    const classes = student.classes || [];
    const tab = (currentTab() === "daily" && !student.daily) || (currentTab() === "class" && !classes.length) ? "tasks" : currentTab();
    // An old #library link: the library is its own page now.
    if (tab === "library") {
      location.replace(window.StudentBar.libraryUrl(student));
      return;
    }
    // The class tab shows what's new since the last visit, then counts it seen.
    const seenPosts = classSeenAt();
    if (tab === "class") markClassSeen(student);
    const body =
      tab === "class" ? classHtml(student, seenPosts)
      : tab === "daily" ? dailyHtml(student.daily)
      : tab === "map" ? mapHtml(student)
      : tab === "prizes" ? prizesHtml(student)
      : tab === "board" ? boardHtml(student)
      : tab === "me" ? mineHtml()
      : tasksHtml(student);
    // A dot on the prizes while a new sticker or certificate waits there.
    const fresh = tab !== "prizes" && ((STICKERS_ON && newStickers(student).length > 0) || (window.StudentProgress?.newCertificates(student) || []).length > 0);
    const classDot = classes.length ? newPosts(student).length > 0 : null;
    // The other tabs have a small way back to the tasks in the corner — not
    // the daily challenge (its square on the bar leads back instead), the
    // map, the certificates or the leaderboard.
    const back = ["tasks", "daily", "map", "prizes", "board", "me"].includes(tab)
      ? ""
      : `<a class="stu-back-btn" href="#tasks" aria-label="חזרה לשיעורי הבית">${ICONS.arrow}<span>חזרה</span></a>`;
    // On top: hello on the tasks; the other tabs have no title.
    setHello(tab === "tasks" ? `שלום, ${student.name}!` : "", student);
    app.innerHTML = `
      ${window.StudentBar.html({ student, tab, fresh, classDot })}
      ${back}
      ${body}`;
    if (tab === "map") bindMap(student);
    else if (tab === "prizes") bindPrizes(student);
    else if (tab === "board") bindBoard(student);
    else if (tab === "me") bindMine(student);
    else if (tab === "class") bindClass();
    else if (tab === "tasks") {
      bindTasks();
      bindLevel(student);
    }
    // "תזכורת יומית" (daily-reminder.js) at the bottom of the tasks: a tap on
    // the notification opens this page.
    if (tab === "tasks") window.PleyiReminder?.mount(document.getElementById("stuReminder"), { home: window.StudentProgress?.homeUrl?.() || "/" });
  }

  window.addEventListener("hashchange", () => {
    if (current) render(current);
  });

  function renderInvalid() {
    setHello("אופס!");
    app.innerHTML = `<p class="stu-lead">הקישור הזה לא תקין או שכבר לא פעיל. בקשו מהמורה קישור חדש.</p>`;
  }

  // The teacher turned the sign-in off ("פרטי התלמיד" in the file).
  function renderBlocked() {
    setHello("אופס!");
    app.innerHTML = `
      <p class="stu-lead">הכניסה לחשבון הושבתה.</p>
      <p class="stu-lead">לפרטים פנו למורה.</p>`;
  }

  async function init() {
    if (teacherView ? !key : !window.StudentProgress?.setKey(key)) {
      renderInvalid();
      return;
    }
    // The students are Hebrew speakers, so the site opens in Hebrew for them
    // unless this device already chose a language.
    try {
      if (!teacherView && !localStorage.getItem("pleyi-lang")) localStorage.setItem("pleyi-lang", "he");
    } catch {
      /* ignore */
    }
    try {
      const res = await fetch(`/api/student/${encodeURIComponent(key)}`);
      if (res.status === 404 || res.status === 403) {
        if (!teacherView) window.StudentProgress.clear();
        if (res.status === 403) renderBlocked();
        else renderInvalid();
        return;
      }
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      if (CERT_DEMO) {
        demoCertificates(data.student);
        demoTest(data.student);
      }
      render(data.student);
      watchLive(data.student);
    } catch {
      app.innerHTML = `<p class="stu-lead">לא הצלחנו לטעון את המשימות. בדקו את החיבור לאינטרנט ונסו לרענן.</p>`;
    }
  }

  init();
  // Coming back from an exercise with the browser's back button can restore
  // this page from cache — reload the tasks so finished ones show as done.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) init();
  });
})();
