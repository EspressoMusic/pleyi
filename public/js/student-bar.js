/* The bar of squares glued to the bottom of a student's own page (/s/<key>):
   for now three — "תרגול" on the right (#board: "במה אני חזק?" and the
   leaderboard from there; a trophy until 2026-12-24, the library before
   2026-12-09), the student's own area in the middle (a
   round button raised above the bar: the homework, and the class from
   there) and the map on the left. ALL_TABS brings back the daily challenge
   and the prizes.
   student-portal.js draws it there. The library pages draw it too when the
   student opened them from their page (?from=student — a homework lesson),
   so the student's own area stays at the bottom: the lesson library
   (ready-lessons.js) and the English area (english-learning.js).
   Styles: css/student-bar.css. */

window.StudentBar = (() => {
  // The squares' own pictures: colored in, with an ink outline.
  const ICONS = {
    flame: `<svg viewBox="0 0 48 48" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="#ff4d3d" d="M24 44c8.2 0 14-5.6 14-13.6 0-7.2-4.6-12-8.2-16.4-.8 4-2.8 6.6-5.2 7.6.6-6.2-2-12.6-7.6-16.6.2 6.4-3.2 10.8-6.4 14.8C8.4 23 10 27.2 10 30.4 10 38.4 15.8 44 24 44Z"/><path fill="#ffd84d" d="M24 44c-3.4 0-6-2.6-6-6 0-3.6 2.8-6 4.4-8.6 1 2 2.6 3.2 4 3.6.8-2 .6-4 0-6 2.8 2.2 5.6 5.6 5.6 9.8 0 4.2-3.2 7.2-8 7.2Z"/></svg>`,
    // The bar's three (map, home, trophy) are drawn as the map's own
    // drawings (progress-road.js DECO, the user's ask 2026-12-11): no ink,
    // flat colour, a dark shade side on the right, a light touch on the
    // left and a soft shadow on the ground.
    map: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="44.8" rx="19" ry="2.3" fill="#000" opacity=".13"/><path fill="#ffe08a" d="M5 12.5 17 8v31L5 43.5Z"/><path fill="#ffe08a" d="M17 8l14 4.5v31L17 39Z"/><path fill="#000" opacity=".14" d="M17 8l14 4.5v31L17 39Z"/><path fill="#ffe08a" d="M31 12.5 43 8v31l-12 4.5Z"/><path fill="#5cc26a" d="M7.5 18.5c2.5-2.6 6-2.4 7.5-.4v5.6c-2.6 1.4-5.4 1-7.5-.4Z"/><path fill="#000" opacity=".14" d="M11.6 16.6c1.5 0 2.6.6 3.4 1.5v5.6c-1.1.6-2.3.9-3.4.9Z"/><path fill="#6fcaf2" d="M33 37.5c2-1.8 5.4-1.8 8 0V40l-8 3Z"/><path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round" d="M7.2 28v10"/><path fill="none" stroke="#ff4d3d" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 4.5" d="M9 35c3-4 6-2 9-6s6-5 9-3"/><ellipse cx="34" cy="31.4" rx="4" ry="1.3" fill="#000" opacity=".16"/><path fill="#ff4d3d" d="M34 31s-6.5-6.4-6.5-11a6.5 6.5 0 0 1 13 0c0 4.6-6.5 11-6.5 11Z"/><path fill="#000" opacity=".18" d="M34 13.5a6.5 6.5 0 0 1 6.5 6.5c0 4.6-6.5 11-6.5 11Z"/><circle cx="34" cy="20" r="2.5" fill="#fff"/><path fill="#fff" opacity=".45" d="M29.4 18.6q.6-2.8 3.4-3.6-1.6 1.6-1.9 3.9Z"/></svg>`,
    ribbon: `<svg viewBox="0 0 48 48" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="#4d9dff" d="M17 27 12 43l6.5-2.5L22 46l4-15Z"/><path fill="#ff5a5a" d="M31 27l5 16-6.5-2.5L26 46l-4-15Z"/><circle cx="24" cy="19" r="13" fill="#ffd23f"/><path fill="#ff9f1c" stroke-width="2" d="M24 12l1.76 4.57 4.9.27-3.81 3.09 1.26 4.73L24 22l-4.11 2.66 1.26-4.73-3.81-3.09 4.9-.27Z"/></svg>`,
    // A golden cup with a star on a wooden base: the class leaderboard.
    trophy: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="44.6" rx="15" ry="2.3" fill="#000" opacity=".13"/><path fill="none" stroke="#ffc93c" stroke-width="3.4" stroke-linecap="round" d="M14.5 10.5H9.5v4a9 9 0 0 0 7.5 8.8M33.5 10.5h5v4a9 9 0 0 1-7.5 8.8"/><path fill="none" stroke="#000" stroke-opacity=".18" stroke-width="3.4" stroke-linecap="round" d="M33.5 10.5h5v4a9 9 0 0 1-7.5 8.8"/><path fill="#f5a623" d="M21 29h6l1.4 8.5h-8.8Z"/><path fill="#000" opacity=".18" d="M24 29h3l1.4 8.5H24Z"/><path fill="#ffd23f" d="M13.5 6h21v13a10.5 10.5 0 0 1-21 0Z"/><rect x="11.5" y="4" width="25" height="5" rx="2.5" fill="#ffc93c"/><path fill="#000" opacity=".16" d="M24 4h10a2.5 2.5 0 0 1 0 5h-10zM24 9h10.5v10A10.5 10.5 0 0 1 24 29.5Z"/><path fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round" d="M17 12.5q-.4 7 3 11.5"/><path fill="#ff5a4d" d="M24 10.5l1.76 4.57 4.9.27-3.81 3.09 1.26 4.73L24 20.5l-4.11 2.66 1.26-4.73-3.81-3.09 4.9-.27Z"/><path fill="#000" opacity=".16" d="M24 10.5l1.76 4.57 4.9.27-3.81 3.09 1.26 4.73L24 20.5Z"/><rect x="12" y="37" width="24" height="6.5" rx="2" fill="#c98a4b"/><path fill="#000" opacity=".2" d="M24 37h10a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2H24Z"/><path fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round" d="M14.8 39.2h6"/></svg>`,
    // A target with an arrow in its middle: "תרגול" — the square that opens
    // #board ("במה אני חזק?" / "כדאי לתרגל"; in place of the trophy, the
    // user's ask 2026-12-24 — the leaderboard opens from that page). Not a
    // clipboard: the tasks sticker already has one.
    practice: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="22" cy="44.8" rx="16" ry="2.3" fill="#000" opacity=".13"/><path fill="none" stroke="#a0764c" stroke-width="3.2" stroke-linecap="round" d="M14 38l-3 6M30 38l3 6"/><circle cx="22" cy="25" r="17" fill="#ff5a4d"/><circle cx="22" cy="25" r="12.5" fill="#fff3c4"/><circle cx="22" cy="25" r="8" fill="#ff5a4d"/><circle cx="22" cy="25" r="3.6" fill="#fff3c4"/><path fill="#000" opacity=".16" d="M22 8a17 17 0 0 1 0 34Z"/><path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round" d="M8.6 21.5a14 14 0 0 1 5.4-8.4"/><path fill="none" stroke="#7a5534" stroke-width="2.6" stroke-linecap="round" d="M22 25 39.5 8.5"/><path fill="#4d9dff" d="M35.5 12.5 38 5.5 44.5 3.5 42.5 10Z"/><path fill="#000" opacity=".2" d="M35.5 12.5 44.5 3.5 42.5 10Z"/><circle cx="22" cy="25" r="1.6" fill="#7a5534"/></svg>`,
    library: `<svg viewBox="0 0 48 48" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="8" width="9" height="32" rx="2" fill="#ff6b6b"/><rect x="17" y="13" width="9" height="27" rx="2" fill="#4d9dff"/><rect x="33" y="13" width="9" height="27" rx="2" fill="#3ccf91" transform="rotate(-14 33 40)"/><path fill="none" d="M6 15h9M6 33h9M17 20h9M3 41.5h42"/></svg>`,
    // A house with a red roof: the student's own area, in the bar's middle.
    // Its black line is drawn in (a round-cornered stroke behind it), not the
    // bar's four shadows, which left spikes on the roof's sharp corners.
    home: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="44.2" rx="18" ry="2.4" fill="#000" opacity=".13"/><g fill="#000" stroke="#000" stroke-width="4.6" stroke-linejoin="round"><path d="M31 9h5v11h-5Z"/><path d="M10 23h28v20H10Z"/><path d="M4.5 26 24 7.5 43.5 26Z"/></g><rect x="31" y="9" width="5" height="11" fill="#a0764c"/><path fill="#000" opacity=".2" d="M33.5 9H36v11h-2.5Z"/><path fill="#ffe9a8" d="M10 23h28v20H10Z"/><path fill="#000" opacity=".12" d="M24 23h14v20H24Z"/><path fill="#000" opacity=".15" d="M10 24.5h28v3H10Z"/><path fill="#ff5a4d" d="M4.5 26 24 7.5 43.5 26Z"/><path fill="#000" opacity=".18" d="M24 7.5 43.5 26H24Z"/><path fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round" d="M9.5 22.4 19.5 13"/><circle cx="24" cy="18.6" r="2.8" fill="#a9dcf2"/><path fill="#4d9dff" d="M19 43V33a5 5 0 0 1 10 0v10Z"/><path fill="#000" opacity=".18" d="M24 28a5 5 0 0 1 5 5v10h-5Z"/><circle cx="26.3" cy="37.4" r="1" fill="#fff" opacity=".85"/><path fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round" d="M13 31v8"/></svg>`,
    // A green board with chalk writing on a wooden stand: the class.
    board: `<svg viewBox="0 0 48 48" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path fill="none" d="M15 36l-4 9M33 36l4 9"/><rect x="4" y="7" width="40" height="29" rx="3" fill="#c98a4b"/><rect x="8" y="11" width="32" height="21" rx="1.5" fill="#2fae6e"/><path fill="none" stroke="#fff" stroke-width="2.6" d="M13 18h14M13 24h9"/><path fill="none" stroke="#ffd84d" stroke-width="2.6" d="m29 25 3 3 5-7"/></svg>`,
  };

  // false for now: the bar has only the leaderboard, the student's own area
  // and the map; the daily challenge and the prizes are hidden (their #hash
  // opens the student's own area — student-portal.js).
  const ALL_TABS = false;

  const CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>`;

  // What this device already showed the student — the same keys as
  // student-portal.js, which marks them seen.
  const STICKERS_SEEN_KEY = "pleyi-stickers-seen";
  const CLASS_SEEN_KEY = "pleyi-class-seen";

  // The library (off the bar since 2026-12-09; an old #library link still
  // goes there). A student who practiced no school subject
  // (lib/english-map.js `subjects`) learns English only, and goes straight
  // to the English area; the others get the site's lesson library.
  function libraryUrl(student) {
    return (student?.subjects || []).length ? "/services/ready-lessons?from=student" : "/services/english?from=student";
  }

  // `tab`: the square that's open, pressed in; tapped again it leads back to
  // the tasks. `home`: "" on the student's own page, where the squares are
  // #hash links, or "/s/<key>" on another page. `fresh`: a dot on the prizes
  // while a new sticker or certificate waits there. `classDot`: null with no
  // class; true while new updates wait.
  function html({ student, tab, home = "", fresh = false, classDot = null }) {
    const daily = student?.daily;
    const dot = `<i class="stu-top-dot" aria-hidden="true"></i>`;
    const link = (id, icon, label, extra = "", check = "", href = `${home}#${id}`, news = "יש פרס חדש") =>
      `<a class="stu-top-item${tab === id ? " is-on" : ""}" href="${tab === id ? `${home}#tasks` : href}" aria-label="${label}${extra ? ` — ${news}` : ""}${check ? " — עשית היום" : ""}"${tab === id ? ' aria-current="page"' : ""}>
        <span class="stu-daily-tile stu-${id}-tile">${icon}${extra}${check}</span>
        <span class="stu-top-label" aria-hidden="true">${label}</span>
      </a>`;
    const check = daily?.doneToday ? `<i class="stu-daily-tile-check" aria-hidden="true">${CHECK}</i>` : "";
    // The middle: the student's own area — the homework, and the class
    // (#class) is reached from there. Pressed in on both; a dot while a new
    // update from the teacher waits in the class.
    const mine = tab === "tasks" || tab === "class";
    const area = `<a class="stu-top-item stu-home-item${mine ? " is-on" : ""}" href="${home}#tasks" aria-label="האזור האישי${classDot ? " — יש עדכון חדש מהמורה" : ""}"${mine ? ' aria-current="page"' : ""}>
        <span class="stu-daily-tile stu-home-tile">${ICONS.home}${classDot ? dot : ""}</span>
        <span class="stu-top-label" aria-hidden="true">האזור האישי</span>
      </a>`;
    // For now three squares: the leaderboard on the right, the student's own
    // area in the middle, the map on the left (ALL_TABS brings back the
    // daily challenge and the prizes).
    if (!ALL_TABS) {
      return `
      <nav class="stu-side-tiles" aria-label="העמוד שלי">
        ${link("board", ICONS.practice, "תרגול")}
        ${area}
        ${link("map", ICONS.map, "המפה")}
      </nav>`;
    }
    return `
      <nav class="stu-side-tiles" aria-label="העמוד שלי">
        ${daily ? link("daily", ICONS.flame, "אתגר יומי", "", check) : ""}
        ${link("map", ICONS.map, "המפה")}
        ${area}
        ${link("prizes", ICONS.ribbon, "הפרסים", fresh ? dot : "")}
        ${link("board", ICONS.trophy, "טבלת השיאים")}
      </nav>`;
  }

  function seen(storageKey, key) {
    try {
      return (JSON.parse(localStorage.getItem(storageKey)) || {})[key];
    } catch {
      return undefined;
    }
  }

  // The dots, for a page other than the student's own. Nothing counts as new
  // before the student's page first showed it.
  function dots(student, key) {
    const stickers = seen(STICKERS_SEEN_KEY, key);
    const newSticker = !!stickers && (student.stickers || []).some((s) => s.earned && !stickers.includes(s.id));
    const newCert = (window.StudentProgress?.newCertificates(student) || []).length > 0;
    const classes = student.classes || [];
    const classSeen = seen(CLASS_SEEN_KEY, key) || "";
    const newPost = classes.some((c) => (c.posts || []).some((p) => p.at > classSeen));
    return { fresh: newSticker || newCert, classDot: classes.length ? newPost : null };
  }

  // On a library page: the bar at the bottom, no square pressed in. Only
  // for a student who came through their own link (StudentProgress).
  async function mount() {
    const progress = window.StudentProgress;
    const student = progress?.fromLink() ? await progress.profile() : null;
    const key = progress?.key();
    document.querySelector("body > .stu-side-tiles")?.remove();
    document.documentElement.classList.toggle("has-stu-bar", !!(student && key));
    if (!student || !key) return;
    const { fresh, classDot } = dots(student, key);
    document.body.insertAdjacentHTML("beforeend", html({ student, tab: "", home: `/s/${encodeURIComponent(key)}`, fresh, classDot }));
  }

  return { ICONS, ALL_TABS, html, libraryUrl, mount };
})();
