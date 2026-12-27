/* Admin — student files (/admin/students). The teacher signs in with Google
   and sees only the files they opened. The teacher opens a file per student,
   assigns homework and sends the student's personal link; everything the
   student does through it shows up here. Exercise names and totals come from
   english-data.js.

   Routes (hash): ""        → all files
                  "#class"  → the class at a glance (with who is active,
                               less active, not active)
                  "#activity" → the same, scrolled to the activity part
                  "#report" → the weekly report
                  "#days" / "#week" / "#month" → the students' reports
                  "#<id>"   → one student's file */

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // The loading screen: the site's fox (the one in pwa.js) fills up with
  // colour from its feet to its cap, hops once it's full and starts again
  // (user's ask, 2026-12-23; CSS: .adm-loading in admin-students.css). The
  // fox is drawn twice with the same ink lines: pale below, in colour on top,
  // and only the colour is cut off at a rising wave.
  const FOX_HEAD = "M60 40C79 40 95 51 95 67C95 81 79 94 60 94C41 94 25 81 25 67C25 51 41 40 60 40Z";
  const FOX_WAVE = `M0 6Q15 0 30 6${Array.from({ length: 13 }, (_, i) => `T${60 + i * 30} 6`).join("")}V170H0Z`;
  let loadingCount = 0;
  function foxShapes(body, cream, cap, extra = "") {
    return `<g fill="${body}" stroke="#000" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"${extra}>
      <path class="adm-loading-tail" d="M80 123C100 128 117 116 115 97C114 86 105 82 99 87C104 96 101 108 84 109Z"/>
      <path d="M50 44C42 30 22 13 9 5C6 22 13 45 30 61Z"/>
      <path d="M70 44C78 30 98 13 111 5C114 22 107 45 90 61Z"/>
      <path d="M60 86C80 86 90 102 90 114C90 122 80 126 60 126C40 126 30 122 30 114C30 102 40 86 60 86Z"/>
      <path d="${FOX_HEAD}"/>
      <path fill="${cream}" stroke="none" d="M60 72C70 72 77 78 80 85C74 91 67 94 60 94C53 94 46 91 40 85C43 78 50 72 60 72Z"/>
      <path fill="none" d="${FOX_HEAD}"/>
      <g fill="#000" stroke="none"><circle cx="47" cy="65" r="5.6"/><circle cx="73" cy="65" r="5.6"/></g>
      <path fill="#000" stroke="none" d="M54 77Q60 74 66 77Q63.5 83 60 83.5Q56.5 83 54 77Z"/>
      <path fill="${cap}" d="M44 41V34Q60 29 76 34V41Q60 47 44 41Z"/>
      <path fill="${cap}" d="M60 21L89 30.5L60 40L31 30.5Z"/>
    </g>`;
  }
  function loadingHtml(text) {
    const id = `admFoxLevel${++loadingCount}`;
    return `<div class="adm-loading" role="status">
      <svg class="adm-loading-fox" viewBox="0 0 120 132" aria-hidden="true" focusable="false">
        <clipPath id="${id}"><path class="adm-loading-level" d="${FOX_WAVE}"/></clipPath>
        ${foxShapes("#c4efe9", "#e9fcf9", "#94b9b5")}
        ${foxShapes("#f7b55e", "#fff1d9", "#3a4050", ` class="adm-loading-color" clip-path="url(#${id})"`)}
      </svg>
      <span class="adm-loading-text">${text}</span>
    </div>`;
  }

  const TOPICS = window.ENGLISH_TOPICS || [];
  const DAY_MS = 86400000;
  const HISTORY_PAGE = 40;
  const TREND_ROUNDS = 30;
  // The parents' link is off for now (and in server.js too).
  const PARENTS_ENABLED = false;
  // Due dates and "באיחור" are off for now (on the student's page too);
  // true brings the date fields back.
  const DUE_DATES = false;
  // Tasks that disappear after 24 hours / two days are off (the user's ask,
  // 2026-12-23): no "נעלם אחרי" in the form, a task stays until the teacher
  // deletes it (long press). Also in lib/student-progress.js and
  // student-portal.js; true brings it back.
  const EXPIRING_HOMEWORK = false;
  // The file's "תרגילים" grid and "מתקדם" rows are hidden (2026-12-08);
  // true shows them again.
  const FILE_EXTRAS = false;
  // The file's "פרטי התלמיד" button is removed (user's ask, 2026-12-09); its
  // window stays in the page, and true brings the button back.
  const DETAILS_TILE = false;
  // The file's "תמונת פרופיל" button is removed (user's ask, 2026-12-23);
  // true brings it back.
  const PHOTO_TILE = false;

  const TYPE_LABELS = {
    choice: "בחירה",
    truefalse: "נכון / לא נכון",
    write: "כתיבה",
    order: "סידור משפט",
    picture: "תמונות",
    "pick-picture": "תמונות",
    listen: "האזנה",
    match: "התאמה",
    reading: "קטע קריאה",
    "mini-read": "3 משפטים ושאלות",
    "word-hunt": "קוראים ומוצאים",
    "find-error": "מציאת טעות",
    "sentence-choice": "בחירת משפט",
    letters: "בניית מילה",
    dictation: "הכתבה",
    translate: "תרגום",
    exam: "מבחן הבנת הנקרא",
    review: "חזרה על טעויות",
    mix: "תרגול מעורב",
    speak: "דיבור",
    chat: "שיחה עם הבוט",
    lesson: "שיעור",
    test: "מבחן",
  };

  const ICONS = {
    exercise: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>`,
    lesson: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/></svg>`,
    game: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r="1" fill="currentColor"/><circle cx="18" cy="13.5" r="1" fill="currentColor"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
    link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>`,
    chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z"/></svg>`,
    open: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>`,
    share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>`,
    // A grown-up and a child: the parents' link.
    parents: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="5.5" r="2.8"/><path d="M3 21v-6.5A4 4 0 0 1 7 10.5h2a4 4 0 0 1 4 4V21"/><circle cx="17.5" cy="10" r="2.2"/><path d="M14.5 21v-4a3 3 0 0 1 3-3 3 3 0 0 1 3 3v4"/></svg>`,
  };
  ICONS.info = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke-width="1.6"/><path d="M12 11v8.5"/></svg>`;
  ICONS.cross = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
  ICONS.flag = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4h12l-2.5 4L17 12H5"/></svg>`;
  ICONS.note = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>`;
  ICONS.plus = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
  ICONS.phone = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>`;
  ICONS.pencil = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>`;
  // One person: the student's details.
  ICONS.user = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>`;
  // A padlock: the student's sign-in turned off.
  ICONS.lock = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
  ICONS.trend = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>`;
  ICONS.target = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`;
  ICONS.clock = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
  ICONS.check = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`;
  // Books on a shelf: the library the tasks are chosen from.
  ICONS.books = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="4.5" height="16" rx="1"/><rect x="9.5" y="4" width="4.5" height="16" rx="1"/><path d="m16.2 5.2 3.9-1 2.6 15.4-3.9 1z"/><path d="M3 20h19"/></svg>`;
  ICONS.download = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 20h14"/></svg>`;
  ICONS.print = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>`;
  ICONS.pulse = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>`;
  ICONS.calendar = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>`;
  ICONS.eye = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;

  // The big colored pictures over the file's top buttons (user's ask,
  // 2026-12-09): a page and a pencil, two chain links, a student card.
  const TILE_ICONS = {
    tasks: `<svg viewBox="-2 -2 68 68" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="6" width="38" height="50" rx="5" fill="#fff1a8"/>
      <path d="M12 18h22M12 27h22M12 36h14" fill="none"/>
      <g transform="rotate(32 44 32)">
        <rect x="38" y="13" width="12" height="33" fill="#ffb627"/>
        <rect x="38" y="6" width="12" height="8" rx="2" fill="#ff7aa8"/>
        <path d="M38 46 44 58 50 46Z" fill="#ffd9a8"/>
        <path d="M42.2 54.4 44 58 45.8 54.4Z" fill="currentColor"/>
      </g>
    </svg>`,
    link: `<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round" aria-hidden="true">
      <g transform="rotate(-45 32 32)">
        <rect x="6" y="24" width="30" height="16" rx="8" stroke="currentColor" stroke-width="10"/>
        <rect x="6" y="24" width="30" height="16" rx="8" stroke="#4da3ff" stroke-width="4.5"/>
        <rect x="28" y="24" width="30" height="16" rx="8" stroke="currentColor" stroke-width="10"/>
        <rect x="28" y="24" width="30" height="16" rx="8" stroke="#ff9f43" stroke-width="4.5"/>
        <path d="M34.93 36A8 8 0 0 1 28 40" stroke="currentColor" stroke-width="10"/>
        <path d="M34.93 36A8 8 0 0 1 28 40" stroke="#4da3ff" stroke-width="4.5"/>
      </g>
    </svg>`,
    details: `<svg viewBox="0 0 64 64" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="56" height="42" rx="7" fill="#c9b6ff"/>
      <path d="M9 47a11 9 0 0 1 22 0Z" fill="#4da3ff"/>
      <circle cx="20" cy="27" r="7" fill="#ffcf99"/>
      <path d="M38 24h14M38 32h14M38 40h9" fill="none"/>
    </svg>`,
    // A pinned sticky note with a folded corner: "הערות" (2026-12-09).
    notes: `<svg viewBox="-2 -2 68 68" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 10h52v34L44 58H6Z" fill="#fff59d"/>
      <path d="M58 44H44v14Z" fill="#ffd43b"/>
      <path d="M15 25h29M15 34h29M15 43h18" fill="none"/>
      <circle cx="32" cy="9" r="6" fill="#ff6b6b"/>
    </svg>`,
    // A framed picture of a boy: "תמונת פרופיל" before the teacher made one
    // (2026-12-16); after, the student's own face (avatar.js headSvg).
    photo: `<svg viewBox="-2 -2 68 68" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="5" y="6" width="54" height="52" rx="8" fill="#d6ebff"/>
      <path d="M15 58c1.5-9 8.5-15 17-15s15.5 6 17 15Z" fill="#4da3ff"/>
      <circle cx="32" cy="28" r="10" fill="#ffd9a8"/>
      <path d="M22.5 25.5c1-6 5-9 9.5-9s8.5 3 9.5 9c-3-2-6-3-9.5-3s-6.5 1-9.5 3Z" fill="#5e3b22"/>
    </svg>`,
    // The class report's top stickers (2026-12-10): an alarm clock for
    // "הדוח השבועי", a calendar for "דוחות", a phone for the install.
    week: `<svg viewBox="0 0 64 64" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M17 55l-5 5M47 55l5 5" fill="none"/>
      <circle cx="14" cy="13" r="8" fill="#ff6b6b"/>
      <circle cx="50" cy="13" r="8" fill="#ff6b6b"/>
      <circle cx="32" cy="35" r="23" fill="#fff1a8"/>
      <path d="M32 21v14l9 6" fill="none"/>
    </svg>`,
    reports: `<svg viewBox="0 0 64 64" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="54" height="48" rx="7" fill="#d6ebff"/>
      <path d="M5 26V18a7 7 0 0 1 7-7h40a7 7 0 0 1 7 7v8Z" fill="#ff6b6b"/>
      <path d="M20 5v12M44 5v12" fill="none"/>
      <rect x="14" y="34" width="9" height="8" rx="2" fill="#51cf66"/>
      <rect x="28" y="34" width="9" height="8" rx="2" fill="#ffd43b"/>
      <rect x="42" y="34" width="9" height="8" rx="2" fill="#51cf66"/>
      <rect x="14" y="46" width="9" height="8" rx="2" fill="#ffd43b"/>
      <rect x="28" y="46" width="9" height="8" rx="2" fill="#51cf66"/>
    </svg>`,
    install: `<svg viewBox="0 0 64 64" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="16" y="4" width="32" height="56" rx="7" fill="#4da3ff"/>
      <rect x="21" y="11" width="22" height="38" rx="3" fill="#d6ebff"/>
      <path d="M32 18v20M24 31l8 8 8-8" fill="none"/>
      <circle cx="32" cy="54" r="2" fill="currentColor"/>
    </svg>`,
    // The tasks window's one "הוספת משימה" sticker and its two choices
    // (2026-12-23): a green plus, and a clipboard with ticks for "מבחן".
    add: `<svg viewBox="0 0 64 64" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="#51cf66"/>
      <path d="M32 19v26M19 32h26" fill="none" stroke-width="6"/>
    </svg>`,
    test: `<svg viewBox="-2 -2 68 68" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="9" y="8" width="46" height="52" rx="6" fill="#fff1a8"/>
      <rect x="22" y="3" width="20" height="11" rx="3" fill="#ff6b6b"/>
      <path d="m17 27 4 4 7-8M17 43l4 4 7-8M34 28h13M34 44h13" fill="none"/>
    </svg>`,
  };

  // The signed-in teacher ({ name, email, photoURL }), null when signed out.
  let account = null;
  let gateError = "";
  // "local" means the server has no Firestore credential, so files live in a
  // file on the server that a redeploy wipes.
  let storage = "firestore";
  let students = [];
  let current = null;
  let historyShown = HISTORY_PAGE;

  /* ── Helpers ── */

  const riderNoPick = (rider) => {
    if (!rider?.pick) return rider || null;
    const { pick, ...rest } = rider;
    return rest;
  };
  // The fox drives the file's map — no rider, no picture's car — for now
  // (the user's ask, 2026-12-24; student-portal.js RIDER_3D/MAP_FOX).
  const MAP_FOX = true;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const toast = $("#toast");
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add("hidden"), 2600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;top:0;opacity:0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  }

  async function api(path, { method = "GET", body, headers = {} } = {}) {
    // getIdToken() hands back a fresh token when the cached one has expired.
    const token = await window.FirebaseApp?.auth?.currentUser?.getIdToken().catch(() => "");
    const res = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      // The server didn't accept the sign-in: sign out, and the auth listener
      // shows the gate with this message.
      gateError = data.error || "יש להתחבר מחדש";
      window.FirebaseApp?.auth?.signOut();
      throw new Error(gateError);
    }
    if (!res.ok || data.ok === false) throw new Error(data.error || "שגיאה בטעינת הנתונים");
    return data;
  }

  function fmtDate(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("he-IL", { day: "numeric", month: "short", year: "numeric" });
  }

  function fmtTime(iso) {
    return new Date(iso).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
  }

  // A YYYY-MM-DD due date, read as a local calendar day.
  function fmtDue(day) {
    const [y, m, d] = day.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("he-IL", { weekday: "short", day: "numeric", month: "short" });
  }

  function dayKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function todayKey() {
    return dayKey(new Date());
  }

  function startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function dayLabel(iso) {
    const days = Math.round((startOfDay(Date.now()) - startOfDay(iso)) / DAY_MS);
    if (days === 0) return "היום";
    if (days === 1) return "אתמול";
    return new Date(iso).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function relTime(iso) {
    if (!iso) return "";
    const days = Math.round((startOfDay(Date.now()) - startOfDay(iso)) / DAY_MS);
    if (days <= 0) return `היום, ${fmtTime(iso)}`;
    if (days === 1) return "אתמול";
    if (days < 7) return `לפני ${days} ימים`;
    return fmtDate(iso);
  }

  function fmtDuration(sec) {
    const minutes = Math.round((sec || 0) / 60);
    if (!sec) return "0 דק'";
    if (minutes < 1) return "פחות מדקה";
    if (minutes < 60) return `${minutes} דק'`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} ש' ${rest} דק'` : `${hours} ש'`;
  }

  function pct(score, total) {
    return total ? Math.round((score / total) * 100) : 0;
  }

  // Status buckets for a score — always shown with their text label, never color alone.
  function level(percent) {
    if (percent >= 90) return { cls: "good", label: "מצוין" };
    if (percent >= 70) return { cls: "ok", label: "טוב" };
    return { cls: "low", label: "לחזור על זה" };
  }

  function pill(cls, html) {
    return `<span class="adm-pill adm-pill--${cls}"><span class="adm-pill-dot" aria-hidden="true"></span>${html}</span>`;
  }

  function scorePill(score, total) {
    const p = pct(score, total);
    const lv = level(p);
    return pill(lv.cls, `<span dir="ltr">${score}/${total}</span> · ${p}% · ${lv.label}`);
  }

  function avatarHtml(s, size = "") {
    return `<span class="adm-avatar adm-avatar--initial ${size}" aria-hidden="true">${esc(String(s.name || "?").trim().charAt(0) || "?")}</span>`;
  }

  // A student's sticker colour (css/student-sticker.css, user's ask
  // 2026-12-10): the place in the list, as the cards on /my-room; a student
  // not in it gets one from the id.
  function toneOf(s) {
    const i = students.findIndex((x) => x.id === s?.id);
    if (i >= 0) return (i % 6) + 1;
    let h = 0;
    for (const ch of String(s?.id || s?.name || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return (h % 6) + 1;
  }

  // A student's name as a small sticker that opens the file.
  function studentStickerHtml(s, extraClass = "") {
    const initial = String(s?.name || "?").trim().charAt(0) || "?";
    return `<a class="stu-sticker ${extraClass}" data-tone="${toneOf(s)}" href="#${encodeURIComponent(s?.id || "")}"><span class="stu-sticker-avatar" aria-hidden="true">${esc(initial)}</span><span class="stu-sticker-name"><bdi>${esc(s?.name || "")}</bdi></span></a>`;
  }

  function portalUrl(s) {
    return `${location.origin}/s/${encodeURIComponent(s.key)}`;
  }

  // A task from the teacher's diary may be in a school subject's area (`page`).
  function exerciseUrl(s, hw) {
    const page = /^\/[a-z/-]+$/.test(hw.page || "") ? hw.page : "/services/english";
    return `${location.origin}${page}?s=${encodeURIComponent(s.key)}#${hw.topicId}/${hw.exerciseId}`;
  }

  function shareText(s) {
    return `שלום ${s.name}! זה הקישור האישי שלך למשימות באנגלית:\n${portalUrl(s)}`;
  }

  function whatsappUrl(s) {
    return `https://wa.me/?text=${encodeURIComponent(shareText(s))}`;
  }

  // The parents' page (/p/<key>): shows only, made from the file on request.
  function parentUrl(s) {
    return `${location.origin}/p/${encodeURIComponent(s.parentKey)}`;
  }

  function parentWhatsappUrl(s) {
    const text = `שלום! בקישור הזה אפשר לראות את ההתקדמות של ${s.name} באנגלית:\n${parentUrl(s)}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  // Full (non-retry) rounds only: a mistakes-only retry never sets a best score.
  function summarize(s) {
    const entries = Object.values(s.best || {}).filter((e) => e.bestAt);
    const avg = entries.length ? Math.round(entries.reduce((n, e) => n + pct(e.score, e.total), 0) / entries.length) : null;
    return { avg };
  }

  // A task sent for 24 hours / two days (`expiresAt`, lib/student-progress.js):
  // gone from the student's page once its time passed.
  function hwExpired(hw) {
    return EXPIRING_HOMEWORK && !!hw.expiresAt && Date.parse(hw.expiresAt) <= Date.now();
  }

  // "נעלם בעוד 5 שעות" on an open task with a time limit.
  function expireLeftText(hw) {
    if (!EXPIRING_HOMEWORK) return "";
    const ms = Date.parse(hw.expiresAt) - Date.now();
    if (!(ms > 0)) return "";
    const h = Math.ceil(ms / 3600e3);
    return ms < 3600e3 ? "נעלם בעוד פחות משעה" : h === 2 ? "נעלם בעוד שעתיים" : `נעלם בעוד ${h} שעות`;
  }

  function homeworkStatus(hw) {
    if (hw.doneAt && hw.type === "lesson") return { done: true, html: pill("good", "צפה בשיעור") };
    // The placement test's right answers are no grade: it asks until the student doesn't know.
    if (hw.doneAt && hw.topicId === "placement") return { done: true, html: pill("good", "בוצע") };
    if (hw.doneAt) {
      const p = pct(hw.score, hw.total);
      return { done: true, html: pill(level(p).cls, `בוצע · <span dir="ltr">${hw.score}/${hw.total}</span>`) };
    }
    if (hwExpired(hw)) return { expired: true, html: pill("low", "נעלם · לא בוצע") };
    if (DUE_DATES && hw.dueDate && hw.dueDate < todayKey()) return { late: true, html: pill("low", "באיחור") };
    // From the diary: locked for the student until the lesson's day.
    if (hw.opensOn && hw.opensOn > todayKey()) return { html: pill("none", `נפתח: ${esc(fmtDue(hw.opensOn))}`) };
    // A lesson's practice under way: how many of its exercises are done.
    if (hw.type === "set" && hw.parts?.length) return { html: pill("none", `בתהליך · <span dir="ltr">${hw.parts.length}/${(hw.items || []).length}</span>`) };
    return { html: pill("none", "ממתין") };
  }

  // Open work first (soonest due date first, undated last), then what's done,
  // newest first, then what disappeared undone.
  function sortedHomework(list) {
    const open = list.filter((hw) => !hw.doneAt && !hwExpired(hw)).sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999") || a.assignedAt.localeCompare(b.assignedAt));
    const done = list.filter((hw) => hw.doneAt).sort((a, b) => b.doneAt.localeCompare(a.doneAt));
    const gone = list.filter((hw) => !hw.doneAt && hwExpired(hw)).sort((a, b) => b.expiresAt.localeCompare(a.expiresAt));
    return [...open, ...done, ...gone];
  }

  function fmtNum(n) {
    return Number(n || 0).toLocaleString("he-IL");
  }

  function tile(label, value, note = "") {
    return `
      <div class="adm-tile">
        <span class="adm-tile-label">${esc(label)}</span>
        <span class="adm-tile-value">${value}</span>
        ${note ? `<span class="adm-tile-note">${esc(note)}</span>` : ""}
      </div>`;
  }

  /* ── Google sign-in ── */

  const SIGN_IN_ERRORS = {
    "auth/popup-closed-by-user": "חלון ההתחברות נסגר לפני שההתחברות הסתיימה",
    "auth/cancelled-popup-request": "חלון ההתחברות נסגר לפני שההתחברות הסתיימה",
    "auth/popup-blocked": "הדפדפן חסם את חלון ההתחברות — אפשרו חלונות קופצים ונסו שוב",
    "auth/network-request-failed": "בעיית רשת — בדקו את החיבור לאינטרנט",
    "auth/unauthorized-domain": "הכתובת הזאת עוד לא מורשית להתחברות ב-Firebase",
    "auth/operation-not-allowed": "שיטת ההתחברות הזו עוד לא הופעלה ב-Firebase",
    "auth/invalid-credential": "המייל או הסיסמה לא נכונים",
    "auth/invalid-login-credentials": "המייל או הסיסמה לא נכונים",
    "auth/wrong-password": "המייל או הסיסמה לא נכונים",
    "auth/user-not-found": "המייל הזה עוד לא רשום — לחצו \"פעם ראשונה? הרשמה\"",
    "auth/email-already-in-use": "המייל הזה כבר רשום — לחצו \"כבר נרשמתם? כניסה\"",
    "auth/weak-password": "הסיסמה קצרה מדי — לפחות 6 תווים",
    "auth/invalid-email": "כתובת המייל לא תקינה",
    "auth/missing-password": "כתבו סיסמה",
    "auth/too-many-requests": "יותר מדי ניסיונות — נסו שוב בעוד כמה דקות",
    "auth/user-disabled": "החשבון הזה חסום",
  };

  function showOnly(id) {
    ["admGate", "admListView", "admDetailView"].forEach((key) => $(`#${key}`).classList.toggle("hidden", key !== id));
  }

  function showGate(error = "", notice = "") {
    showOnly("admGate");
    const err = $("#admGateError");
    err.textContent = error;
    err.classList.toggle("hidden", !error);
    $("#admGateNote").textContent = notice;
    $("#admGateNote").classList.toggle("hidden", !notice);
  }

  function renderAccount() {
    document.body.classList.toggle("adm-signed-in", !!account);
    $("#admAccount").classList.toggle("hidden", !account);
    if (!account) return;
    $("#admAccountAvatar").innerHTML = account.photoURL
      ? `<img src="${esc(account.photoURL)}" alt="" referrerpolicy="no-referrer" />`
      : esc(account.name.charAt(0).toUpperCase());
    $("#admAccountName").textContent = account.name;
    $("#admAccount").title = account.email || "";
  }

  function setAccountMenu(open) {
    $("#admAccountMenu").classList.toggle("hidden", !open);
    $("#admAccountToggle").setAttribute("aria-expanded", open ? "true" : "false");
  }

  async function signIn() {
    const btn = $("#admGoogleBtn");
    btn.disabled = true;
    $("#admGoogleLabel").textContent = "מתחבר…";
    $("#admGateError").classList.add("hidden");
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      // The auth listener in init() takes over once this resolves.
      await FirebaseApp.auth.signInWithPopup(provider);
    } catch (err) {
      showGate(SIGN_IN_ERRORS[err?.code] || "ההתחברות נכשלה. נסו שוב");
    } finally {
      btn.disabled = false;
      $("#admGoogleLabel").textContent = "התחברות עם Google";
    }
  }

  // Email + password, besides Google; "הרשמה" opens the account.
  let emailMode = "signin";

  function setEmailMode(mode) {
    emailMode = mode;
    const signup = mode === "signup";
    $("#admLoginName").classList.toggle("hidden", !signup);
    $("#admLoginPassword").setAttribute("autocomplete", signup ? "new-password" : "current-password");
    $("#admLoginSubmit").textContent = signup ? "הרשמה" : "כניסה";
    $("#admLoginMode").textContent = signup ? "כבר נרשמתם? כניסה" : "פעם ראשונה? הרשמה";
    $("#admLoginForgot").classList.toggle("hidden", signup);
  }

  async function emailSignIn(e) {
    e.preventDefault();
    const email = $("#admLoginEmail").value.trim();
    const password = $("#admLoginPassword").value;
    if (!email || !password) {
      showGate("כתבו מייל וסיסמה");
      return;
    }
    const btn = $("#admLoginSubmit");
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "מתחבר…";
    showGate();
    try {
      if (emailMode === "signup") {
        const { user } = await FirebaseApp.auth.createUserWithEmailAndPassword(email, password);
        const name = $("#admLoginName").value.trim();
        if (name) {
          await user.updateProfile({ displayName: name });
          // The auth listener already ran, before the name was set.
          if (account) {
            account.name = name;
            renderAccount();
          }
        }
      } else {
        // The auth listener in init() takes over once this resolves.
        await FirebaseApp.auth.signInWithEmailAndPassword(email, password);
      }
      $("#admEmailLogin").reset();
    } catch (err) {
      showGate(SIGN_IN_ERRORS[err?.code] || "ההתחברות נכשלה. נסו שוב");
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  // Firebase answers the same for an email it doesn't know.
  async function resetPassword() {
    const email = $("#admLoginEmail").value.trim();
    if (!email) {
      showGate("כתבו קודם את המייל, ואז לחצו \"שכחתי סיסמה\"");
      $("#admLoginEmail").focus();
      return;
    }
    try {
      await FirebaseApp.auth.sendPasswordResetEmail(email);
      showGate("", `אם המייל ⁨${email}\u2069 רשום, שלחנו אליו קישור לבחירת סיסמה חדשה.`);
    } catch (err) {
      showGate(SIGN_IN_ERRORS[err?.code] || "השליחה נכשלה. נסו שוב");
    }
  }

  /* ── All files ── */

  async function loadList() {
    showOnly("admListView");
    const view = $("#admListView");
    if (!students.length) view.innerHTML = loadingHtml("טוען תלמידים…");
    try {
      const data = await api("/api/admin/students");
      students = data.students || [];
      storage = data.storage || "firestore";
      renderList();
    } catch (e) {
      if (account) view.innerHTML = `<p class="adm-error">${esc(e.message)}</p>`;
    }
  }

  function isLocalHost() {
    return ["localhost", "127.0.0.1"].includes(location.hostname);
  }

  // Shown above the list: a warning while the server can't keep files for good.
  function listNotices() {
    const parts = [];
    if (storage === "local" && !isLocalHost()) {
      parts.push(`
        <div class="adm-card adm-notice" role="note">
          <h3 class="adm-h3">התיקים עוד לא נשמרים לתמיד</h3>
          <p>השרת עדיין לא מחובר למסד הנתונים של Firebase, ולכן התיקים נשמרים רק בקובץ זמני על השרת ועלולים להימחק בעדכון הבא של האתר. כדי שיישמרו לתמיד צריך להגדיר בשרת את <code dir="ltr">FIREBASE_SERVICE_ACCOUNT</code>.</p>
        </div>`);
    }
    return parts.join("");
  }

  function renderList() {
    const view = $("#admListView");
    view.innerHTML = `
      ${listNotices()}

      <div class="adm-students adm-add-row">
        ${foldToggleHtml("admAddToggle", "admCreateForm", ICONS.plus, "הוספת תלמיד")}
      </div>

      <form class="adm-card adm-create hidden" id="admCreateForm">
        <div class="adm-fold-head">
          <h3 class="adm-h3">הוספת תלמיד</h3>
          ${foldCloseHtml()}
        </div>
        <div class="adm-create-row">
          <label class="adm-field">
            <span>שם התלמיד</span>
            <input type="text" id="admNewName" maxlength="80" required placeholder="למשל: יוסי כ." />
          </label>
          <button type="submit" class="btn btn-primary btn-candy adm-create-btn">הוספה</button>
        </div>
      </form>

      ${students.length ? `<div class="adm-students">${students.map(studentCardHtml).join("")}</div>` : ""}`;

    bindFold($("#admAddToggle"), $("#admCreateForm"), "#admNewName");

    // No trash on the cards (user's ask, 2026-12-09): a file is deleted
    // from inside it (#admDeleteStudent).

    $("#admCreateForm").addEventListener("submit", (e) => {
      e.preventDefault();
      withBusy(e.submitter, async () => {
        const { student } = await api("/api/admin/students", {
          method: "POST",
          body: { name: $("#admNewName").value },
        });
        students = [student, ...students];
        showToast("התלמיד נוסף — עכשיו אפשר להוסיף משימות ולשלוח את הקישור");
        location.hash = encodeURIComponent(student.id);
      });
    });
  }

  /* A card folded into a small rectangle until the teacher clicks it; the
     card's [data-fold-close] button folds it back. */

  function foldToggleHtml(id, panelId, icon, label) {
    return `
      <button type="button" class="adm-fold-toggle" id="${id}" aria-expanded="false" aria-controls="${panelId}">
        ${icon ? `<span class="adm-fold-icon">${icon}</span>` : ""}
        <span>${label}</span>
      </button>`;
  }

  // A file's top button: a die-cut sticker with the picture and its name
  // (2026-12-09, like the topic page's exercise stickers).
  function fileTileHtml(id, panelId, icon, label) {
    const fold = panelId ? ` aria-expanded="false" aria-controls="${panelId}"` : ` aria-haspopup="dialog"`;
    return `
      <button type="button" class="adm-file-tile" id="${id}"${fold}>
        <span class="adm-file-tile-icon">${icon}</span>
        <span class="adm-file-tile-label">${label}</span>
      </button>`;
  }

  function foldCloseHtml() {
    return `<button type="button" class="adm-info-close" data-fold-close aria-label="סגירה">${ICONS.cross}</button>`;
  }

  /* The rows behind "מתקדם": a title only, and an "i" that says what the
     row holds. Clicking a row opens its card in place (bindFold). */

  const FILE_ROWS = {
    trend: { id: "admTrend", title: "מגמת ציונים", info: ["הציון בכל סבב תרגול מלא, לפי הסדר.", `רואים את ${TREND_ROUNDS} הסבבים האחרונים.`] },
    review: { id: "admReview", title: "נקודות לחיזוק", info: ["השאלות שהתלמיד טעה בהן.", "שאלה יוצאת מהרשימה אחרי 3 תשובות נכונות ברצף."] },
    history: { id: "admHistory", title: "היסטוריית פעילות", info: ["כל מה שהתלמיד עשה דרך הקישור, מהחדש לישן."] },
    focus: { id: "admFocus", title: "איפה אנחנו עומדים", info: ["על מה עובדים עכשיו ומה השלב הבא.", "רק אתם רואים את זה."] },
    login: { id: "admLogin", title: "כניסה עם מייל", info: ["התלמיד נכנס עם המייל הזה בכל מכשיר, גם בלי הקישור.", `באתר: "התחברות", ואז "תלמיד".`] },
    renew: { id: "admRenew", title: "קישור חדש", info: ["כשהקישור נשלח בטעות למישהו אחר.", "הקישור הקודם יפסיק לעבוד, וצריך לשלוח לתלמיד את החדש."] },
  };

  function rowHtml(key, icon) {
    const row = FILE_ROWS[key];
    return `
      <div class="adm-row">
        <button type="button" class="adm-row-btn" id="${row.id}Toggle" aria-expanded="false" aria-controls="${row.id}Card"><span class="adm-fold-icon">${icon}</span><span>${row.title}</span></button>
        <button type="button" class="adm-info-btn" data-row-info="${key}" aria-haspopup="dialog" aria-label="מה זה ${row.title}" title="מה זה">${ICONS.info}</button>
      </div>`;
  }

  function rowHeadHtml(key) {
    return `
      <div class="adm-fold-head">
        <h3 class="adm-h3">${FILE_ROWS[key].title}</h3>
        ${foldCloseHtml()}
      </div>`;
  }

  function rowInfoHtml(key) {
    const row = FILE_ROWS[key];
    return `
      <div class="adm-info-backdrop" data-info-close></div>
      <div class="adm-info-card">
        <div class="adm-info-head">
          <h2 class="adm-info-title" id="admInfoTitle">${row.title}</h2>
          <button type="button" class="adm-info-close" data-info-close aria-label="סגירה">${ICONS.cross}</button>
        </div>
        ${row.info.map((line) => `<p class="adm-row-info">${line}</p>`).join("")}
      </div>`;
  }

  // The listener sits on the panel itself, so a close button in content
  // that gets re-rendered (a new link) keeps working. A toggle inside a
  // row (rowHtml) hides the whole row, "i" included.
  function bindFold(toggle, panel, focusSel, onOpen) {
    const setOpen = (open) => {
      (toggle.closest(".adm-row") || toggle).classList.toggle("hidden", open);
      toggle.setAttribute("aria-expanded", String(open));
      panel.classList.toggle("hidden", !open);
      if (open) onOpen?.();
      (open ? $(focusSel, panel) : toggle).focus();
    };
    toggle.addEventListener("click", () => setOpen(true));
    panel.addEventListener("click", (e) => {
      if (e.target.closest("[data-fold-close]")) setOpen(false);
    });
  }

  // The tasks window's one "הוספת משימה" sticker (2026-12-23): it opens the
  // "משימה" / "מבחן" choice, the choice opens that one's form; one thing
  // shows at a time, and each one's "x" goes back to the sticker.
  function bindTaskAdd() {
    const tools = $("#admTaskTools");
    const addBtn = $("#admAddTask");
    const choice = $("#admAddChoice");
    const forms = { hw: [$("#admHwForm"), "#admLibOpen"], test: [$("#admTestForm"), "#admTestLibOpen"] };
    const parts = [tools, choice, forms.hw[0], forms.test[0]];
    const show = (el) => {
      parts.forEach((part) => part.classList.toggle("hidden", part !== el));
      addBtn.setAttribute("aria-expanded", String(el !== tools));
    };
    const back = () => {
      show(tools);
      addBtn.focus();
    };
    addBtn.addEventListener("click", () => {
      show(choice);
      $("[data-add-kind]", choice).focus();
    });
    choice.addEventListener("click", (e) => {
      const kind = e.target.closest("[data-add-kind]")?.dataset.addKind;
      if (kind) {
        const [form, focusSel] = forms[kind];
        show(form);
        $(focusSel, form).focus();
      } else if (e.target.closest("[data-fold-close]")) back();
    });
    Object.values(forms).forEach(([form]) =>
      form.addEventListener("click", (e) => {
        if (e.target.closest("[data-fold-close]")) back();
      })
    );
  }


  /* One card per student with their overall score. */

  const EXERCISE_TITLES = new Map(TOPICS.flatMap((topic) => (topic.exercises || []).map((ex) => [`${topic.id}/${ex.id}`, ex.title])));
  const TOPIC_TITLES = new Map(TOPICS.map((topic) => [topic.id, topic.title]));

  // Full rounds only, most recently practiced first.
  function solvedExercises(s) {
    return Object.entries(s.best || {})
      .filter(([, e]) => e.bestAt)
      .sort(([, a], [, b]) => String(b.lastAt || b.bestAt).localeCompare(String(a.lastAt || a.bestAt)))
      .map(([key, e]) => ({
        key,
        title: EXERCISE_TITLES.get(key) || e.title || key,
        topicTitle: TOPIC_TITLES.get(key.split("/")[0]) || e.topicTitle || "",
        type: e.type,
        score: e.score,
        total: e.total,
      }));
  }

  // The card shows only the name and the overall score; the name link
  // stretches over the whole card.
  function studentCardHtml(s) {
    const { avg } = summarize(s);
    const lv = avg == null ? null : level(avg);
    return `
      <div class="adm-student" data-tone="${toneOf(s)}">
        ${avatarHtml(s)}
        <a class="adm-student-link" href="#${encodeURIComponent(s.id)}">
          <span class="adm-student-name">${esc(s.name)}</span>
        </a>
        <div class="adm-student-score adm-score--${lv ? lv.cls : "none"}">
          <span class="adm-student-score-val">${avg == null ? "—" : `${avg}%`}</span>
          <span class="adm-student-score-label">${lv ? `ציון כללי · ${lv.label}` : "ציון כללי"}</span>
        </div>
      </div>`;
  }

  // One dialog for a solved exercise in the file and a row's "i".
  const infoDialog = (() => {
    let root = null;
    let lastFocus = null;

    function build() {
      root = document.createElement("div");
      root.className = "adm-info hidden";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "true");
      root.setAttribute("aria-labelledby", "admInfoTitle");
      document.body.appendChild(root);
      root.addEventListener("click", (e) => {
        if (e.target.closest("[data-info-close]")) close();
      });
      document.addEventListener("keydown", (e) => {
        if (!isOpen()) return;
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        } else if (e.key === "Tab") {
          // Keep keyboard focus inside the dialog.
          const items = $$("button, a[href], input", $(".adm-info-card", root)).filter((el) => el.offsetParent);
          const first = items[0];
          const last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });
    }

    function open(html, opener) {
      if (!root) build();
      lastFocus = opener;
      root.innerHTML = html;
      root.classList.remove("hidden");
      document.body.classList.add("adm-info-open");
      $(".adm-info-close", root).focus({ preventScroll: true });
    }

    // `restoreFocus` is false when the page moves to another view.
    function close(restoreFocus = true) {
      if (!isOpen()) return;
      root.classList.add("hidden");
      document.body.classList.remove("adm-info-open");
      if (restoreFocus && lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
    }

    function isOpen() {
      return !!root && !root.classList.contains("hidden");
    }

    return { open, close };
  })();

  /* ── One file ── */

  // `toMap`: back from a lesson or exercise the file's map opened
  // (#<id>/map): the file opens scrolled to its map.
  async function loadStudent(id, toMap) {
    showOnly("admDetailView");
    const view = $("#admDetailView");
    view.innerHTML = loadingHtml("טוען…");
    try {
      current = (await api(`/api/admin/students/${encodeURIComponent(id)}`)).student;
      historyShown = HISTORY_PAGE;
      renderStudent();
      if (toMap) {
        history.replaceState(null, "", `#${encodeURIComponent(id)}`);
        $("#admRoad")?.scrollIntoView({ block: "start" });
      }
    } catch (e) {
      if (account) view.innerHTML = `<p class="adm-error">${esc(e.message)}</p>`;
    }
  }

  // The header's title: the student's name in a student's file (user's ask,
  // 2026-12-09), "ניהול תלמידים" everywhere else.
  function setTopTitle(text) {
    const el = $(".adm-top-title");
    if (el) el.textContent = text || "ניהול תלמידים";
  }

  function renderStudent() {
    const s = current;
    const view = $("#admDetailView");
    setTopTitle(s.name);
    // The tasks window moves to <body> when it opens: the old one goes.
    tasksDialog.close(false);
    tasksDialog.drop();
    linkDialog.close(false);
    linkDialog.drop();
    detailsDialog.close(false);
    detailsDialog.drop();
    notesDialog.close(false);
    notesDialog.drop();

    view.innerHTML = `
      <!-- Three buttons in a row (user's ask, 2026-12-09): "משימות" on the
           right opens the tasks window in the middle, the personal link in the
           middle, the student's details on the left. Each is a coloured
           die-cut sticker with a picture and its name (2026-12-09, like the
           exercise stickers), the same space between them. -->
      <div class="adm-file-top">
        <div class="adm-file-tools adm-file-notes">
          ${fileTileHtml("admTasksJump", "", TILE_ICONS.tasks, "משימות")}
          ${fileTileHtml("admLinkToggle", "", TILE_ICONS.link, "הקישור האישי")}
          ${fileTileHtml("admNotesJump", "", TILE_ICONS.notes, "הערות")}
          ${PHOTO_TILE && window.PleyiAvatar ? fileTileHtml("admPhotoBtn", "", s.avatar ? window.PleyiAvatar.headSvg(s.avatar) : TILE_ICONS.photo, "תמונת פרופיל") : ""}
          ${DETAILS_TILE ? fileTileHtml("admDetailsToggle", "", TILE_ICONS.details, "פרטי התלמיד") : ""}
          ${PARENTS_ENABLED ? fileTileHtml("admParentToggle", "admParentCard", ICONS.parents, "קישור להורים") : ""}
        </div>
      </div>
      <p class="adm-blocked-note${s.blocked ? "" : " hidden"}" id="admBlockedNote">${ICONS.lock}<span>הכניסה של התלמיד מושבתת</span></p>
      <!-- The personal link: a window in the middle (user's ask, 2026-12-09),
           like "משימות". -->
      <div class="adm-info adm-link-dlg hidden" id="admLinkDlg" role="dialog" aria-modal="true" aria-labelledby="admLinkHead">
        <div class="adm-info-backdrop" data-dlg-close></div>
        <div class="adm-info-card">${linkCardHtml()}</div>
      </div>
      ${PARENTS_ENABLED ? `<div class="adm-card adm-link-card hidden" id="admParentCard">${parentCardHtml(s)}</div>` : ""}
      ${notesDialogHtml(s)}
      <!-- The student's details: a window in the middle (user's ask,
           2026-12-09), like "משימות" and the personal link. -->
      <div class="adm-info adm-details-dlg hidden" id="admDetailsDlg" role="dialog" aria-modal="true" aria-labelledby="admDetailsHead">
      <div class="adm-info-backdrop" data-dlg-close></div>
      <div class="adm-info-card adm-details-card" id="admDetailsCard">
        <div class="adm-info-head">
          <h2 class="adm-info-title" id="admDetailsHead">פרטי התלמיד</h2>
          <button type="button" class="adm-info-close" data-dlg-close aria-label="סגירה">${ICONS.cross}</button>
        </div>
        <form id="admNameForm">
          <label class="adm-field">
            <span>שם התלמיד</span>
            <input type="text" id="admName" maxlength="80" required value="${esc(s.name)}" />
          </label>
          <div class="adm-form-foot">
            <span class="adm-muted adm-small">השם החדש יופיע גם בקישור של התלמיד</span>
            <button type="submit" class="btn btn-primary btn-candy btn-sm">שמירה</button>
          </div>
        </form>
        <div class="adm-access" id="admAccess">${accessHtml(s)}</div>
        <!-- The email sign-in, the new link and the delete button moved here
             from the hidden "מתקדם" (user's ask, 2026-12-08). -->
        <!-- Signing in on the site instead of the link (the login dialog's
             "תלמיד"): the student's own email, Google or with a password. -->
        <form class="adm-access adm-email-form" id="admLoginCard">
          <p class="adm-access-title">כניסה עם מייל</p>
          <label class="adm-field">
            <span>המייל של התלמיד</span>
            <input type="email" id="admEmail" maxlength="254" dir="ltr" placeholder="student@gmail.com" value="${esc(s.email || "")}" />
          </label>
          <div class="adm-form-foot">
            <span class="adm-muted adm-small">באתר: "התחברות", ואז "תלמיד"</span>
            <button type="submit" class="btn btn-primary btn-candy btn-sm">שמירה</button>
          </div>
        </form>
        <div class="adm-access">
          <p class="adm-access-title">קישור חדש</p>
          <p class="adm-muted adm-small">כשהקישור נשלח בטעות למישהו אחר.</p>
          <p class="adm-muted adm-small">הקישור הקודם יפסיק לעבוד. ההתקדמות לא נמחקת.</p>
          <div class="adm-form-foot">
            <span></span>
            <button type="button" class="btn btn-primary btn-candy btn-sm" id="admNewKey">יצירת קישור חדש</button>
          </div>
        </div>
        <div class="adm-access">
          <button type="button" class="adm-danger-btn" id="admDeleteStudent">${ICONS.trash}<span>מחיקת התיק וכל הנתונים שבו</span></button>
        </div>
      </div>
      </div>

      <!-- Up top: the links and the road map; the tasks and the solved
           exercises come below. The "סיכום" tiles were removed (user's ask,
           2026-12-08). -->

      <!-- The same road map the student sees on his link ("המפה"); no
           "התקדמות התלמיד" title over it (user's ask, 2026-12-09). -->
      ${roadFoldHtml(s)}

      <!-- Tasks and tests in one area (user's ask, 2026-12-08): the two
           buttons side by side, then one grid — the tasks as rectangles,
           the tests (and the placement test) as taped notes. Since
           2026-12-09 it's a window in the middle that "משימות" opens; the
           file itself ends with the road map. -->
      <div class="adm-info adm-tasks-dlg hidden" id="admTasksDlg" role="dialog" aria-modal="true" aria-labelledby="admTasksHead">
        <div class="adm-info-backdrop" data-tasks-close></div>
        <div class="adm-info-card adm-tasks-card">
          <div class="adm-info-head">
            <h2 class="adm-info-title" id="admTasksHead">משימות</h2>
            <button type="button" class="adm-info-close" data-tasks-close aria-label="סגירה">${ICONS.cross}</button>
          </div>
          <div class="adm-tasks-body">
            <!-- One "הוספת משימה" sticker (user's ask, 2026-12-23): it opens
                 a choice of "משימה" or "מבחן", then that one's form. -->
            <div class="adm-task-tools" id="admTaskTools">
              <button type="button" class="adm-file-tile adm-add-tile" id="admAddTask" aria-expanded="false" aria-controls="admAddChoice">
                <span class="adm-file-tile-icon">${TILE_ICONS.add}</span>
                <span class="adm-file-tile-label">הוספת משימה</span>
              </button>
            </div>
            <div class="adm-hw-form adm-add-choice hidden" id="admAddChoice" role="group" aria-labelledby="admAddChoiceTitle">
              <div class="adm-hw-form-head">
                <span class="adm-hw-form-title" id="admAddChoiceTitle">מה להוסיף?</span>
                ${foldCloseHtml()}
              </div>
              <div class="adm-add-choice-row">
                <button type="button" class="adm-file-tile adm-add-kind-hw" data-add-kind="hw">
                  <span class="adm-file-tile-icon">${TILE_ICONS.tasks}</span>
                  <span class="adm-file-tile-label">משימה</span>
                </button>
                <button type="button" class="adm-file-tile adm-add-kind-test" data-add-kind="test">
                  <span class="adm-file-tile-icon">${TILE_ICONS.test}</span>
                  <span class="adm-file-tile-label">מבחן</span>
                </button>
              </div>
            </div>
            ${homeworkFormHtml(s)}
            ${testFormHtml()}
            <div class="adm-task-area">
              <div id="admHomework">${homeworkListHtml(s)}</div>
              <div id="admTests">${testListHtml(s)}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- "תרגילים" and "מתקדם" are hidden (user's ask, 2026-12-08); they
           stay in the page so their buttons keep their bindings — set
           FILE_EXTRAS to true to bring them back. -->
      <div class="adm-file-extras"${FILE_EXTRAS ? "" : " hidden"}>
      <h2 class="adm-h1 adm-solved-head">תרגילים</h2>
      ${solvedGridHtml(s)}

      <!-- The rest of the file stays folded until the teacher asks for it:
           one row per part, each opening in place. -->
      <details class="adm-advanced" id="admAdvanced">
        <summary class="adm-fold-toggle">
          <span class="adm-fold-icon">${ICONS.plus}</span>
          <span>מתקדם</span>
        </summary>

        <div class="adm-rows">
          ${rowHtml("trend", ICONS.trend)}
          <div class="adm-card hidden" id="admTrendCard">
            ${rowHeadHtml("trend")}
            ${trendHtml(s)}
          </div>

          ${rowHtml("review", ICONS.target)}
          <div class="adm-card hidden" id="admReviewCard">
            ${rowHeadHtml("review")}
            ${reviewBankHtml(s)}
          </div>

          ${rowHtml("history", ICONS.clock)}
          <div class="adm-card hidden" id="admHistoryCard">
            ${rowHeadHtml("history")}
            <div id="admHistory">${historyHtml(s)}</div>
          </div>

          ${rowHtml("focus", ICONS.flag)}
          <form class="adm-card hidden" id="admFocusCard">
            ${rowHeadHtml("focus")}
            <textarea id="admFocus" rows="5" placeholder="למשל: סיימנו כינויי גוף, עכשיו עוברים לפועל להיות. לחזק כתיבה.">${esc(s.focus || "")}</textarea>
            <div class="adm-form-foot">
              <span class="adm-muted adm-small" id="admFocusStamp">${s.focusUpdatedAt ? `עודכן: ${esc(fmtDate(s.focusUpdatedAt))}` : ""}</span>
              <button type="submit" class="btn btn-primary btn-candy btn-sm">שמירה</button>
            </div>
          </form>
          <!-- The notes moved to the "הערות" window up top (2026-12-09). -->
        </div>

      </details>
      </div>`;

    bindStudent();
    drawTrend();
  }

  // "כניסה לחשבון" in the student's details: turned off, the link and the
  // email sign-in stop working until it's turned back on; the file stays.
  function accessHtml(s) {
    if (s.blocked) {
      return `
        <p class="adm-access-title">כניסה לחשבון</p>
        <p class="adm-access-state is-off">${ICONS.lock}<span>הכניסה מושבתת</span></p>
        <p class="adm-muted adm-small">התלמיד לא יכול להיכנס, לא עם הקישור ולא עם המייל.</p>
        <p class="adm-muted adm-small">ההתקדמות שלו שמורה.</p>
        <div class="adm-form-foot">
          <span></span>
          <button type="button" class="btn btn-primary btn-candy btn-sm" id="admAccessBtn">החזרת הכניסה</button>
        </div>`;
    }
    return `
      <p class="adm-access-title">כניסה לחשבון</p>
      <p class="adm-access-state">${ICONS.check}<span>התלמיד יכול להיכנס</span></p>
      <p class="adm-muted adm-small">אחרי השבתה, הקישור והמייל לא יעבדו.</p>
      <p class="adm-muted adm-small">ההתקדמות לא נמחקת, ואפשר להחזיר את הכניסה בכל רגע.</p>
      <button type="button" class="adm-danger-btn" id="admAccessBtn">${ICONS.lock}<span>השבתת כניסה</span></button>`;
  }

  /* "מפת ההתקדמות": the student's path (progress-road.js), the same map he
     sees on his link — open in a rectangle, without a title line of its
     own (the user's ask, 2026-12-08). With school subjects practiced, the subject on top
     of the path switches to another. */

  const SUBJECT_PAGES = { english: "/services/english", "road-safety": "/road-safety" };
  let road = null;
  let roadSubject = "english";

  function roadSubjects(s) {
    // Then the subjects not started yet: the sign switches to any (2026-12-09).
    return [{ id: "english", title: "אנגלית", map: s.map }, ...(s.subjects || []), ...(s.moreSubjects || [])].filter((subject) => subject.map?.stages?.length);
  }

  function roadFoldHtml(s) {
    const list = roadSubjects(s);
    if (!list.length || !window.ProgressRoad) return `<p class="adm-muted">המפה לא נטענה. נסו לרענן.</p>`;
    if (!list.some((subject) => subject.id === roadSubject)) roadSubject = list[0].id;
    // Right on the page, not inside a rectangle (user's ask, 2026-12-09).
    return `
      <div class="adm-road-fold">
        <div class="adm-road-body" id="admRoad"></div>
      </div>`;
  }

  function drawRoad() {
    const host = $("#admRoad");
    const list = roadSubjects(current);
    const subject = list.find((item) => item.id === roadSubject);
    road?.destroy();
    road = null;
    if (!host || !subject) return;
    const page = SUBJECT_PAGES[subject.id] || `/services/${subject.id}`;
    // The English page's arrows, X and results come back here, to this
    // file's map (english-learning.js mapHome, user request 2026-12-09).
    const back = subject.id === "english" ? `?from=map&file=${encodeURIComponent(current.id)}` : "";
    road = window.ProgressRoad.mount(host, subject.map, {
      who: "teacher",
      head: false,
      topicUrl: (topic) => `${page}${back}#${encodeURIComponent(topic.id)}`,
      // The lesson over its topic's page (english-learning.js #<topic>/lesson-<id>).
      lessonUrl: (topic, lesson) => `${page}${back}#${encodeURIComponent(topic.id)}/lesson-${encodeURIComponent(lesson.id)}`,
      subjects: list.map(({ id, title }) => ({ id, title })),
      subject: subject.id,
      // The character the student designed drives instead of the fox (avatar.js).
      avatar: MAP_FOX ? null : current.avatar || null,
      // His 3D rider, as he dressed him, rides instead of both (rider-3d.js;
      // the user's ask, 2026-12-16).
      // An uploaded character he picked is ignored while that row is
      // hidden (student-portal.js CHARS_ROW): his own rider rides.
      rider: MAP_FOX ? undefined : riderNoPick(current.rider),
      onSubject: (id) => {
        roadSubject = id;
        drawRoad();
      },
      onSend: (topic, btn) => sendTopic(subject.id, topic, btn),
    });
  }

  // "שליחה כמשימה" on a topic of the map: its lessons and their practice
  // sets go into this student's tasks, open at once (lib/teacher-diary.js
  // topicTasks — the same tasks the diary sends).
  function sendTopic(area, topic, btn) {
    const id = current.id;
    withBusy(btn, async () => {
      const res = await api(`/api/admin/students/${encodeURIComponent(id)}/topic-tasks`, { method: "POST", body: { area, topicId: topic.id } });
      if (current?.id !== id) return;
      current.homework = res.homework;
      syncListEntry();
      const list = $("#admHomework");
      if (list) list.innerHTML = homeworkListHtml(current);
      showToast(res.added ? "הנושא נשלח כמשימה" : "הנושא הזה כבר במשימות ועוד לא בוצע");
    });
  }

  function bindRoad() {
    road?.destroy();
    road = null;
    if ($("#admRoad")) drawRoad();
  }

  // The personal link's window: copy and share only; the email sign-in and
  // a new link sit in "פרטי התלמיד".
  function linkCardHtml() {
    return `
      <div class="adm-info-head">
        <h2 class="adm-info-title" id="admLinkHead">הקישור האישי</h2>
        <button type="button" class="adm-info-close" data-dlg-close aria-label="סגירה">${ICONS.cross}</button>
      </div>
      <div class="adm-link-row">
        <div class="adm-link-actions">
          <button type="button" class="adm-link-sticker" id="admCopyLink">${ICONS.copy}<span>העתקה</span></button>
          <button type="button" class="adm-link-sticker" id="admShareLink">${ICONS.share}<span>שיתוף</span></button>
        </div>
      </div>`;
  }

  function parentCardHtml(s) {
    const head = `
      <div class="adm-link-head">
        <span class="adm-link-icon">${ICONS.parents}</span>
        <div class="adm-link-text">
          <h3 class="adm-h3">קישור להורים</h3>
          <p class="adm-muted adm-small">ההורים רואים בו מה ${esc(s.name)} עשה השבוע, את המשימות ואת הרצף באתגר היומי.</p>
          <p class="adm-muted adm-small">רק צפייה: ההערות שלכם והקישור של התלמיד לא מופיעים בו.</p>
        </div>
        ${foldCloseHtml()}
      </div>`;
    if (!s.parentKey) {
      return `${head}
        <button type="button" class="btn btn-primary btn-candy btn-sm adm-icon-label" id="admMakeParent">${ICONS.link}<span>יצירת קישור להורים</span></button>`;
    }
    const url = parentUrl(s);
    return `${head}
      <div class="adm-link-row">
        <input type="text" class="adm-link-input" id="admParentInput" value="${esc(url)}" readonly dir="ltr" aria-label="קישור להורים" />
        <div class="adm-link-actions">
          <button type="button" class="btn btn-primary btn-candy btn-sm adm-icon-label" id="admCopyParent">${ICONS.copy}<span>העתקה</span></button>
          <a class="btn btn-outline btn-candy btn-sm adm-icon-label" href="${esc(parentWhatsappUrl(s))}" target="_blank" rel="noopener">${ICONS.chat}<span>שליחה בוואטסאפ</span></a>
          <a class="btn btn-outline btn-candy btn-sm adm-icon-label" href="${esc(url)}" target="_blank" rel="noopener">${ICONS.open}<span>תצוגה כמו ההורים</span></a>
        </div>
      </div>
      <button type="button" class="adm-text-btn" id="admNewParent">הקישור נשלח בטעות? יצירת קישור חדש להורים</button>`;
  }

  /* The file's simple view: a rectangle per exercise the student solved.
     Clicking one opens his last rounds of it with every answer he got wrong
     (a round records only the wrong answers). */

  const SOLVED_ROUNDS = 3;

  function solvedGridHtml(s) {
    const solved = solvedExercises(s);
    if (!solved.length) return `<p class="adm-muted">עדיין אין פעילות</p>`;
    return `
      <details class="adm-solved-fold">
      <summary class="adm-solved-sum">
        <span class="adm-fold-icon">${ICONS.plus}</span>
        <span>כל התרגילים</span>
        <span class="adm-student-count">${solved.length}</span>
      </summary>
      <div class="adm-solved adm-solved--rows">
        ${solved
          .map(
            (ex) => `
          <button type="button" class="adm-solved-card adm-solved-row" data-solved="${esc(ex.key)}" aria-haspopup="dialog" title="${esc(`${ex.topicTitle} · ${ex.title}`)}">
            <span class="adm-solved-line"><span class="adm-solved-topic">${esc(ex.topicTitle)}</span> · <span class="adm-solved-title">${esc(ex.title)}</span></span>
            ${pill(level(pct(ex.score, ex.total)).cls, `<span dir="ltr">${ex.score}/${ex.total}</span>`)}
          </button>`
          )
          .join("")}
      </div>
      </details>`;
  }

  // A mistakes retry that fixed its round: the round's score after the fix.
  function fixedNote(a) {
    return a.fixedTotal ? ` · הציון תוקן ל-<span dir="ltr">${a.fixedScore}/${a.fixedTotal}</span>` : "";
  }

  function roundHtml(a) {
    const mistakes = a.mistakes || [];
    let body;
    if (mistakes.length) {
      body = `
        <ul class="adm-round-list">
          ${mistakes
            .map(
              (m) => `
            <li class="adm-round-mistake">
              ${m.prompt ? `<span class="adm-round-prompt" dir="auto">${esc(m.prompt)}</span>` : ""}
              <span class="adm-round-answer">${m.given ? `ענה: <strong class="adm-round-given" dir="auto">${esc(m.given)}</strong> · ` : ""}נכון: <strong dir="auto">${esc(m.answer)}</strong></span>
            </li>`
            )
            .join("")}
        </ul>`;
    } else if (a.score >= a.total) {
      body = `<p class="adm-round-note">כל התשובות נכונות</p>`;
    } else {
      body = `<p class="adm-round-note">התשובות של הסבב הזה לא נשמרו</p>`;
    }
    return `
      <li class="adm-round">
        <div class="adm-round-head">
          <span class="adm-round-when">${esc(relTime(a.at))}${a.isRetry ? " · תרגול טעויות" : ""}${fixedNote(a)}</span>
          ${scorePill(a.score, a.total)}
        </div>
        ${body}
      </li>`;
  }

  function solvedDialogHtml(s, key) {
    const ex = solvedExercises(s).find((e) => e.key === key);
    if (!ex) return "";
    const rounds = (s.activity || []).filter((a) => a.kind === "exercise" && `${a.topicId}/${a.exerciseId}` === key);
    return `
      <div class="adm-info-backdrop" data-info-close></div>
      <div class="adm-info-card">
        <div class="adm-info-head">
          <div class="adm-student-id">
            <h2 class="adm-info-title" id="admInfoTitle">${esc(ex.title)}</h2>
            <span class="adm-student-sub">${esc([ex.topicTitle, TYPE_LABELS[ex.type] || ""].filter(Boolean).join(" · "))}</span>
          </div>
          <button type="button" class="adm-info-close" data-info-close aria-label="סגירה">${ICONS.cross}</button>
        </div>
        ${
          rounds.length
            ? `<ul class="adm-rounds">${rounds.slice(0, SOLVED_ROUNDS).map(roundHtml).join("")}</ul>
               ${rounds.length > SOLVED_ROUNDS ? `<p class="adm-card-more">ועוד ${rounds.length - SOLVED_ROUNDS} סבבים קודמים — בהיסטוריה שב"מתקדם"</p>` : ""}`
            : `<p class="adm-card-empty">הציון הכי טוב: <span dir="ltr">${ex.score}/${ex.total}</span>. פרטי התשובות כבר לא שמורים.</p>`
        }
      </div>`;
  }

  // The exercises a mixed practice can take questions from: the ones the
  // student solved, except passages and exams (their questions need the text).
  function mixKeys(s) {
    return solvedExercises(s)
      .map((ex) => ex.key)
      .filter((key) => {
        const [topicId, exerciseId] = key.split("/");
        const ex = TOPICS.find((tp) => tp.id === topicId)?.exercises?.find((e) => e.id === exerciseId);
        return ex && ex.type !== "reading" && ex.type !== "exam";
      });
  }

  function mixTopicCount(keys) {
    return new Set(keys.map((key) => key.split("/")[0])).size;
  }

  // The mixed practice as a task: questions from every exercise the student
  // solved (mixKeys). Null until they solved one.
  function mixTask(s) {
    const keys = mixKeys(s);
    if (!keys.length) return null;
    const topics = mixTopicCount(keys);
    return {
      topicId: "mix",
      exerciseId: "mix",
      topicTitle: "תרגול מעורב",
      exerciseTitle: topics === 1 ? "שאלות מעורבבות מנושא אחד" : `שאלות מעורבבות מ-${topics} נושאים`,
      type: "mix",
      items: keys,
    };
  }

  /* ── Choosing tasks from the library ──
     "בחירה מהספרייה" opens the English library the way the English page
     shows it: the path's stages with a numbered tile per topic, and inside a
     topic its lessons and exercises to tick. What's ticked waits in `picked`
     until the form adds it to the tasks. */

  const PATH = window.ENGLISH_PATH || [];
  const LESSONS_SRC = "/js/english-lessons.js?v=19";
  // "topicId/exerciseId" (or "mix") → the task the form sends.
  let picked = new Map();
  let lessonsLoading = null;

  function taskKey(task) {
    return task.topicId === "mix" ? "mix" : `${task.topicId}/${task.exerciseId}`;
  }

  // The short lessons' names are in english-lessons.js, which only the
  // library needs, so it loads the first time the library opens.
  function loadLessons() {
    if (window.ENGLISH_SHORT_LESSONS) return Promise.resolve();
    lessonsLoading ||= new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = LESSONS_SRC;
      script.onload = resolve;
      script.onerror = () => {
        lessonsLoading = null;
        resolve();
      };
      document.head.appendChild(script);
    });
    return lessonsLoading;
  }

  // Practice in level order, easiest first, as on the topic's page.
  function practiceLevel(ex) {
    return Math.min(3, Math.max(1, ex.level || window.ENGLISH_TYPE_LEVEL?.[ex.type] || 1));
  }
  // english-more.js's order where loaded: "קוראים ומוצאים" the very last.
  function practiceOrder(list) {
    return window.ENGLISH_PRACTICE_SORT ? window.ENGLISH_PRACTICE_SORT(list) : list.sort((a, b) => practiceLevel(a) - practiceLevel(b));
  }

  function topicGroups(topic) {
    const task = (ex) => ({ topicId: topic.id, exerciseId: ex.id, topicTitle: topic.title, exerciseTitle: ex.title, type: ex.type });
    const exercises = topic.exercises || [];
    const byLevel = (a, b) => (a.level || 1) - (b.level || 1);
    // No lessons here: a topic shows its exercises only, with no heading
    // over them (the user's ask, 2026-12-09).
    return [
      {
        title: "",
        tasks: practiceOrder(exercises.filter((ex) => ex.type !== "reading" && ex.type !== "exam")).map(task),
      },
      // Lesson topics' reading passages are hidden for now (2026-12-03);
      // only the reading tiles list theirs.
      { title: "קטעי קריאה", tasks: topic.group === "reading" ? exercises.filter((ex) => ex.type === "reading").sort(byLevel).map(task) : [] },
      { title: "מבחנים", tasks: exercises.filter((ex) => ex.type === "exam").map(task) },
    ].filter((group) => group.tasks.length);
  }

  // The lessons the teacher created on /my-room ("יצירת שיעור"), as tasks:
  // they open in the library's player and are done once seen. Loaded the
  // first time the library opens.
  const SUBJECT_NAMES = { english: "אנגלית", math: "חשבון", hebrew: "עברית", lashon: "לשון", science: "מדעים", geography: "גאוגרפיה", history: "היסטוריה" };
  let myLessonsLoading = null;

  function loadMyLessons() {
    myLessonsLoading ||= api("/api/my-lessons")
      .then((data) => data.lessons || [])
      .catch(() => {
        myLessonsLoading = null;
        return [];
      });
    return myLessonsLoading;
  }

  function myLessonTask(lesson) {
    return { topicId: "my-lessons", exerciseId: `lesson-my-${lesson.id}`, topicTitle: "השיעורים שלי", exerciseTitle: lesson.title, type: "lesson" };
  }

  function pickedCountText(n) {
    if (!n) return "עוד לא נבחר כלום";
    return n === 1 ? "נבחרה משימה אחת" : `נבחרו ${n} משימות`;
  }

  // The file's windows in the middle of the screen: "משימות" and the
  // personal link (2026-12-09). Their markup is drawn with the file
  // (renderStudent); on opening a window moves to <body>, so it covers the
  // whole page. The library and the "i" dialogs open over the tasks window.
  // `anchored`: the window opens right at the button that opened it, not in
  // the middle (the personal link, the user's ask 2026-12-09).
  /* The home page's background with its effects (side waves, falling dots)
     inside a window's card, under its content (the user's ask, 2026-12-09);
     ambient-bg.js is already on the page. */
  function addAmbient(card) {
    if (!card || !window.PleyiAmbient || card.querySelector(":scope > .ambient-bg")) return;
    card.classList.add("has-ambient");
    card.prepend(window.PleyiAmbient.build());
  }

  function centerDialog(id, { anchored = false, ambient = false } = {}) {
    let lastFocus = null;
    const root = () => document.getElementById(id);
    const isOpen = () => !!root() && !root().classList.contains("hidden");
    // Another dialog (the library, an "i") over this window.
    const covered = () => $$(".adm-info:not(.hidden)").some((el) => el.id !== id);

    // Under the button (above it if there's no room), inside the screen.
    function place() {
      const el = root();
      if (!anchored || !el || !lastFocus?.isConnected) return;
      const card = $(".adm-info-card", el);
      const r = lastFocus.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      const gap = 10;
      const left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12));
      let top = r.bottom + gap;
      if (top + h > vh - 12 && r.top - gap - h >= 12) top = r.top - gap - h;
      top = Math.max(12, Math.min(top, vh - h - 12));
      card.style.left = `${left}px`;
      card.style.top = `${top}px`;
      card.style.transformOrigin = `${r.left + r.width / 2 - left}px ${top >= r.bottom ? 0 : h}px`;
    }

    function open(opener) {
      const el = root();
      if (!el) return;
      if (el.parentElement !== document.body) document.body.appendChild(el);
      lastFocus = opener;
      if (ambient) addAmbient($(".adm-info-card", el));
      el.classList.toggle("is-anchored", anchored && !!opener);
      el.classList.remove("hidden");
      if (anchored) {
        place();
        window.addEventListener("resize", place);
        window.addEventListener("scroll", place, { capture: true, passive: true });
      }
      $(".adm-info-close", el).focus({ preventScroll: true });
    }

    function close(restoreFocus = true) {
      if (!isOpen()) return;
      root().classList.add("hidden");
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, { capture: true });
      if (restoreFocus && lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
    }

    // A window left in <body> by the file drawn before.
    function drop() {
      const el = root();
      if (el && el.parentElement === document.body) el.parentElement.removeChild(el);
    }

    document.addEventListener("keydown", (e) => {
      if (!isOpen() || covered()) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Tab") {
        // Keep keyboard focus inside the window.
        const items = $$("button, a[href], input, select, textarea, summary", $(".adm-info-card", root())).filter((el) => el.offsetParent);
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    return { open, close, drop };
  }

  const tasksDialog = centerDialog("admTasksDlg", { ambient: true });
  const linkDialog = centerDialog("admLinkDlg", { anchored: true });
  const detailsDialog = centerDialog("admDetailsDlg");
  const notesDialog = centerDialog("admNotesDlg");

  const library = (() => {
    let root = null;
    let opener = null;
    // The tasks on screen, by key, for ticking them.
    let shown = new Map();
    let homeScroll = 0;
    let showing = 0;
    // The topic on screen, "" on the library itself.
    let at = "";
    // "tasks", or "test": a topic tile is picked as a whole (testPicked).
    let mode = "tasks";
    let myLessons = [];

    function build() {
      root = document.createElement("div");
      root.className = "adm-info adm-lib hidden";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "true");
      root.setAttribute("aria-labelledby", "admLibTitle");
      root.innerHTML = `
        <div class="adm-info-backdrop" data-lib-close></div>
        <div class="adm-info-card adm-lib-card">
          <div class="adm-info-head">
            <button type="button" class="adm-info-close adm-lib-back hidden" data-lib-home aria-label="חזרה לכל הנושאים" title="חזרה לכל הנושאים">${ICONS.chevron}</button>
            <h2 class="adm-info-title" id="admLibTitle"></h2>
            <button type="button" class="adm-info-close" data-lib-close aria-label="סגירה">${ICONS.cross}</button>
          </div>
          <div class="adm-lib-body"></div>
          <div class="adm-lib-foot">
            <span class="adm-lib-count" aria-live="polite"></span>
            <button type="button" class="btn btn-primary btn-candy" data-lib-close>סיום</button>
          </div>
        </div>`;
      addAmbient($(".adm-lib-card", root));
      document.body.appendChild(root);
      root.addEventListener("click", onClick);
      document.addEventListener("keydown", (e) => {
        if (!isOpen()) return;
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        } else if (e.key === "Tab") {
          // Keep keyboard focus inside the dialog.
          const items = $$("button", $(".adm-lib-card", root)).filter((el) => el.offsetParent);
          const first = items[0];
          const last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });
    }

    function onClick(e) {
      const el = e.target.closest("button, [data-lib-close]");
      if (!el) return;
      if (el.matches("[data-lib-close]")) close();
      else if (el.matches("[data-lib-home]")) show("");
      else if (el.dataset.libTopic && mode === "test") toggleTestTopic(el.dataset.libTopic);
      else if (el.dataset.libTopic) show(el.dataset.libTopic);
      else if (el.dataset.libPeek) peek(el.dataset.libPeek);
      else if (el.dataset.libItem) setPicked([el.dataset.libItem], !picked.has(el.dataset.libItem));
    }

    // Where a lesson or an exercise opens for the student: the teacher's
    // own lesson in the library's player, the rest on the English page.
    // The mixed practice has nothing fixed to show.
    function peekUrl(task) {
      if (task.topicId === "mix") return "";
      if (task.topicId === "my-lessons") return `/services/ready-lessons?mylesson=${encodeURIComponent(task.exerciseId.replace(/^lesson-my-/, ""))}`;
      return `/services/english#${encodeURIComponent(task.topicId)}/${encodeURIComponent(task.exerciseId)}`;
    }

    // "תצוגה מקדימה": the lesson or exercise in a small window in the middle
    // (peek-window.js), with "בחירה" under it (the user's ask, 2026-12-09).
    function peek(key) {
      const task = shown.get(key);
      const url = task && peekUrl(task);
      if (!url || !window.PleyiPeek) return;
      window.PleyiPeek.open({
        url,
        title: task.exerciseTitle,
        chosen: picked.has(key),
        pickLabel: task.type === "lesson" ? "בחירת השיעור" : "בחירת התרגיל",
        onToggle: () => {
          setPicked([key], !picked.has(key));
          return picked.has(key);
        },
      });
    }

    function setPicked(keys, on) {
      keys.forEach((key) => (on ? picked.set(key, shown.get(key)) : picked.delete(key)));
      refresh();
    }

    function toggleTestTopic(topicId) {
      const topic = TOPICS.find((tp) => tp.id === topicId);
      if (!topic) return;
      if (testPicked.has(topicId)) testPicked.delete(topicId);
      else if (testPicked.size >= MAX_TEST_TOPICS) showToast(`אפשר לבחור עד ${MAX_TEST_TOPICS} נושאים למבחן אחד`);
      else testPicked.set(topicId, { id: topic.id, title: topic.title });
      refresh();
    }

    function refresh() {
      if (mode === "test") {
        $$("[data-lib-topic]", root).forEach((el) => {
          const on = testPicked.has(el.dataset.libTopic);
          el.classList.toggle("is-picked", on);
          el.setAttribute("aria-pressed", String(on));
          $(".adm-lib-tile-picked", el)?.classList.toggle("hidden", !on);
        });
        $(".adm-lib-count", root).textContent = testTopicsText(testPicked.size);
        return;
      }
      $$("[data-lib-item]", root).forEach((el) => {
        const on = picked.has(el.dataset.libItem);
        el.classList.toggle("is-picked", on);
        el.setAttribute("aria-pressed", String(on));
      });
      $(".adm-lib-count", root).textContent = pickedCountText(picked.size);
    }

    // A card to tick; at its far side, "תצוגה מקדימה" as an eye sticker with
    // no words (a button of its own, user's ask 2026-12-09). HIDDEN the same
    // day at the user's ask (PEEK_STICKER = false); the code stays.
    const PEEK_STICKER = false;
    function itemHtml(task, title, sub = "") {
      const key = taskKey(task);
      shown.set(key, task);
      const canPeek = PEEK_STICKER && !!peekUrl(task);
      return `
        <div class="adm-lib-cell${canPeek ? " has-peek" : ""}">
          <button type="button" class="adm-lib-item" data-lib-item="${esc(key)}" aria-pressed="false">
            <span class="adm-lib-check" aria-hidden="true">${ICONS.check}</span>
            <span class="adm-lib-item-text">
              <span class="adm-lib-item-title"><bdi>${esc(title)}</bdi></span>
              ${sub ? `<span class="adm-lib-item-sub">${esc(sub)}</span>` : ""}
            </span>
          </button>
          ${canPeek ? `<button type="button" class="adm-lib-peek" data-lib-peek="${esc(key)}" aria-label="${esc(`תצוגה מקדימה: ${title}`)}" title="תצוגה מקדימה">${ICONS.eye}</button>` : ""}
        </div>`;
    }

    // No "בחירת הכל" button (the user's ask, 2026-12-09). A group with no
    // title has no head ("השיעורים שלי" was removed, 2026-12-09).
    function groupHtml(title, body) {
      return `
        <div class="adm-lib-group">
          ${title ? `<div class="adm-lib-group-head"><h3 class="adm-lib-heading">${title}</h3></div>` : ""}
          ${body}
        </div>`;
    }

    // The library: the path's stages, a numbered tile per topic (numbered
    // over the whole path, like the English page).
    function homeHtml() {
      const testing = mode === "test";
      const mix = !testing && mixTask(current);
      const inPath = new Set(PATH.flatMap((stage) => stage.topics));
      // The short route only while it is `only` (english-short-route.js);
      // "עוד נושאים" stays the topics on no stage of the whole path.
      const shown = window.englishShownPath ? window.englishShownPath(PATH) : PATH;
      const stages = shown.map((stage, i) => ({
        // The progress map's dark stage sign (2026-12-16).
        title: `<span class="stage-sign"><span class="stage-sign-n">שלב ${i + 1}</span>${esc(stage.title)}</span>`,
        topics: stage.topics.map((id) => TOPICS.find((tp) => tp.id === id)).filter(Boolean),
      }));
      const rest = TOPICS.filter((tp) => !inPath.has(tp.id));
      if (rest.length) stages.push({ title: `<span class="adm-lib-key">עוד נושאים</span>`, topics: rest });
      let num = 0;
      // A test's topic is picked right on its tile (only topics with test
      // questions); the numbers stay the path's.
      const testTile = (topic) => {
        num++;
        if (!TEST_BANK[topic.id]?.length) return "";
        return `
          <button type="button" class="adm-lib-tile" data-lib-topic="${esc(topic.id)}" aria-pressed="false">
            <span class="adm-lib-num" aria-hidden="true">${num}</span>
            <span class="adm-lib-tile-title">${esc(topic.title)}</span>
            ${topic.titleEn ? `<span class="adm-lib-tile-sub" dir="ltr">${esc(topic.titleEn)}</span>` : ""}
            <span class="adm-lib-tile-picked hidden">${ICONS.check}<span>נבחר</span></span>
          </button>`;
      };
      if (testing) return stages.map((stage) => groupHtml(stage.title, `<div class="adm-lib-tiles">${stage.topics.map(testTile).join("")}</div>`)).join("");
      const tile = (topic) => {
        const count = [...picked.values()].filter((task) => task.topicId === topic.id).length;
        return `
          <button type="button" class="adm-lib-tile${count ? " has-picked" : ""}" data-lib-topic="${esc(topic.id)}">
            <span class="adm-lib-num" aria-hidden="true">${++num}</span>
            <span class="adm-lib-tile-title">${esc(topic.title)}</span>
            ${topic.titleEn ? `<span class="adm-lib-tile-sub" dir="ltr">${esc(topic.titleEn)}</span>` : ""}
            ${count ? `<span class="adm-lib-tile-picked">${count === 1 ? "נבחרה 1" : `נבחרו ${count}`}</span>` : ""}
          </button>`;
      };
      const mine = myLessons.map((lesson) => itemHtml(myLessonTask(lesson), lesson.title, SUBJECT_NAMES[lesson.subject] || "")).join("");
      return `
        ${mix ? groupHtml(`<span class="adm-lib-key">תרגול מעורב</span>`, `<div class="adm-lib-items">${itemHtml(mix, "תרגול מעורב", mix.exerciseTitle)}</div>`) : ""}
        ${mine ? groupHtml("", `<div class="adm-lib-items">${mine}</div>`) : ""}
        ${stages.map((stage) => groupHtml(stage.title, `<div class="adm-lib-tiles">${stage.topics.map(tile).join("")}</div>`)).join("")}`;
    }

    function topicHtml(topic) {
      const groups = topicGroups(topic);
      if (!groups.length) return `<p class="adm-muted">בנושא הזה אין עדיין תרגילים.</p>`;
      return groups
        .map((group) => {
          const items = group.tasks
            .map((task) => itemHtml(task, task.exerciseTitle, group.title ? "" : TYPE_LABELS[task.type] || ""))
            .join("");
          return groupHtml(group.title ? `<span class="adm-lib-key">${group.title}</span>` : "", `<div class="adm-lib-items">${items}</div>`);
        })
        .join("");
    }

    async function show(topicId) {
      const token = ++showing;
      const body = $(".adm-lib-body", root);
      const topic = topicId && TOPICS.find((tp) => tp.id === topicId);
      const leaving = $(".adm-lib-tiles", body) ? body.scrollTop : null;
      if (topic) await loadLessons();
      else if (mode === "tasks") myLessons = await loadMyLessons();
      if (token !== showing) return;
      if (leaving != null) homeScroll = leaving;
      const from = at;
      at = topic ? topic.id : "";
      shown = new Map();
      $("#admLibTitle").textContent = topic ? topic.title : mode === "test" ? "נושאי המבחן" : "הספרייה";
      $("[data-lib-home]", root).classList.toggle("hidden", !topic);
      body.innerHTML = topic ? topicHtml(topic) : homeHtml();
      body.scrollTop = topic ? 0 : homeScroll;
      refresh();
      // Back on the library, focus goes to the topic just left.
      const focusEl = topic ? $("[data-lib-home]", root) : from ? $(`[data-lib-topic="${CSS.escape(from)}"]`, body) : null;
      (focusEl || $("[data-lib-close]:not(.adm-info-backdrop)", root)).focus({ preventScroll: true });
    }

    function open(fromBtn, openMode = "tasks") {
      if (!root) build();
      opener = fromBtn;
      mode = openMode;
      homeScroll = 0;
      at = "";
      if (mode === "tasks") loadLessons();
      root.classList.remove("hidden");
      document.body.classList.add("adm-info-open");
      show("");
    }

    // `restoreFocus` is false when the page moves to another view.
    function close(restoreFocus = true) {
      if (!isOpen()) return;
      root.classList.add("hidden");
      document.body.classList.remove("adm-info-open");
      if (mode === "test") renderTestPicked();
      else renderPicked();
      if (restoreFocus && opener?.isConnected) opener.focus({ preventScroll: true });
    }

    function isOpen() {
      return !!root && !root.classList.contains("hidden");
    }

    return { open, close };
  })();

  // What's chosen, under the library button: one chip per topic.
  function renderPicked() {
    const list = $("#admHwChosen");
    if (!list) return;
    const byTopic = new Map();
    picked.forEach((task) => byTopic.set(task.topicId, [...(byTopic.get(task.topicId) || []), task]));
    list.innerHTML = [...byTopic.entries()]
      .map(([topicId, tasks]) => {
        const what = tasks.length === 1 ? tasks[0].exerciseTitle : `${tasks.length} משימות`;
        return `
          <li class="adm-hw-chip">
            <span class="adm-hw-chip-text"><b>${esc(tasks[0].topicTitle)}</b> · ${esc(what)}</span>
            <button type="button" class="adm-hw-chip-x" data-unpick="${esc(topicId)}" aria-label="הסרה: ${esc(tasks[0].topicTitle)}" title="הסרה">${ICONS.cross}</button>
          </li>`;
      })
      .join("");
    list.classList.toggle("hidden", !picked.size);
    $("#admLibOpenLabel").textContent = picked.size ? `${pickedCountText(picked.size)} · שינוי` : "הוספה";
    // "הוספה למשימות" stays gray until something is chosen.
    const add = $("#admHwForm .adm-hw-add");
    if (add) add.disabled = !picked.size;
  }

  // The form only — "הוספת משימה" → "משימה" opens it (bindTaskAdd).
  function homeworkFormHtml() {
    return `
      <form class="adm-hw-form hidden" id="admHwForm">
        <div class="adm-hw-form-head">
          <span class="adm-hw-form-title">הוספת משימה</span>
          ${foldCloseHtml()}
        </div>
        <button type="button" class="adm-hw-pick-btn" id="admLibOpen" aria-haspopup="dialog">
          ${ICONS.plus}<span id="admLibOpenLabel">הוספה</span>
        </button>
        <ul class="adm-hw-chosen hidden" id="admHwChosen" aria-label="מה נבחר"></ul>
        ${
          DUE_DATES
            ? `<div class="adm-hw-extras">
          <button type="button" class="adm-hw-extra" data-hw-extra="admHwDueField" aria-expanded="false" aria-controls="admHwDueField">${ICONS.calendar}<span>תאריך</span></button>
        </div>
        <label class="adm-field hidden" id="admHwDueField">
          <span>עד תאריך</span>
          <input type="date" id="admHwDue" min="${todayKey()}" />
        </label>`
            : ""
        }
        ${EXPIRING_HOMEWORK ? expireChoiceHtml() : ""}
        <button type="submit" class="btn btn-primary btn-candy adm-hw-add" disabled>${ICONS.plus}<span>הוספה למשימות</span></button>
      </form>`;
  }

  // How long the task stays on the student's page (the user's ask,
  // 2026-12-10): for good, 24 hours or two days (lib/student-progress.js
  // EXPIRE_HOURS).
  const EXPIRE_CHOICES = [
    [0, "לא נעלם"],
    [24, "24 שעות"],
    [48, "יומיים"],
  ];

  function expireChoiceHtml() {
    return `
      <fieldset class="adm-hw-expire">
        <legend class="adm-hw-expire-title">${ICONS.clock}<span>נעלם אחרי</span></legend>
        <div class="adm-hw-expire-opts">
          ${EXPIRE_CHOICES.map(
            ([hours, label]) => `
            <label class="adm-hw-expire-opt">
              <input type="radio" name="admHwExpire" value="${hours}"${hours ? "" : " checked"} />
              <span>${label}</span>
            </label>`
          ).join("")}
        </div>
      </fieldset>`;
  }

  // A rectangle per task, like the solved exercises below it.
  function homeworkListHtml(s) {
    const list = sortedHomework(s.homework || []);
    if (!list.length) return "";
    const done = list.filter((hw) => hw.doneAt).length;
    return `
      <p class="adm-hw-summary"><span dir="ltr">${done}/${list.length}</span> בוצעו</p>
      <ul class="adm-solved adm-tasks">
        ${list
          .map((hw) => {
            const status = homeworkStatus(hw);
            // The topic line only when the name doesn't already say it
            // ("תרגול: <topic>" / the lesson named as its topic, 2026-12-09).
            const topic = String(hw.topicTitle || "").trim();
            const showTopic = topic && !String(hw.exerciseTitle || "").includes(topic);
            const left = !hw.doneAt && hw.expiresAt ? expireLeftText(hw) : "";
            return `
              <li class="adm-solved-card adm-task${status.done ? " is-done" : ""}${status.late ? " is-late" : ""}${status.expired ? " is-expired" : ""}" data-card-id="${esc(hw.id)}">
                ${showTopic ? `<span class="adm-solved-topic adm-task-topic">${esc(topic)}</span>` : ""}
                <span class="adm-solved-title">${esc(hw.exerciseTitle)}</span>
                ${DUE_DATES && hw.dueDate ? `<span class="adm-task-due">עד: ${esc(fmtDue(hw.dueDate))}</span>` : ""}
                ${left ? `<span class="adm-task-due adm-task-expire">${ICONS.clock || ""}${esc(left)}</span>` : ""}
                ${hw.note ? `<span class="adm-task-note">הערה: ${esc(hw.note)}</span>` : ""}
                <span class="adm-task-foot">${status.html}</span>
              </li>`;
          })
          .join("")}
      </ul>`;
  }

  /* ── The placement test (#placement on the English page): the stage it
     said the student should start in, and a way to send it as a task to
     the class (lib/student-progress.js). The student file has no card of
     it (user's ask, 2026-12-09). ── */

  const PLACEMENT = "placement";
  const PLACEMENT_TASK = { topicId: PLACEMENT, exerciseId: PLACEMENT, topicTitle: "מבחן מיון", exerciseTitle: "מבחן מיון", type: PLACEMENT };

  // { num, title } of the stage a result is for, by its place on the path.
  function placementStage(placement) {
    const i = PATH.findIndex((stage) => stage.id === placement?.stageId);
    return i >= 0 ? { num: i + 1, title: PATH[i].title } : null;
  }

  /* ── Tests: "שליחת מבחן" picks topics in the library (a tile is a whole
     topic) and sends a test with new questions from each
     (english-tests.js). Once the student hands it in, its rectangle shows
     the grade; the "i" shows each topic's grade and the wrong answers. A
     student's request for a retake waits on the rectangle until the
     teacher opens one or turns it down (lib/student-progress.js). ── */

  const TEST_BANK = window.ENGLISH_TESTS || {};
  const MAX_TEST_TOPICS = 8;
  // topicId → { id, title }, in the order they were picked.
  let testPicked = new Map();

  // The same rule as lib/student-progress.js testPerTopic.
  function testPerTopic(topics) {
    return topics === 1 ? 10 : topics === 2 ? 6 : topics === 3 ? 5 : topics === 4 ? 4 : 3;
  }

  function testTopicsText(n) {
    if (!n) return "עוד לא נבחר נושא";
    return n === 1 ? "נבחר נושא אחד" : `נבחרו ${n} נושאים`;
  }

  function testQuestionCount(topicIds, perTopic = testPerTopic(topicIds.length)) {
    return topicIds.reduce((n, id) => n + Math.min(perTopic, TEST_BANK[id]?.length || 0), 0);
  }

  function testIsOpen(test) {
    return (test.attempts || []).length < (test.allowed || 1);
  }

  function lastAttempt(test) {
    const list = test.attempts || [];
    return list[list.length - 1] || null;
  }

  // What's chosen, under the topics button: one chip per topic.
  function renderTestPicked() {
    const list = $("#admTestChosen");
    if (!list) return;
    list.innerHTML = [...testPicked.values()]
      .map(
        (tp) => `
          <li class="adm-hw-chip">
            <span class="adm-hw-chip-text"><b>${esc(tp.title)}</b></span>
            <button type="button" class="adm-hw-chip-x" data-unpick-test="${esc(tp.id)}" aria-label="הסרה: ${esc(tp.title)}" title="הסרה">${ICONS.cross}</button>
          </li>`
      )
      .join("");
    list.classList.toggle("hidden", !testPicked.size);
    $("#admTestLibLabel").textContent = testPicked.size ? `${testTopicsText(testPicked.size)} · שינוי` : "הוספה";
    // "הוספה למשימות" stays gray until a topic is chosen.
    const add = $("#admTestForm .adm-hw-add");
    if (add) add.disabled = !testPicked.size;
  }

  // Just like "הוספת משימה" (the user's ask, 2026-12-09): a title, a
  // plain "הוספה" button that opens the topics, and "הוספה למשימות".
  function testFormHtml() {
    return `
      <form class="adm-hw-form hidden" id="admTestForm">
        <div class="adm-hw-form-head">
          <span class="adm-hw-form-title">הוספת מבחן</span>
          ${foldCloseHtml()}
        </div>
        <button type="button" class="adm-hw-pick-btn" id="admTestLibOpen" aria-haspopup="dialog">
          ${ICONS.plus}<span id="admTestLibLabel">הוספה</span>
        </button>
        <ul class="adm-hw-chosen hidden" id="admTestChosen" aria-label="הנושאים שנבחרו"></ul>
        ${
          DUE_DATES
            ? `<label class="adm-field adm-hw-due">
          <span>עד תאריך (לא חובה)</span>
          <input type="date" id="admTestDue" min="${todayKey()}" />
        </label>`
            : ""
        }
        <button type="submit" class="btn btn-primary btn-candy adm-hw-add" disabled>${ICONS.plus}<span>הוספה למשימות</span></button>
      </form>`;
  }

  function testStatus(test) {
    const last = lastAttempt(test);
    if (test.retakeAt) return { html: pill("low", "ביקש מבחן חוזר"), asked: true, done: !!last };
    if (testIsOpen(test) && last) return { html: pill("none", "מבחן חוזר פתוח") };
    if (last) {
      const p = pct(last.score, last.total);
      return { done: true, html: pill(level(p).cls, `ציון ${p}`) };
    }
    if (DUE_DATES && test.dueDate && test.dueDate < todayKey()) return { late: true, html: pill("low", "באיחור") };
    return { html: pill("none", "ממתין") };
  }

  // Requests for a retake first, then open tests (soonest due first), then
  // the handed-in ones, newest first.
  function sortedTests(list) {
    const key = (t) => (t.retakeAt ? 0 : testIsOpen(t) ? 1 : 2);
    return [...list].sort((a, b) => {
      if (key(a) !== key(b)) return key(a) - key(b);
      if (key(a) === 1) return (a.dueDate || "9999").localeCompare(b.dueDate || "9999") || a.assignedAt.localeCompare(b.assignedAt);
      return String(lastAttempt(b)?.at || b.retakeAt || "").localeCompare(String(lastAttempt(a)?.at || a.retakeAt || ""));
    });
  }

  // The card shows a very short name (the user asked, 2026-12-09): the
  // automatic "מבחן: X" / "מבחן ב־N נושאים" become just "מבחן"; the topics
  // are in the "i" window.
  function testShortTitle(test) {
    const t = String(test.title || "").trim();
    return !t || /^מבחן(:| ב־\d+ נושאים$)/.test(t) ? "מבחן" : t;
  }

  // Over the name, a very short line with the test's topic (the user
  // asked, 2026-12-09): the first one, and "ועוד N" for the rest.
  function testTopicLine(test) {
    const topics = (test.topics || []).map((tp) => tp.title).filter(Boolean);
    if (!topics.length) return "";
    return topics.length > 1 ? `${topics[0]} ועוד ${topics.length - 1}` : topics[0];
  }

  function testListHtml(s) {
    const list = sortedTests(s.tests || []);
    if (!list.length) return "";
    return `
      <ul class="adm-solved adm-tasks">
        ${list
          .map((test) => {
            const status = testStatus(test);
            const topic = testTopicLine(test);
            // Plain, like a task: a short topic line, a short name and the
            // status, no "i" button and no trash — a tap on the card opens
            // the details, a long press "מחיקה" (the user asked, 2026-12-09).
            return `
              <li class="adm-solved-card adm-task adm-test${status.done ? " is-done" : ""}${status.late ? " is-late" : ""}${status.asked ? " is-asked" : ""}" data-test-info="${esc(test.id)}" data-card-id="${esc(test.id)}" role="button" tabindex="0" aria-haspopup="dialog" aria-label="פרטי המבחן: ${esc(topic || testShortTitle(test))}">
                ${topic ? `<span class="adm-solved-topic adm-task-topic">${esc(topic)}</span>` : ""}
                <span class="adm-solved-title">${esc(testShortTitle(test))}</span>
                ${DUE_DATES && test.dueDate && testIsOpen(test) ? `<span class="adm-task-due">עד: ${esc(fmtDue(test.dueDate))}</span>` : ""}
                ${
                  status.asked
                    ? `<span class="adm-test-ask">
                        <button type="button" class="btn btn-primary btn-candy btn-sm" data-test-allow="${esc(test.id)}">אישור מבחן חוזר</button>
                        <button type="button" class="adm-text-btn" data-test-decline="${esc(test.id)}">לא עכשיו</button>
                      </span>`
                    : ""
                }
                <span class="adm-task-foot">${status.html}</span>
              </li>`;
          })
          .join("")}
      </ul>`;
  }

  // Each hand-in: its grade, each topic's grade and the wrong answers (from
  // the activity it came with, while the file still has it).
  function attemptHtml(s, test, attempt, i) {
    const topics = (test.topics || [])
      .filter((tp) => attempt.byTopic?.[tp.id]?.total)
      .map((tp) => {
        const r = attempt.byTopic[tp.id];
        return `<li class="adm-test-topic"><span>${esc(tp.title)}</span>${pill(level(pct(r.score, r.total)).cls, `<span dir="ltr">${r.score}/${r.total}</span>`)}</li>`;
      })
      .join("");
    const activity = (s.activity || []).find((a) => a.id === attempt.activityId);
    const mistakes = activity?.mistakes || [];
    const wrong = mistakes.length
      ? `<ul class="adm-round-list">${mistakes
          .map(
            (m) => `
            <li class="adm-round-mistake">
              ${m.prompt ? `<span class="adm-round-prompt" dir="auto">${esc(m.prompt)}</span>` : ""}
              <span class="adm-round-answer">${m.given ? `ענה: <strong class="adm-round-given" dir="auto">${esc(m.given)}</strong> · ` : ""}נכון: <strong dir="auto">${esc(m.answer)}</strong></span>
            </li>`
          )
          .join("")}</ul>`
      : attempt.score >= attempt.total
        ? `<p class="adm-round-note">כל התשובות נכונות</p>`
        : `<p class="adm-round-note">התשובות של המבחן הזה כבר לא שמורות</p>`;
    return `
      <li class="adm-round">
        <div class="adm-round-head">
          <span class="adm-round-when">${i ? `מבחן חוזר ${i > 1 ? i : ""} · ` : ""}${esc(relTime(attempt.at))}</span>
          ${scorePill(attempt.score, attempt.total)}
        </div>
        ${topics && (test.topics || []).length > 1 ? `<ul class="adm-test-topics">${topics}</ul>` : ""}
        ${wrong}
      </li>`;
  }

  function testDialogHtml(s, testId) {
    const test = (s.tests || []).find((t) => t.id === testId);
    if (!test) return "";
    const attempts = test.attempts || [];
    const canReopen = attempts.length && !testIsOpen(test) && !test.retakeAt;
    return `
      <div class="adm-info-backdrop" data-info-close></div>
      <div class="adm-info-card">
        <div class="adm-info-head">
          <div class="adm-student-id">
            <h2 class="adm-info-title" id="admInfoTitle">${esc(test.title)}</h2>
            <span class="adm-student-sub">נשלח: ${esc(fmtDate(test.assignedAt))}${DUE_DATES && test.dueDate ? ` · עד: ${esc(fmtDue(test.dueDate))}` : ""}</span>
          </div>
          <button type="button" class="adm-info-close" data-info-close aria-label="סגירה">${ICONS.cross}</button>
        </div>
        <p class="adm-row-info"><b class="adm-test-key">נושאים</b> ${esc((test.topics || []).map((tp) => tp.title).join(" · "))}</p>
        <p class="adm-row-info"><b class="adm-test-key">שאלות</b> ${testQuestionCount((test.topics || []).map((tp) => tp.id), test.perTopic)}</p>
        ${test.note ? `<p class="adm-row-info"><b class="adm-test-key">הערה</b> ${esc(test.note)}</p>` : ""}
        ${
          attempts.length
            ? `<ul class="adm-rounds">${attempts.map((a, i) => attemptHtml(s, test, a, i)).reverse().join("")}</ul>`
            : `<p class="adm-card-empty">${testIsOpen(test) ? "התלמיד עוד לא הגיש את המבחן." : ""}</p>`
        }
        ${testIsOpen(test) && attempts.length ? `<p class="adm-row-info">מבחן חוזר פתוח — מחכה שהתלמיד יגיש.</p>` : ""}
        ${canReopen ? `<button type="button" class="btn btn-outline btn-candy btn-sm adm-test-reopen" data-test-allow="${esc(test.id)}">פתיחת מבחן חוזר</button>` : ""}
      </div>`;
  }

  /* ── No trash on a task / test card (the user asked, 2026-12-09): a long
     press on it — or a right click — opens a small "מחיקה" menu on the
     card itself. Its button carries delAttr (data-del-hw / data-del-test),
     so the list's own click handler deletes. ── */
  const LONG_PRESS_MS = 550;

  function closeCardMenus() {
    document.querySelectorAll(".adm-card-menu").forEach((menu) => {
      menu.closest("[data-card-id]")?.classList.remove("is-menu");
      menu.remove();
    });
  }

  function bindCardMenu(box, delAttr, ask) {
    let timer = 0;
    let start = null;
    let pressed = false; // a long press just opened the menu: its click opens nothing
    const cancel = () => {
      clearTimeout(timer);
      timer = 0;
      start = null;
    };
    const open = (card) => {
      closeCardMenus();
      card.classList.add("is-menu");
      card.insertAdjacentHTML(
        "beforeend",
        `<span class="adm-card-menu" role="group" aria-label="${esc(ask(card))}">
          <span class="adm-card-menu-q">${esc(ask(card))}</span>
          <span class="adm-card-menu-btns">
            <button type="button" class="adm-card-menu-del" ${delAttr}="${esc(card.dataset.cardId)}">${ICONS.trash}<span>מחיקה</span></button>
            <button type="button" class="adm-card-menu-no" data-menu-no>ביטול</button>
          </span>
        </span>`
      );
      card.querySelector(".adm-card-menu-del").focus({ preventScroll: true });
    };
    box.addEventListener("pointerdown", (e) => {
      pressed = false;
      const card = e.target.closest("li[data-card-id]");
      if (!card || e.button !== 0 || card.classList.contains("is-menu") || e.target.closest("button, a")) return;
      start = { x: e.clientX, y: e.clientY };
      clearTimeout(timer);
      timer = setTimeout(() => {
        cancel();
        pressed = true;
        open(card);
        navigator.vibrate?.(15);
      }, LONG_PRESS_MS);
    });
    box.addEventListener("pointermove", (e) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) cancel();
    });
    ["pointerup", "pointercancel"].forEach((type) => box.addEventListener(type, cancel));
    box.addEventListener("contextmenu", (e) => {
      const card = e.target.closest("li[data-card-id]");
      if (!card) return;
      e.preventDefault();
      cancel();
      if (!card.classList.contains("is-menu")) open(card);
    });
    // Before the list's own handler: the click that ends a long press,
    // "ביטול" and a tap on the menu around its buttons do nothing else.
    box.addEventListener(
      "click",
      (e) => {
        const inMenu = e.target.closest(".adm-card-menu");
        const stop = pressed || (inMenu && !e.target.closest(`[${delAttr}]`));
        pressed = false;
        if (e.target.closest("[data-menu-no]")) closeCardMenus();
        if (stop) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true
    );
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && box.querySelector(".adm-card-menu")) {
        e.stopPropagation();
        const card = e.target.closest("[data-card-id]");
        closeCardMenus();
        card?.focus?.();
      }
    });
    // A tap anywhere else closes the menu.
    if (!window.__admCardMenuOut) {
      window.__admCardMenuOut = true;
      document.addEventListener("pointerdown", (e) => {
        if (!e.target.closest(".adm-card-menu")) closeCardMenus();
      });
    }
  }

  function bindTests() {
    const id = encodeURIComponent(current.id);
    bindCardMenu($("#admTests"), "data-del-test", (card) =>
      (current.tests || []).find((t) => t.id === card.dataset.cardId)?.attempts?.length ? "למחוק? גם הציון יימחק" : "למחוק את המבחן?"
    );
    // A new file starts with no topic chosen.
    testPicked = new Map();
    const redraw = () => {
      $("#admTests").innerHTML = testListHtml(current);
    };
    const answer = (button, testId, allow) =>
      withBusy(button, async () => {
        const res = await api(`/api/admin/students/${id}/tests/${encodeURIComponent(testId)}/retake`, { method: "POST", body: { allow } });
        current.tests = res.tests;
        syncListEntry();
        redraw();
        infoDialog.close();
        showToast(allow ? "המבחן החוזר נפתח — התלמיד יכול לגשת אליו מהקישור" : "הבקשה נדחתה. התלמיד יכול לבקש שוב");
      });

    $("#admTestLibOpen").addEventListener("click", (e) => library.open(e.currentTarget, "test"));
    $("#admTestChosen").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-unpick-test]");
      if (!btn) return;
      testPicked.delete(btn.dataset.unpickTest);
      renderTestPicked();
      $("#admTestLibOpen").focus();
    });

    $("#admTestForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!testPicked.size) {
        showToast("בחרו קודם נושא אחד לפחות");
        return;
      }
      withBusy(e.submitter, async () => {
        const res = await api(`/api/admin/students/${id}/tests`, {
          method: "POST",
          body: { topics: [...testPicked.values()], title: "", dueDate: $("#admTestDue")?.value || "", note: "" },
        });
        current.tests = res.tests;
        syncListEntry();
        redraw();
        testPicked = new Map();
        renderTestPicked();
        if ($("#admTestDue")) $("#admTestDue").value = "";
        showToast("המבחן נשלח — התלמיד יראה אותו בקישור שלו");
      });
    });

    // The card itself opens the details: Enter / Space too.
    $("#admTests").addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches("li[data-test-info]")) {
        e.preventDefault();
        e.target.click();
      }
    });

    $("#admTests").addEventListener("click", (e) => {
      const el = e.target.closest("[data-test-allow], [data-test-decline], [data-test-info], [data-del-test]");
      if (!el) return;
      if (el.dataset.testAllow) answer(el, el.dataset.testAllow, true);
      else if (el.dataset.testDecline) answer(el, el.dataset.testDecline, false);
      else if (el.dataset.testInfo) {
        infoDialog.open(testDialogHtml(current, el.dataset.testInfo), el);
        $(".adm-info:not(.adm-lib) [data-test-allow]")?.addEventListener("click", (ev) => answer(ev.currentTarget, ev.currentTarget.dataset.testAllow, true));
      } else {
        // From the long-press menu (bindCardMenu): it was the asking.
        withBusy(el, async () => {
          const res = await api(`/api/admin/students/${id}/tests/${encodeURIComponent(el.dataset.delTest)}`, { method: "DELETE" });
          current.tests = res.tests;
          syncListEntry();
          redraw();
        });
      }
    });
  }

  /* Score trend — one series, so the card title names it and no legend is needed. */

  function trendRounds(s) {
    return (s.activity || [])
      // The placement test asks until the student doesn't know: no grade.
      .filter((a) => a.kind === "exercise" && !a.isRetry && a.total && a.type !== PLACEMENT)
      .slice(0, TREND_ROUNDS)
      .reverse();
  }

  const CHART = { top: 16, right: 16, bottom: 30, left: 44 };

  function trendHtml(s) {
    if (trendRounds(s).length < 2) {
      return `<p class="adm-muted">המגמה תופיע אחרי לפחות שני סבבי תרגול מלאים.</p>`;
    }
    return `<div class="adm-chart" id="admChart" dir="ltr"></div>`;
  }

  // Drawn at the container's real pixel width (one SVG unit = one pixel), so
  // tick labels keep their size on a phone instead of shrinking with a viewBox.
  function drawTrend() {
    const chart = $("#admChart");
    if (!chart || !current) return;
    const rounds = trendRounds(current);
    const w = Math.max(260, Math.round(chart.clientWidth));
    const h = w < 480 ? 190 : 220;
    const { top, right, bottom, left } = CHART;
    const plotW = w - left - right;
    const plotH = h - top - bottom;
    const x = (i) => left + (i / (rounds.length - 1)) * plotW;
    const y = (p) => top + plotH - (p / 100) * plotH;
    const points = rounds.map((r, i) => ({ x: x(i), y: y(pct(r.score, r.total)) }));
    const grid = [0, 50, 100]
      .map(
        (p) => `
          <line class="adm-chart-grid" x1="${left}" x2="${w - right}" y1="${y(p)}" y2="${y(p)}" />
          <text class="adm-chart-tick" x="${left - 8}" y="${y(p) + 4}" text-anchor="end">${p}%</text>`
      )
      .join("");
    const path = points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const dotsSvg = points.map((p, i) => `<circle class="adm-chart-dot" data-i="${i}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" />`).join("");

    chart.innerHTML = `
      <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="ציון בכל סבב תרגול, ${rounds.length} סבבים">
        ${grid}
        <line class="adm-chart-cross hidden" id="admChartCross" y1="${top}" y2="${top + plotH}" />
        <path class="adm-chart-line" d="${path}" />
        ${dotsSvg}
        <text class="adm-chart-tick" x="${left}" y="${h - 8}" text-anchor="start">${esc(fmtDate(rounds[0].at))}</text>
        <text class="adm-chart-tick" x="${w - right}" y="${h - 8}" text-anchor="end">${esc(fmtDate(rounds[rounds.length - 1].at))}</text>
        <rect class="adm-chart-hit" id="admChartHit" x="${left - 10}" y="0" width="${plotW + 20}" height="${h}" />
      </svg>
      <div class="adm-chart-tip hidden" id="admChartTip" dir="rtl"></div>`;

    const svg = $("svg", chart);
    const hit = $("#admChartHit");
    const cross = $("#admChartCross");
    const tip = $("#admChartTip");
    const dots = $$(".adm-chart-dot", chart);

    function hide() {
      cross.classList.add("hidden");
      tip.classList.add("hidden");
      dots.forEach((d) => d.classList.remove("is-active"));
    }

    function show(clientX) {
      const box = svg.getBoundingClientRect();
      const scale = box.width / w;
      const svgX = (clientX - box.left) / scale;
      const i = Math.max(0, Math.min(rounds.length - 1, Math.round(((svgX - left) / plotW) * (rounds.length - 1))));
      const dot = dots[i];
      const cx = Number(dot.getAttribute("cx"));
      const cy = Number(dot.getAttribute("cy"));
      dots.forEach((d) => d.classList.toggle("is-active", d === dot));
      cross.setAttribute("x1", cx);
      cross.setAttribute("x2", cx);
      cross.classList.remove("hidden");
      const r = rounds[i];
      tip.innerHTML = `
        <strong>${esc(r.exerciseTitle)}</strong>
        <span>${esc(r.topicTitle)} · ${esc(fmtDate(r.at))}</span>
        <span>ציון: <span dir="ltr">${r.score}/${r.total}</span> (${pct(r.score, r.total)}%)</span>`;
      tip.classList.remove("hidden");
      const tipW = tip.offsetWidth;
      const px = cx * scale;
      tip.style.left = `${Math.min(box.width - tipW, Math.max(0, px - tipW / 2))}px`;
      tip.style.top = `${Math.max(0, cy * scale - tip.offsetHeight - 14)}px`;
    }

    hit.addEventListener("pointermove", (e) => show(e.clientX));
    hit.addEventListener("pointerdown", (e) => show(e.clientX));
    hit.addEventListener("pointerleave", hide);
  }

  // The student's mistake bank (public/js/mistake-bank.js): what is still
  // open, the most-missed first, and how close each one is to leaving.
  const REVIEW_GOAL = 3;
  const REVIEW_SHOWN = 12;

  function reviewBankHtml(s) {
    const entries = s.review?.entries || [];
    const mastered = s.review?.mastered || 0;
    if (!entries.length) {
      return `<p class="adm-muted">${mastered ? `אין כרגע שאלות פתוחות. ${mastered === 1 ? "שאלה אחת כבר יצאה" : `${mastered} שאלות כבר יצאו`} מהמאגר.` : "עוד אין שאלות במאגר."}</p>`;
    }
    const list = [...entries].sort((a, b) => (b.wrong || 0) - (a.wrong || 0) || String(b.wrongAt).localeCompare(String(a.wrongAt)));
    return `
      <p class="adm-hw-summary">${entries.length === 1 ? "שאלה אחת פתוחה" : `${entries.length} שאלות פתוחות`}${mastered ? ` · ${mastered} יצאו מהמאגר` : ""}</p>
      <ul class="adm-weak">
        ${list
          .slice(0, REVIEW_SHOWN)
          .map((e) => {
            const streak = Math.min(REVIEW_GOAL, e.streak || 0);
            return `
          <li class="adm-weak-item">
            <span class="adm-weak-count">${e.wrong || 1}×</span>
            <span class="adm-weak-text">
              ${e.prompt ? `<span class="adm-weak-prompt" dir="auto">${esc(e.prompt)}</span>` : ""}
              <span class="adm-weak-answer">תשובה נכונה: <strong dir="auto">${esc(e.answer)}</strong></span>
              <span class="adm-weak-from">${esc(e.topicTitle)} · ${esc(e.exerciseTitle)} · ענה נכון ברצף: <span dir="ltr">${streak}/${REVIEW_GOAL}</span></span>
            </span>
          </li>`;
          })
          .join("")}
      </ul>
      ${entries.length > REVIEW_SHOWN ? `<p class="adm-muted adm-small">ועוד ${entries.length - REVIEW_SHOWN}.</p>` : ""}`;
  }

  function activityHtml(a) {
    const time = `<span class="adm-act-time">${esc(fmtTime(a.at))}</span>`;
    if (a.kind === "exercise") {
      const mistakes = a.mistakes || [];
      const details = mistakes.length
        ? `<details class="adm-act-mistakes">
            <summary>${mistakes.length === 1 ? "טעות אחת" : `${mistakes.length} טעויות`}</summary>
            <ul>${mistakes
              .map(
                (m) => `
              <li>
                ${m.prompt ? `<span dir="auto">${esc(m.prompt)}</span>` : ""}
                <span>נכון: <strong dir="auto">${esc(m.answer)}</strong>${m.given ? ` · ענו: <span class="adm-given" dir="auto">${esc(m.given)}</span>` : ""}</span>
              </li>`
              )
              .join("")}</ul>
          </details>`
        : "";
      return `
        <li class="adm-act">
          <span class="adm-act-icon">${ICONS.exercise}</span>
          <div class="adm-act-body">
            <div class="adm-act-line">
              <span class="adm-act-title">${esc(a.exerciseTitle)}</span>
              ${scorePill(a.score, a.total)}
            </div>
            <span class="adm-act-meta">${esc(a.topicTitle)} · ${esc(TYPE_LABELS[a.type] || "")}${a.isRetry ? " · תרגול טעויות" : ""}${fixedNote(a)}${a.isNew ? " · תרגילים חדשים" : ""} · ${esc(fmtDuration(a.durationSec))} · ${time}</span>
            ${details}
          </div>
        </li>`;
    }
    if (a.kind === "game") {
      return `
        <li class="adm-act">
          <span class="adm-act-icon">${ICONS.game}</span>
          <div class="adm-act-body">
            <span class="adm-act-title">משחק: ${esc(a.gameTitle || a.gameId)}</span>
            <span class="adm-act-meta">ניקוד: ${esc(a.score)} · ${time}</span>
          </div>
        </li>`;
    }
    const what = a.kind === "presentation" ? "צפייה במצגת" : "פתיחת שיעור";
    return `
      <li class="adm-act">
        <span class="adm-act-icon">${ICONS.lesson}</span>
        <div class="adm-act-body">
          <span class="adm-act-title">${what}: ${esc(a.itemTitle)}</span>
          <span class="adm-act-meta">${esc(a.topicTitle)} · ${time}</span>
        </div>
      </li>`;
  }

  function historyHtml(s) {
    const all = s.activity || [];
    if (!all.length) return `<p class="adm-muted">עוד אין פעילות. היא תופיע כאן ברגע שהתלמיד יפתור תרגיל דרך הקישור.</p>`;
    const groups = [];
    all.slice(0, historyShown).forEach((a) => {
      const day = startOfDay(a.at);
      const last = groups[groups.length - 1];
      if (last?.day === day) last.items.push(a);
      else groups.push({ day, label: dayLabel(a.at), items: [a] });
    });
    return `
      ${groups
        .map(
          (g) => `
        <div class="adm-day">
          <h4 class="adm-day-title">${esc(g.label)}</h4>
          <ul class="adm-acts">${g.items.map(activityHtml).join("")}</ul>
        </div>`
        )
        .join("")}
      ${all.length > historyShown ? `<button type="button" class="adm-more" id="admMore">הצגת פעילות קודמת</button>` : ""}`;
  }

  /* "הערות" (the user's ask, 2026-12-09): a sticker in the file's top row
     opens a window in the middle with short notes and their date. Only
     the teacher sees them. A note has no trash: a long press deletes it,
     like a task. The "הערכה" part was removed (2026-12-09): notes only.
     Like the students list: a big "הוספת הערה" rectangle that opens the
     form, and every note in a rectangle of its own. */
  function notesDialogHtml(s) {
    return `
      <div class="adm-info adm-notes-dlg hidden" id="admNotesDlg" role="dialog" aria-modal="true" aria-labelledby="admNotesHead">
        <div class="adm-info-backdrop" data-dlg-close></div>
        <div class="adm-info-card adm-notes-card">
          <div class="adm-info-head">
            <h2 class="adm-info-title" id="admNotesHead">הערות</h2>
            <button type="button" class="adm-info-close" data-dlg-close aria-label="סגירה">${ICONS.cross}</button>
          </div>
          <div class="adm-notes-add">
            ${foldToggleHtml("admNoteToggle", "admNoteForm", ICONS.plus, "הוספת הערה")}
          </div>
          <form class="adm-card adm-notes-part adm-note-new hidden" id="admNoteForm">
            <div class="adm-fold-head">
              <h3 class="adm-h3">הוספת הערה</h3>
              ${foldCloseHtml()}
            </div>
            <textarea id="admNoteText" rows="2" maxlength="2000" placeholder="הערה על השיעור או על התלמיד" aria-label="הערה חדשה" required></textarea>
            <div class="adm-form-foot">
              <span></span>
              <button type="submit" class="btn btn-primary btn-candy btn-sm">הוספה</button>
            </div>
          </form>
          <ul class="adm-notes" id="admNotes">${notesHtml(s)}</ul>
        </div>
      </div>`;
  }

  function notesHtml(s) {
    const notes = s.notes || [];
    return notes
      .map(
        (n) => `
        <li class="adm-note" data-card-id="${esc(n.id)}">
          <span class="adm-note-date">${esc(fmtDate(n.at))}</span>
          <p class="adm-note-text" dir="auto">${esc(n.text)}</p>
        </li>`
      )
      .join("");
  }

  function syncListEntry() {
    const i = students.findIndex((s) => s.id === current.id);
    if (i >= 0) {
      const { activity, ...file } = current;
      students[i] = file;
    }
  }

  async function withBusy(button, fn) {
    if (button) button.disabled = true;
    try {
      await fn();
    } catch (e) {
      if (account) showToast(e.message);
    } finally {
      if (button) button.disabled = false;
    }
  }

  function bindLinkCard() {
    const id = encodeURIComponent(current.id);
    $("#admCopyLink").addEventListener("click", async () => {
      const url = portalUrl(current);
      // The card no longer shows the link, so a blocked copy offers it to copy by hand.
      if (await copyText(url)) showToast("הקישור הועתק — אפשר להדביק ולשלוח לתלמיד");
      else prompt("העתיקו את הקישור:", url);
    });
    // The phone's share sheet; a computer without one gets WhatsApp.
    $("#admShareLink").addEventListener("click", async () => {
      if (!navigator.share) {
        window.open(whatsappUrl(current), "_blank", "noopener");
        return;
      }
      try {
        await navigator.share({ text: shareText(current) });
      } catch (e) {
        if (e.name !== "AbortError") window.open(whatsappUrl(current), "_blank", "noopener");
      }
    });
    $("#admNewKey").addEventListener("click", (e) => {
      if (!confirm(`ליצור ל${current.name} קישור חדש? הקישור הקודם יפסיק לעבוד, וצריך יהיה לשלוח לתלמיד את החדש. ההתקדמות שנשמרה לא נמחקת.`)) return;
      withBusy(e.currentTarget, async () => {
        const { key } = await api(`/api/admin/students/${id}/key`, { method: "POST" });
        current.key = key;
        syncListEntry();
        showToast("נוצר קישור חדש — שלחו אותו לתלמיד");
      });
    });
    $("#admLoginCard").addEventListener("submit", (e) => {
      e.preventDefault();
      withBusy(e.submitter, async () => {
        const res = await api(`/api/admin/students/${id}`, { method: "PATCH", body: { email: $("#admEmail").value } });
        current.email = res.email;
        syncListEntry();
        $("#admEmail").value = res.email;
        showToast(res.email ? "נשמר — התלמיד יכול להיכנס עם המייל" : "המייל נמחק — התלמיד נכנס רק עם הקישור");
      });
    });
  }

  // Makes the parents' link (or a new one, `renew`) and redraws the card.
  function bindParentCard() {
    const id = encodeURIComponent(current.id);
    const make = (btn, renew) =>
      withBusy(btn, async () => {
        const { parentKey } = await api(`/api/admin/students/${id}/parent-key`, { method: "POST", body: { renew } });
        current.parentKey = parentKey;
        syncListEntry();
        $("#admParentCard").innerHTML = parentCardHtml(current);
        bindParentCard();
        showToast(renew ? "נוצר קישור חדש — הקודם כבר לא עובד" : "הקישור להורים מוכן");
        $("#admCopyParent")?.focus();
      });
    $("#admMakeParent")?.addEventListener("click", (e) => make(e.currentTarget, false));
    $("#admNewParent")?.addEventListener("click", (e) => {
      if (!confirm("ליצור קישור חדש להורים? הקישור הקודם יפסיק לעבוד.")) return;
      make(e.currentTarget, true);
    });
    $("#admCopyParent")?.addEventListener("click", async () => {
      if (await copyText(parentUrl(current))) {
        showToast("הקישור הועתק — אפשר להדביק ולשלוח להורים");
        return;
      }
      $("#admParentInput").focus();
      $("#admParentInput").select();
      showToast("הקישור מסומן — לחצו Ctrl+C כדי להעתיק");
    });
    $("#admParentInput")?.addEventListener("focus", (e) => e.target.select());
  }

  function bindStudent() {
    const id = encodeURIComponent(current.id);
    bindRoad();
    if (PARENTS_ENABLED) bindFold($("#admParentToggle"), $("#admParentCard"), "#admMakeParent, #admCopyParent");
    bindTaskAdd();
    // The chart was drawn while folded, with no width to measure.
    bindFold($("#admTrendToggle"), $("#admTrendCard"), "[data-fold-close]", drawTrend);
    bindFold($("#admReviewToggle"), $("#admReviewCard"), "[data-fold-close]");
    bindFold($("#admHistoryToggle"), $("#admHistoryCard"), "[data-fold-close]");
    bindFold($("#admFocusToggle"), $("#admFocusCard"), "#admFocus");
    // "משימות" on top opens the tasks window in the middle of the screen
    // (user's ask, 2026-12-09).
    $("#admTasksJump").addEventListener("click", (e) => tasksDialog.open(e.currentTarget));
    $("#admTasksDlg").addEventListener("click", (e) => {
      if (e.target.closest("[data-tasks-close]")) tasksDialog.close();
    });
    // The personal link and the student's details open in a window in the
    // middle too (2026-12-09).
    [
      ["#admLinkToggle", "#admLinkDlg", linkDialog],
      ["#admDetailsToggle", "#admDetailsDlg", detailsDialog],
      ["#admNotesJump", "#admNotesDlg", notesDialog],
    ].forEach(([toggle, dlg, dialog]) => {
      $(toggle)?.addEventListener("click", (e) => dialog.open(e.currentTarget));
      $(dlg).addEventListener("click", (e) => {
        if (e.target.closest("[data-dlg-close]")) dialog.close();
      });
    });
    // "תמונת פרופיל" (the user's ask, 2026-12-16): only the teacher makes the
    // student's picture (avatar.js) — his face on his page, and in the
    // map's car instead of the fox.
    $("#admPhotoBtn")?.addEventListener("click", () =>
      window.PleyiAvatar.open({
        avatar: current.avatar || null,
        title: "תמונת פרופיל",
        photoLabel: "תמונה של התלמיד",
        clearLabel: "בלי תמונה",
        save: async (avatar) => {
          const res = await api(`/api/admin/students/${id}/avatar`, { method: "POST", body: { avatar } });
          current.avatar = res.avatar;
        },
        onDone: () => {
          renderStudent();
          showToast(current.avatar ? "התמונה נשמרה" : "התמונה הוסרה");
        },
      })
    );
    bindLinkCard();
    if (PARENTS_ENABLED) bindParentCard();
    $$("[data-solved]").forEach((btn) =>
      btn.addEventListener("click", () => infoDialog.open(solvedDialogHtml(current, btn.dataset.solved), btn))
    );
    $$("[data-row-info]").forEach((btn) =>
      btn.addEventListener("click", () => infoDialog.open(rowInfoHtml(btn.dataset.rowInfo), btn))
    );

    const redrawHomework = () => {
      $("#admHomework").innerHTML = homeworkListHtml(current);
    };
    bindCardMenu($("#admHomework"), "data-del-hw", () => "למחוק את המשימה?");

    // A new file starts with nothing chosen.
    picked = new Map();
    $("#admLibOpen").addEventListener("click", (e) => library.open(e.currentTarget));
    $("#admHwChosen").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-unpick]");
      if (!btn) return;
      picked.forEach((task, key) => task.topicId === btn.dataset.unpick && picked.delete(key));
      renderPicked();
      $("#admLibOpen").focus();
    });
    // "תאריך" opens its field; closing one empties it, so what's
    // hidden isn't sent.
    $$("[data-hw-extra]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const field = $(`#${btn.dataset.hwExtra}`);
        const input = $("input", field);
        const open = field.classList.toggle("hidden") === false;
        btn.setAttribute("aria-expanded", String(open));
        if (open) input.focus();
        else input.value = "";
      })
    );

    $("#admHwForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const items = [...picked.values()];
      if (!items.length) {
        showToast("בחרו קודם שיעור או תרגיל מהספרייה");
        return;
      }
      withBusy(e.submitter, async () => {
        const res = await api(`/api/admin/students/${id}/homework`, {
          method: "POST",
          body: { items, dueDate: $("#admHwDue")?.value || "", note: "", expireHours: Number($("input[name='admHwExpire']:checked")?.value) || 0 },
        });
        current.homework = res.homework;
        syncListEntry();
        redrawHomework();
        picked = new Map();
        renderPicked();
        // The next task starts with "לא נעלם" again.
        const forGood = $("input[name='admHwExpire'][value='0']");
        if (forGood) forGood.checked = true;
        if (!res.added) showToast("המשימות האלה כבר ברשימה ועוד לא בוצעו");
        else showToast(res.skipped ? `נוספו ${res.added} משימות (${res.skipped} כבר היו ברשימה)` : res.added === 1 ? "המשימה נוספה" : `נוספו ${res.added} משימות`);
      }).then(renderPicked); // withBusy turns the button back on: gray again if nothing's left
    });

    $("#admHomework").addEventListener("click", async (e) => {
      const delBtn = e.target.closest("[data-del-hw]");
      // No copy-link button on a task card (user's ask, 2026-12-09).
      // The delete button is in the long-press menu (bindCardMenu).
      if (!delBtn) return;
      withBusy(delBtn, async () => {
        const res = await api(`/api/admin/students/${id}/homework/${encodeURIComponent(delBtn.dataset.delHw)}`, { method: "DELETE" });
        current.homework = res.homework;
        syncListEntry();
        redrawHomework();
      });
    });

    bindTests();

    $("#admFocusCard").addEventListener("submit", (e) => {
      e.preventDefault();
      withBusy(e.submitter, async () => {
        const res = await api(`/api/admin/students/${id}`, { method: "PATCH", body: { focus: $("#admFocus").value } });
        Object.assign(current, { focus: res.focus, focusUpdatedAt: res.focusUpdatedAt });
        syncListEntry();
        $("#admFocusStamp").textContent = res.focusUpdatedAt ? `עודכן: ${fmtDate(res.focusUpdatedAt)}` : "";
        showToast("נשמר");
      });
    });

    $("#admNameForm").addEventListener("submit", (e) => {
      e.preventDefault();
      withBusy(e.submitter, async () => {
        const res = await api(`/api/admin/students/${id}`, {
          method: "PATCH",
          body: { name: $("#admName").value },
        });
        current.name = res.name;
        syncListEntry();
        renderStudent();
        // The file is drawn again: its details window stays open.
        detailsDialog.open($("#admDetailsToggle") || $("#admLinkToggle"));
        showToast("השם נשמר");
      });
    });

    // On the box, so the button keeps working after it's redrawn.
    $("#admAccess").addEventListener("click", (e) => {
      const btn = e.target.closest("#admAccessBtn");
      if (!btn) return;
      const blocked = !current.blocked;
      if (blocked && !confirm(`להשבית ל${current.name} את הכניסה? הקישור והמייל יפסיקו לעבוד עד שתחזירו אותה. ההתקדמות לא נמחקת.`)) return;
      withBusy(btn, async () => {
        const res = await api(`/api/admin/students/${id}`, { method: "PATCH", body: { blocked } });
        current.blocked = res.blocked;
        syncListEntry();
        $("#admAccess").innerHTML = accessHtml(current);
        $("#admBlockedNote").classList.toggle("hidden", !current.blocked);
        $("#admAccessBtn").focus();
        showToast(res.blocked ? "הכניסה הושבתה" : "הכניסה הוחזרה — התלמיד יכול להיכנס");
      });
    });

    bindFold($("#admNoteToggle"), $("#admNoteForm"), "#admNoteText");
    $("#admNoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("#admNoteText").value.trim();
      if (!text) return;
      withBusy(e.submitter, async () => {
        const { note } = await api(`/api/admin/students/${id}/notes`, { method: "POST", body: { text } });
        current.notes = [note, ...(current.notes || [])];
        syncListEntry();
        $("#admNoteText").value = "";
        $("#admNotes").innerHTML = notesHtml(current);
        // Folds back to the "הוספת הערה" rectangle (bindFold).
        $("#admNoteForm [data-fold-close]").click();
        showToast("ההערה נוספה");
      });
    });

    // The delete button is in the long-press menu (bindCardMenu).
    bindCardMenu($("#admNotes"), "data-note", () => "למחוק את ההערה?");
    $("#admNotes").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-note]");
      if (!btn) return;
      withBusy(btn, async () => {
        await api(`/api/admin/students/${id}/notes/${encodeURIComponent(btn.dataset.note)}`, { method: "DELETE" });
        current.notes = (current.notes || []).filter((n) => n.id !== btn.dataset.note);
        syncListEntry();
        $("#admNotes").innerHTML = notesHtml(current);
      });
    });

    $("#admHistory").addEventListener("click", (e) => {
      if (!e.target.closest("#admMore")) return;
      historyShown += HISTORY_PAGE;
      $("#admHistory").innerHTML = historyHtml(current);
    });

    $("#admDeleteStudent").addEventListener("click", (e) => {
      if (!confirm(`למחוק את התיק של ${current.name}, כולל כל ההתקדמות, המשימות וההערות? הקישור שלו יפסיק לעבוד, ואי אפשר לבטל את זה.`)) return;
      withBusy(e.currentTarget, async () => {
        await api(`/api/admin/students/${id}`, { method: "DELETE" });
        students = students.filter((s) => s.id !== current.id);
        current = null;
        showToast("התיק נמחק");
        location.hash = "";
      });
    });
  }

  /* ── Weekly report (#report, or #report/<Sunday> for an earlier week):
     who practiced, who got stuck and on what, and the class's topics and
     common mistakes. Weeks run Sunday to Saturday, like the points. ── */

  let report = null;

  // A week's Sunday (YYYY-MM-DD) moved by `weeks`.
  function shiftWeek(sunday, weeks) {
    const [y, m, d] = sunday.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + weeks * 7)).toISOString().slice(0, 10);
  }

  // "25–31 באוקטובר", or "29 בספטמבר – 5 באוקטובר" across two months.
  function weekRange(sunday) {
    const [y, m, d] = sunday.split("-").map(Number);
    const start = new Date(y, m - 1, d);
    const end = new Date(y, m - 1, d + 6);
    const full = (date) => date.toLocaleDateString("he-IL", { day: "numeric", month: "long" });
    return start.getMonth() === end.getMonth() ? `${d}–${full(end)}` : `${full(start)} – ${full(end)}`;
  }

  function weekHash(sunday) {
    return sunday === report.current ? "#report" : `#report/${sunday}`;
  }

  async function loadReport(week) {
    showOnly("admDetailView");
    const view = $("#admDetailView");
    view.innerHTML = loadingHtml("טוען את הדוח…");
    try {
      report = (await api(`/api/admin/students/report${week ? `?week=${encodeURIComponent(week)}` : ""}`)).report;
      renderReport();
    } catch (e) {
      if (account) view.innerHTML = `<p class="adm-error">${esc(e.message)}</p>`;
    }
  }

  function renderReport() {
    const r = report;
    const t = r.totals;
    const isCurrent = r.week === r.current;
    const next = isCurrent
      ? `<span class="adm-week-btn is-off" aria-hidden="true">${ICONS.chevron}</span>`
      : `<a class="adm-week-btn" href="${weekHash(shiftWeek(r.week, 1))}" aria-label="השבוע הבא" title="השבוע הבא">${ICONS.chevron}</a>`;
    $("#admDetailView").innerHTML = `
      <div class="adm-page-head">
        <h2 class="adm-h1">הדוח השבועי</h2>
      </div>
      <nav class="adm-week" aria-label="בחירת שבוע">
        <a class="adm-week-btn adm-week-btn--prev" href="${weekHash(shiftWeek(r.week, -1))}" aria-label="השבוע הקודם" title="השבוע הקודם">${ICONS.chevron}</a>
        <span class="adm-week-label">${isCurrent ? "השבוע · " : ""}${esc(weekRange(r.week))}</span>
        ${next}
      </nav>
      ${
        t.students
          ? `
        <div class="adm-tiles">
          ${tile("תרגלו", `<span dir="ltr">${t.practiced}/${t.students}</span>`, "תלמידים")}
          ${tile("זמן תרגול", esc(fmtDuration(t.practiceSec)), "של כל הכיתה")}
          ${tile("סבבי תרגול", fmtNum(t.rounds))}
          ${tile("ציון ממוצע", t.average == null ? "—" : `${t.average}%`)}
        </div>
        <div class="adm-report-grid">
          ${reportStuckHtml(r)}
          ${reportIdleHtml(r)}
          ${reportTopicsHtml(r)}
          ${reportMistakesHtml(r)}
          ${reportStudentsHtml(r)}
        </div>`
          : `<p class="adm-muted adm-report-none">עוד אין תלמידים ברשימה. הוסיפו תלמידים, והדוח יתמלא כשיתרגלו.</p>`
      }`;
  }

  function reportCard(title, count, lead, body, countLow = false) {
    return `
      <div class="adm-card">
        <h3 class="adm-h3 adm-report-title">${esc(title)}${count == null ? "" : ` <span class="adm-student-count${countLow ? " is-low" : ""}">${count}</span>`}</h3>
        ${lead ? `<p class="adm-muted adm-card-lead">${esc(lead)}</p>` : ""}
        ${body}
      </div>`;
  }

  function studentLinkHtml(s) {
    return studentStickerHtml(s);
  }

  function reportStuckHtml(r) {
    const stuck = r.students.filter((s) => s.stuck.length).sort((a, b) => b.stuck.length - a.stuck.length);
    const body = stuck.length
      ? `<ul class="adm-report-list">
          ${stuck
            .map(
              (s) => `
            <li class="adm-report-block">
              ${studentLinkHtml(s)}
              <ul class="adm-ex-list adm-report-rows">
                ${s.stuck
                  .map(
                    (ex) => `
                  <li class="adm-ex">
                    <span class="adm-ex-text">
                      <span class="adm-ex-title">${esc(ex.title)}</span>
                      <span class="adm-ex-meta">${esc(ex.topicTitle)}${ex.attempts > 1 ? ` · ${ex.attempts} ניסיונות` : ""}</span>
                    </span>
                    ${scorePill(ex.score, ex.total)}
                  </li>`
                  )
                  .join("")}
              </ul>
            </li>`
            )
            .join("")}
        </ul>`
      : `<p class="adm-card-empty">${r.totals.practiced ? `אף אחד לא נתקע — כל התרגילים מעל ${r.low}%.` : "עוד לא תרגלו בשבוע הזה."}</p>`;
    return reportCard("מי נתקע", stuck.length, `תרגילים שהציון הכי טוב בהם בשבוע הזה היה מתחת ל-${r.low}%.`, body, stuck.length > 0);
  }

  function reportIdleHtml(r) {
    const idle = r.students.filter((s) => !s.practiced).sort((a, b) => b.homeworkLate - a.homeworkLate || a.name.localeCompare(b.name, "he"));
    const body = idle.length
      ? `<ul class="adm-report-chips">
          ${idle
            .map(
              (s) => `
            <li class="adm-report-chip">
              ${studentLinkHtml(s)}
              ${DUE_DATES && s.homeworkLate ? pill("low", `משימות באיחור: ${s.homeworkLate === 1 ? "תרגיל אחד" : `${s.homeworkLate} תרגילים`}`) : ""}
            </li>`
            )
            .join("")}
        </ul>`
      : `<p class="adm-card-empty">כולם תרגלו בשבוע הזה.</p>`;
    return reportCard("לא תרגלו", idle.length, "", body, idle.length > 0);
  }

  function reportTopicsHtml(r) {
    const body = r.topics.length
      ? `<ul class="adm-ex-list adm-report-rows">
          ${r.topics
            .map((topic) => {
              const lv = level(topic.average);
              return `
            <li class="adm-ex">
              <span class="adm-ex-text">
                <span class="adm-ex-title">${esc(topic.title)}</span>
                <span class="adm-ex-meta">${topic.students === 1 ? "תלמיד אחד" : `${topic.students} תלמידים`} · ${topic.rounds === 1 ? "סבב אחד" : `${topic.rounds} סבבים`}</span>
              </span>
              ${pill(lv.cls, `${topic.average}% · ${lv.label}`)}
            </li>`;
            })
            .join("")}
        </ul>`
      : `<p class="adm-card-empty">לא תורגלו נושאים בשבוע הזה.</p>`;
    return reportCard("נושאים", null, r.topics.length > 1 ? "הנושא הכי קשה — למעלה." : "", body);
  }

  function reportMistakesHtml(r) {
    if (!r.mistakes.length) return reportCard("טעויות נפוצות", null, "", `<p class="adm-card-empty">אין טעויות רשומות בשבוע הזה.</p>`);
    const body = `
      <ul class="adm-weak">
        ${r.mistakes
          .map(
            (m) => `
          <li class="adm-weak-item">
            <span class="adm-weak-count">${m.times}×</span>
            <span class="adm-weak-text">
              ${m.prompt ? `<span class="adm-weak-prompt" dir="auto">${esc(m.prompt)}</span>` : ""}
              <span class="adm-weak-answer">תשובה נכונה: <strong dir="auto">${esc(m.answer)}</strong></span>
              <span class="adm-weak-from">${esc(m.topicTitle)} · ${esc(m.exerciseTitle)} · ${m.students === 1 ? "תלמיד אחד" : `${m.students} תלמידים`}</span>
            </span>
          </li>`
          )
          .join("")}
      </ul>`;
    return reportCard("טעויות נפוצות", null, "כדאי לעבור עליהן בכיתה.", body);
  }

  // Everyone, the busiest first; those who didn't practice at the end.
  function reportStudentsHtml(r) {
    const list = [...r.students].sort(
      (a, b) => Number(b.practiced) - Number(a.practiced) || b.practiceSec - a.practiceSec || b.rounds - a.rounds || a.name.localeCompare(b.name, "he")
    );
    const rows = list
      .map((s) => {
        const meta = s.practiced
          ? [
              s.days === 1 ? "יום אחד" : `${s.days} ימים`,
              s.rounds === 1 ? "סבב אחד" : `${s.rounds} סבבים`,
              s.practiceSec ? fmtDuration(s.practiceSec) : "",
              s.lessons + s.games ? `${s.lessons + s.games} שיעורים ומשחקים` : "",
              `${fmtNum(s.points)} נקודות`,
            ].filter(Boolean)
          : [];
        const status = !s.practiced
          ? pill("none", "לא תרגל")
          : s.average == null
            ? pill("none", "בלי ציון")
            : pill(level(s.average).cls, `${s.average}% · ${level(s.average).label}`);
        return `
          <li class="adm-ex${s.practiced ? "" : " is-untouched"}">
            <span class="adm-ex-text">
              ${studentLinkHtml(s)}
              ${meta.length ? `<span class="adm-ex-meta">${esc(meta.join(" · "))}</span>` : ""}
            </span>
            ${status}
          </li>`;
      })
      .join("");
    return reportCard("כל התלמידים", null, "", `<ul class="adm-ex-list adm-report-rows">${rows}</ul>`);
  }

  /* ── The class at a glance (#class): from everything the students
     practiced so far — a rectangle per topic with the class's average in
     it (hardest first), opening who practiced it and how they did, and the
     questions the students still get wrong. ── */

  const CLASS_MISTAKES = 10;
  const CLASS_TOPIC_MISTAKES = 5;
  // The same line as lib/student-progress.js REPORT_LOW.
  const CLASS_LOW = 70;
  // "נושאים", "טעויות נפוצות" and "מבחן מיון" are off this page (user's ask,
  // 2026-12-10): they're in /my-room's "דוח הכיתה" window. true = back here.
  const CLASS_SECTIONS = false;

  let classData = null;
  // The picked range's days (the days report), for "פעילות התלמידים".
  let classActivity = null;

  // `scrollTo`: an element id to scroll to once it's drawn (#activity).
  async function loadClass(scrollTo) {
    showOnly("admDetailView");
    const view = $("#admDetailView");
    view.innerHTML = loadingHtml("טוען את הכיתה…");
    try {
      const [cls, list, days] = await Promise.all([
        api("/api/admin/students/class"),
        api("/api/admin/students"),
        api(activityDaysUrl(activityRange())),
      ]);
      classData = cls.class;
      students = list.students || [];
      classActivity = days.report;
      renderClass();
      if (scrollTo) $(`#${scrollTo}`)?.scrollIntoView({ block: "start" });
    } catch (e) {
      if (account) view.innerHTML = `<p class="adm-error">${esc(e.message)}</p>`;
    }
  }

  function classTopicTitle(topic) {
    return TOPIC_TITLES.get(topic.id) || topic.title || topic.id;
  }

  function studentsText(n) {
    return n === 1 ? "תלמיד אחד" : `${n} תלמידים`;
  }

  function renderClass() {
    const c = classData;
    const t = c.totals;
    const view = $("#admDetailView");
    if (!t.students) {
      view.innerHTML = `
        <div class="adm-page-head"><h2 class="adm-h1">דוח הכיתה</h2></div>
        <p class="adm-muted adm-report-none">עוד אין תלמידים ברשימה. הוסיפו תלמידים, והעמוד יתמלא כשיתרגלו.</p>`;
      return;
    }
    // The top buttons are die-cut stickers, as in a student's file (user's
    // ask, 2026-12-10).
    view.innerHTML = `
      <div class="adm-file-top">
        <div class="adm-file-tools adm-file-notes">
          <a class="adm-file-tile" href="#report">
            <span class="adm-file-tile-icon">${TILE_ICONS.week}</span>
            <span class="adm-file-tile-label">הדוח השבועי</span>
          </a>
          ${reportsLinkHtml()}
        </div>
      </div>
      <div class="adm-install" data-pwa-install>
        <button type="button" class="adm-file-tile adm-install-tile" data-pwa-install-btn aria-expanded="false">
          <span class="adm-file-tile-icon">${TILE_ICONS.install}</span>
          <span class="adm-file-tile-label">התקנה כאפליקציה</span>
        </button>
        <div class="adm-card adm-install-help" data-pwa-help hidden></div>
      </div>
      <h2 class="adm-h1 adm-solved-head">דוח הכיתה</h2>
      <div class="adm-tiles adm-file-summary">
        ${tile("תרגלו", `<span dir="ltr">${t.practiced}/${t.students}</span>`, "תלמידים")}
        ${tile("ציון ממוצע", t.average == null ? "—" : `${t.average}%`, t.average == null ? "" : level(t.average).label)}
        ${tile("זמן תרגול", esc(fmtDuration(t.practiceSec)), "של כל הכיתה")}
        ${tile("נושאים", fmtNum(c.topics.length), "שתורגלו")}
      </div>

      <div id="admActWrap">${classActivity ? activitySectionHtml(classActivity) : ""}</div>
      ${CLASS_SECTIONS ? classSectionsHtml(c) : ""}`;

    $("#admClassTopics")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-class-topic]");
      if (!card) return;
      infoDialog.open(classTopicDialogHtml(card.dataset.classTopic), card);
      $("#admWeakSend")?.addEventListener("click", (ev) => sendWeakPractice(ev.currentTarget, ev.currentTarget.dataset.topic));
    });
    $("#admClassPlace")?.addEventListener("click", (e) => {
      const btn = e.target.closest("#admClassPlaceSend");
      if (btn) sendPlacementToClass(btn);
    });
    bindActivity(view);
  }

  // The topics, the common mistakes and the placement test (CLASS_SECTIONS).
  function classSectionsHtml(c) {
    return `
      <h2 class="adm-h1 adm-solved-head adm-file-section">נושאים</h2>
      ${
        c.topics.length
          ? `<p class="adm-muted adm-class-lead">הנושא הכי קשה לכיתה — ראשון.</p>
             <p class="adm-muted adm-class-lead">לחיצה על נושא מראה כל תלמיד.</p>
             <div class="adm-solved adm-class-topics" id="admClassTopics">${c.topics.map(classTopicCardHtml).join("")}</div>`
          : `<p class="adm-muted">עוד לא תרגלו. כשהתלמידים יפתרו תרגילים בקישור שלהם, הנושאים יופיעו כאן.</p>`
      }

      <h2 class="adm-h1 adm-solved-head adm-file-section">טעויות נפוצות</h2>
      ${
        c.mistakes.length
          ? `<p class="adm-muted adm-class-lead">שאלות שהתלמידים עדיין טועים בהן.</p>
             <p class="adm-muted adm-class-lead">כדאי לעבור עליהן בכיתה.</p>
             ${classMistakesHtml(c.mistakes.slice(0, CLASS_MISTAKES))}`
          : `<p class="adm-muted">אין כרגע שאלות שהתלמידים טועים בהן.</p>`
      }

      <h2 class="adm-h1 adm-solved-head adm-file-section">מבחן מיון</h2>
      <div id="admClassPlace">${classPlacementHtml()}</div>`;
  }

  /* The placement test in the class report: the students by the stage it
     said they start in (the path's order), and the ones who haven't taken
     it, with one button that sends it to them all as a task. */

  function placementWaiting() {
    return classData.students.filter((s) => !s.placement);
  }

  function classPlacementHtml() {
    const byStage = new Map();
    classData.students.forEach((s) => {
      const stage = placementStage(s.placement);
      if (!stage) return;
      const row = byStage.get(stage.num) || { ...stage, students: [] };
      row.students.push(s);
      byStage.set(stage.num, row);
    });
    const rows = [...byStage.values()]
      .sort((a, b) => a.num - b.num)
      .map(
        (row) => `
          <li class="adm-solved-card adm-class-place-row">
            <span class="adm-solved-title">שלב ${row.num} · ${esc(row.title)}</span>
            <ul class="adm-report-chips">${row.students
              .sort((a, b) => a.name.localeCompare(b.name, "he"))
              .map((s) => `<li class="adm-report-chip adm-class-chip">${studentLinkHtml(s)}</li>`)
              .join("")}</ul>
          </li>`
      )
      .join("");
    const waiting = placementWaiting().sort((a, b) => a.name.localeCompare(b.name, "he"));
    return `
      <p class="adm-muted adm-class-lead">המבחן מוצא את השלב שבו כל תלמיד מתחיל.</p>
      <p class="adm-muted adm-class-lead">התלמידים עושים אותו בדף האנגלית, או ממשימה.</p>
      ${rows ? `<ul class="adm-solved adm-class-place">${rows}</ul>` : ""}
      ${
        waiting.length
          ? `<h3 class="adm-lib-heading"><b class="adm-lib-key">עוד לא עשו</b></h3>
             <ul class="adm-report-chips">${waiting.map((s) => `<li class="adm-report-chip adm-class-chip">${studentLinkHtml(s)}</li>`).join("")}</ul>
             <button type="button" class="btn btn-primary btn-candy btn-sm adm-class-place-send" id="admClassPlaceSend">שליחת מבחן מיון כמשימה ל${waiting.length === 1 ? "תלמיד אחד" : `-${waiting.length} תלמידים`}</button>`
          : ""
      }`;
  }

  // One request per student; a student who has it as an open task already
  // isn't sent it twice (lib/student-progress.js addHomework).
  async function sendPlacementToClass(btn) {
    const waiting = placementWaiting();
    if (!waiting.length) return;
    await withBusy(btn, async () => {
      let sent = 0;
      for (const s of waiting) {
        const res = await api(`/api/admin/students/${encodeURIComponent(s.id)}/homework`, { method: "POST", body: { items: [PLACEMENT_TASK] } });
        sent += res.added ? 1 : 0;
      }
      showToast(sent ? (sent === 1 ? "מבחן המיון נשלח לתלמיד אחד" : `מבחן המיון נשלח ל-${sent} תלמידים`) : "מבחן המיון כבר במשימות של כולם");
    });
  }

  // "שליחת תרגול חוזר" in a topic's window: every student under REPORT_LOW
  // there gets the topic's exercises they scored under it in, as tasks.
  const EXERCISES_BY_KEY = new Map(TOPICS.flatMap((topic) => (topic.exercises || []).map((ex) => [`${topic.id}/${ex.id}`, ex])));

  function weakTasks(topicId, student) {
    return (student.weak || [])
      .map((exId) => EXERCISES_BY_KEY.get(`${topicId}/${exId}`) && { exId, ex: EXERCISES_BY_KEY.get(`${topicId}/${exId}`) })
      .filter(Boolean)
      .map(({ exId, ex }) => ({ topicId, exerciseId: exId, topicTitle: TOPIC_TITLES.get(topicId) || "", exerciseTitle: ex.title, type: ex.type }));
  }

  async function sendWeakPractice(btn, topicId) {
    const topic = classData.topics.find((tp) => tp.id === topicId);
    const list = (topic?.students || []).map((s) => ({ id: s.id, items: weakTasks(topicId, s) })).filter((s) => s.items.length);
    if (!list.length) return;
    await withBusy(btn, async () => {
      let students = 0;
      for (const s of list) {
        const res = await api(`/api/admin/students/${encodeURIComponent(s.id)}/homework`, { method: "POST", body: { items: s.items } });
        students += res.added ? 1 : 0;
      }
      showToast(students ? (students === 1 ? "התרגול נשלח לתלמיד אחד" : `התרגול נשלח ל-${students} תלמידים`) : "התרגילים האלה כבר במשימות שלהם");
    });
  }

  // One thin line: the topic and the class's average. Who practiced it is in its window.
  function classTopicCardHtml(topic) {
    const lv = level(topic.average);
    return `
      <button type="button" class="adm-solved-card adm-class-topic" data-class-topic="${esc(topic.id)}" aria-haspopup="dialog">
        <span class="adm-solved-title">${esc(classTopicTitle(topic))}</span>
        ${pill(lv.cls, `${topic.average}% · ${lv.label}`)}
      </button>`;
  }

  // Who still gets each question wrong: their names while they fit a line.
  function classMistakesHtml(list) {
    const names = new Map(classData.students.map((s) => [s.id, s.name]));
    return `
      <ul class="adm-weak adm-class-weak">
        ${list
          .map((m) => {
            const who = m.students.length <= 3 ? `: ${m.students.map((id) => names.get(id)).join(", ")}` : "";
            return `
          <li class="adm-weak-item">
            <span class="adm-weak-count" title="${esc(studentsText(m.students.length))}">${m.students.length}</span>
            <span class="adm-weak-text">
              ${m.prompt ? `<span class="adm-weak-prompt" dir="auto">${esc(m.prompt)}</span>` : ""}
              <span class="adm-weak-answer">תשובה נכונה: <strong dir="auto">${esc(m.answer)}</strong></span>
              <span class="adm-weak-from">${esc(`${TOPIC_TITLES.get(m.topicId) || m.topicTitle} · ${m.exerciseTitle}`)}</span>
              <span class="adm-weak-from">${esc(`טועים בה ${studentsText(m.students.length)}${who}`)}</span>
            </span>
          </li>`;
          })
          .join("")}
      </ul>`;
  }

  function classTopicDialogHtml(topicId) {
    const c = classData;
    const topic = c.topics.find((tp) => tp.id === topicId);
    if (!topic) return "";
    const byId = new Map(c.students.map((s) => [s.id, s]));
    const done = new Set(topic.students.map((s) => s.id));
    const rows = [...topic.students]
      .sort((a, b) => a.average - b.average || byId.get(a.id).name.localeCompare(byId.get(b.id).name, "he"))
      .map((s) => {
        const lv = level(s.average);
        return `
          <li class="adm-ex">
            <span class="adm-ex-text">
              ${studentLinkHtml(byId.get(s.id))}
              <span class="adm-ex-meta">${s.exercises === 1 ? "תרגיל אחד" : `${s.exercises} תרגילים`}</span>
            </span>
            ${pill(lv.cls, `${s.average}% · ${lv.label}`)}
          </li>`;
      })
      .join("");
    const notYet = c.students.filter((s) => !done.has(s.id)).sort((a, b) => a.name.localeCompare(b.name, "he"));
    const mistakes = c.mistakes.filter((m) => m.topicId === topicId).slice(0, CLASS_TOPIC_MISTAKES);
    const weak = topic.students.filter((s) => weakTasks(topicId, s).length).length;
    const practice = weak
      ? `<div class="adm-class-weak-send">
           <p class="adm-muted adm-class-lead">${weak === 1 ? "תלמיד אחד קיבל" : `${weak} תלמידים קיבלו`} פחות מ-${CLASS_LOW}% בחלק מהתרגילים.</p>
           <p class="adm-muted adm-class-lead">כל אחד יקבל את התרגילים שלו שוב, כמשימה.</p>
           <button type="button" class="btn btn-primary btn-candy btn-sm" id="admWeakSend" data-topic="${esc(topicId)}">שליחת תרגול חוזר</button>
         </div>`
      : "";
    return `
      <div class="adm-info-backdrop" data-info-close></div>
      <div class="adm-info-card">
        <div class="adm-info-head">
          <div class="adm-student-id">
            <h2 class="adm-info-title" id="admInfoTitle">${esc(classTopicTitle(topic))}</h2>
            <span class="adm-student-sub">ממוצע הכיתה: ${topic.average}% · תרגלו: <span dir="ltr">${topic.students.length}/${c.totals.students}</span></span>
          </div>
          <button type="button" class="adm-info-close" data-info-close aria-label="סגירה">${ICONS.cross}</button>
        </div>
        <h3 class="adm-lib-heading"><b class="adm-lib-key">לפי תלמיד</b></h3>
        <ul class="adm-ex-list adm-report-rows adm-class-rows">${rows}</ul>
        ${practice}
        ${
          notYet.length
            ? `<h3 class="adm-lib-heading"><b class="adm-lib-key">עוד לא תרגלו</b></h3>
               <ul class="adm-report-chips">${notYet.map((s) => `<li class="adm-report-chip adm-class-chip">${studentLinkHtml(s)}</li>`).join("")}</ul>`
            : ""
        }
        ${mistakes.length ? `<h3 class="adm-lib-heading"><b class="adm-lib-key">טעויות נפוצות</b></h3>${classMistakesHtml(mistakes)}` : ""}
      </div>`;
  }

  /* ── The students' reports: daily (#days, or #days/<from>/<to>), weekly
     (#week/<Sunday>) and monthly (#month/<YYYY-MM>). Every student gets a
     few written lines — how much they practiced, what they learned, their
     average, what went well and what to go over — and then the details: the
     days one by one, the week's days and topics, or the month's weeks and
     topics. One student or all of them; printed (or saved as a PDF) and
     downloaded as a file Excel opens. All three are summed up here from the
     same days (/api/admin/students/days). ── */

  const REPORT_MODES = [
    ["days", "יומי"],
    ["week", "שבועי"],
    ["month", "חודשי"],
  ];
  const REPORT_TITLES = { days: "דוח יומי", week: "דוח שבועי", month: "דוח חודשי" };
  // Rounds that mix many topics (no topic of their own), and tests.
  const MIXED_ROUNDS = new Set(["mix", "daily", "review"]);
  const TEST_ROUNDS = new Set(["test", "stage-test"]);
  const WEEKDAY_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
  // The report the teacher opened last ("days" / "week" / "month").
  const REPORT_MODE_KEY = "pleyi-adm-report";
  const REPORT_TOP_TOPICS = 3;

  // { mode, period (the week's Sunday / "YYYY-MM"), from, to, data }
  let rep = null;
  // The student picked in the report ("" = everyone); kept while the period changes.
  let repStudent = "";

  function lastReportMode() {
    try {
      const mode = localStorage.getItem(REPORT_MODE_KEY);
      return REPORT_TITLES[mode] ? mode : "days";
    } catch {
      return "days";
    }
  }

  function reportsLinkHtml() {
    return `<a class="adm-file-tile" href="#${lastReportMode()}"><span class="adm-file-tile-icon">${TILE_ICONS.reports}</span><span class="adm-file-tile-label">דוחות</span></a>`;
  }


  /* ── Who is active (a part of the class report; #activity scrolls to it):
     every student in one of three groups by the days they practiced in the
     range the teacher picked (a week / two weeks / a month; any lesson,
     exercise or game, from the days report), with a square per day. ── */

  // The ranges to pick from (user's ask, 2026-12-10; the "i" went then).
  // `min`: the days a student practices in it to count as active (about
  // two a week), and some practice in the last week too.
  const ACTIVITY_RANGES = [
    { days: 7, label: "שבוע", min: 2 },
    { days: 14, label: "שבועיים", min: 4 },
    { days: 30, label: "חודש", min: 8 },
  ];
  const ACTIVITY_RANGE_KEY = "pleyi-adm-act-range";
  const ACTIVITY_GROUPS = [
    { key: "on", title: "פעילים", cls: "good" },
    { key: "some", title: "פעילים פחות", cls: "ok" },
    { key: "off", title: "לא פעילים", cls: "low" },
  ];

  // The range picked last (two weeks the first time).
  function activityRange() {
    let days = 14;
    try {
      days = Number(localStorage.getItem(ACTIVITY_RANGE_KEY)) || 14;
    } catch {}
    return ACTIVITY_RANGES.find((r) => r.days === days) || ACTIVITY_RANGES[1];
  }

  function activityDaysUrl(range) {
    const today = todayKey();
    return `/api/admin/students/days?from=${addDays(today, 1 - range.days)}&to=${today}`;
  }

  // Each student's group, active days and the range's days (oldest first).
  function activityRows(report) {
    const byId = new Map(report.students.map((r) => [r.id, r]));
    const weekFrom = addDays(report.to, -6);
    const { min } = activityRange();
    return students.map((s) => {
      const days = new Set((byId.get(s.id)?.days || []).filter((d) => d.entries.length).map((d) => d.day));
      const thisWeek = [...days].some((d) => d >= weekFrom);
      const group = days.size >= min && thisWeek ? "on" : days.size ? "some" : "off";
      return { s, days, group };
    });
  }

  function lastSeenText(s) {
    if (!s.lastActive) return "עוד לא נכנס";
    return `פעם אחרונה: ${relTime(s.lastActive)}`;
  }

  function activityCardHtml(row, range) {
    const { s, days, group } = row;
    const strip = group === "off"
      ? ""
      : `<span class="adm-act-days" style="--act-cols:${range.length > 15 ? Math.ceil(range.length / 2) : range.length}" role="img" aria-label="תרגל ב-${days.size} מתוך ${range.length} הימים האחרונים">${range
          .map((d) => `<span class="adm-act-day${days.has(d) ? " is-on" : ""}"></span>`)
          .join("")}</span>`;
    return `
      <a class="adm-act-card" data-tone="${toneOf(s)}" href="#${encodeURIComponent(s.id)}">
        <span class="adm-act-top">
          ${avatarHtml(s)}
          <span class="adm-act-id">
            <span class="adm-act-name">${esc(s.name)}</span>
            <span class="adm-act-seen">${esc(lastSeenText(s))}</span>
          </span>
          ${group === "off" ? "" : `<span class="adm-act-count">${days.size === 1 ? "יום אחד" : `${days.size} ימים`}</span>`}
        </span>
        ${strip}
      </a>`;
  }

  function activitySectionHtml(report) {
    const range = [];
    for (let d = report.from; d <= report.to; d = addDays(d, 1)) range.push(d);
    const rows = activityRows(report);
    const byGroup = Object.fromEntries(ACTIVITY_GROUPS.map((g) => [g.key, rows.filter((r) => r.group === g.key)]));
    // Most days first; then (and in "לא פעילים") the most recently seen first.
    const seen = (r) => String(r.s.lastActive || "");
    Object.values(byGroup).forEach((list) =>
      list.sort((a, b) => b.days.size - a.days.size || seen(b).localeCompare(seen(a)) || a.s.name.localeCompare(b.s.name, "he"))
    );

    const picked = activityRange();
    return `
      <div class="adm-page-head adm-act-head adm-act-head--class" id="admActSection">
        <h2 class="adm-h1">פעילות התלמידים</h2>
      </div>
      <div class="adm-act-range" role="group" aria-label="טווח זמן">
        ${ACTIVITY_RANGES.map(
          (r) =>
            `<button type="button" class="adm-act-range-btn${r.days === picked.days ? " is-on" : ""}" data-act-range="${r.days}" aria-pressed="${r.days === picked.days}">${r.label}</button>`
        ).join("")}
      </div>
      ${
        rows.length
          ? `
        <div class="adm-act-tiles">
          ${ACTIVITY_GROUPS.map(
            (g) => `
            <button type="button" class="adm-act-tile adm-act-tile--${g.cls}" data-act-jump="${g.key}">
              <span class="adm-act-tile-value">${byGroup[g.key].length}</span>
              <span class="adm-act-tile-label">${g.title}</span>
            </button>`
          ).join("")}
        </div>
        <div class="adm-act-bar" role="img" aria-label="${ACTIVITY_GROUPS.map((g) => `${g.title}: ${byGroup[g.key].length}`).join(", ")}">
          ${ACTIVITY_GROUPS.filter((g) => byGroup[g.key].length)
            .map((g) => `<span class="adm-act-bar-part adm-act-tile--${g.cls}" style="flex-grow:${byGroup[g.key].length}"></span>`)
            .join("")}
        </div>
        ${ACTIVITY_GROUPS.map(
          (g) => `
          <section class="adm-act-group" id="admAct-${g.key}">
            <h3 class="adm-lib-heading"><b class="adm-lib-key">${g.title}</b><span class="adm-act-group-count">${byGroup[g.key].length}</span></h3>
            ${
              byGroup[g.key].length
                ? `<div class="adm-act-list">${byGroup[g.key].map((r) => activityCardHtml(r, range)).join("")}</div>`
                : `<p class="adm-muted">אין תלמידים בקבוצה הזאת.</p>`
            }
          </section>`
        ).join("")}`
          : `<p class="adm-muted adm-report-none">עוד אין תלמידים ברשימה.</p>`
      }`;
  }

  function bindActivity(view) {
    $$("[data-act-jump]", view).forEach((btn) =>
      btn.addEventListener("click", () => $(`#admAct-${btn.dataset.actJump}`)?.scrollIntoView({ behavior: "smooth", block: "start" }))
    );
    $$("[data-act-range]", view).forEach((btn) => btn.addEventListener("click", () => pickActivityRange(Number(btn.dataset.actRange))));
  }

  // Another range: load its days and draw only "פעילות התלמידים" again.
  let actRangeSeq = 0;
  async function pickActivityRange(days) {
    const range = ACTIVITY_RANGES.find((r) => r.days === days);
    if (!range || range.days === activityRange().days) return;
    try {
      localStorage.setItem(ACTIVITY_RANGE_KEY, String(range.days));
    } catch {}
    const wrap = $("#admActWrap");
    if (!wrap) return;
    $$("[data-act-range]", wrap).forEach((b) => {
      const on = Number(b.dataset.actRange) === range.days;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    const seq = ++actRangeSeq;
    try {
      const res = await api(activityDaysUrl(range));
      if (seq !== actRangeSeq || !wrap.isConnected) return;
      classActivity = res.report;
      wrap.innerHTML = activitySectionHtml(classActivity);
      bindActivity(wrap);
    } catch (e) {
      if (seq === actRangeSeq) showToast(e.message);
    }
  }

  function parseDay(day) {
    const [y, m, d] = day.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(day, n) {
    const d = parseDay(day);
    d.setDate(d.getDate() + n);
    return dayKey(d);
  }

  function weekStart(day) {
    return addDays(day, -parseDay(day).getDay());
  }

  function monthRange(month) {
    const [y, m] = month.split("-").map(Number);
    return [`${month}-01`, dayKey(new Date(y, m, 0))];
  }

  function shiftMonth(month, n) {
    const [y, m] = month.split("-").map(Number);
    return dayKey(new Date(y, m - 1 + n, 1)).slice(0, 7);
  }

  function monthName(month, year = true) {
    return parseDay(`${month}-01`).toLocaleDateString("he-IL", { month: "long", ...(year ? { year: "numeric" } : {}) });
  }

  // The daily report's quick ranges: this week (from Sunday), last week, this month.
  const DAYS_QUICK = [
    ["week", "השבוע"],
    ["last-week", "השבוע שעבר"],
    ["month", "החודש"],
  ];

  function quickRange(kind) {
    const today = todayKey();
    const sunday = weekStart(today);
    if (kind === "last-week") return [addDays(sunday, -7), addDays(sunday, -1)];
    if (kind === "month") return [`${today.slice(0, 8)}01`, today];
    return [sunday, today];
  }

  function daysHash(from, to) {
    return `#days/${from}/${to}`;
  }

  function periodHash() {
    return rep.mode === "days" ? daysHash(rep.from, rep.to) : `#${rep.mode}/${rep.period}`;
  }

  // "16–22 בנובמבר 2026", "26 באוקטובר – 3 בנובמבר 2026", or one day.
  function rangeLabel(from, to, year = true) {
    const a = parseDay(from);
    const b = parseDay(to);
    const full = (d, withYear) => d.toLocaleDateString("he-IL", { day: "numeric", month: "long", ...(withYear ? { year: "numeric" } : {}) });
    if (from === to) return full(b, year);
    if (a.getFullYear() !== b.getFullYear()) return `${full(a, true)} – ${full(b, true)}`;
    // The numbers left to right ("22–28"), as Hebrew writes a range.
    if (a.getMonth() === b.getMonth()) return `\u2066${a.getDate()}–${b.getDate()}\u2069 ${full(b, year).replace(/^\d+\s*/, "")}`;
    return `${full(a)} – ${full(b, year)}`;
  }

  function periodLabel() {
    if (rep.mode === "week") return rangeLabel(rep.from, rep.to);
    if (rep.mode === "month") return monthName(rep.period);
    return rangeLabel(rep.from, rep.to);
  }

  // How a sentence says the period: "השבוע", "בחודש אוקטובר", "בימים האלה".
  function periodWords() {
    const today = todayKey();
    if (rep.mode === "week") return rep.period === weekStart(today) ? "השבוע" : "בשבוע הזה";
    if (rep.mode === "month") return rep.period === today.slice(0, 7) ? "החודש" : `בחודש ${monthName(rep.period, false)}`;
    return rep.from === rep.to ? (rep.to === today ? "היום" : "ביום הזה") : "בימים האלה";
  }

  function reportDayTitle(day) {
    return parseDay(day).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long" });
  }

  function countText(n, one, many) {
    return n === 1 ? one : `${fmtNum(n)} ${many}`;
  }

  // "א, ב ו-ג": the last one with "ו", joined to a Hebrew word and with a
  // hyphen before anything else (a number, English).
  function heJoin(list) {
    if (list.length < 2) return list.join("");
    const last = list[list.length - 1];
    const and = /^[֐-׿]/.test(last.replace(/^<[^>]+>/, "")) ? "ו" : "ו-";
    return `${list.slice(0, -1).join(", ")} ${and}${last}`;
  }

  function entryTitle(e) {
    if (e.kind === "exercise") return EXERCISE_TITLES.get(`${e.topicId}/${e.exerciseId}`) || e.title || e.exerciseId || "";
    return e.title || e.itemId || e.gameId || "";
  }

  function entryTopic(e) {
    return e.topicId ? TOPIC_TITLES.get(e.topicId) || e.topicTitle || "" : "";
  }

  // A test's round: a teacher's, a stage's, or one on all of a topic (the
  // last note of the topic's page, type "topic-test").
  function isTestEntry(e) {
    return TEST_ROUNDS.has(e.topicId) || e.type === "test" || e.type === "stage-test" || e.type === "topic-test";
  }

  function entryKind(e) {
    if (e.kind === "exercise") return isTestEntry(e) ? "מבחן" : "תרגיל";
    if (e.kind === "game") return "משחק";
    return e.kind === "presentation" ? "מצגת" : "שיעור";
  }

  /* One student's period: the totals, every topic with its lessons and
     exercises (the best round of the period) and its average, the tests,
     and the rounds that mixed many topics. */
  function studentSummary(s) {
    const topics = new Map();
    const tests = [];
    const lessons = new Set();
    let mixedRounds = 0;
    const topicOf = (e) => {
      const id = e.topicId || "";
      if (!topics.has(id)) topics.set(id, { id, title: id ? entryTopic(e) : "עוד שיעורים", lessons: new Map(), exercises: new Map(), rounds: 0 });
      return topics.get(id);
    };
    s.days.forEach((d) => {
      d.entries.forEach((e) => {
        if (e.kind === "game") return;
        if (e.kind !== "exercise") {
          lessons.add(`${e.kind}:${e.itemId}`);
          topicOf(e).lessons.set(e.itemId, entryTitle(e));
          return;
        }
        if (isTestEntry(e)) {
          if (e.total != null) tests.push({ title: entryTitle(e), score: e.score, total: e.total, day: d.day });
          return;
        }
        if (MIXED_ROUNDS.has(e.topicId)) {
          mixedRounds += e.rounds;
          return;
        }
        const topic = topicOf(e);
        topic.rounds += e.rounds;
        const key = e.exerciseId;
        const ex = topic.exercises.get(key) || { title: entryTitle(e), type: e.type, score: null, total: null, rounds: 0 };
        ex.rounds += e.rounds;
        if (e.total != null && (ex.total == null || pct(e.score, e.total) > pct(ex.score, ex.total))) {
          ex.score = e.score;
          ex.total = e.total;
        }
        topic.exercises.set(key, ex);
      });
    });
    const list = [...topics.values()].map((t) => {
      const scored = [...t.exercises.values()].filter((ex) => ex.total != null);
      return { ...t, average: scored.length ? Math.round(scored.reduce((n, ex) => n + pct(ex.score, ex.total), 0) / scored.length) : null };
    });
    const scored = list.filter((t) => t.id && t.average != null);
    return {
      ...s.totals,
      lessons: lessons.size,
      topics: list,
      tests,
      mixedRounds,
      strong: scored.filter((t) => t.average >= 90).sort((a, b) => b.average - a.average),
      weak: scored.filter((t) => t.average < 70).sort((a, b) => a.average - b.average),
    };
  }

  function topicScoresText(list) {
    return heJoin(list.slice(0, REPORT_TOP_TOPICS).map((t) => `${esc(t.title)} (${t.average}%)`));
  }

  // The written part: one short sentence per idea.
  function studentLines(s, sum) {
    const when = periodWords();
    if (!s.days.length) return [`לא תרגל ${when}.`];
    const lines = [];
    // Out of the period's days so far.
    const today = todayKey();
    const span = Math.round((parseDay(rep.to < today ? rep.to : today) - parseDay(rep.from)) / DAY_MS) + 1;
    const days = `<b>${sum.days === 1 ? "ביום אחד" : `ב-${fmtNum(sum.days)} ימים`}</b> מתוך ${fmtNum(span)}`;
    const practiced = span === 1 ? `תרגל ${when}` : rep.mode === "days" ? `תרגל ${days}` : `תרגל ${when} ${days}`;
    lines.push(`${practiced}${sum.practiceSec ? `, בסך הכול <b>${esc(fmtDuration(sum.practiceSec))}</b>` : ""}.`);
    const did = [
      sum.lessons ? `למד <b>${countText(sum.lessons, "שיעור אחד", "שיעורים")}</b>` : "",
      sum.rounds ? `פתר <b>${countText(sum.rounds, "סבב תרגול אחד", "סבבי תרגול")}</b>` : "",
      sum.games ? `שיחק <b>${countText(sum.games, "משחק אחד", "משחקים")}</b>` : "",
    ].filter(Boolean);
    if (did.length) lines.push(`${heJoin(did)}.`);
    const named = sum.topics.filter((t) => t.id);
    if (named.length === 1) lines.push(`עבד על הנושא <b>${esc(named[0].title)}</b>.`);
    else if (named.length > 1) lines.push(`עבד על ${countText(named.length, "נושא אחד", "נושאים")}: ${heJoin(named.map((t) => `<b>${esc(t.title)}</b>`))}.`);
    if (sum.average != null) lines.push(`הציון הממוצע: <b>${sum.average}%</b> — ${level(sum.average).label}.`);
    sum.tests.forEach((t) => lines.push(`מבחן "${esc(t.title)}": <b>${pct(t.score, t.total)}%</b> (<span dir="ltr">${t.score}/${t.total}</span>).`));
    if (sum.strong.length) lines.push(`<span class="adm-lib-key">הצליח במיוחד</span> ${topicScoresText(sum.strong)}.`);
    if (sum.weak.length) lines.push(`<span class="adm-lib-key">כדאי לחזור על</span> ${topicScoresText(sum.weak)}.`);
    return lines;
  }

  function dayEntryHtml(e) {
    const topic = entryTopic(e);
    if (e.kind === "exercise") {
      const meta = [topic, TYPE_LABELS[e.type] || "", countText(e.rounds, "סבב אחד", "סבבים"), e.practiceSec ? fmtDuration(e.practiceSec) : ""];
      return `
        <li class="adm-act">
          <span class="adm-act-icon">${ICONS.exercise}</span>
          <div class="adm-act-body">
            <div class="adm-act-line">
              <span class="adm-act-title">${esc(entryTitle(e))}</span>
              ${e.total == null ? pill("none", "תרגול טעויות") : scorePill(e.score, e.total)}
            </div>
            <span class="adm-act-meta">${esc(meta.filter(Boolean).join(" · "))}</span>
          </div>
        </li>`;
    }
    if (e.kind === "game") {
      const meta = [countText(e.rounds, "פעם אחת", "פעמים"), e.score ? `ניקוד הכי גבוה: ${fmtNum(e.score)}` : ""];
      return `
        <li class="adm-act">
          <span class="adm-act-icon">${ICONS.game}</span>
          <div class="adm-act-body">
            <span class="adm-act-title">משחק: ${esc(entryTitle(e))}</span>
            <span class="adm-act-meta">${esc(meta.filter(Boolean).join(" · "))}</span>
          </div>
        </li>`;
    }
    return `
      <li class="adm-act">
        <span class="adm-act-icon">${ICONS.lesson}</span>
        <div class="adm-act-body">
          <span class="adm-act-title">${entryKind(e)}: ${esc(entryTitle(e))}</span>
          ${topic ? `<span class="adm-act-meta">${esc(topic)}</span>` : ""}
        </div>
      </li>`;
  }

  function sectionTitle(text) {
    return `<h4 class="adm-day-title adm-rep-section">${esc(text)}</h4>`;
  }

  function daysDetailHtml(s) {
    return s.days
      .map(
        (d) => `
        <div class="adm-day adm-days-day">
          <h4 class="adm-day-title">${esc(reportDayTitle(d.day))}</h4>
          <ul class="adm-acts">${d.entries.map(dayEntryHtml).join("")}</ul>
        </div>`
      )
      .join("");
  }

  // The week's seven days, the ones practiced filled in.
  function weekStripHtml(s) {
    const today = todayKey();
    const done = new Set(s.days.map((d) => d.day));
    return `
      <div class="adm-days-day">
        ${sectionTitle("ימי תרגול")}
        <ol class="adm-rep-strip">
          ${WEEKDAY_LETTERS.map((letter, i) => {
            const day = addDays(rep.period, i);
            const state = done.has(day) ? "is-on" : day > today ? "is-future" : "";
            const said = `${reportDayTitle(day)}: ${done.has(day) ? "תרגל" : day > today ? "עוד לא הגיע" : "לא תרגל"}`;
            return `<li class="adm-rep-day ${state}" title="${esc(said)}" aria-label="${esc(said)}">${done.has(day) ? ICONS.check : ""}<span>${letter}'</span></li>`;
          }).join("")}
        </ol>
      </div>`;
  }

  // The month's weeks (Sunday to Saturday, cut at the month's ends), up to today.
  function monthWeeksHtml(s) {
    const today = todayKey();
    const rows = [];
    for (let start = weekStart(rep.from); start <= rep.to; start = addDays(start, 7)) {
      const from = start < rep.from ? rep.from : start;
      const end = addDays(start, 6);
      const to = end > rep.to ? rep.to : end;
      if (from > today) break;
      const days = s.days.filter((d) => d.day >= from && d.day <= to);
      const best = new Map();
      let rounds = 0;
      let sec = 0;
      days.forEach((d) =>
        d.entries.forEach((e) => {
          if (e.kind !== "exercise") return;
          rounds += e.rounds;
          sec += e.practiceSec || 0;
          if (e.total == null || MIXED_ROUNDS.has(e.topicId)) return;
          const key = `${e.topicId}/${e.exerciseId}`;
          best.set(key, Math.max(best.get(key) ?? -1, pct(e.score, e.total)));
        })
      );
      const avg = best.size ? Math.round([...best.values()].reduce((n, p) => n + p, 0) / best.size) : null;
      const meta = days.length
        ? [countText(days.length, "יום אחד", "ימים"), rounds ? countText(rounds, "סבב אחד", "סבבים") : "", sec ? fmtDuration(sec) : ""].filter(Boolean).join(" · ")
        : "";
      rows.push(`
        <li class="adm-ex${days.length ? "" : " is-untouched"}">
          <span class="adm-ex-text">
            <span class="adm-ex-title">${esc(rangeLabel(from, to, false))}</span>
            ${meta ? `<span class="adm-ex-meta">${esc(meta)}</span>` : ""}
          </span>
          ${!days.length ? pill("none", "לא תרגל") : avg == null ? pill("none", "בלי ציון") : pill(level(avg).cls, `${avg}% · ${level(avg).label}`)}
        </li>`);
    }
    return `
      <div class="adm-days-day">
        ${sectionTitle("שבוע אחרי שבוע")}
        <ul class="adm-ex-list adm-report-rows adm-rep-weeks">${rows.join("")}</ul>
      </div>`;
  }

  // Every topic: its lessons and exercises, and its average.
  function topicsDetailHtml(sum) {
    const rows = sum.topics.map((t) => {
      const lessons = [...t.lessons.values()];
      const exercises = [...t.exercises.values()].map((ex) =>
        ex.total == null ? `${ex.title} (תרגול טעויות)` : `${ex.title} (${ex.score}/${ex.total})`
      );
      return `
        <li class="adm-act adm-rep-topic">
          <div class="adm-act-body">
            <div class="adm-act-line">
              <span class="adm-act-title">${esc(t.title)}</span>
              ${t.average == null ? "" : pill(level(t.average).cls, `${t.average}% · ${level(t.average).label}`)}
            </div>
            ${lessons.length ? `<span class="adm-act-meta"><b>${lessons.length === 1 ? "שיעור" : "שיעורים"}:</b> ${esc(lessons.join(" · "))}</span>` : ""}
            ${exercises.length ? `<span class="adm-act-meta"><b>${exercises.length === 1 ? "תרגיל" : "תרגילים"}:</b> ${esc(exercises.join(" · "))}</span>` : ""}
          </div>
        </li>`;
    });
    if (sum.mixedRounds) {
      rows.push(`
        <li class="adm-act adm-rep-topic">
          <div class="adm-act-body">
            <span class="adm-act-title">תרגול מעורב וחזרה על טעויות</span>
            <span class="adm-act-meta">${esc(countText(sum.mixedRounds, "סבב אחד", "סבבים"))}</span>
          </div>
        </li>`);
    }
    if (!rows.length) return "";
    return `
      <div class="adm-days-day">
        ${sectionTitle("מה למד")}
        <ul class="adm-acts">${rows.join("")}</ul>
      </div>`;
  }

  function studentReportHtml(s) {
    const sum = studentSummary(s);
    const lv = sum.average == null ? null : level(sum.average);
    const detail = rep.mode === "days" ? daysDetailHtml(s) : `${rep.mode === "week" ? weekStripHtml(s) : monthWeeksHtml(s)}${topicsDetailHtml(sum)}`;
    return `
      <article class="adm-card adm-days-student">
        <div class="adm-days-head">
          ${studentStickerHtml(s, "adm-days-name")}
          ${lv ? pill(lv.cls, `ממוצע ${sum.average}% · ${lv.label}`) : ""}
        </div>
        <ul class="adm-rep-lines">${studentLines(s, sum).map((line) => `<li>${line}</li>`).join("")}</ul>
        ${detail}
      </article>`;
  }

  // The class in a few lines: who practiced, the topics most of them
  // practiced, and the ones that were hard for the class.
  function classLinesHtml(shown, active) {
    const when = periodWords();
    const topics = new Map();
    active.forEach((s) => {
      studentSummary(s).topics.forEach((t) => {
        if (!t.id) return;
        const entry = topics.get(t.id) || { title: t.title, students: 0, averages: [] };
        entry.students++;
        if (t.average != null) entry.averages.push(t.average);
        topics.set(t.id, entry);
      });
    });
    const list = [...topics.values()].map((t) => ({
      ...t,
      average: t.averages.length ? Math.round(t.averages.reduce((n, a) => n + a, 0) / t.averages.length) : null,
    }));
    // Topics more than one student worked on (any, when only one practiced).
    const popular = list
      .filter((t) => active.length < 2 || t.students > 1)
      .sort((a, b) => b.students - a.students || a.title.localeCompare(b.title, "he"))
      .slice(0, REPORT_TOP_TOPICS);
    const hard = list.filter((t) => t.average != null && t.average < 70).sort((a, b) => a.average - b.average).slice(0, REPORT_TOP_TOPICS);
    const lines = [
      shown.length === 1
        ? `התלמיד תרגל ${when}.`
        : active.length === shown.length
          ? `<b>כל ${fmtNum(shown.length)} התלמידים</b> תרגלו ${when}.`
          : `<b>${fmtNum(active.length)} מתוך ${fmtNum(shown.length)}</b> התלמידים תרגלו ${when}.`,
    ];
    if (popular.length) lines.push(`הנושאים שהכי הרבה תלמידים עבדו עליהם: ${heJoin(popular.map((t) => `<b>${esc(t.title)}</b> (${studentsText(t.students)})`))}.`);
    if (hard.length) lines.push(`<span class="adm-lib-key">כדאי לחזור בכיתה על</span> ${heJoin(hard.map((t) => `${esc(t.title)} (ממוצע ${t.average}%)`))}.`);
    return `
      <div class="adm-card adm-rep-class">
        <h3 class="adm-h3">סיכום הכיתה</h3>
        <ul class="adm-rep-lines">${lines.map((line) => `<li>${line}</li>`).join("")}</ul>
      </div>`;
  }

  async function loadReports(mode, a, b) {
    showOnly("admDetailView");
    const view = $("#admDetailView");
    view.innerHTML = loadingHtml("טוען את הדוח…");
    try {
      localStorage.setItem(REPORT_MODE_KEY, mode);
    } catch {
      /* private window: the daily report next time */
    }
    const today = todayKey();
    let period = "";
    let from = a;
    let to = b;
    if (mode === "week") {
      period = weekStart(a && a <= today ? a : today);
      from = period;
      to = addDays(period, 6);
    } else if (mode === "month") {
      period = a && `${a}-01` <= today ? a : today.slice(0, 7);
      [from, to] = monthRange(period);
    }
    try {
      const query = from ? `?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}` : "";
      const data = (await api(`/api/admin/students/days${query}`)).report;
      // The daily report's range as the server cut it (no future days, up to `max` days).
      rep = mode === "days" ? { mode, period, from: data.from, to: data.to, data } : { mode, period, from, to, data };
      if ((a || mode !== "days") && location.hash !== periodHash()) history.replaceState(null, "", periodHash());
      if (repStudent && !data.students.some((s) => s.id === repStudent)) repStudent = "";
      renderReports();
    } catch (e) {
      if (account) view.innerHTML = `<p class="adm-error">${esc(e.message)}</p>`;
    }
  }

  function repShown() {
    const all = rep.data.students;
    return repStudent ? all.filter((s) => s.id === repStudent) : all;
  }

  // The daily report: two dates and quick ranges; the weekly and monthly: arrows.
  function periodPickerHtml() {
    const r = rep.data;
    if (rep.mode === "days") {
      return `
        <div class="adm-days-fields">
          <label class="adm-field">
            <span>מתאריך</span>
            <input type="date" id="admDaysFrom" value="${esc(rep.from)}" max="${esc(r.today)}" required />
          </label>
          <label class="adm-field">
            <span>עד תאריך</span>
            <input type="date" id="admDaysTo" value="${esc(rep.to)}" max="${esc(r.today)}" required />
          </label>
          ${studentPickerHtml()}
        </div>
        <div class="adm-days-quick">
          ${DAYS_QUICK.map(([kind, label]) => {
            const [from, to] = quickRange(kind);
            const on = from === rep.from && to === rep.to;
            return `<a class="adm-days-chip${on ? " is-on" : ""}" href="${daysHash(from, to)}"${on ? ` aria-current="true"` : ""}>${label}</a>`;
          }).join("")}
        </div>
        <p class="adm-muted adm-small">אפשר לבחור עד ${r.max} ימים.</p>`;
    }
    const today = todayKey();
    const week = rep.mode === "week";
    const current = week ? weekStart(today) : today.slice(0, 7);
    const prev = week ? addDays(rep.period, -7) : shiftMonth(rep.period, -1);
    const next = week ? addDays(rep.period, 7) : shiftMonth(rep.period, 1);
    const unit = week ? "השבוע" : "החודש";
    const label = rep.period === current ? `${unit} · ${periodLabel()}` : periodLabel();
    return `
      <div class="adm-rep-period">
        <nav class="adm-week" aria-label="${week ? "בחירת שבוע" : "בחירת חודש"}">
          <a class="adm-week-btn adm-week-btn--prev" href="#${rep.mode}/${prev}" aria-label="${unit} הקודם" title="${unit} הקודם">${ICONS.chevron}</a>
          <span class="adm-week-label">${esc(label)}</span>
          ${
            rep.period === current
              ? `<span class="adm-week-btn is-off" aria-hidden="true">${ICONS.chevron}</span>`
              : `<a class="adm-week-btn" href="#${rep.mode}/${next}" aria-label="${unit} הבא" title="${unit} הבא">${ICONS.chevron}</a>`
          }
        </nav>
        ${studentPickerHtml()}
      </div>`;
  }

  function studentPickerHtml() {
    return `
      <label class="adm-field">
        <span>תלמיד</span>
        <select id="admDaysStudent">
          <option value="">כל התלמידים</option>
          ${rep.data.students.map((s) => `<option value="${esc(s.id)}"${s.id === repStudent ? " selected" : ""}>${esc(s.name)}</option>`).join("")}
        </select>
      </label>`;
  }

  function renderReports() {
    const all = rep.data.students;
    const shown = repShown();
    const active = shown.filter((s) => s.days.length);
    const idle = shown.filter((s) => !s.days.length);
    const sums = active.map(studentSummary);
    const total = (key) => sums.reduce((n, sum) => n + sum[key], 0);
    const one = repStudent ? shown[0] : null;
    const title = REPORT_TITLES[rep.mode];
    const view = $("#admDetailView");
    view.innerHTML = `
      <div class="adm-page-head adm-days-title">
        <h2 class="adm-h1">${title}</h2>
      </div>
      <div class="adm-days-print-head">
        <h2 class="adm-h1">${title} · ${esc(one ? one.name : "כל התלמידים")}</h2>
        <p class="adm-muted">${esc(periodLabel())}</p>
      </div>

      <nav class="adm-rep-tabs" aria-label="סוג הדוח">
        ${REPORT_MODES.map(([mode, label]) => `<a class="adm-rep-tab${mode === rep.mode ? " is-on" : ""}" href="#${mode}"${mode === rep.mode ? ` aria-current="page"` : ""}>${label}</a>`).join("")}
      </nav>

      <form class="adm-card adm-days-form" id="admDaysForm" novalidate>
        ${periodPickerHtml()}
      </form>

      ${
        all.length
          ? `
        <div class="adm-file-tools adm-days-tools">
          <button type="button" class="adm-fold-toggle" id="admDaysExcel">
            <span class="adm-fold-icon">${ICONS.download}</span>
            <span>הורדה לאקסל</span>
          </button>
          <button type="button" class="adm-fold-toggle" id="admDaysPrint">
            <span class="adm-fold-icon">${ICONS.print}</span>
            <span>הדפסה / PDF</span>
          </button>
        </div>
        <div class="adm-tiles">
          ${
            one
              ? tile("ימים שתרגל", fmtNum(one.totals.days), rep.mode === "week" ? "מתוך 7" : "")
              : tile("תרגלו", `<span dir="ltr">${active.length}/${shown.length}</span>`, "תלמידים")
          }
          ${tile("שיעורים", fmtNum(total("lessons")))}
          ${tile("סבבי תרגול", fmtNum(total("rounds")))}
          ${tile("זמן תרגול", esc(fmtDuration(total("practiceSec"))))}
        </div>
        ${!one && active.length ? classLinesHtml(shown, active) : ""}
        ${active.length ? `<div class="adm-days-students">${active.map(studentReportHtml).join("")}</div>` : ""}
        ${
          one && idle.length
            ? `<p class="adm-muted adm-report-none">${esc(one.name)} לא תרגל ${esc(periodWords())}.</p>`
            : idle.length
              ? reportCard(
                  `לא תרגלו ${periodWords()}`,
                  idle.length,
                  "",
                  `<ul class="adm-report-chips">${idle.map((s) => `<li class="adm-report-chip">${studentLinkHtml(s)}</li>`).join("")}</ul>`,
                  true
                )
              : ""
        }`
          : `<p class="adm-muted adm-report-none">עוד אין תלמידים ברשימה. הוסיפו תלמידים, והדוח יתמלא כשיתרגלו.</p>`
      }`;

    if (rep.mode === "days") {
      const go = () => {
        const from = $("#admDaysFrom").value;
        const to = $("#admDaysTo").value;
        if (/^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to)) location.hash = daysHash(from, to);
      };
      $("#admDaysFrom").addEventListener("change", go);
      $("#admDaysTo").addEventListener("change", go);
    }
    $("#admDaysForm").addEventListener("submit", (e) => e.preventDefault());
    $("#admDaysStudent").addEventListener("change", (e) => {
      repStudent = e.target.value;
      renderReports();
      $("#admDaysStudent").focus();
    });
    $("#admDaysExcel")?.addEventListener("click", downloadReport);
    $("#admDaysPrint")?.addEventListener("click", printReport);
  }

  function reportFileName() {
    const one = repStudent ? repShown()[0] : null;
    const when = rep.mode === "month" ? rep.period : `${rep.from} עד ${rep.to}`;
    return `${REPORT_TITLES[rep.mode]} ${one ? `${one.name} ` : ""}${when}`.replace(/[\\/:*?"<>|]+/g, "-");
  }

  // A value Excel shows as written: quoted when needed, and never read as a
  // formula (a name that starts with "=").
  function csvCell(value) {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  // The daily report: a row per day's entry. The weekly and monthly: a row
  // per student. A student who didn't practice gets a row too.
  function reportRows() {
    if (rep.mode !== "days") {
      const rows = [["תלמיד", "ימי תרגול", "שיעורים", "סבבי תרגול", "משחקים", "זמן תרגול (דקות)", "ציון ממוצע", "נושאים", "הצליח במיוחד", "כדאי לחזור על"]];
      // "; " between topics, since a topic's name can have commas.
      const scores = (list) => list.map((t) => `${t.title} (${t.average}%)`).join("; ");
      repShown().forEach((s) => {
        const sum = studentSummary(s);
        rows.push([
          s.name,
          sum.days,
          sum.lessons,
          sum.rounds,
          sum.games,
          Math.round(sum.practiceSec / 60),
          sum.average ?? "",
          sum.topics.filter((t) => t.id).map((t) => t.title).join("; "),
          scores(sum.strong),
          scores(sum.weak),
        ]);
      });
      return rows;
    }
    const rows = [["תאריך", "יום", "תלמיד", "סוג", "נושא", "פעילות", "סבבים", "ציון", "אחוז", "זמן תרגול (דקות)"]];
    repShown().forEach((s) => {
      if (!s.days.length) {
        rows.push(["", "", s.name, "לא תרגל בימים האלה", "", "", "", "", "", ""]);
        return;
      }
      s.days.forEach((d) => {
        const weekday = parseDay(d.day).toLocaleDateString("he-IL", { weekday: "long" });
        d.entries.forEach((e) => {
          const scored = e.kind === "exercise" && e.total != null;
          rows.push([
            d.day,
            weekday,
            s.name,
            entryKind(e),
            entryTopic(e),
            entryTitle(e),
            e.rounds,
            scored ? `${e.score} מתוך ${e.total}` : e.kind === "game" && e.score ? `ניקוד ${e.score}` : "",
            scored ? pct(e.score, e.total) : "",
            e.kind === "exercise" ? Math.round((e.practiceSec || 0) / 60) : "",
          ]);
        });
      });
    });
    return rows;
  }

  function downloadReport() {
    // The BOM lets Excel read the Hebrew as UTF-8.
    const csv = `﻿${reportRows().map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${reportFileName()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // The browser's print window, where "שמירה כ-PDF" saves it too. The page's
  // title becomes the PDF's file name.
  function printReport() {
    const title = document.title;
    document.title = reportFileName();
    window.addEventListener("afterprint", () => (document.title = title), { once: true });
    window.print();
  }

  /* ── Routing ── */

  function route() {
    infoDialog.close(false);
    library.close(false);
    tasksDialog.close(false);
    linkDialog.close(false);
    detailsDialog.close(false);
    setTopTitle("");
    if (!account) {
      showGate(gateError);
      gateError = "";
      return;
    }
    const id = decodeURIComponent(location.hash.replace(/^#/, ""));
    const week = id.match(/^report(?:\/(\d{4}-\d{2}-\d{2}))?$/);
    const days = id.match(/^days(?:\/(\d{4}-\d{2}-\d{2})\/(\d{4}-\d{2}-\d{2}))?$/);
    const period = id.match(/^(week|month)(?:\/(\d{4}-\d{2}(?:-\d{2})?))?$/);
    if (week) loadReport(week[1]);
    else if (days) loadReports("days", days[1], days[2]);
    else if (period) loadReports(period[1], period[2]);
    else if (id === "class") loadClass();
    else if (id === "activity") loadClass("admActSection");
    else if (/\/map$/.test(id)) loadStudent(id.slice(0, -4), true);
    else if (id) loadStudent(id);
    else loadList();
    window.scrollTo({ top: 0 });
  }

  async function init() {
    window.addEventListener("hashchange", route);
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawTrend, 150);
    });

    // Firebase remembers the sign-in on this device, so a returning teacher
    // lands straight on their files; until it answers, just show loading.
    showOnly("admListView");
    $("#admListView").innerHTML = loadingHtml("טוען…");
    // The lessons load in the background while the fox shows, so the
    // library opens at once later (user's ask, 2026-12-23).
    setTimeout(loadLessons, 0);
    const ready = await window.FirebaseApp?.ready;
    if (!ready) {
      showGate("ההתחברות עדיין לא מוגדרת באתר (חסרות הגדרות Firebase)");
      return;
    }
    // The reset email in Hebrew.
    FirebaseApp.auth.languageCode = "he";
    $("#admGoogleBtn").disabled = false;
    $("#admGoogleBtn").addEventListener("click", signIn);
    $("#admLoginSubmit").disabled = false;
    $("#admEmailLogin").addEventListener("submit", emailSignIn);
    $("#admLoginMode").addEventListener("click", () => {
      showGate();
      setEmailMode(emailMode === "signup" ? "signin" : "signup");
    });
    $("#admLoginForgot").addEventListener("click", resetPassword);
    // The header's "חזרה" goes to the previous page; opened straight from a
    // link (no history), it falls back to the site.
    $("#admBack").addEventListener("click", (e) => {
      if (history.length > 1) {
        e.preventDefault();
        history.back();
      }
    });
    $("#admSignOut").addEventListener("click", () => {
      setAccountMenu(false);
      FirebaseApp.auth.signOut();
    });
    $("#admAccountToggle").addEventListener("click", () => {
      setAccountMenu($("#admAccountMenu").classList.contains("hidden"));
    });
    document.addEventListener("click", (e) => {
      if (!$("#admAccount").contains(e.target)) setAccountMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setAccountMenu(false);
    });

    FirebaseApp.auth.onAuthStateChanged((user) => {
      account = user
        ? { name: user.displayName || user.email?.split("@")[0] || "מורה", email: user.email || "", photoURL: user.photoURL || "" }
        : null;
      // A different teacher may sign in next on this device — drop the last one's files.
      students = [];
      current = null;
      renderAccount();
      route();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
