/* The pictures on the exercise stickers: the topic page's practice
   (english-learning.js stickerCard) and the tasks on the student's page
   (student-portal.js homeworkCard). Drawn like the student bar's map, house
   and trophy (student-bar.js, the map's own drawings in progress-road.js —
   the user's ask, 2026-12-16): no ink outline, flat colour, a dark shade on
   the right half, a light touch on the left and a soft shadow on the
   ground. No gradients. */
window.ExerciseStickers = (() => {
  const svg = (body) => `<svg class="xs-anim" viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
  // A part of the picture that moves (the user's ask, 2026-12-16: a light
  // animation for the icons' parts). The moves are in STYLE below.
  const part = (cls, body) => `<g class="${cls}">${body}</g>`;
  // A check that draws itself once, when the sticker shows.
  const draw = (d, color = "#fff", width = 3) =>
    `<path class="xs-draw" pathLength="1" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const dot = (cx, cy, r = 1.9) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>`;
  const ground = (rx = 18, cx = 24, cy = 44.5) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="2.3" fill="#000" opacity=".13"/>`;
  const shade = (d, o = 0.16) => `<path fill="#000" opacity="${o}" d="${d}"/>`;
  const light = (d) => `<path fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round" d="${d}"/>`;
  const line = (d, color = "#fff", width = 3) =>
    `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

  const ICONS = {
    // Three answers, the middle one picked: green with a check.
    choice: svg(
      ground(18) +
        `<rect x="6" y="5" width="36" height="9" rx="4.5" fill="#ffe08a"/>` +
        shade("M24 5h13.5a4.5 4.5 0 0 1 0 9H24Z", 0.12) +
        part(
          "xs-pop",
          `<rect x="6" y="17.5" width="36" height="10.5" rx="5.25" fill="#5cc26a"/>` +
            shade("M24 17.5h12.75a5.25 5.25 0 0 1 0 10.5H24Z") +
            draw("m12.5 22.8 2.8 2.8 5.4-5.8", "#fff", 3)
        ) +
        `<rect x="6" y="31.5" width="36" height="9" rx="4.5" fill="#ffe08a"/>` +
        shade("M24 31.5h13.5a4.5 4.5 0 0 1 0 9H24Z", 0.12) +
        light("M10.5 8.4h6M10.5 34.9h6")
    ),
    // A green check and a red cross.
    truefalse: svg(
      ground(20, 24, 41.5) +
        part(
          "xs-hop",
          `<circle cx="13.5" cy="24" r="10.5" fill="#5cc26a"/>` +
            shade("M13.5 13.5a10.5 10.5 0 0 1 0 21Z") +
            line("m8.8 24.2 3.3 3.3 6-6.6", "#fff", 3.2) +
            light("M6.2 21.5q.6-3.2 3.2-5.2")
        ) +
        part(
          "xs-hop xs-d2",
          `<circle cx="34.5" cy="24" r="10.5" fill="#ff5a4d"/>` +
            shade("M34.5 13.5a10.5 10.5 0 0 1 0 21Z") +
            line("m30.2 19.7 8.6 8.6M38.8 19.7l-8.6 8.6", "#fff", 3.2) +
            light("M27.2 21.5q.6-3.2 3.2-5.2")
        )
    ),
    // Three blocks going up like steps, with one, two and three dots.
    order: svg(
      ground(19) +
        part(
          "xs-hop",
          `<rect x="5" y="30" width="12" height="13" rx="2.5" fill="#ff5a4d"/>` +
            shade("M11 30h3.5a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5H11Z") +
            dot(11, 36.5) +
            light("M8 33v6")
        ) +
        part(
          "xs-hop xs-d2",
          `<rect x="18" y="20" width="12" height="23" rx="2.5" fill="#ffd23f"/>` +
            shade("M24 20h3.5a2.5 2.5 0 0 1 2.5 2.5v18a2.5 2.5 0 0 1-2.5 2.5H24Z") +
            dot(24, 26) +
            dot(24, 32) +
            light("M21 23v15")
        ) +
        part(
          "xs-hop xs-d3",
          `<rect x="31" y="10" width="12" height="33" rx="2.5" fill="#4d9dff"/>` +
            shade("M37 10h3.5a2.5 2.5 0 0 1 2.5 2.5v28a2.5 2.5 0 0 1-2.5 2.5H37Z") +
            dot(37, 16) +
            dot(37, 22) +
            dot(37, 28) +
            light("M34 13v24")
        )
    ),
    // Two puzzle pieces fitted together.
    match: svg(
      ground(19, 24, 43.5) +
        `<rect x="23" y="9" width="20" height="30" rx="3.5" fill="#ffd23f"/>` +
        shade("M33 9h6.5A3.5 3.5 0 0 1 43 12.5v23a3.5 3.5 0 0 1-3.5 3.5H33Z") +
        part(
          "xs-slide",
          `<path fill="#4d9dff" d="M8.5 9H25v10.2a4.8 4.8 0 1 1 0 9.6V39H8.5A3.5 3.5 0 0 1 5 35.5v-23A3.5 3.5 0 0 1 8.5 9Z"/>` +
            shade("M17 9h8v10.2a4.8 4.8 0 1 1 0 9.6V39h-8Z") +
            light("M8.8 14v12")
        )
    ),
    // A framed picture: sky, sun and a green hill.
    picture: svg(
      ground(19) +
        `<rect x="4" y="7" width="40" height="34" rx="3.5" fill="#c98a4b"/>` +
        `<rect x="8" y="11" width="32" height="26" rx="1.5" fill="#8fd3f5"/>` +
        part("xs-float", `<circle cx="31.5" cy="18.5" r="4" fill="#ffd23f"/>`) +
        `<path fill="#5cc26a" d="M8 37v-7.5l8-7.5 7.5 6.5 5-4L40 33.5V37Z"/>` +
        shade("M24 7h16.5A3.5 3.5 0 0 1 44 10.5v27a3.5 3.5 0 0 1-3.5 3.5H24Z", 0.14) +
        light("M6 13v12")
    ),
    // A speaker with two sound waves.
    listen: svg(
      ground(16, 22, 43.6) +
        `<path fill="#4d9dff" d="M5 17h8l10-8.5v31L13 31H5a2 2 0 0 1-2-2V19a2 2 0 0 1 2-2Z"/>` +
        shade("M13 17l10-8.5v31L13 31Z", 0.18) +
        part("xs-wave", line("M29 18.5a8 8 0 0 1 0 11", "#ff9f1c", 3.4)) +
        part("xs-wave xs-d2", line("M34.5 13a15.5 15.5 0 0 1 0 22", "#ff9f1c", 3.4)) +
        light("M6 20.5v7")
    ),
    // An open book on its red cover.
    reading: svg(
      ground(20, 24, 43.4) +
        part(
          "xs-breathe",
          `<path fill="#ff5a4d" d="M3 13.5V39q10.5-3 21 1 10.5-4 21-1V13.5Z"/>` +
            shade("M24 13.5h21V39q-10.5-3-21 1Z", 0.18) +
            `<path fill="#fff6dc" d="M5.5 10.5q9.5-2.5 18.5 2V37q-9-4-18.5-2Z"/>` +
            `<path fill="#fff6dc" d="M42.5 10.5q-9.5-2.5-18.5 2V37q9-4 18.5-2Z"/>` +
            shade("M42.5 10.5q-9.5-2.5-18.5 2V37q9-4 18.5-2Z", 0.1) +
            line("M9 17q6-1.2 11 1M9 22.5q6-1.2 11 1M9 28q6-1.2 11 1M28 18q5-2 11-1M28 23.5q5-2 11-1M28 29q5-2 11-1", "#c9b48a", 1.8)
        )
    ),
    // Two toy blocks: a red A and a white b.
    letters: svg(
      ground(20, 24, 44) +
        part(
          "xs-hop",
          `<rect x="3" y="14" width="20" height="27" rx="3.5" fill="#ffd23f"/>` +
            shade("M13 14h6.5A3.5 3.5 0 0 1 23 17.5v20a3.5 3.5 0 0 1-3.5 3.5H13Z") +
            line("m8 35 5-15 5 15M10 30h6", "#e03131", 3.2) +
            light("M6 17.5v8")
        ) +
        part(
          "xs-hop xs-d2",
          `<rect x="25" y="9" width="20" height="32" rx="3.5" fill="#4d9dff"/>` +
            shade("M35 9h6.5A3.5 3.5 0 0 1 45 12.5v25a3.5 3.5 0 0 1-3.5 3.5H35Z") +
            line("M31 15v19", "#fff", 3.2) +
            `<circle cx="35.4" cy="29.2" r="4.6" fill="none" stroke="#fff" stroke-width="3.2"/>` +
            light("M28 12.5v8")
        )
    ),
    // A magnifying glass over a red cross: find the mistake.
    "find-error": svg(
      ground(17) +
        part(
          "xs-search",
          line("m29.5 29.5 10.5 10.5", "#a0764c", 6) +
            `<circle cx="20" cy="20" r="14" fill="#ffd23f"/>` +
            `<circle cx="20" cy="20" r="10" fill="#bfe6f7"/>` +
            shade("M20 6a14 14 0 0 1 0 28Z", 0.14) +
            line("m16 16 8 8M24 16l-8 8", "#ff5a4d", 3) +
            light("M13 15q1.4-3.4 4.6-4.4")
        )
    ),
    // A speech bubble with two lines and a green check: the right sentence.
    "sentence-choice": svg(
      ground(17) +
        `<path fill="#4d9dff" d="M8 6h32a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H22l-8 8v-8H8a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z"/>` +
        shade("M24 6h16a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H24Z") +
        line("M11 14h17M11 22h11", "#fff", 3) +
        part(
          "xs-pop",
          `<circle cx="36" cy="33" r="8" fill="#5cc26a"/>` +
            shade("M36 25a8 8 0 0 1 0 16Z") +
            draw("m32.5 33.2 2.5 2.5 4.6-5.1", "#fff", 2.8)
        )
    ),
    // Two speech bubbles: א and A.
    translate: svg(
      ground(17, 24, 45) +
        part(
          "xs-hop",
          `<path fill="#ffd23f" d="M7 4h18a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H14l-6 5.5V24H7a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z"/>` +
            shade("M16 4h9a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-9Z", 0.12) +
            `<text x="16" y="19.2" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#c2410c">א</text>`
        ) +
        part(
          "xs-hop xs-d2",
          `<path fill="#4d9dff" d="M23 18h18a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-1v5.5L34 38H23a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4Z"/>` +
            shade("M32 18h9a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-1v5.5L34 38h-2Z") +
            `<text x="32" y="33.2" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#fff">A</text>`
        )
    ),
    // A red microphone on its stand.
    speak: svg(
      ground(12, 24, 44.6) +
        part(
          "xs-sway",
          line("M12 22a12 12 0 0 0 24 0M24 34v8M17 42.5h14", "#8a96a3", 3.4) +
            `<rect x="16" y="4" width="16" height="25" rx="8" fill="#ff5a4d"/>` +
            shade("M24 4a8 8 0 0 1 8 8v9a8 8 0 0 1-8 8Z", 0.18) +
            light("M19.6 10v7")
        )
    ),
    // Two speech bubbles, one answering the other: a conversation
    // (english-chat.js).
    chat: svg(
      ground(19, 24, 45) +
        `<path fill="#5cc26a" d="M22 5h18a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-2v5.5L32.5 24H22a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z"/>` +
        shade("M31 5h9a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-2v5.5L32.5 24H31Z") +
        `<path fill="#4d9dff" d="M8 17h18a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4H15.5L10 41.5V36H8a4 4 0 0 1-4-4V21a4 4 0 0 1 4-4Z"/>` +
        shade("M17 17h9a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-9Z") +
        part("xs-dot", dot(11, 26.5, 2)) +
        part("xs-dot xs-d2", dot(17, 26.5, 2)) +
        part("xs-dot xs-d3", dot(23, 26.5, 2)) +
        light("M7 20.5v6")
    ),
    // A yellow pencil: writing, and any other exercise.
    pencil: svg(
      ground(16, 22, 44.6) +
        `<g class="xs-write"><g transform="rotate(40 24 24)">` +
        `<rect x="19" y="11" width="10" height="22" fill="#ffd23f"/>` +
        `<path fill="#ff8fab" d="M21 3h6a2 2 0 0 1 2 2v4H19V5a2 2 0 0 1 2-2Z"/>` +
        `<rect x="19" y="8.5" width="10" height="3" fill="#c0c7cf"/>` +
        `<path fill="#f3c98b" d="M19 33h10l-5 9Z"/>` +
        `<path fill="#3d4548" d="M22.3 38.9h3.4L24 42Z"/>` +
        shade("M24 3h3a2 2 0 0 1 2 2v28l-5 9Z") +
        light("M21.4 14v15") +
        `</g></g>`
    ),
    // A green board on a wooden stand: a lesson.
    lesson: svg(
      ground(18, 24, 44.6) +
        line("M15 33l-4 10M33 33l4 10", "#a0764c", 3.4) +
        `<rect x="4" y="6" width="40" height="29" rx="3" fill="#c98a4b"/>` +
        `<rect x="7.5" y="9.5" width="33" height="22" rx="1.5" fill="#2fae6e"/>` +
        shade("M24 6h17a3 3 0 0 1 3 3v23a3 3 0 0 1-3 3H24Z") +
        line("M12 16h13M12 22.5h8", "#fff", 2.6) +
        part("xs-pop", draw("m28 22 3 3 5.5-7", "#ffd23f", 2.6))
    ),
    // Two notebooks, one on the other, with a check: a lesson's practice.
    set: svg(
      ground(17, 24, 44.6) +
        `<rect x="12" y="4" width="28" height="32" rx="3" fill="#4d9dff"/>` +
        shade("M26 4h11a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H26Z", 0.18) +
        `<rect x="7" y="10" width="28" height="32" rx="3" fill="#ffd23f"/>` +
        shade("M21 10h11a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H21Z", 0.14) +
        `<path fill="#ff9f1c" d="M10 10h3v32h-3a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3Z"/>` +
        part("xs-pop", draw("m17 26.5 4 4 8-9", "#fff", 3.2))
    ),
    // Two players, blue and red, with a yellow lightning between them: the
    // duel (english-duel.js; the user's ask, 2026-12-24 — a colourful icon).
    duel: svg(
      ground(21, 24, 44.6) +
        part(
          "xs-hop",
          `<circle cx="10.5" cy="15" r="6" fill="#4d9dff"/>` +
            shade("M10.5 9a6 6 0 0 1 0 12Z") +
            `<path fill="#4d9dff" d="M1.5 43v-8a9 9 0 0 1 18 0v8Z"/>` +
            shade("M10.5 26a9 9 0 0 1 9 9v8h-9Z") +
            light("M5 33.5q.6-2.6 2.6-3.8")
        ) +
        part(
          "xs-hop xs-d2",
          `<circle cx="37.5" cy="15" r="6" fill="#ff5a4d"/>` +
            shade("M37.5 9a6 6 0 0 1 0 12Z") +
            `<path fill="#ff5a4d" d="M28.5 43v-8a9 9 0 0 1 18 0v8Z"/>` +
            shade("M37.5 26a9 9 0 0 1 9 9v8h-9Z") +
            light("M32 33.5q.6-2.6 2.6-3.8")
        ) +
        part(
          "xs-pop xs-d3",
          `<path fill="#ffd23f" d="M24 3 18 24h6l-3 19 10-24h-6l6-16Z"/>` +
            shade("M27.5 3H31l-6 16h6L21 43l3-19Z", 0.1)
        )
    ),
  };

  // Every kind an exercise or a task can be, to its picture.
  const SAME = {
    "pick-picture": "picture",
    "word-hunt": "reading",
    "mini-read": "reading",
    drill: "letters",
    dictation: "listen",
    write: "pencil",
    exercise: "pencil",
  };

  // The moves: a short move, then a rest, every 4 seconds. Each sticker
  // starts at its own moment (--xs-d) so they don't all move together.
  const STYLE = `
.xs-anim g[class] { transform-box: fill-box; }
.xs-anim .xs-hop { transform-origin: 50% 100%; animation: xs-hop 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-pop { transform-origin: 50% 50%; animation: xs-pop 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-slide { animation: xs-slide 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-float { animation: xs-float 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-breathe { transform-origin: 50% 100%; animation: xs-breathe 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-wave { animation: xs-wave 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-search { transform-origin: 50% 50%; animation: xs-search 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-sway { transform-origin: 50% 100%; animation: xs-sway 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-dot { animation: xs-dot 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-write { transform-origin: 25% 90%; animation: xs-write 4s ease-in-out var(--xs-d, 0s) infinite; }
.xs-anim .xs-d2 { animation-delay: calc(var(--xs-d, 0s) + .22s); }
.xs-anim .xs-d3 { animation-delay: calc(var(--xs-d, 0s) + .44s); }
.xs-anim .xs-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: xs-draw .55s ease-out .25s forwards; }
@keyframes xs-hop { 0%, 18%, 100% { transform: none; } 7% { transform: translateY(-3px); } 12% { transform: translateY(.4px); } }
@keyframes xs-pop { 0%, 22%, 100% { transform: none; } 9% { transform: scale(1.12); } 15% { transform: scale(.97); } }
@keyframes xs-slide { 0%, 24%, 100% { transform: none; } 8% { transform: translateX(-3px); } 15% { transform: translateX(.6px); } }
@keyframes xs-float { 0%, 100% { transform: none; } 50% { transform: translateY(-1.6px); } }
@keyframes xs-breathe { 0%, 100% { transform: none; } 50% { transform: scale(1.04); } }
@keyframes xs-wave { 0%, 34%, 100% { opacity: 1; } 12% { opacity: .15; } }
@keyframes xs-search { 0%, 40%, 100% { transform: none; } 10% { transform: translate(-2px, 1px); } 20% { transform: translate(0, 2px); } 30% { transform: translate(2px, 1px); } }
@keyframes xs-sway { 0%, 36%, 100% { transform: none; } 9% { transform: rotate(-6deg); } 18% { transform: rotate(5deg); } 27% { transform: rotate(-2deg); } }
@keyframes xs-dot { 0%, 16%, 100% { transform: none; } 7% { transform: translateY(-2.2px); } }
@keyframes xs-write { 0%, 34%, 100% { transform: none; } 6% { transform: translate(-1.5px, .8px) rotate(-5deg); } 12% { transform: translate(1.5px, 0) rotate(4deg); } 18% { transform: translate(-1.2px, .8px) rotate(-4deg); } 24% { transform: translate(1.2px, 0) rotate(3deg); } }
@keyframes xs-draw { to { stroke-dashoffset: 0; } }
.is-locked .xs-anim *, .is-locked.xs-anim * { animation: none !important; stroke-dashoffset: 0 !important; }
@media (prefers-reduced-motion: reduce) { .xs-anim * { animation: none !important; stroke-dashoffset: 0 !important; } }`;
  if (typeof document !== "undefined" && !document.getElementById("xs-anim-style")) {
    const tag = document.createElement("style");
    tag.id = "xs-anim-style";
    tag.textContent = STYLE;
    (document.head || document.documentElement).appendChild(tag);
  }

  function icon(type) {
    const pic = ICONS[type] || ICONS[SAME[type]] || ICONS.pencil;
    const start = -(Math.random() * 4).toFixed(2);
    return pic.replace('<svg class="xs-anim"', `<svg class="xs-anim" style="--xs-d:${start}s"`);
  }

  // The sticker's name in Hebrew only (the user's ask, 2026-12-16): the
  // exercises have a Hebrew `cardTitle` where their title has English; this
  // is for a name that still has some — a task sent before, a lesson's name,
  // a new exercise. The name's parts (split at ":" and "–") with English in
  // them go; a name left with less than two words takes its kind's name.
  const KIND_NAMES = {
    choice: "בחרו את התשובה",
    truefalse: "נכון או לא נכון?",
    order: "סדרו את המשפט",
    match: "התאמה: מילה ופירושה",
    write: "השלימו את המילה",
    picture: "מה רואים בתמונה?",
    "pick-picture": "בחרו את התמונה",
    listen: "הקשיבו ובחרו",
    translate: "מה זה בעברית?",
    "sentence-choice": "איזה משפט נכון?",
    "word-hunt": "קוראים ומוצאים",
    "mini-read": "קוראים ועונים",
    reading: "קוראים ועונים",
    speak: "אומרים באנגלית",
    chat: "שיחה",
    test: "מבחן",
    lesson: "שיעור באנגלית",
    set: "תרגול לשיעור",
  };

  function name(title, type) {
    const text = String(title || "");
    if (!/[A-Za-z]/.test(text)) return text;
    const he = text
      .split(/\s*[:–]\s*/)
      .filter((part) => part && !/[A-Za-z]/.test(part))
      .join(" – ");
    const words = he.split(/\s+/).filter((w) => /[֐-׿0-9]/.test(w));
    return words.length > 1 ? he : KIND_NAMES[type] || "תרגיל";
  }

  return { ICONS, icon, name };
})();
