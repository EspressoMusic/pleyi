/* Drawings for the courses (/services/courses, course-data.js): a slide's
   `fig: { kind, ... }` becomes the SVG that LESSON_FIGURES[kind] returns,
   the same way as the subject lessons (lesson-figures.js, loaded first).
   Thick black outlines and flat colors, like the rest of the site.
   The highlighted part (`hl`) is orange, so the slide can point at it. */
(function () {
  const FIG = (window.LESSON_FIGURES = window.LESSON_FIGURES || {});

  const TEAL = "#00e5cc";
  const SOFT = "#eaf5ff";
  const C = {
    tq: "#b8fff5",
    yl: "#fff3b0",
    yellow: "#ffe135",
    orange: "#ff7a00",
    blue: "#4da6ff",
    sky: "#9fd3ff",
    red: "#ff3b5c",
    pink: "#ffb8d4",
    green: "#2fd06b",
    lime: "#c6f37a",
    gray: "#d9dde3",
    dark: "#3a4050",
    paper: "#fffdf6",
  };
  const HL = C.orange;
  const f1 = (n) => +(+n).toFixed(1);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const hasHebrew = (s) => /[֐-׿]/.test(s);
  const svg = (vb, body) => `<svg class="lp-fig-svg" viewBox="${vb}" role="img" aria-hidden="true">${body}</svg>`;
  // anchor names the side of the text that sits at x: "end" = its right
  // edge, "start" = its left edge. Hebrew runs right to left, where SVG's
  // own start and end are the other way round.
  const FLIP = { start: "end", end: "start", middle: "middle" };
  const text = (x, y, t, size = 24, { color = "#000", weight = 800, anchor = "middle" } = {}) => {
    const rtl = hasHebrew(String(t));
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${rtl ? FLIP[anchor] : anchor}" dominant-baseline="central" direction="${
      rtl ? "rtl" : "ltr"
    }">${esc(t)}</text>`;
  };
  const rect = (x, y, w, h, fill, r = 10, sw = 5) =>
    `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${fill}" stroke="#000" stroke-width="${sw}"/>`;
  const line = (x1, y1, x2, y2, color = "#000", w = 5, extra = "") =>
    `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
  const has = (hl, key) => (Array.isArray(hl) ? hl.includes(key) : hl === key);
  // A curved arrow from a label to the part it names.
  const pointer = (x1, y1, x2, y2) =>
    `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 30} ${x2} ${y2}" fill="none" stroke="${HL}" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="${x2}" cy="${y2}" r="7" fill="${HL}" stroke="#000" stroke-width="3"/>`;

  /* ---------- the computer ---------- */

  // A desk computer: screen, box, keyboard, mouse, speakers. hl: the part.
  function pc({ hl = "", labels = true }) {
    const on = (k, base) => (has(hl, k) ? HL : base);
    let s = "";
    // box (מארז)
    s += rect(330, 60, 74, 170, on("box", C.gray), 10);
    s += `<circle cx="367" cy="92" r="9" fill="${C.green}" stroke="#000" stroke-width="4"/>`;
    s += line(346, 130, 388, 130, "#000", 4) + line(346, 146, 388, 146, "#000", 4);
    // screen
    s += rect(70, 40, 230, 150, on("screen", C.dark), 14);
    s += rect(86, 56, 198, 118, has(hl, "screen") ? C.yl : C.sky, 6, 4);
    s += `<path d="M86 150 L140 110 L176 138 L214 100 L284 160 L284 174 L86 174 Z" fill="${C.lime}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<circle cx="248" cy="84" r="14" fill="${C.yellow}" stroke="#000" stroke-width="4"/>`;
    s += rect(165, 190, 40, 22, C.gray, 4, 4) + rect(130, 210, 110, 14, C.gray, 6, 4);
    // speakers
    s += rect(22, 120, 36, 70, on("speaker", C.gray), 8, 4) + `<circle cx="40" cy="160" r="11" fill="#fff" stroke="#000" stroke-width="4"/>`;
    // keyboard
    s += rect(60, 240, 230, 44, on("keyboard", "#fff"), 8, 5);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 9; c++) s += rect(72 + c * 23.5, 248 + r * 16, 18, 11, has(hl, "keyboard") ? "#fff" : C.gray, 3, 2.5);
    // mouse
    s += `<path d="M322 252 Q322 238 338 238 Q354 238 354 252 L354 274 Q354 290 338 290 Q322 290 322 274 Z" fill="${on("mouse", "#fff")}" stroke="#000" stroke-width="5"/>`;
    s += line(338, 238, 338, 258, "#000", 4) + line(322, 258, 354, 258, "#000", 4);
    if (labels) {
      const L = { screen: ["מסך", 185, 18], box: ["מארז", 367, 40], keyboard: ["מקלדת", 175, 300], mouse: ["עכבר", 338, 304], speaker: ["רמקול", 40, 100] };
      Object.entries(L).forEach(([k, [t, x, y]]) => {
        if (!hl || has(hl, k)) s += text(x, y, t, has(hl, k) ? 26 : 20, { weight: 900 });
      });
    }
    return svg("-14 0 434 318", s);
  }

  // A mouse from above. hl: "left" | "right" | "wheel"; click: show a click
  // burst on that part; label: a caption under it.
  function mouse({ hl = "", label = "" }) {
    let s = "";
    const body = "M120 60 Q120 20 170 20 Q220 20 220 60 L220 170 Q220 230 170 230 Q120 230 120 170 Z";
    s += `<path d="M170 20 Q170 -10 200 -14" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="${body}" fill="#fff" stroke="#000" stroke-width="6"/>`;
    // the two buttons (left is on the left of the picture)
    s += `<path d="M120 60 Q120 20 170 20 L170 110 L120 110 Z" fill="${has(hl, "left") ? HL : C.sky}" stroke="#000" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<path d="M220 60 Q220 20 170 20 L170 110 L220 110 Z" fill="${has(hl, "right") ? HL : C.sky}" stroke="#000" stroke-width="5" stroke-linejoin="round"/>`;
    s += rect(161, 44, 18, 40, has(hl, "wheel") ? HL : C.dark, 9, 4);
    const tag = { left: ["כפתור שמאלי", 20, 70, 128, 74], right: ["כפתור ימני", 320, 70, 212, 74], wheel: ["גלגלת", 320, 150, 178, 66] };
    if (tag[hl]) {
      const [t, x, y, px, py] = tag[hl];
      s += text(x, y - 34, t, 30, { weight: 900 });
      s += pointer(x, y - 10, px, py);
    }
    if (label) s += text(170, 266, label, 30, { weight: 900 });
    return svg("-110 -20 560 306", s);
  }

  // Keys pressed together: keys ["Ctrl", "C"] → [Ctrl] + [C]; then: what it does.
  function keys({ keys: list = ["Ctrl", "C"], then = "", or = false }) {
    let s = "";
    const widths = list.map((k) => Math.max(76, 26 + String(k).length * 19));
    const gap = 54;
    const total = widths.reduce((a, b) => a + b, 0) + gap * (list.length - 1);
    const W = Math.max(total + 40, then ? 380 : 0);
    let x = (W - total) / 2;
    // left to right, as on the keyboard
    list.forEach((k, i) => {
      const w = widths[i];
      s += `<rect x="${f1(x + 4)}" y="34" width="${w}" height="80" rx="14" fill="#000"/>`;
      s += rect(x, 26, w, 80, i === list.length - 1 ? C.yellow : "#fff", 14, 5);
      s += text(x + w / 2, 64, k, 30, { weight: 900 });
      if (i < list.length - 1) s += text(x + w + gap / 2, 66, or ? "/" : "+", 36, { weight: 900 });
      x += w + gap;
    });
    if (then) {
      s += `<path d="M${W / 2} 128 L${W / 2} 150" stroke="#000" stroke-width="5" stroke-linecap="round"/><path d="M${W / 2 - 10} 144 L${W / 2} 156 L${W / 2 + 10} 144" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += text(W / 2, 184, then, 28, { weight: 900 });
    }
    return svg(`0 0 ${f1(W)} ${then ? 210 : 132}`, s);
  }

  // A small keyboard. hl: key names to color ("Enter", "Space", "Shift",
  // "Backspace", "Ctrl", "Alt", "Tab", "Esc", letters); home: the home row
  // with each finger's color; lang: "he" for Hebrew letters on the keys.
  const ROWS_EN = ["QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM,."];
  const ROWS_HE = ["/'קראטוןםפ", "שדגכעיחלךף", "זסבהנמצתץ"];
  const FINGER = ["#ffb8d4", "#ffc77a", "#c6f37a", "#9fd3ff", "#9fd3ff", "#d6b8ff", "#d6b8ff", "#c6f37a", "#ffc77a", "#ffb8d4"];
  function keyboard({ hl = [], home = false, lang = "en", fingers = false }) {
    const want = Array.isArray(hl) ? hl : [hl];
    const rows = lang === "he" ? ROWS_HE : ROWS_EN;
    const K = 38;
    const G = 6;
    const END = 584; // the keys' right edge
    let s = rect(4, 4, 592, 238, C.dark, 16, 5);
    const key = (x, y, w, label, fill, small = false) =>
      `<rect x="${f1(x + 2)}" y="${f1(y + 3)}" width="${f1(w)}" height="${K}" rx="7" fill="#000"/>` +
      rect(x, y, w, K, fill, 7, 3) +
      text(x + w / 2, y + K / 2, label, small ? 15 : 20, { weight: 900 });
    const fillFor = (name, col) => {
      if (want.includes(name)) return HL;
      if (fingers && col != null) return FINGER[Math.min(9, col)];
      if (home && /^[ASDFJKL;שדגכחלךף]$/.test(name) && rows !== null) return C.yl;
      return "#fff";
    };
    // number row
    let y = 16;
    s += key(16, y, 52, "Esc", fillFor("Esc"), true);
    for (let i = 1; i <= 9; i++) s += key(16 + 52 + G + (i - 1) * (K + G), y, K, String(i), fillFor(String(i), i - 1));
    s += key(16 + 52 + G + 9 * (K + G), y, END - (16 + 52 + G + 9 * (K + G)), "⌫", fillFor("Backspace"));
    // letters
    const starts = [16, 16, 16];
    const firsts = [["Tab", 52], ["Caps", 64], ["Shift", 84]];
    rows.forEach((row, r) => {
      y = 16 + (r + 1) * (K + G);
      const [name, w] = firsts[r];
      s += key(starts[r], y, w, name, fillFor(name), true);
      let x = starts[r] + w + G;
      [...row].forEach((ch, c) => {
        s += key(x, y, K, ch, fillFor(lang === "he" ? ch : ch.toUpperCase(), c));
        if (r === 1 && (c === 3 || c === 6)) s += line(x + 13, y + K - 7, x + K - 13, y + K - 7, "#000", 3);
        x += K + G;
      });
      const endW = END - x;
      if (r === 1) s += key(x, y, endW, "Enter", fillFor("Enter"), true);
      if (r === 2) s += key(x, y, endW, "Shift", fillFor("Shift"), true);
      if (r === 0) s += key(x, y, endW, "\\", "#fff", true);
    });
    // bottom row
    y = 16 + 4 * (K + G);
    s += key(16, y, 60, "Ctrl", fillFor("Ctrl"), true);
    s += key(16 + 60 + G, y, 52, "Alt", fillFor("Alt"), true);
    s += key(16 + 60 + 52 + 2 * G, y, 250, "", fillFor("Space"), true);
    s += key(16 + 60 + 52 + 250 + 3 * G, y, 52, "Alt", fillFor("Alt"), true);
    s += key(16 + 60 + 52 + 250 + 52 + 4 * G, y, END - (16 + 60 + 52 + 250 + 52 + 4 * G), "Ctrl", fillFor("Ctrl"), true);
    return svg("0 0 600 250", s);
  }

  // Two hands over the home row: which finger goes where.
  function hands() {
    let s = "";
    const KEYS = ["A", "S", "D", "F", "", "", "J", "K", "L", ";"];
    const xs = [40, 92, 144, 196, 0, 0, 312, 364, 416, 468];
    KEYS.forEach((k, i) => {
      if (!k) return;
      s += `<rect x="${xs[i] - 20}" y="186" width="44" height="44" rx="8" fill="#000"/>`;
      s += rect(xs[i] - 22, 182, 44, 44, FINGER[i], 8, 4) + text(xs[i], 204, k, 24, { weight: 900 });
    });
    // F and J bumps
    s += line(188, 218, 204, 218, "#000", 3) + line(304, 218, 320, 218, "#000", 3);
    // fingers: rounded bars from the palm to the key
    const finger = (x, top, fill) => `<rect x="${x - 15}" y="${top}" width="30" height="${172 - top}" rx="15" fill="${fill}" stroke="#000" stroke-width="4"/>`;
    const tops = [96, 70, 60, 74];
    [0, 1, 2, 3].forEach((i) => (s += finger(xs[i], tops[i], "#f7c99a")));
    [9, 8, 7, 6].forEach((i, n) => (s += finger(xs[i], tops[n], "#f7c99a")));
    s += `<path d="M20 150 Q20 120 60 118 L216 118 Q236 118 236 140 L236 176 L20 176 Z" fill="#f7c99a" stroke="#000" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<path d="M488 150 Q488 120 448 118 L292 118 Q272 118 272 140 L272 176 L488 176 Z" fill="#f7c99a" stroke="#000" stroke-width="5" stroke-linejoin="round"/>`;
    // thumbs on space
    s += rect(150, 238, 208, 30, "#fff", 8, 4);
    s += `<rect x="226" y="150" width="26" height="96" rx="13" fill="#f7c99a" stroke="#000" stroke-width="4" transform="rotate(-24 239 198)"/>`;
    s += `<rect x="258" y="150" width="26" height="96" rx="13" fill="#f7c99a" stroke="#000" stroke-width="4" transform="rotate(24 271 198)"/>`;
    s += text(254, 288, "האגודלים על הרווח", 24, { weight: 800 });
    return svg("0 40 510 260", s);
  }

  // A window: title bar with the three buttons, an optional menu bar and
  // content lines. hl: "close" | "max" | "min" | "title" | "menu".
  function win({ title = "מסמך", hl = "", menu = ["קובץ", "עריכה", "תצוגה"], lines = 3, small = false }) {
    let s = "";
    const W = 420;
    s += `<rect x="12" y="16" width="${W - 24}" height="250" rx="14" fill="#000"/>`;
    s += rect(6, 8, W - 24, 250, C.paper, 14, 5);
    s += `<path d="M6 54 L6 22 Q6 8 20 8 L${W - 32} 8 Q${W - 18} 8 ${W - 18} 22 L${W - 18} 54 Z" fill="${has(hl, "title") ? HL : C.sky}" stroke="#000" stroke-width="5"/>`;
    s += text(W / 2 + 20, 31, title, 24, { weight: 900 });
    // buttons on the right side of the bar? Windows puts them on the right.
    const bx = W - 18 - 3 * 40;
    const btn = (i, key, draw) => {
      const x = bx + i * 40;
      return rect(x + 4, 14, 32, 32, has(hl, key) ? HL : key === "close" ? C.pink : "#fff", 6, 3.5) + draw(x + 20, 30);
    };
    s += btn(0, "min", (x, y) => line(x - 8, y + 6, x + 8, y + 6, "#000", 4));
    s += btn(1, "max", (x, y) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="none" stroke="#000" stroke-width="3.5"/>`);
    s += btn(2, "close", (x, y) => line(x - 7, y - 7, x + 7, y + 7, "#000", 4) + line(x + 7, y - 7, x - 7, y + 7, "#000", 4));
    if (menu?.length) {
      s += `<rect x="9" y="56" width="${W - 30}" height="34" fill="${has(hl, "menu") ? C.yl : "#fff"}"/>` + line(6, 90, W - 18, 90, "#000", 3);
      let mx = W - 40;
      menu.forEach((m) => {
        s += text(mx, 73, m, 21, { weight: 800, anchor: "end" });
        mx -= m.length * 14 + 30;
      });
    }
    const top = menu?.length ? 110 : 76;
    for (let i = 0; i < lines; i++) s += line(46, top + i * 30, W - 60 - (i % 2) * 70, top + i * 30, C.gray, 10);
    if (has(hl, "close")) s += text(W - 44, 300, "סגירה", 30, { weight: 900 }) + pointer(W - 70, 290, W - 38, 50);
    if (has(hl, "min")) s += text(bx + 10, 300, "מזעור", 30, { weight: 900 }) + pointer(bx - 10, 290, bx + 20, 50);
    if (has(hl, "max")) s += text(bx + 60, 300, "הגדלה", 30, { weight: 900 }) + pointer(bx + 30, 290, bx + 60, 50);
    return svg(`0 0 ${W} ${small ? 270 : 318}`, s);
  }

  // A folder with what's inside: items [["folder" | "file" | "pic" | "doc", name], ...].
  const icon = {
    folder: (x, y, c = C.yellow) =>
      `<path d="M${x} ${y + 8} L${x} ${y + 40} Q${x} ${y + 46} ${x + 6} ${y + 46} L${x + 52} ${y + 46} Q${x + 58} ${y + 46} ${x + 58} ${y + 40} L${x + 58} ${y + 14} Q${x + 58} ${y + 8} ${x + 52} ${y + 8} L${x + 26} ${y + 8} L${x + 20} ${y} L${x + 6} ${y} Q${x} ${y} ${x} ${y + 8} Z" fill="${c}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>`,
    file: (x, y, c = "#fff") =>
      `<path d="M${x + 8} ${y - 4} L${x + 38} ${y - 4} L${x + 50} ${y + 8} L${x + 50} ${y + 50} L${x + 8} ${y + 50} Z" fill="${c}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>` +
      line(x + 16, y + 16, x + 40, y + 16, "#000", 3) + line(x + 16, y + 26, x + 40, y + 26, "#000", 3) + line(x + 16, y + 36, x + 34, y + 36, "#000", 3),
    pic: (x, y) =>
      rect(x + 2, y, 54, 44, C.sky, 5, 4) +
      `<path d="M${x + 4} ${y + 40} L${x + 20} ${y + 22} L${x + 32} ${y + 32} L${x + 42} ${y + 24} L${x + 54} ${y + 40} Z" fill="${C.lime}" stroke="#000" stroke-width="3" stroke-linejoin="round"/>` +
      `<circle cx="${x + 42}" cy="${y + 12}" r="5" fill="${C.yellow}" stroke="#000" stroke-width="2.5"/>`,
  };
  icon.doc = (x, y) => icon.file(x, y, C.tq);
  function files({ name = "הקבצים שלי", items = [["folder", "תמונות"], ["file", "שיר.txt"]], hl = -1 }) {
    let s = "";
    s += icon.folder(176, 6, C.yellow).replace(/stroke-width="4"/, 'stroke-width="5"');
    s += text(205, 76, name, 25, { weight: 900 });
    const n = items.length;
    const w = 110;
    const start = 210 + ((n - 1) * w) / 2;
    s += line(205, 92, 205, 110, "#000", 4);
    if (n > 1) s += line(start - (n - 1) * w, 110, start, 110, "#000", 4);
    items.forEach(([kind, label], i) => {
      const cx = start - i * w;
      s += line(cx, 110, cx, 126, "#000", 4);
      if (i === hl) s += `<rect x="${cx - 50}" y="126" width="100" height="104" rx="12" fill="${C.yl}" stroke="${HL}" stroke-width="5"/>`;
      s += (icon[kind] || icon.file)(cx - 29, 140);
      s += text(cx, 212, label, label.length > 8 ? 18 : 22, { weight: 800 });
    });
    const W = Math.max(420, n * w + 20);
    return svg(`${f1(205 - W / 2)} 0 ${f1(W)} 240`, s);
  }

  // A path, step by step: parts ["הקבצים שלי", "בית ספר", "חשבון"] – each
  // folder inside the one above it, the last one marked.
  function crumbs({ parts = [] }) {
    let s = "";
    const W = 380;
    parts.forEach((p, i) => {
      const y = 8 + i * 66;
      const right = W - 8 - i * 46;
      const last = i === parts.length - 1;
      if (i) s += `<path d="M${right + 30} ${y - 22} V${y + 26} H${right + 6}" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<g transform="translate(${right - 50} ${y + 6}) scale(0.8)">${icon.folder(0, 0, last ? HL : C.yellow)}</g>`;
      s += rect(right - 62 - (24 + p.length * 15), y + 4, 16 + p.length * 15, 44, last ? C.yl : "#fff", 10, 3.5);
      s += text(right - 70, y + 26, p, 25, { weight: 900, anchor: "end" });
    });
    return svg(`0 0 ${W} ${parts.length * 66 + 4}`, s);
  }

  // A file with its name and its "type" after the dot: name "חיבור", ext "docx".
  function fname({ name = "חיבור", ext = "docx", kind = "doc" }) {
    let s = `<g transform="translate(8 14) scale(1.2)">${(icon[kind] || icon.file)(0, 4)}</g>`;
    s += rect(86, 22, 230, 60, "#fff", 12, 4);
    s += `<text x="301" y="53" font-size="30" font-weight="900" text-anchor="end" dominant-baseline="central" direction="ltr" unicode-bidi="plaintext"><tspan fill="#000">${esc(name)}</tspan><tspan fill="${HL}">.${esc(ext)}</tspan></text>`;
    s += text(150, 124, "סוג הקובץ", 26, { weight: 900 }) + pointer(150, 110, 128, 60);
    return svg("0 0 324 144", s);
  }

  /* ---------- the internet ---------- */

  // A browser: tabs, back/forward, the address bar with a lock. hl: "lock" |
  // "url" | "back" | "tab" | "search"; search: a search box on the page.
  function browser({ url = "www.pleyschool.com", hl = "", search = "", lock = true, results = 0 }) {
    let s = "";
    const W = 440;
    s += `<rect x="12" y="14" width="${W - 20}" height="270" rx="14" fill="#000"/>`;
    s += rect(6, 6, W - 20, 270, "#fff", 14, 5);
    // tab
    s += `<path d="M300 48 L310 18 Q312 12 318 12 L404 12 Q410 12 412 18 L420 48" fill="${has(hl, "tab") ? HL : C.sky}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>`;
    s += line(6, 48, W - 14, 48, "#000", 4);
    // back / forward
    s += `<path d="M${W - 44} 70 L${W - 58} 70 M${W - 52} 62 L${W - 60} 70 L${W - 52} 78" fill="none" stroke="${has(hl, "back") ? HL : "#000"}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" transform="scale(-1 1) translate(${-2 * W + 102} 0)"/>`;
    s += `<circle cx="${W - 46}" cy="70" r="16" fill="${has(hl, "back") ? HL : "none"}" stroke="#000" stroke-width="3.5"/>`;
    s += `<path d="M${W - 40} 70 L${W - 54} 70 M${W - 46} 62 L${W - 38} 70 L${W - 46} 78" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    // address bar
    s += rect(22, 56, W - 90, 30, has(hl, "url") ? C.yl : SOFT, 15, 3.5);
    if (lock) {
      s += `<rect x="34" y="66" width="16" height="13" rx="2" fill="${has(hl, "lock") ? HL : C.green}" stroke="#000" stroke-width="3"/><path d="M37 66 V62 Q42 55 47 62 V66" fill="none" stroke="#000" stroke-width="3"/>`;
    }
    s += `<text x="${lock ? 60 : 36}" y="71" font-size="20" font-weight="800" direction="ltr" dominant-baseline="central">${esc(url)}</text>`;
    s += line(6, 96, W - 14, 96, "#000", 3);
    if (search) {
      s += rect(60, 130, 300, 40, "#fff", 20, 4);
      s += text(328, 150, search, 22, { weight: 800, anchor: "end" });
      s += `<circle cx="88" cy="148" r="9" fill="none" stroke="${has(hl, "search") ? HL : "#000"}" stroke-width="4"/><path d="M95 155 L102 162" stroke="${has(hl, "search") ? HL : "#000"}" stroke-width="4" stroke-linecap="round"/>`;
      for (let i = 0; i < results; i++) {
        s += line(330, 196 + i * 26, 160, 196 + i * 26, i === 0 ? C.blue : C.gray, 9);
      }
    } else {
      s += rect(30, 112, W - 66, 50, C.tq, 10, 3);
      for (let i = 0; i < 3; i++) s += line(40, 186 + i * 26, W - 60 - i * 40, 186 + i * 26, C.gray, 9);
    }
    if (has(hl, "lock")) s += text(70, 306, "מנעול = חיבור מוגן", 26, { weight: 900, anchor: "start" }) + pointer(60, 296, 42, 76);
    return svg(`0 0 ${W} ${has(hl, "lock") ? 320 : 284}`, s);
  }

  // A password and how strong it is: level 0 (weak) .. 3 (very strong).
  function meter({ pass = "123456", level = 0 }) {
    let s = "";
    s += rect(30, 14, 360, 56, "#fff", 14, 4);
    s += `<text x="210" y="43" font-size="28" font-weight="900" text-anchor="middle" dominant-baseline="central" direction="ltr" font-family="monospace">${esc(pass)}</text>`;
    const cols = [C.red, C.orange, C.yellow, C.green];
    const names = ["חלשה", "בינונית", "חזקה", "חזקה מאוד"];
    for (let i = 0; i < 4; i++) {
      const x = 30 + (3 - i) * 92;
      s += rect(x, 90, 84, 26, i <= level ? cols[level] : SOFT, 8, 3.5);
    }
    s += text(210, 146, `סיסמה ${names[level]}`, 26, { weight: 900 });
    return svg("0 0 420 168", s);
  }

  // A message: from, text, link; bad: mark the warning signs.
  function msg({ from = "", text: body = "", link = "", bad = false, hl = [], app = "mail" }) {
    let s = "";
    const W = 420;
    s += `<rect x="12" y="12" width="${W - 20}" height="230" rx="16" fill="#000"/>`;
    s += rect(6, 6, W - 20, 230, "#fff", 16, 5);
    s += `<circle cx="${W - 46}" cy="40" r="20" fill="${bad ? C.red : C.sky}" stroke="#000" stroke-width="4"/>`;
    s += text(W - 46, 40, app === "sms" ? "SMS" : "@", app === "sms" ? 13 : 22, { weight: 900 });
    s += text(W - 76, 40, from, 24, { weight: 900, anchor: "end" });
    s += line(20, 70, W - 30, 70, C.gray, 3);
    const words = String(body).split("\n");
    words.forEach((w, i) => (s += text(W - 34, 100 + i * 34, w, 24, { weight: 700, anchor: "end" })));
    if (link) {
      const y = 100 + words.length * 34 + 8;
      s += rect(40, y - 18, W - 80, 36, bad ? "#ffe1e7" : C.tq, 10, 3);
      s += `<text x="${W / 2}" y="${y}" font-size="21" font-weight="800" text-anchor="middle" dominant-baseline="central" direction="ltr" fill="${C.blue}" text-decoration="underline">${esc(link)}</text>`;
    }
    if (bad) {
      s += `<g transform="translate(26 22)"><path d="M22 0 L44 40 L0 40 Z" fill="${C.yellow}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>${line(22, 13, 22, 26, "#000", 5)}<circle cx="22" cy="33" r="3" fill="#000"/></g>`;
    }
    return svg(`0 0 ${W} 250`, s);
  }

  // A post with likes and comments: comments [[text, good], ...].
  function post({ comments = [["כל הכבוד!", true], ["איזה יופי", true]] }) {
    let s = "";
    const W = 420;
    s += rect(10, 6, W - 20, 120, "#fff", 14, 5);
    s += rect(24, 20, W - 48, 70, C.sky, 8, 3.5) + `<path d="M26 88 L110 40 L170 76 L240 30 L394 88 Z" fill="${C.lime}" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/>`;
    s += `<path d="M${W - 40} 98 C${W - 52} 88 ${W - 66} 102 ${W - 40} 118 C${W - 14} 102 ${W - 28} 88 ${W - 40} 98 Z" fill="${C.red}" stroke="#000" stroke-width="3"/>`;
    comments.forEach(([t, good], i) => {
      const y = 140 + i * 54;
      s += rect(40, y, W - 70, 42, good ? "#dcfbe6" : "#ffe1e7", 20, 3.5);
      s += text(W - 50, y + 21, t, 23, { weight: 800, anchor: "end" });
      s += `<circle cx="28" cy="${y + 21}" r="15" fill="${good ? C.green : C.red}" stroke="#000" stroke-width="3"/>`;
      s += good
        ? `<path d="M21 ${y + 21} L26 ${y + 27} L35 ${y + 15}" fill="none" stroke="#000" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`
        : line(22, y + 15, 34, y + 27, "#000", 3.5) + line(34, y + 15, 22, y + 27, "#000", 3.5);
    });
    return svg(`0 0 ${W} ${f1(140 + comments.length * 54)}`, s);
  }

  // An email being written: to, subject, body lines, a paper clip.
  function email({ to = "teacher@school.org.il", subject = "שיעורי בית", body = ["שלום המורה,", "מצורפת העבודה שלי.", "תודה, יוסי"], attach = "", hl = "" }) {
    let s = "";
    const W = 440;
    s += `<rect x="12" y="12" width="${W - 20}" height="290" rx="14" fill="#000"/>`;
    s += rect(6, 6, W - 20, 290, "#fff", 14, 5);
    const row = (y, label, value, key, ltr = false) =>
      rect(18, y, W - 44, 38, has(hl, key) ? C.yl : SOFT, 8, 3) +
      text(W - 36, y + 19, label, 20, { weight: 900, anchor: "end" }) +
      (ltr
        ? `<text x="${W - 100}" y="${y + 19}" font-size="20" font-weight="700" text-anchor="end" dominant-baseline="central" direction="ltr" unicode-bidi="plaintext">${esc(value)}</text>`
        : text(W - 100, y + 19, value, 20, { weight: 700, anchor: "end" }));
    s += row(18, "אל:", to, "to", true);
    s += row(62, "נושא:", subject, "subject");
    body.forEach((b, i) => (s += text(W - 36, 130 + i * 30, b, 22, { weight: 700, anchor: "end" })));
    if (has(hl, "body")) s += `<rect x="18" y="110" width="${W - 44}" height="${body.length * 30 + 10}" rx="8" fill="none" stroke="${HL}" stroke-width="4"/>`;
    if (attach) {
      s += rect(130, 226, 200, 36, has(hl, "attach") ? C.yl : C.tq, 10, 3);
      s += `<text x="300" y="244" font-size="18" font-weight="800" text-anchor="end" dominant-baseline="central" direction="ltr" unicode-bidi="plaintext">${esc(attach)}</text>`;
      s += `<path d="M150 252 L150 236 Q150 230 156 230 Q162 230 162 236 L162 254 Q162 260 168 260" fill="none" stroke="#000" stroke-width="3.5" stroke-linecap="round" transform="translate(-6 -2)"/>`;
    }
    s += rect(24, 226, 86, 36, has(hl, "send") ? HL : C.blue, 18, 3.5) + text(67, 244, "שליחה", 21, { weight: 900 });
    return svg(`0 0 ${W} 308`, s);
  }

  // The cloud: devices around it, all with the same file.
  function cloud({ share = false }) {
    let s = "";
    s += `<path d="M150 120 Q120 120 120 92 Q120 64 150 64 Q156 30 196 30 Q232 30 244 58 Q290 50 298 92 Q300 120 268 120 Z" fill="${C.sky}" stroke="#000" stroke-width="5" stroke-linejoin="round"/>`;
    s += icon.file(185, 60);
    // laptop, phone, tablet
    s += rect(20, 190, 110, 70, C.dark, 8, 4) + rect(30, 198, 90, 54, "#fff", 4, 3) + rect(8, 260, 134, 12, C.gray, 4, 4);
    s += rect(190, 180, 54, 96, C.dark, 10, 4) + rect(196, 190, 42, 74, "#fff", 4, 3);
    s += rect(300, 186, 100, 82, C.dark, 10, 4) + rect(308, 194, 84, 66, "#fff", 4, 3);
    [[75, 188], [217, 178], [350, 184]].forEach(([x, y]) => {
      s += `<path d="M${x} ${y - 6} Q${(x + 210) / 2} ${y - 40} 210 126" fill="none" stroke="#000" stroke-width="4" stroke-dasharray="8 7"/>`;
    });
    [[60, 210], [205, 210], [336, 212]].forEach(([x, y]) => (s += icon.file(x, y).replace(/stroke-width="4"/, 'stroke-width="3"')));
    if (share) {
      s += `<circle cx="340" cy="44" r="30" fill="${C.yellow}" stroke="#000" stroke-width="4"/>`;
      s += `<circle cx="330" cy="38" r="8" fill="#fff" stroke="#000" stroke-width="3"/><path d="M318 58 Q330 44 342 58" fill="#fff" stroke="#000" stroke-width="3"/>`;
      s += `<circle cx="352" cy="36" r="7" fill="#fff" stroke="#000" stroke-width="3"/><path d="M342 54 Q352 42 362 54" fill="#fff" stroke="#000" stroke-width="3"/>`;
      s += line(300, 60, 270, 76, "#000", 4);
    }
    return svg("0 10 420 270", s);
  }

  /* ---------- office ---------- */

  // A word processor: toolbar (B I U, size, color, align, picture, table,
  // save) over a page. hl: the button. page: lines to show (with styles).
  function doc({ hl = "", page = [] }) {
    let s = "";
    const W = 440;
    s += `<rect x="12" y="12" width="${W - 20}" height="300" rx="14" fill="#000"/>`;
    s += rect(6, 6, W - 20, 300, C.gray, 14, 5);
    s += rect(14, 14, W - 36, 46, "#fff", 10, 3.5);
    const tools = [
      ["save", (x) => rect(x - 11, 26, 22, 22, C.blue, 3, 3) + rect(x - 6, 26, 12, 8, "#fff", 1, 2)],
      ["bold", (x) => text(x, 37, "B", 24, { weight: 900 })],
      ["italic", (x) => `<text x="${x}" y="37" font-size="24" font-weight="700" font-style="italic" text-anchor="middle" dominant-baseline="central" font-family="serif">I</text>`],
      ["under", (x) => text(x, 35, "U", 22, { weight: 800 }) + line(x - 8, 47, x + 8, 47, "#000", 3)],
      ["size", (x) => rect(x - 18, 25, 36, 24, "#fff", 4, 2.5) + text(x, 37, "14", 16, { weight: 800 })],
      ["color", (x) => text(x, 33, "A", 22, { weight: 900 }) + `<rect x="${x - 10}" y="44" width="20" height="6" fill="${C.red}"/>`],
      ["align", (x) => [0, 1, 2, 3].map((i) => line(x - 10 + (i % 2) * 6, 28 + i * 6, x + 10, 28 + i * 6, "#000", 3)).join("")],
      ["image", (x) => icon.pic(x - 15, 25).replace(/54/g, "30").replace(/44/g, "24")],
      ["table", (x) => `<rect x="${x - 12}" y="26" width="24" height="22" fill="#fff" stroke="#000" stroke-width="3"/>` + line(x - 12, 37, x + 12, 37, "#000", 2.5) + line(x, 26, x, 48, "#000", 2.5)],
    ];
    tools.forEach(([key, draw], i) => {
      const x = W - 50 - i * 43;
      if (has(hl, key)) s += `<rect x="${x - 20}" y="18" width="40" height="38" rx="8" fill="${HL}" stroke="#000" stroke-width="3"/>`;
      s += draw(x);
    });
    s += rect(60, 74, W - 140, 226, "#fff", 4, 3.5);
    let y = 102;
    (page.length ? page : [["", "line"], ["", "line"], ["", "line"], ["", "line"]]).forEach(([t, style]) => {
      if (style === "line") s += line(80, y, W - 100, y, C.gray, 8);
      else if (style === "pic") {
        s += icon.pic(180, y - 16).replace(/54/g, "70").replace(/44/g, "52");
        y += 40;
      } else if (style === "table") {
        s += `<rect x="100" y="${y - 14}" width="230" height="66" fill="#fff" stroke="#000" stroke-width="3"/>` + line(100, y + 8, 330, y + 8, "#000", 2.5) + line(100, y + 30, 330, y + 30, "#000", 2.5) + line(177, y - 14, 177, y + 52, "#000", 2.5) + line(254, y - 14, 254, y + 52, "#000", 2.5);
        y += 46;
      } else {
        const side = style === "center" ? "middle" : style === "left" ? "left" : "right";
        const x = side === "middle" ? W / 2 - 10 : side === "left" ? 80 : W - 100;
        // Hebrew (direction rtl): "start" is the right edge.
        const anchor = side === "middle" ? "middle" : side === "right" ? "start" : "end";
        const size = style === "big" ? 34 : 24;
        const extra = style === "bold" || style === "big" ? 900 : 600;
        const color = style === "red" ? C.red : "#000";
        s += `<text x="${x}" y="${y}" font-size="${size}" font-weight="${extra}" fill="${color}" text-anchor="${anchor}" dominant-baseline="central" direction="rtl"${style === "italic" ? ' font-style="italic"' : ""}${style === "under" ? ' text-decoration="underline"' : ""}>${esc(t)}</text>`;
      }
      y += 36;
    });
    return svg(`0 0 ${W} 316`, s);
  }

  // A spreadsheet: columns A.., rows 1..; cells { "A1": "שם", ... }; bar: the
  // formula bar text; hl: cells to mark ("B2" or ["A1", "A2"]); sel: the
  // selected cell.
  function sheet({ cols = 4, rows = 5, cells = {}, bar = "", hl = [], sel = "", cw = 104 }) {
    const want = Array.isArray(hl) ? hl : [hl];
    const CW = cw;
    const RH = 42;
    const L = 40;
    const T = bar ? 58 : 6;
    const W = L + cols * CW + 6;
    let s = "";
    if (bar) {
      s += rect(6, 6, W - 6, 40, "#fff", 8, 3.5);
      s += `<text x="20" y="26" font-size="18" font-weight="900" font-style="italic" dominant-baseline="central" font-family="serif">fx</text>`;
      s += `<text x="52" y="26" font-size="22" font-weight="800" dominant-baseline="central" direction="ltr" unicode-bidi="plaintext">${esc(bar)}</text>`;
    }
    // header row / column
    s += `<rect x="6" y="${T}" width="${W - 6}" height="${RH * (rows + 1)}" fill="#fff" stroke="#000" stroke-width="4"/>`;
    for (let c = 0; c < cols; c++) {
      const x = L + c * CW;
      s += `<rect x="${x}" y="${T}" width="${CW}" height="${RH}" fill="${C.gray}" stroke="#000" stroke-width="2"/>`;
      s += text(x + CW / 2, T + RH / 2, String.fromCharCode(65 + c), 21, { weight: 900 });
    }
    for (let r = 1; r <= rows; r++) {
      const y = T + r * RH;
      s += `<rect x="6" y="${y}" width="${L - 6}" height="${RH}" fill="${C.gray}" stroke="#000" stroke-width="2"/>`;
      s += text(L / 2 + 3, y + RH / 2, String(r), 21, { weight: 900 });
      for (let c = 0; c < cols; c++) {
        const name = `${String.fromCharCode(65 + c)}${r}`;
        const x = L + c * CW;
        const mark = want.includes(name);
        s += `<rect x="${x}" y="${y}" width="${CW}" height="${RH}" fill="${mark ? C.yl : "#fff"}" stroke="#9aa3ad" stroke-width="1.5"/>`;
        const v = cells[name];
        if (v != null && v !== "") {
          const num = /^[-\d.,=%₪ ]+$/.test(String(v)) || /^=/.test(String(v));
          s += num
            ? `<text x="${x + 10}" y="${y + RH / 2}" font-size="21" font-weight="800" dominant-baseline="central" direction="ltr">${esc(v)}</text>`
            : text(x + CW - 10, y + RH / 2, v, 21, { weight: 800, anchor: "end" });
        }
      }
    }
    if (sel) {
      const c = sel.charCodeAt(0) - 65;
      const r = +sel.slice(1);
      s += `<rect x="${L + c * CW}" y="${T + r * RH}" width="${CW}" height="${RH}" fill="none" stroke="${C.green}" stroke-width="5"/>`;
    }
    return svg(`0 0 ${W + 4} ${T + RH * (rows + 1) + 6}`, s);
  }

  // A presentation program: slide thumbnails on the side and the big slide.
  // hl: "new" | "theme" | "play" | "pic" | "title"; slides: how many thumbnails.
  function deck({ hl = "", title = "החיות שלי", slides = 3, theme = C.tq, pic = true, bullets = 0 }) {
    let s = "";
    const W = 460;
    s += `<rect x="12" y="12" width="${W - 20}" height="290" rx="14" fill="#000"/>`;
    s += rect(6, 6, W - 20, 290, C.gray, 14, 5);
    // toolbar
    s += rect(14, 14, W - 36, 40, "#fff", 10, 3);
    const tb = [
      ["play", (x) => `<path d="M${x - 8} 24 L${x + 10} 34 L${x - 8} 44 Z" fill="${C.green}" stroke="#000" stroke-width="3" stroke-linejoin="round"/>`],
      ["new", (x) => rect(x - 11, 24, 22, 20, "#fff", 3, 3) + line(x, 28, x, 40, "#000", 3) + line(x - 6, 34, x + 6, 34, "#000", 3)],
      ["theme", (x) => `<circle cx="${x}" cy="34" r="11" fill="${C.pink}" stroke="#000" stroke-width="3"/><circle cx="${x + 4}" cy="30" r="3" fill="${C.blue}"/>`],
      ["pic", (x) => icon.pic(x - 14, 25).replace(/54/g, "28").replace(/44/g, "20")],
    ];
    tb.forEach(([key, draw], i) => {
      const x = 44 + i * 44;
      if (has(hl, key)) s += `<rect x="${x - 19}" y="17" width="38" height="34" rx="8" fill="${HL}" stroke="#000" stroke-width="3"/>`;
      s += draw(x);
    });
    // thumbnails on the right
    for (let i = 0; i < slides; i++) {
      const y = 66 + i * 62;
      s += rect(W - 104, y, 78, 50, i === 0 ? theme : "#fff", 5, i === 0 ? 4 : 3);
      s += text(W - 116, y + 25, String(i + 1), 16, { weight: 900 });
    }
    // the big slide
    s += rect(24, 66, W - 150, 220, theme, 8, 4);
    s += `<rect x="40" y="80" width="${W - 182}" height="46" rx="6" fill="${has(hl, "title") ? C.yl : "none"}" stroke="${has(hl, "title") ? HL : "none"}" stroke-width="4"/>`;
    s += text((W - 150) / 2 + 24, 103, title, 28, { weight: 900 });
    if (pic) {
      s += `<g transform="translate(${(W - 150) / 2 - 36} 146)">${icon.pic(0, 0).replace(/54/g, "100").replace(/44/g, "80")}</g>`;
    }
    for (let i = 0; i < bullets; i++) {
      const y = 152 + i * 34;
      s += `<circle cx="${W - 150}" cy="${y}" r="6" fill="#000"/>` + line(60, y, W - 166, y, "#fff", 10);
    }
    return svg(`0 0 ${W} 308`, s);
  }

  /* ---------- code ---------- */

  // Code blocks stacked like puzzle pieces: [[kind, label, inner?], ...];
  // kind: "go" (start), "move", "turn", "say", "repeat", "if", "set".
  const BLOCK = { go: C.yellow, move: C.blue, turn: C.sky, say: C.pink, repeat: C.orange, if: C.lime, set: "#d6b8ff", else: C.lime };
  function blocks({ list = [], hl = -1 }) {
    let s = "";
    let y = 10;
    let n = 0;
    const W = 340;
    const BH = 46;
    // Hebrew code reads right to left: blocks line up on the right, and a
    // loop's "C" holds its blocks from the right side.
    const draw = (items, depth) => {
      items.forEach(([kind, label, inner]) => {
        const i = n++;
        const right = W - 10 - depth * 30;
        const x = 10;
        const w = right - x;
        const fill = BLOCK[kind] || C.blue;
        // The block being run: an arrow at its side.
        if (i === hl) s += `<path d="M${W + 26} ${y + BH / 2} l-18 -12 v24 z" fill="${HL}" stroke="#000" stroke-width="3" stroke-linejoin="round"/>`;
        s += rect(x, y, w, BH, fill, 10, i === hl ? 6 : 4);
        s += text(right - 16, y + BH / 2, label, 25, { weight: 900, anchor: "end" });
        if (inner) {
          const top = y;
          y += BH + 6;
          draw(inner, depth + 1);
          s += `<rect x="${right - 24}" y="${top + BH - 4}" width="24" height="${y - top - BH + 4}" fill="${fill}" stroke="#000" stroke-width="4"/>`;
          s += rect(x, y, w, 20, fill, 8, 4);
          y += 26;
        } else {
          y += BH + 6;
        }
      });
    };
    draw(list, 0);
    return svg(`0 0 ${W + (hl >= 0 ? 32 : 0)} ${y + 4}`, s);
  }

  // A grid with a robot, a star and walls; path: arrows ("UURRD…") to draw.
  function robot({ size = 5, at = [0, 4], star = [4, 0], walls = [], path = "", face = "U" }) {
    const S = 50;
    const W = size * S;
    let s = `<rect x="4" y="4" width="${W}" height="${W}" rx="10" fill="#fff" stroke="#000" stroke-width="5"/>`;
    for (let i = 1; i < size; i++) s += line(4 + i * S, 4, 4 + i * S, 4 + W, C.gray, 2) + line(4, 4 + i * S, 4 + W, 4 + i * S, C.gray, 2);
    walls.forEach(([c, r]) => (s += rect(8 + c * S, 8 + r * S, S - 8, S - 8, C.dark, 6, 3)));
    // the path
    if (path) {
      let [c, r] = at;
      const pts = [[c, r]];
      [...path].forEach((d) => {
        if (d === "U") r--;
        if (d === "D") r++;
        if (d === "L") c--;
        if (d === "R") c++;
        pts.push([c, r]);
      });
      s += `<polyline points="${pts.map(([pc, pr]) => `${4 + pc * S + S / 2},${4 + pr * S + S / 2}`).join(" ")}" fill="none" stroke="${HL}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 12"/>`;
    }
    // star
    const [sc, sr] = star;
    const cx = 4 + sc * S + S / 2;
    const cy = 4 + sr * S + S / 2;
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? 9 : 20;
      return `${f1(cx + rr * Math.cos(a))},${f1(cy + rr * Math.sin(a))}`;
    }).join(" ");
    s += `<polygon points="${pts}" fill="${C.yellow}" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/>`;
    s += robotFace(4 + at[0] * S + S / 2, 4 + at[1] * S + S / 2, face);
    return svg(`0 0 ${W + 8} ${W + 8}`, s);
  }
  function robotFace(x, y, face = "U", k = 1) {
    const rot = { U: 0, R: 90, D: 180, L: 270 }[face] || 0;
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <rect x="-17" y="-15" width="34" height="32" rx="8" fill="${TEAL}" stroke="#000" stroke-width="3.5"/>
      <circle cx="-7" cy="0" r="4" fill="#000"/><circle cx="7" cy="0" r="4" fill="#000"/>
      <path d="M0 -15 V-21" stroke="#000" stroke-width="3"/><circle cx="0" cy="-23" r="3.5" fill="${C.red}" stroke="#000" stroke-width="2"/>
      <g transform="rotate(${rot})"><path d="M0 -33 l-6 7 h12 z" fill="${HL}" stroke="#000" stroke-width="2"/></g>
    </g>`;
  }

  // A box with a name and a value inside: a variable. items [[name, value], ...].
  function vars({ items = [["ניקוד", "0"]], hl = -1 }) {
    let s = "";
    const w = 150;
    const W = items.length * (w + 24) + 4;
    items.forEach(([name, value], i) => {
      const x = W - (i + 1) * (w + 24) + 12;
      s += `<path d="M${x} 50 L${x + 20} 30 L${x + w + 20} 30 L${x + w} 50 Z" fill="${i === hl ? HL : C.yellow}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>`;
      s += rect(x, 50, w, 92, i === hl ? C.yl : "#fff", 6, 5);
      s += `<path d="M${x + w} 50 L${x + w + 20} 30 L${x + w + 20} 122 L${x + w} 142 Z" fill="${C.gray}" stroke="#000" stroke-width="4" stroke-linejoin="round"/>`;
      s += text(x + w / 2, 96, value, 36, { weight: 900 });
      s += rect(x + 6, 150, w - 12, 40, C.tq, 18, 3.5) + text(x + w / 2, 170, name, 25, { weight: 900 });
    });
    return svg(`0 0 ${W + 20} 198`, s);
  }

  // A bug in the code: lines [[text, bad], ...] with the bad line marked.
  function bug({ lines: rows = [] }) {
    let s = "";
    const W = 380;
    rows.forEach(([t, bad], i) => {
      const y = 10 + i * 56;
      s += rect(60, y, W - 70, 46, bad ? "#ffe1e7" : "#fff", 8, bad ? 5 : 3.5);
      s += text(W - 24, y + 23, t, 25, { weight: 800, anchor: "end" });
      s += text(26, y + 23, String(i + 1), 22, { weight: 900, color: "#555" });
      if (bad) {
        s += `<g transform="translate(10 ${y + 8})"><ellipse cx="16" cy="16" rx="10" ry="13" fill="${C.red}" stroke="#000" stroke-width="3"/>${line(4, 8, 28, 24, "#000", 2.5)}${line(28, 8, 4, 24, "#000", 2.5)}<circle cx="16" cy="3" r="5" fill="#000"/></g>`;
      }
    });
    return svg(`0 0 ${W} ${rows.length * 56 + 14}`, s);
  }

  /* ---------- AI ---------- */

  // A chat with an AI helper: rows [["me" | "ai", text], ...].
  function chat({ rows = [] }) {
    let s = "";
    const W = 420;
    let y = 10;
    rows.forEach(([who, t]) => {
      const parts = String(t).split("\n");
      const h = 24 + parts.length * 34;
      const me = who === "me";
      const w = Math.min(W - 64, Math.max(...parts.map((p) => p.length)) * 14.5 + 40);
      const x = me ? W - 10 - w : 54;
      s += rect(x, y, w, h, me ? C.yl : C.tq, 16, 3.5);
      parts.forEach((p, i) => (s += text(x + w - 16, y + 29 + i * 34, p, 25, { weight: 800, anchor: "end" })));
      if (!me) s += robotFace(28, y + h / 2, "U", 0.85).replace(/<g transform="rotate[^]*?<\/g>/, "");
      y += h + 14;
    });
    return svg(`0 0 ${W} ${y}`, s);
  }

  /* ---------- money ---------- */

  // Jars with coins: items [[label, fill 0..1], ...].
  function jars({ items = [["לחסוך", 0.6], ["להוציא", 0.3], ["לתת", 0.2]], hl = -1 }) {
    let s = "";
    const w = 110;
    const W = items.length * (w + 26) + 10;
    items.forEach(([name, k], i) => {
      const x = W - (i + 1) * (w + 26) + 13;
      const top = 40;
      const h = 150;
      s += `<path d="M${x + 10} ${top} L${x + w - 10} ${top} L${x + w} ${top + 20} L${x + w} ${top + h} Q${x + w} ${top + h + 10} ${x + w - 10} ${top + h + 10} L${x + 10} ${top + h + 10} Q${x} ${top + h + 10} ${x} ${top + h} L${x} ${top + 20} Z" fill="${SOFT}" stroke="#000" stroke-width="5" stroke-linejoin="round"/>`;
      const fh = (h - 14) * k;
      for (let c = 0; c < Math.round(fh / 16); c++) {
        const cy = top + h + 2 - c * 16;
        s += `<ellipse cx="${x + w / 2 + (c % 2 ? 10 : -10)}" cy="${cy}" rx="34" ry="9" fill="${C.yellow}" stroke="#000" stroke-width="3"/>`;
      }
      s += rect(x + 6, top - 18, w - 12, 20, i === hl ? HL : C.dark, 6, 4);
      s += rect(x + 12, top + 60, w - 24, 36, i === hl ? C.yl : "#fff", 8, 3.5) + text(x + w / 2, top + 78, name, 24, { weight: 900 });
    });
    return svg(`0 0 ${W} 214`, s);
  }

  // Price tags side by side: items [[name, price, note?], ...]; hl: the better buy.
  function tags({ items = [], hl = -1 }) {
    let s = "";
    const w = 160;
    const W = items.length * (w + 22) + 10;
    items.forEach(([name, price, note], i) => {
      const x = W - (i + 1) * (w + 22) + 11;
      s += `<path d="M${x + 30} 20 L${x + w} 20 L${x + w} 150 L${x + 30} 150 L${x} 85 Z" fill="${i === hl ? C.lime : C.yl}" stroke="#000" stroke-width="5" stroke-linejoin="round"/>`;
      s += `<circle cx="${x + 26}" cy="85" r="8" fill="#fff" stroke="#000" stroke-width="3.5"/>`;
      s += text(x + w / 2 + 14, 54, name, 25, { weight: 900 });
      s += text(x + w / 2 + 14, 96, price, 32, { weight: 900 });
      if (note) s += text(x + w / 2 + 14, 132, note, 19, { weight: 800 });
    });
    return svg(`0 0 ${W} 170`, s);
  }

  // Need or want: two lists side by side.
  function sort({ left = [], right = [], lt = "רצון", rt = "צורך" }) {
    let s = "";
    const W = 420;
    const col = (x, title, items, fill) => {
      let out = rect(x, 10, 200, 52, fill, 12, 4) + text(x + 100, 36, title, 28, { weight: 900 });
      items.forEach((t, i) => (out += rect(x + 6, 74 + i * 54, 188, 46, "#fff", 10, 3.5) + text(x + 100, 97 + i * 54, t, 23, { weight: 800 })));
      return out;
    };
    s += col(W - 206, rt, right, C.lime) + col(6, lt, left, C.pink);
    const n = Math.max(left.length, right.length);
    return svg(`0 0 ${W} ${80 + n * 54}`, s);
  }

  Object.assign(FIG, {
    pc, mouse, keys, keyboard, hands, win, files, crumbs, fname,
    browser, meter, msg, post, email, cloud,
    doc, sheet, deck,
    blocks, robot, vars, bug,
    chat, jars, tags, sort,
  });
  // A few are tall pictures: they sit beside the text on a wide slide.
  [hands, cloud].forEach((fn) => (fn.tall = false));
  window.CourseFigures = { robotFace };
})();
