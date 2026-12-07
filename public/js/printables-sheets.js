/* Printable activities (/services/printables) — every item and the A4 pages
   it prints. An item: { id, type, ages, title, back: [2 lines], how, opts,
   fresh, pages(o, rand) }. pages() returns HTML strings, one .pr-sheet each
   (794x1123 px = A4 at 96 dpi). opts: [{ key, label, choices: {value: label},
   def }]. fresh = the item draws new content on "דף חדש" (rand is seeded).
   The drawings live in printables-art.js (load it first). */

(function () {
  const A = window.PrintArt;
  if (!A) return;
  const EN = window.PLEYI_LANG === "en";

  // --- Helpers ---
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
  const pic = (id) => `/images/english/vocab/${id}.svg`;
  function shuffle(list, rand) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const pick = (list, rand) => list[Math.floor(rand() * list.length)];

  function sheet(body, { title = "", sub = "", name = false, cls = "" } = {}) {
    const head = title
      ? `<div class="pr-sh-head"><div class="pr-sh-titles"><div class="pr-sh-title">${esc(title)}</div>${sub ? `<div class="pr-sh-sub">${esc(sub)}</div>` : ""}</div>${name ? `<div class="pr-sh-name">${EN ? "Name" : "שם"}: <span></span></div>` : ""}</div>`
      : "";
    return `<div class="pr-sheet ${cls}">${head}<div class="pr-sh-body">${body}</div><div class="pr-sh-foot">pleyschool.com</div></div>`;
  }

  // Vocab words (english-vocab.js keeps them in Hebrew + English).
  const VOCAB = {};
  (window.ENGLISH_VOCAB_CATEGORIES || []).forEach((c) => c.words.forEach((w) => { VOCAB[w.id] = w; }));
  const NAME_FIX = {
    "act-sing": ["שירה", "singing"], "act-run": ["ריצה", "running"], "act-jump": ["קפיצה", "jumping"],
    "act-swim": ["שחייה", "swimming"], "act-climb": ["טיפוס", "climbing"], "place-park": ["פארק", "park"],
    "job-chef": ["טבח", "chef"], "job-driver": ["נהג", "driver"], "job-police": ["שוטר", "police officer"],
    "place-school": ["בית ספר", "school"], "place-library": ["ספרייה", "library"], "place-supermarket": ["סופרמרקט", "supermarket"],
  };
  function word(id, lang) {
    const w = VOCAB[id] || { he: id, en: id };
    const fix = NAME_FIX[id];
    const he = fix ? fix[0] : w.he;
    const en = fix ? fix[1] : w.en;
    if (EN || lang === "en") return en;
    if (lang === "both") return `${en} · ${he}`;
    return he;
  }
  const wordHtml = (id, lang) => {
    if (lang === "both" && !EN) {
      const parts = word(id, "both").split(" · ");
      return `<bdi dir="ltr">${esc(parts[0])}</bdi><small>${esc(parts[1])}</small>`;
    }
    return EN || lang === "en" ? `<bdi dir="ltr">${esc(word(id, lang))}</bdi>` : esc(word(id, lang));
  };

  const GROUP_COLORS = ["#7fe6da", "#ffe66b", "#ffb3d4", "#ffc078", "#d2b8ff", "#a9c9ff", "#9ee6a8", "#ffa3a3", "#e2c4ae"];

  const NUM_WORDS = EN
    ? ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]
    : ["אפס", "אחת", "שתיים", "שלוש", "ארבע", "חמש", "שש", "שבע", "שמונה", "תשע", "עשר"];

  // --- Shapes (sudoku, quartets) ---
  const SHAPE_PATHS = {
    circle: '<circle cx="50" cy="50" r="40"/>',
    square: '<rect x="12" y="12" width="76" height="76" rx="4"/>',
    triangle: '<path d="M50 9 L92 86 L8 86 Z"/>',
    star: '<path d="M50 6 L61 37 L94 38 L68 58 L77 90 L50 71 L23 90 L32 58 L6 38 L39 37 Z"/>',
    rect: '<rect x="6" y="26" width="88" height="48" rx="4"/>',
    rhombus: '<path d="M50 4 L90 50 L50 96 L10 50 Z"/>',
    hexagon: '<path d="M28 10 L72 10 L94 50 L72 90 L28 90 L6 50 Z"/>',
    oval: '<ellipse cx="50" cy="50" rx="44" ry="30"/>',
    pentagon: '<path d="M50 6 L93 38 L77 90 L23 90 L7 38 Z"/>',
  };
  const SHAPE_NAMES = EN
    ? { circle: "Circle", square: "Square", triangle: "Triangle", star: "Star", rect: "Rectangle", rhombus: "Rhombus", hexagon: "Hexagon", oval: "Oval", pentagon: "Pentagon" }
    : { circle: "עיגול", square: "ריבוע", triangle: "משולש", star: "כוכב", rect: "מלבן", rhombus: "מעוין", hexagon: "משושה", oval: "אליפסה", pentagon: "מחומש" };
  const shapeSvg = (shape, fill, sw = 5) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${fill}" stroke="#000" stroke-width="${sw}" stroke-linejoin="round">${SHAPE_PATHS[shape]}</g></svg>`;
  const BASIC_COLORS = EN
    ? [["#ff5c5c", "red"], ["#3d7be0", "blue"], ["#3cc45a", "green"], ["#ffe135", "yellow"]]
    : [["#ff5c5c", "אדום"], ["#3d7be0", "כחול"], ["#3cc45a", "ירוק"], ["#ffe135", "צהוב"]];
  const colorName = (key) => (EN ? { sky: "light blue", blue: "blue", red: "red", yellow: "yellow", green: "green", brown: "brown", orange: "orange", pink: "pink", gray: "gray", black: "black" }[key] : A.COLORS[key][1]);

  // Dots in a ten frame (2 rows of 5).
  function tenFrame(n) {
    const cells = range(10, (i) => {
      const x = 10 + (i % 5) * 36;
      const y = 10 + Math.floor(i / 5) * 36;
      return `<rect x="${x}" y="${y}" width="36" height="36" fill="#fff" stroke="#000" stroke-width="2.5"/>${i < n ? `<circle cx="${x + 18}" cy="${y + 18}" r="12" fill="#ff5c5c" stroke="#000" stroke-width="2.5"/>` : ""}`;
    }).join("");
    return `<svg viewBox="0 0 200 92" aria-hidden="true">${cells}</svg>`;
  }

  function dotArray(rows, cols) {
    const g = 100 / Math.max(rows, cols, 4);
    const r = g * 0.32;
    const w = cols * g;
    const h = rows * g;
    const dots = range(rows * cols, (i) => `<circle cx="${(i % cols) * g + g / 2}" cy="${Math.floor(i / cols) * g + g / 2}" r="${r}" fill="#4d8dff" stroke="#000" stroke-width="${g * 0.08}"/>`).join("");
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${dots}</svg>`;
  }

  // --- Quartets: 9 cards a page (63x88 mm) ---
  function quartetPages(groups) {
    const cards = [];
    groups.forEach((g, gi) => {
      g.cards.forEach((c, ci) => {
        const list = g.cards.map((x, k) => `<li${k === ci ? ' class="is-me"' : ""}>${x.label}</li>`).join("");
        cards.push(`<div class="pr-q-card" style="--qc:${GROUP_COLORS[gi % GROUP_COLORS.length]}">
          <div class="pr-q-top">${g.title}</div>
          <div class="pr-q-pic">${c.pic}</div>
          <div class="pr-q-name">${c.name}</div>
          <ol class="pr-q-list">${list}</ol>
        </div>`);
      });
    });
    const pages = [];
    for (let i = 0; i < cards.length; i += 9) pages.push(sheet(`<div class="pr-q-grid">${cards.slice(i, i + 9).join("")}</div>`, { cls: "pr-sheet--full" }));
    return pages;
  }

  const PIC_DECKS = {
    animals: [
      ["חיות בבית", ["cat", "dog", "rabbit", "fish"]],
      ["חיות בטבע", ["lion", "elephant", "monkey", "bird"]],
      ["פירות וירקות", ["apple", "banana", "orange", "carrot"]],
      ["ארוחת בוקר", ["bread", "cheese", "egg", "milk"]],
      ["בגדים", ["shirt", "pants", "shoes", "socks"]],
      ["בגדי חורף", ["coat", "hat", "scarf", "gloves"]],
      ["כלים לאוכל", ["plate", "fork", "spoon", "knife"]],
      ["מבשלים במטבח", ["pot", "pan", "kettle", "oven"]],
      ["רהיטים", ["bed", "chair", "table", "sofa"]],
    ],
    world: [
      ["על הכביש", ["car", "bus", "truck", "bike"]],
      ["נוסעים רחוק", ["plane", "helicopter", "boat", "train"]],
      ["בשמיים", ["sun", "moon", "star", "cloud"]],
      ["מזג אוויר", ["rain", "snow", "wind", "rainbow"]],
      ["כותבים ומודדים", ["pencil", "pen", "eraser", "ruler"]],
      ["בכיתה", ["book", "notebook", "scissors", "bag"]],
      ["משחקי כדור", ["sport-football", "sport-basketball", "sport-tennis", "sport-pingpong"]],
      ["מוזיקה", ["sport-guitar", "sport-drums", "sport-piano", "act-sing"]],
      ["מקומות בעיר", ["place-school", "place-library", "place-supermarket", "place-park"]],
    ],
    people: [
      ["במדים", ["job-police", "job-firefighter", "job-pilot", "job-mail-carrier"]],
      ["עוזרים לנו", ["job-doctor", "job-dentist", "job-vet", "job-teacher"]],
      ["עובדים קשה", ["job-builder", "job-chef", "job-farmer", "job-driver"]],
      ["רגשות", ["happy", "sad", "angry", "scared"]],
      ["איך אני מרגיש?", ["tired", "surprised", "hungry", "sick"]],
      ["בתנועה", ["act-run", "act-jump", "act-swim", "act-climb"]],
      ["בשבת", ["hol-candles", "hol-challah", "hol-kiddush-cup", "hol-torah"]],
      ["חגים", ["hol-shofar", "hol-sukkah", "hol-menorah", "hol-matzah"]],
      ["עוד בחגים", ["hol-honey", "hol-dreidel", "hol-mask", "hol-flag"]],
    ],
  };

  function picDeck(deck, lang) {
    return quartetPages(PIC_DECKS[deck].map(([title, ids]) => ({
      title: esc(title),
      cards: ids.map((id) => ({ pic: `<img src="${pic(id)}" alt="">`, name: wordHtml(id, lang), label: wordHtml(id, lang === "both" ? "he" : lang) })),
    })));
  }

  function mathDeck(kind, rand) {
    if (kind === "times") {
      const SETS = [[6, [[2, 3], [3, 2], [1, 6], [6, 1]]], [8, [[2, 4], [4, 2], [1, 8], [8, 1]]], [10, [[2, 5], [5, 2], [1, 10], [10, 1]]],
        [12, [[3, 4], [4, 3], [2, 6], [6, 2]]], [18, [[3, 6], [6, 3], [2, 9], [9, 2]]], [20, [[4, 5], [5, 4], [2, 10], [10, 2]]],
        [24, [[4, 6], [6, 4], [3, 8], [8, 3]]], [30, [[5, 6], [6, 5], [3, 10], [10, 3]]], [40, [[5, 8], [8, 5], [4, 10], [10, 4]]]];
      return quartetPages(SETS.map(([n, pairs]) => ({
        title: `${EN ? "Equals" : "שווה ל־"}${n}`,
        cards: pairs.map(([a, b]) => ({ pic: `<div class="pr-q-math"><bdi dir="ltr">${a} × ${b}</bdi>${dotArray(a, b)}</div>`, name: `<bdi dir="ltr">${a} × ${b} = ${n}</bdi>`, label: `<bdi dir="ltr">${a} × ${b}</bdi>` })),
      })));
    }
    const NAMES = EN ? ["Digit", "Dots", "Word", "Sum"] : ["ספרה", "נקודות", "מילה", "תרגיל"];
    return quartetPages(range(9, (i) => i + 2).map((n) => {
      const a = 1 + Math.floor(rand() * (n - 1));
      const views = [`<div class="pr-q-digit">${n}</div>`, `<div class="pr-q-frame">${tenFrame(n)}</div>`, `<div class="pr-q-word">${NUM_WORDS[n]}</div>`, `<div class="pr-q-digit pr-q-digit--sum"><bdi dir="ltr">${a} + ${n - a}</bdi></div>`];
      return { title: `${EN ? "Number" : "המספר"} ${n}`, cards: views.map((v, k) => ({ pic: v, name: NAMES[k], label: NAMES[k] })) };
    }));
  }

  function shapeDeck() {
    return quartetPages(Object.keys(SHAPE_PATHS).map((shape) => ({
      title: SHAPE_NAMES[shape],
      cards: BASIC_COLORS.map(([fill, name]) => ({ pic: `<div class="pr-q-shape">${shapeSvg(shape, fill)}</div>`, name: `${SHAPE_NAMES[shape]} ${name}`, label: name })),
    })));
  }

  // --- Origami: the steps page, and a square to cut out ---
  const ORIGAMI_PAPER = { cup: "sq", hat: "a4", plane: "a4", tulip: "sq", dog: "sq", cat: "sq" };
  function origamiPages(model, title, o) {
    const steps = A.ORIGAMI[model];
    const square = ORIGAMI_PAPER[model] === "sq";
    const cells = steps.map((s, i) => `<div class="pr-ori-step${i === steps.length - 1 ? " is-last" : ""}"><span class="pr-ori-num">${i + 1}</span><div class="pr-ori-fig">${s.svg}</div><div class="pr-ori-text">${esc(s.text)}</div></div>`).join("");
    const rows = Math.ceil(steps.length / 2);
    const pages = [sheet(`<div class="pr-ori-grid" style="--rows:${rows}">${cells}</div>`, {
      title, sub: square ? "צריך: דף ריבועי (אפשר לגזור את הריבוע בעמוד הבא)" : "צריך: דף רגיל (A4)",
    })];
    if (square && o.square !== "no") pages.push(paperSquares(1, null, true));
    return pages;
  }

  // Patterned squares to cut out and fold.
  const PATTERNS = [
    (c1, c2) => `<pattern id="P" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${c1}"/><circle cx="12" cy="12" r="5" fill="${c2}"/></pattern>`,
    (c1, c2) => `<pattern id="P" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="24" height="24" fill="${c1}"/><rect width="12" height="24" fill="${c2}"/></pattern>`,
    (c1, c2) => `<pattern id="P" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="${c1}"/><rect width="16" height="16" fill="${c2}"/><rect x="16" y="16" width="16" height="16" fill="${c2}"/></pattern>`,
    (c1, c2) => `<pattern id="P" width="30" height="20" patternUnits="userSpaceOnUse"><rect width="30" height="20" fill="${c1}"/><path d="M0 14 L7.5 6 L15 14 L22.5 6 L30 14" fill="none" stroke="${c2}" stroke-width="4"/></pattern>`,
    (c1, c2) => `<pattern id="P" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="${c1}"/><path d="M18 6 L21 14 L30 14 L23 19 L26 28 L18 22 L10 28 L13 19 L6 14 L15 14 Z" fill="${c2}"/></pattern>`,
    (c1, c2) => `<pattern id="P" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="${c1}"/><path d="M0 10 Q10 0 20 10 T40 10" fill="none" stroke="${c2}" stroke-width="4"/></pattern>`,
  ];
  const PAIRS = [["#bff3ec", "#00c9b7"], ["#fff3a6", "#ffb000"], ["#ffd6e8", "#ff7eb6"], ["#ffe0c2", "#ff9f40"], ["#e3d6ff", "#a66bff"], ["#d6e6ff", "#4d8dff"], ["#d4f5da", "#34c759"], ["#ffd6d6", "#ff5c5c"]];
  let patternId = 0;
  function patternSquare(k, pair, size) {
    const id = `prp${++patternId}`;
    const def = PATTERNS[k % PATTERNS.length](pair[0], pair[1]).replace('id="P"', `id="${id}"`);
    return `<svg viewBox="0 0 ${size} ${size}" class="pr-paper-sq" aria-hidden="true"><defs>${def}</defs><rect x="2" y="2" width="${size - 4}" height="${size - 4}" fill="url(#${id})" stroke="#000" stroke-width="2.5" stroke-dasharray="10 6"/></svg>`;
  }
  function paperSquares(count, rand, big) {
    if (big) {
      return sheet(`<div class="pr-cut-note">${esc("גוזרים לאורך הקו המקווקו — ומקפלים!")}</div><div class="pr-paper-one">${patternSquare(rand ? Math.floor(rand() * 6) : 0, PAIRS[0], 640)}</div>`, { title: "ריבוע לקיפול", cls: "" });
    }
    return range(count, (p) => {
      const cells = range(6, (i) => patternSquare(i + p, rand ? pick(PAIRS, rand) : PAIRS[(i + p * 3) % PAIRS.length], 330)).join("");
      return sheet(`<div class="pr-paper-grid">${cells}</div>`, { title: "נייר אוריגמי", sub: "גוזרים כל ריבוע לאורך הקו המקווקו" });
    });
  }

  // --- The box game ("קופסת הפתעות") ---
  const BOX_TEXTS = {
    tasks: ["קפצו 10 פעמים", "ספרו בדיחה", "עשו פרצוף מצחיק", "חקו קול של חיה", "רוצו במקום", "שירו שיר קצר", "תנו כיף לחבר", "הסתובבו 3 פעמים"],
    questions: ["מה המאכל הכי טעים?", "איזו חיה היית רוצה להיות?", "מה הצבע האהוב עליך?", "לאן היית רוצה לטוס?", "מה המשחק האהוב עליך?", "מה תרצה להיות כשתגדל?", "מה עושה אותך שמח?", "מה למדת היום?"],
  };
  function boxPage(kind, rand) {
    let texts = BOX_TEXTS[kind];
    if (kind === "times") texts = range(8, () => `${2 + Math.floor(rand() * 8)} × ${2 + Math.floor(rand() * 8)} = ?`);
    const S = 640;
    const q = S / 4;
    const cornerColors = [["#ff8a8a", EN ? "red" : "אדום"], ["#8fb8ff", EN ? "blue" : "כחול"], ["#9ee6a8", EN ? "green" : "ירוק"], ["#ffe66b", EN ? "yellow" : "צהוב"]];
    const parts = [];
    // Corner squares: the colors outside.
    [[0, 0], [3, 0], [3, 3], [0, 3]].forEach(([cx, cy], i) => {
      parts.push(`<rect x="${cx * q}" y="${cy * q}" width="${q}" height="${q}" fill="${cornerColors[i][0]}"/>`);
      parts.push(`<text x="${cx * q + q / 2}" y="${cy * q + q / 2 + 10}" font-size="28" font-weight="900" text-anchor="middle">${esc(cornerColors[i][1])}</text>`);
    });
    // Number triangles (incenters) and the hidden texts in the ring.
    const NUM = [[q + 47, 47, 1], [47, q + 47, 2], [47, 3 * q - 47, 3], [q + 47, S - 47, 4], [3 * q - 47, S - 47, 5], [S - 47, 3 * q - 47, 6], [S - 47, q + 47, 7], [3 * q - 47, 47, 8]];
    NUM.forEach(([x, y, n]) => parts.push(`<text x="${x}" y="${y + 13}" font-size="38" font-weight="900" text-anchor="middle">${n}</text>`));
    // The hidden texts: two in each side's ring triangle, turned to face out
    // (they read the right way up when that flap is lifted).
    [0, 1, 2, 3].forEach((side) => [0, 1].forEach((half) => {
      const x = half ? 2 * q + 4 : 2 * q - 104;
      parts.push(`<g transform="rotate(${side * 90} ${2 * q} ${2 * q})"><foreignObject x="${x}" y="90" width="100" height="66"><div xmlns="http://www.w3.org/1999/xhtml" class="pr-fo">${esc(texts[side * 2 + half] || "")}</div></foreignObject></g>`);
    }));
    const L = (x1, y1, x2, y2, w = 2.5) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="${w}"/>`;
    const lines = [
      L(q, 0, q, S), L(3 * q, 0, 3 * q, S), L(0, q, S, q), L(0, 3 * q, S, 3 * q),
      L(2 * q, 0, 2 * q, q), L(2 * q, 3 * q, 2 * q, S), L(0, 2 * q, q, 2 * q), L(3 * q, 2 * q, S, 2 * q),
      L(2 * q, 0, 0, 2 * q), L(0, 2 * q, 2 * q, S), L(2 * q, S, S, 2 * q), L(S, 2 * q, 2 * q, 0),
    ].join("");
    const center = `<circle cx="${2 * q}" cy="${2 * q}" r="46" fill="#fff3a6" stroke="#000" stroke-width="2.5"/><path d="M${2 * q - 20} ${2 * q + 4} Q${2 * q} ${2 * q + 26} ${2 * q + 20} ${2 * q + 4}" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"/><circle cx="${2 * q - 14}" cy="${2 * q - 12}" r="5"/><circle cx="${2 * q + 14}" cy="${2 * q - 12}" r="5"/>`;
    const svg = `<svg viewBox="-4 -4 ${S + 8} ${S + 8}" class="pr-box-svg" aria-hidden="true" direction="${EN ? "ltr" : "rtl"}">${parts.join("")}${lines}${center}<rect x="0" y="0" width="${S}" height="${S}" fill="none" stroke="#000" stroke-width="3" stroke-dasharray="12 7"/></svg>`;
    const steps = ["גוזרים את הריבוע לאורך הקו המקווקו.", "הופכים את הדף, הציור למטה. מקפלים את 4 הפינות אל המרכז.", "הופכים שוב, ומקפלים שוב את 4 הפינות אל המרכז.", "מקפלים לחצי, ומכניסים אצבעות מתחת לריבועים הצבעוניים.", "משחקים: בוחרים צבע, אחר כך מספר — ופותחים לגלות מה מסתתר!"];
    return sheet(`<div class="pr-box">${svg}<ol class="pr-steps">${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></div>`, { title: "קופסת הפתעות" });
  }

  // --- Die ---
  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[25, 25], [50, 50], [75, 75]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 22], [72, 22], [28, 50], [72, 50], [28, 78], [72, 78]] };
  const pipsSvg = (n, r = 9, fill = "#000") => (PIPS[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join("");
  const DIE_ACTIONS = ["קפצו!", "מחאו כפיים", "הסתובבו", "געו באף", "צחקו בקול", "עמדו על רגל אחת"];
  function dieNet(kind, f = 140) {
    const T = 24;
    const faces = { top: [1, 0, 2], left: [0, 1, 3], front: [1, 1, 1], right: [2, 1, 4], back: [3, 1, 6], bottom: [1, 2, 5] };
    const tab = (x1, y1, x2, y2, ox, oy) => {
      const ix = (x2 - x1) * 0.16;
      const iy = (y2 - y1) * 0.16;
      return `<path d="M${x1} ${y1} L${x1 + ix + ox} ${y1 + iy + oy} L${x2 - ix + ox} ${y2 - iy + oy} L${x2} ${y2} Z" fill="#e8ecf0" stroke="#000" stroke-width="2" stroke-dasharray="6 4"/>`;
    };
    const tabs = [
      tab(f, 0, 2 * f, 0, 0, -T), tab(f, 0, f, f, -T, 0), tab(2 * f, 0, 2 * f, f, T, 0),
      tab(f, 3 * f, 2 * f, 3 * f, 0, T), tab(f, 2 * f, f, 3 * f, -T, 0), tab(2 * f, 2 * f, 2 * f, 3 * f, T, 0), tab(4 * f, f, 4 * f, 2 * f, T, 0),
    ].join("");
    const content = (n) => {
      if (kind === "dots") return `<g transform="scale(${f / 100})">${pipsSvg(n, 9)}</g>`;
      if (kind === "numbers") return `<text x="${f / 2}" y="${f / 2 + 26}" font-size="74" font-weight="900" text-anchor="middle">${n}</text>`;
      if (kind === "colors") return `<rect x="${f * 0.18}" y="${f * 0.18}" width="${f * 0.64}" height="${f * 0.64}" rx="12" fill="${["#ff5c5c", "#3d7be0", "#3cc45a", "#ffe135", "#ff9f40", "#a66bff"][n - 1]}" stroke="#000" stroke-width="2.5"/>`;
      if (kind === "actions") {
        return `<foreignObject x="8" y="8" width="${f - 16}" height="${f - 16}"><div xmlns="http://www.w3.org/1999/xhtml" class="pr-fo pr-fo--die">${esc(DIE_ACTIONS[n - 1])}</div></foreignObject>`;
      }
      return "";
    };
    const cells = Object.values(faces).map(([cx, cy, n]) => `<g transform="translate(${cx * f} ${cy * f})"><rect width="${f}" height="${f}" fill="#fff" stroke="#000" stroke-width="2.5"/>${content(n)}</g>`).join("");
    return `<svg viewBox="${-T - 3} ${-T - 3} ${4 * f + 2 * T + 6} ${3 * f + 2 * T + 6}" class="pr-die" aria-hidden="true" direction="${EN ? "ltr" : "rtl"}">${tabs}${cells}</svg>`;
  }

  // --- Mini book: one sheet, 8 little pages (cut + fold) ---
  const BOOKS = {
    me: { title: "הספר שלי", pages: ["זה אני", "החיה שאני הכי אוהב", "האוכל שאני הכי אוהב", "המשחק שאני הכי אוהב", "כשאהיה גדול אהיה", "מה הכי משמח אותי"] },
    count: { title: "ספר הספירה שלי", pages: ["1 — ציירו שמש אחת", "2 — ציירו שני עצים", "3 — ציירו שלושה כדורים", "4 — ציירו ארבעה פרחים", "5 — ציירו חמישה כוכבים", "6 — ציירו שישה דגים"] },
    trip: { title: "הטיול שלי", pages: ["לאן נסעתי?", "איך נסעתי?", "מה ראיתי בדרך?", "מה אכלתי?", "הדבר הכי מצחיק", "מה הכי אהבתי"] },
  };
  function miniBook(key) {
    const b = BOOKS[key];
    const page = (n) => {
      if (n === 1) return `<div class="pr-mb-page pr-mb-cover"><div class="pr-mb-title">${esc(b.title)}</div><div class="pr-mb-star">${shapeSvg("star", "#ffe135")}</div><div class="pr-mb-line">${EN ? "By" : "מאת"}: <span></span></div></div>`;
      if (n === 8) return `<div class="pr-mb-page pr-mb-cover"><div class="pr-mb-title">${EN ? "The End" : "סוף"}</div><div class="pr-mb-line pr-mb-small">pleyschool.com</div></div>`;
      return `<div class="pr-mb-page"><div class="pr-mb-head">${esc(b.pages[n - 2])}</div><div class="pr-mb-draw"></div><div class="pr-mb-num">${n}</div></div>`;
    };
    const left = [1, 8, 7, 6];
    const right = [2, 3, 4, 5];
    const cells = range(4, (r) => `<div class="pr-mb-cell"><div class="pr-mb-rot pr-mb-rot--cw">${page(left[r])}</div></div><div class="pr-mb-cell"><div class="pr-mb-rot pr-mb-rot--ccw">${page(right[r])}</div></div>`).join("");
    const how = ["מקפלים את הדף לחצי לאורך, ופותחים.", "מקפלים לחצי לרוחב, ושוב לחצי, ופותחים.", "מקפלים לחצי לרוחב, וגוזרים בקו האדום באמצע.", "פותחים, מקפלים לאורך, ודוחפים את הקצוות פנימה.", "מקפלים את הדפים לספר — ומציירים!"];
    return [
      sheet(`<div class="pr-mb">${cells}<div class="pr-mb-cut"></div></div>`, { cls: "pr-sheet--full" }),
      sheet(`<ol class="pr-steps pr-steps--big">${how.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`, { title: "איך מקפלים את הספר?" }),
    ];
  }

  // --- Masks and finger puppets ---
  function maskPage(key) {
    const f = A.FACES[key];
    return sheet(`<div class="pr-mask"><svg viewBox="-8 -8 216 216" aria-hidden="true">${f.draw(true)}<circle cx="22" cy="104" r="5" fill="#fff" stroke="#000" stroke-width="2" stroke-dasharray="3 3"/><circle cx="178" cy="104" r="5" fill="#fff" stroke="#000" stroke-width="2" stroke-dasharray="3 3"/></svg></div>`, {
      title: `${EN ? "Mask" : "מסכה"}: ${f.name}`, sub: "צובעים, גוזרים מסביב ואת העיניים, ומחברים גומי בחורים שבצדדים.",
    });
  }
  function puppetsPage() {
    const cells = Object.keys(A.FACES).map((k) => `<div class="pr-pup"><svg viewBox="-6 -6 212 212" aria-hidden="true">${A.FACES[k].draw(false)}</svg><div class="pr-pup-band"><span>${esc("מגלגלים ומדביקים כאן")}</span></div></div>`).join("");
    return sheet(`<div class="pr-pup-grid">${cells}</div>`, { title: "בובות אצבע", sub: "צובעים, גוזרים, מגלגלים את הרצועה סביב האצבע ומדביקים." });
  }

  function bookmarksPage() {
    const MARKS = [["owl", "קורא אלוף"], ["lion", "ספר טוב הוא חבר"], ["cat", "עוד פרק אחד!"], ["bear", "כאן עצרתי"]];
    const pattern = (k) => {
      const items = [];
      for (let i = 0; i < 12; i++) {
        const y = 20 + i * 52;
        if (k === 0) items.push(`<circle cx="40" cy="${y}" r="16" fill="#fff" stroke="#000" stroke-width="2.4"/><circle cx="100" cy="${y + 26}" r="16" fill="#fff" stroke="#000" stroke-width="2.4"/>`);
        else if (k === 1) items.push(`<path d="M50 ${y - 18} L58 ${y - 2} L76 ${y} L62 ${y + 12} L66 ${y + 30} L50 ${y + 20} L34 ${y + 30} L38 ${y + 12} L24 ${y} L42 ${y - 2} Z" fill="#fff" stroke="#000" stroke-width="2.4" stroke-linejoin="round" transform="translate(${i % 2 ? 46 : 10} 0)"/>`);
        else if (k === 2) items.push(`<path d="M10 ${y} L40 ${y + 26} L70 ${y} L100 ${y + 26} L130 ${y}" fill="none" stroke="#000" stroke-width="2.4"/>`);
        else items.push(`<rect x="${i % 2 ? 22 : 62}" y="${y - 16}" width="56" height="34" rx="17" fill="#fff" stroke="#000" stroke-width="2.4"/>`);
      }
      return `<svg viewBox="0 0 140 626" class="pr-bm-pat" aria-hidden="true">${items.join("")}</svg>`;
    };
    const cells = MARKS.map(([face, text], k) => `<div class="pr-bm"><span class="pr-bm-hole"></span><svg viewBox="-6 -6 212 212" class="pr-bm-face" aria-hidden="true">${A.FACES[face].draw(false)}</svg><div class="pr-bm-text">${esc(text)}</div>${pattern(k)}</div>`).join("");
    return sheet(`<div class="pr-bm-grid">${cells}</div>`, { title: "סימניות לצביעה", sub: "צובעים וגוזרים. אפשר לקשור חוט בחור למעלה." });
  }

  // --- Memory cards ---
  const MEMORY_SETS = {
    animals: ["cat", "dog", "rabbit", "lion", "elephant", "monkey", "apple", "banana", "carrot", "pizza", "cake", "icecream"],
    world: ["car", "bus", "truck", "train", "plane", "boat", "sun", "moon", "star", "cloud", "rainbow", "tree"],
    home: ["bed", "chair", "lamp", "tv", "clock", "book", "pencil", "scissors", "bag", "ruler", "cup", "kettle"],
  };
  function memoryPages(o) {
    const cards = [];
    MEMORY_SETS[o.set].forEach((id) => {
      cards.push(`<div class="pr-mem"><img src="${pic(id)}" alt=""></div>`);
      if (o.mode === "pics") cards.push(`<div class="pr-mem"><img src="${pic(id)}" alt=""></div>`);
      else cards.push(`<div class="pr-mem pr-mem--word">${wordHtml(id, o.mode === "en" ? "en" : "he")}</div>`);
    });
    return [0, 12].map((s) => sheet(`<div class="pr-mem-grid">${cards.slice(s, s + 12).join("")}</div>`, { cls: "pr-sheet--full" }));
  }

  // --- Domino ---
  const DOMINO_PICS = ["sun", "cat", "apple", "car", "fish", "star", "ball"];
  function dominoPage(kind) {
    const half = (n) => {
      if (kind === "digits") return `<span class="pr-dom-digit">${n}</span>`;
      if (kind === "pics") return n === 0 ? "" : `<img src="${pic(DOMINO_PICS[n])}" alt="">`;
      return `<svg viewBox="0 0 100 100" aria-hidden="true">${pipsSvg(n, 9)}</svg>`;
    };
    const tiles = [];
    for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) tiles.push(`<div class="pr-dom"><div class="pr-dom-half">${half(a)}</div><div class="pr-dom-half">${half(b)}</div></div>`);
    return [sheet(`<div class="pr-dom-grid">${tiles.join("")}</div>`, { title: "דומינו", sub: "גוזרים את 28 האבנים. מחברים אבן לאבן עם אותו סימן." })];
  }

  // --- Bingo ---
  const BINGO_PICS = ["cat", "dog", "fish", "bird", "lion", "elephant", "monkey", "rabbit", "apple", "banana", "carrot", "bread", "cake", "icecream", "car", "bus", "plane", "boat", "sun", "moon", "star", "tree", "flower", "ball"];
  function bingoPages(o, rand) {
    const pool = o.kind === "numbers" ? range(30, (i) => i + 1) : BINGO_PICS;
    const cell = (x) => {
      if (o.kind === "numbers") return `<span class="pr-bingo-num">${x}</span>`;
      if (o.kind === "words") return `<span class="pr-bingo-word">${wordHtml(x, "en")}</span>`;
      return `<img src="${pic(x)}" alt="">`;
    };
    const boards = range(6, (b) => `<div class="pr-bingo"><div class="pr-bingo-head">${EN ? "BINGO" : "בינגו"} <small>${b + 1}</small></div><div class="pr-bingo-grid">${shuffle(pool, rand).slice(0, 16).map((x) => `<div>${cell(x)}</div>`).join("")}</div></div>`);
    const pages = [0, 2, 4].map((s) => sheet(`<div class="pr-bingo-page">${boards.slice(s, s + 2).join("")}</div>`, { cls: "pr-sheet--full" }));
    const calls = pool.map((x) => `<div class="pr-call">${o.kind === "numbers" ? `<span class="pr-bingo-num">${x}</span>` : `<img src="${pic(x)}" alt="">`}</div>`).join("");
    pages.push(sheet(`<div class="pr-call-grid" style="grid-template-columns:repeat(${pool.length === 24 ? 4 : 5}, 1fr)">${calls}</div>`, { title: "כרטיסי הקריאה", sub: "גוזרים, מערבבים, ומוציאים אחד בכל פעם." }));
    return pages;
  }

  // --- Snakes and ladders ---
  function snakesPage() {
    const N = 10;
    const C = 68;
    const center = (n) => {
      const row = Math.floor((n - 1) / N);
      const k = (n - 1) % N;
      const col = row % 2 === 0 ? (EN ? k : N - 1 - k) : (EN ? N - 1 - k : k);
      return [col * C + C / 2, (N - 1 - row) * C + C / 2];
    };
    const FILL = ["#d6f7f3", "#fff6c2", "#ffe0ee", "#e3ecff"];
    let cells = "";
    for (let n = 1; n <= 100; n++) {
      const [x, y] = center(n);
      cells += `<rect x="${x - C / 2}" y="${y - C / 2}" width="${C}" height="${C}" fill="${FILL[(n + Math.floor((n - 1) / N)) % 4]}" stroke="#000" stroke-width="1.5"/><text x="${x - C / 2 + 6}" y="${y - C / 2 + 18}" font-size="15" font-weight="800" text-anchor="start" direction="ltr">${n}</text>`;
    }
    const LADDERS = [[3, 22], [8, 30], [28, 55], [36, 44], [51, 67], [71, 92], [80, 99]];
    const SNAKES = [[17, 6], [47, 26], [62, 19], [87, 57], [93, 73], [98, 78]];
    const ladders = LADDERS.map(([a, b]) => {
      const [x1, y1] = center(a);
      const [x2, y2] = center(b);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      const nx = (-dy / len) * 11;
      const ny = (dx / len) * 11;
      const rungs = range(Math.max(2, Math.floor(len / 26)), (i) => {
        const t = (i + 0.7) / Math.max(2, Math.floor(len / 26));
        return `<line x1="${x1 + dx * t + nx}" y1="${y1 + dy * t + ny}" x2="${x1 + dx * t - nx}" y2="${y1 + dy * t - ny}" stroke="#7a4a22" stroke-width="5"/>`;
      }).join("");
      return `<g stroke-linecap="round">${rungs}<line x1="${x1 + nx}" y1="${y1 + ny}" x2="${x2 + nx}" y2="${y2 + ny}" stroke="#7a4a22" stroke-width="6"/><line x1="${x1 - nx}" y1="${y1 - ny}" x2="${x2 - nx}" y2="${y2 - ny}" stroke="#7a4a22" stroke-width="6"/></g>`;
    }).join("");
    const SNAKE_COLORS = ["#34c759", "#ff9f40", "#a66bff", "#ff5c5c", "#00c9b7", "#4d8dff"];
    const snakes = SNAKES.map(([a, b], i) => {
      const [x1, y1] = center(a);
      const [x2, y2] = center(b);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len;
      const ny = dx / len;
      const waves = Math.max(2, Math.round(len / 70));
      let d = `M${x1} ${y1}`;
      for (let k = 1; k <= waves; k++) {
        const t0 = (k - 0.5) / waves;
        const t1 = k / waves;
        const s = k % 2 ? 22 : -22;
        d += ` Q${x1 + dx * t0 + nx * s} ${y1 + dy * t0 + ny * s} ${x1 + dx * t1} ${y1 + dy * t1}`;
      }
      const c = SNAKE_COLORS[i % SNAKE_COLORS.length];
      return `<path d="${d}" fill="none" stroke="#000" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="13" fill="${c}" stroke="#000" stroke-width="3"/><circle cx="${x1 - 4}" cy="${y1 - 3}" r="2.6"/><circle cx="${x1 + 4}" cy="${y1 - 3}" r="2.6"/>`;
    }).join("");
    const [sx, sy] = center(1);
    const [ex, ey] = center(100);
    const marks = `<text x="${sx}" y="${sy + 24}" font-size="13" font-weight="900" text-anchor="middle">${EN ? "START" : "התחלה"}</text><path d="M${ex} ${ey - 4} l5 -12 l5 12 l12 1 l-9 8 l3 12 l-11 -7 l-11 7 l3 -12 l-9 -8 z" transform="translate(-5 6)" fill="#ffe135" stroke="#000" stroke-width="2"/>`;
    const board = `<svg viewBox="-3 -3 ${N * C + 6} ${N * C + 6}" class="pr-snakes" aria-hidden="true">${cells}${ladders}${snakes}${marks}<rect x="0" y="0" width="${N * C}" height="${N * C}" fill="none" stroke="#000" stroke-width="4"/></svg>`;
    const rules = ["כל שחקן בתורו זורק קובייה ומתקדם.", "עומדים בתחתית סולם? מטפסים למעלה!", "עומדים על ראש נחש? מחליקים למטה.", "מי שמגיע ראשון ל־100 — מנצח!"];
    return [sheet(`${board}<ul class="pr-rules">${rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>`, { title: "סולמות ונחשים", sub: "צריך: קובייה ושני כלים קטנים (אפשר מטבעות)" })];
  }

  // --- Pencil games ---
  function tttPage() {
    const board = `<svg viewBox="0 0 90 90" aria-hidden="true"><g stroke="#000" stroke-width="3.4" stroke-linecap="round"><path d="M32 6 V84 M58 6 V84 M6 32 H84 M6 58 H84"/></g></svg>`;
    return [sheet(`<div class="pr-ttt-grid">${range(12, () => `<div class="pr-ttt">${board}</div>`).join("")}</div>`, { title: "איקס עיגול", sub: "שלושה סימנים בשורה, בטור או באלכסון — מנצחים!" })];
  }

  function dotsPage() {
    const n = 8;
    const g = 52;
    const grid = () => `<div class="pr-dots"><svg viewBox="0 0 ${(n - 1) * g + 30} ${(n - 1) * g + 30}" aria-hidden="true">${range(n * n, (i) => `<circle cx="${15 + (i % n) * g}" cy="${15 + Math.floor(i / n) * g}" r="6" fill="#000"/>`).join("")}</svg><div class="pr-score"><span>${EN ? "Player 1" : "שחקן 1"}: ____</span><span>${EN ? "Player 2" : "שחקן 2"}: ____</span></div></div>`;
    return [sheet(`<div class="pr-dots-wrap">${grid()}${grid()}</div>`, { title: "נקודות וריבועים", sub: "בכל תור מחברים שתי נקודות. סוגרים ריבוע? כותבים בו את האות שלכם ומשחקים שוב." })];
  }

  function shipsPage() {
    const N = 10;
    const C = 36;
    const letters = range(N, (i) => (EN ? String.fromCharCode(65 + i) : String.fromCharCode(0x05d0 + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9][i])));
    const board = (title) => {
      let s = "";
      for (let i = 0; i < N; i++) {
        const x = EN ? C + i * C : (N - 1 - i) * C;
        s += `<text x="${x + C / 2}" y="${C * 0.7}" font-size="18" font-weight="800" text-anchor="middle">${letters[i]}</text>`;
        s += `<text x="${EN ? C / 2 : N * C + C / 2}" y="${C + i * C + C * 0.68}" font-size="16" font-weight="800" text-anchor="middle">${i + 1}</text>`;
      }
      const ox = EN ? C : 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) s += `<rect x="${ox + c * C}" y="${C + r * C}" width="${C}" height="${C}" fill="#eef8ff" stroke="#000" stroke-width="1.4"/>`;
      return `<div class="pr-ships-board"><div class="pr-ships-title">${esc(title)}</div><svg viewBox="0 0 ${(N + 1) * C} ${(N + 1) * C}" aria-hidden="true">${s}</svg></div>`;
    };
    const FLEET = [[5, "נושאת מטוסים"], [4, "משחתת"], [3, "צוללת"], [3, "סירת סיור"], [2, "סירה קטנה"]];
    const fleet = FLEET.map(([n, name]) => `<li><span class="pr-ship">${range(n, () => "<i></i>").join("")}</span>${esc(name)}</li>`).join("");
    return [sheet(`<div class="pr-ships">${board("הים שלי")}${board("הים של היריב")}</div><ul class="pr-fleet">${fleet}</ul>`, {
      title: "צוללות", sub: "מציירים את הספינות בים שלכם. בתורות מנחשים משבצת (למשל: ב־4). פגיעה? מסמנים איקס!", name: true,
    })];
  }

  // --- Maze (a new one every time) ---
  function mazeSvg(cols, rows, rand) {
    const seen = range(rows, () => range(cols, () => false));
    const walls = range(rows, () => range(cols, () => [true, true, true, true])); // top right bottom left
    const stack = [[0, 0]];
    seen[0][0] = true;
    const D = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]];
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const next = shuffle(D, rand).filter(([dx, dy]) => seen[y + dy]?.[x + dx] === false);
      if (!next.length) { stack.pop(); continue; }
      const [dx, dy, w, back] = next[0];
      walls[y][x][w] = false;
      walls[y + dy][x + dx][back] = false;
      seen[y + dy][x + dx] = true;
      stack.push([x + dx, y + dy]);
    }
    const startCol = EN ? 0 : cols - 1;
    const endCol = EN ? cols - 1 : 0;
    walls[0][startCol][0] = false;
    walls[rows - 1][endCol][2] = false;
    const c = 30;
    let d = "";
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const X = x * c;
      const Y = y * c;
      const [t, r, b, l] = walls[y][x];
      if (t) d += `M${X} ${Y}h${c}`;
      if (l) d += `M${X} ${Y}v${c}`;
      if (y === rows - 1 && b) d += `M${X} ${Y + c}h${c}`;
      if (x === cols - 1 && r) d += `M${X + c} ${Y}v${c}`;
    }
    const sx = startCol * c + c / 2;
    const ex = endCol * c + c / 2;
    const H = rows * c;
    return `<svg viewBox="-12 -46 ${cols * c + 24} ${H + 92}" aria-hidden="true"><path d="${d}" fill="none" stroke="#000" stroke-width="3.4" stroke-linecap="square"/>
      <text x="${sx}" y="-24" font-size="17" font-weight="900" text-anchor="middle">${EN ? "START" : "התחלה"}</text><path d="M${sx} -18 v14 m-6 -6 l6 6 l6 -6" fill="none" stroke="#e8414e" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${ex} ${H + 10} l5 12 l13 1 l-10 8 l3 13 l-11 -7 l-11 7 l3 -13 l-10 -8 l13 -1 z" fill="#ffe135" stroke="#000" stroke-width="2"/></svg>`;
  }
  const MAZE_SIZE = { easy: [9, 11], mid: [14, 18], hard: [20, 26] };
  function mazePages(o, rand) {
    const [cols, rows] = MAZE_SIZE[o.level];
    return range(2, () => sheet(`<div class="pr-maze">${mazeSvg(cols, rows, rand)}</div>`, { title: "מבוך", sub: "מוצאים את הדרך מההתחלה אל הכוכב.", name: true }));
  }

  // --- Word search ---
  const WS_THEMES = {
    animals: ["cat", "dog", "fish", "bird", "cow", "horse", "duck", "rabbit", "lion", "elephant", "monkey"],
    food: ["apple", "banana", "orange", "carrot", "bread", "cheese", "egg", "milk", "pizza", "cake", "water"],
    transport: ["car", "bus", "truck", "train", "plane", "boat", "bike", "helicopter"],
    school: ["book", "notebook", "pencil", "pen", "eraser", "ruler", "scissors", "bag", "computer", "clock"],
    home: ["door", "window", "bed", "table", "chair", "sofa", "lamp", "bath", "house"],
    nature: ["sun", "cloud", "rain", "snow", "wind", "rainbow", "moon", "star", "tree", "flower"],
  };
  const HEB_FILL = range(22, (i) => String.fromCharCode([0x5d0, 0x5d1, 0x5d2, 0x5d3, 0x5d4, 0x5d5, 0x5d6, 0x5d7, 0x5d8, 0x5d9, 0x5db, 0x5dc, 0x5de, 0x5e0, 0x5e1, 0x5e2, 0x5e4, 0x5e6, 0x5e7, 0x5e8, 0x5e9, 0x5ea][i]));
  function wordSearch(o, rand) {
    const latin = EN || o.lang === "en";
    const size = o.level === "hard" ? 12 : 9;
    const want = o.level === "hard" ? 10 : 8;
    let entries = WS_THEMES[o.theme].map((id) => {
      const w = latin ? word(id, "en").toUpperCase() : word(id, "he");
      return { id, w, letters: [...w.replace(/[^A-Zא-ת]/g, "")] };
    }).filter((e) => !/\s/.test(e.w) && e.letters.length >= 2 && e.letters.length <= size);
    entries = shuffle(entries, rand).slice(0, want);
    const dirs = latin ? [[1, 0], [0, 1]] : [[-1, 0], [0, 1]];
    if (o.level === "hard") dirs.push([1, 1], [-1, 1]);
    const grid = range(size, () => range(size, () => ""));
    const placed = [];
    entries.sort((a, b) => b.letters.length - a.letters.length).forEach((e) => {
      for (let tries = 0; tries < 300; tries++) {
        const [dx, dy] = pick(dirs, rand);
        const L = e.letters.length;
        const x0 = Math.floor(rand() * size);
        const y0 = Math.floor(rand() * size);
        const x1 = x0 + dx * (L - 1);
        const y1 = y0 + dy * (L - 1);
        if (x1 < 0 || x1 >= size || y1 < 0 || y1 >= size) continue;
        if (e.letters.some((ch, i) => grid[y0 + dy * i][x0 + dx * i] && grid[y0 + dy * i][x0 + dx * i] !== ch)) continue;
        e.letters.forEach((ch, i) => { grid[y0 + dy * i][x0 + dx * i] = ch; });
        placed.push({ ...e, x0, y0, dx, dy });
        return;
      }
    });
    const fill = latin ? range(26, (i) => String.fromCharCode(65 + i)) : HEB_FILL;
    const solved = grid.map((row) => row.slice());
    grid.forEach((row) => row.forEach((ch, x) => { if (!ch) row[x] = pick(fill, rand); }));
    const table = (g, answers) => {
      const C = 52;
      let s = "";
      g.forEach((row, y) => row.forEach((ch, x) => {
        s += `<text x="${x * C + C / 2}" y="${y * C + C / 2 + 10}" font-size="${answers ? 26 : 30}" font-weight="700" text-anchor="middle"${answers && !solved[y][x] ? ' fill="#bbb"' : ""}>${ch}</text>`;
      }));
      const marks = answers ? placed.map((p) => {
        const L = p.letters.length - 1;
        return `<line x1="${p.x0 * C + C / 2}" y1="${p.y0 * C + C / 2}" x2="${(p.x0 + p.dx * L) * C + C / 2}" y2="${(p.y0 + p.dy * L) * C + C / 2}" stroke="#ffe135" stroke-width="34" stroke-linecap="round" opacity=".75"/>`;
      }).join("") : "";
      return `<svg viewBox="0 0 ${size * C} ${size * C}" class="pr-ws-grid" aria-hidden="true"><rect width="${size * C}" height="${size * C}" fill="#fff" stroke="#000" stroke-width="3" rx="10"/>${marks}${s}</svg>`;
    };
    const list = placed.slice().sort((a, b) => a.id.localeCompare(b.id)).map((p) => `<li><span class="pr-ws-box"></span><img src="${pic(p.id)}" alt="">${latin ? `<bdi dir="ltr">${esc(p.w)}</bdi>` : esc(p.w)}</li>`).join("");
    const sub = latin ? "Find the words. They go across and down." : o.level === "hard" ? "מוצאים את המילים: לרוחב (מימין לשמאל), למטה ובאלכסון." : "מוצאים את המילים: לרוחב (מימין לשמאל) ולמטה.";
    return [
      sheet(`<div class="pr-ws">${table(grid, false)}<ul class="pr-ws-list">${list}</ul></div>`, { title: "תפזורת", sub, name: true }),
      sheet(`<div class="pr-ws pr-ws--answers">${table(grid, true)}</div>`, { title: "תפזורת — פתרון" }),
    ];
  }

  // --- Sudoku for kids ---
  const SUDOKU = { s4: [4, 2, 2, 6], n4: [4, 2, 2, 6], s6: [6, 2, 3, 4], s9: [9, 3, 3, 2] };
  function sudokuMake(n, br, bc, rand) {
    const g = range(n * n, () => 0);
    const ok = (grid, i, v) => {
      const r = Math.floor(i / n);
      const c = i % n;
      for (let k = 0; k < n; k++) if (grid[r * n + k] === v || grid[k * n + c] === v) return false;
      const r0 = r - (r % br);
      const c0 = c - (c % bc);
      for (let y = 0; y < br; y++) for (let x = 0; x < bc; x++) if (grid[(r0 + y) * n + c0 + x] === v) return false;
      return true;
    };
    const fillAll = (i) => {
      if (i === n * n) return true;
      for (const v of shuffle(range(n, (k) => k + 1), rand)) {
        if (ok(g, i, v)) { g[i] = v; if (fillAll(i + 1)) return true; g[i] = 0; }
      }
      return false;
    };
    fillAll(0);
    const count = (grid, limit) => {
      const i = grid.indexOf(0);
      if (i < 0) return 1;
      let total = 0;
      for (let v = 1; v <= n && total < limit; v++) if (ok(grid, i, v)) { grid[i] = v; total += count(grid, limit - total); grid[i] = 0; }
      return total;
    };
    const puzzle = g.slice();
    const target = { 4: 6, 6: 15, 9: 34 }[n];
    let left = n * n;
    for (const i of shuffle(range(n * n), rand)) {
      if (left <= target) break;
      const keep = puzzle[i];
      puzzle[i] = 0;
      if (count(puzzle.slice(), 2) !== 1) puzzle[i] = keep;
      else left--;
    }
    return { puzzle, solution: g };
  }
  const SUDOKU_SHAPES = [["circle", "#ff5c5c"], ["square", "#3d7be0"], ["triangle", "#3cc45a"], ["star", "#ffe135"]];
  function sudokuGrid(grid, n, br, bc, shapes, small) {
    const C = 60;
    let s = "";
    grid.forEach((v, i) => {
      const x = (i % n) * C;
      const y = Math.floor(i / n) * C;
      s += `<rect x="${x}" y="${y}" width="${C}" height="${C}" fill="#fff" stroke="#000" stroke-width="1.5"/>`;
      if (!v) return;
      if (shapes) s += `<g transform="translate(${x + 8} ${y + 8}) scale(.44)"><g fill="${SUDOKU_SHAPES[v - 1][1]}" stroke="#000" stroke-width="6" stroke-linejoin="round">${SHAPE_PATHS[SUDOKU_SHAPES[v - 1][0]]}</g></g>`;
      else s += `<text x="${x + C / 2}" y="${y + C / 2 + 12}" font-size="34" font-weight="800" text-anchor="middle">${v}</text>`;
    });
    for (let r = 0; r <= n; r += br) s += `<line x1="0" y1="${r * C}" x2="${n * C}" y2="${r * C}" stroke="#000" stroke-width="4.5"/>`;
    for (let c = 0; c <= n; c += bc) s += `<line x1="${c * C}" y1="0" x2="${c * C}" y2="${n * C}" stroke="#000" stroke-width="4.5"/>`;
    return `<svg viewBox="-3 -3 ${n * C + 6} ${n * C + 6}" class="pr-sud${small ? " pr-sud--small" : ""}" aria-hidden="true">${s}</svg>`;
  }
  function sudokuPages(o, rand) {
    const [n, br, bc, per] = SUDOKU[o.kind];
    const shapes = o.kind === "s4";
    const games = range(per, () => sudokuMake(n, br, bc, rand));
    const sub = shapes ? "בכל שורה, בכל טור ובכל ריבוע — כל צורה פעם אחת." : `בכל שורה, בכל טור ובכל מלבן — כל מספר מ־1 עד ${n} פעם אחת.`;
    const legend = shapes ? `<div class="pr-sud-legend">${SUDOKU_SHAPES.map(([sh, c]) => shapeSvg(sh, c)).join("")}</div>` : "";
    return [
      sheet(`${legend}<div class="pr-sud-grid pr-sud-grid--${per}">${games.map((g) => sudokuGrid(g.puzzle, n, br, bc, shapes)).join("")}</div>`, { title: "סודוקו", sub, name: true }),
      sheet(`<div class="pr-sud-grid pr-sud-grid--answers">${games.map((g) => sudokuGrid(g.solution, n, br, bc, shapes, true)).join("")}</div>`, { title: "סודוקו — פתרון" }),
    ];
  }

  // --- Color by number / by sums ---
  const PRODUCTS = [6, 8, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 49, 54, 56, 63, 64, 72, 81];
  function colorPage(o, rand) {
    const p = A.PIXELS[o.pic];
    const keys = Object.keys(p.colors);
    let values;
    if (o.mode === "plus") values = shuffle(range(9, (i) => i + 2), rand).slice(0, keys.length);
    else if (o.mode === "minus") values = shuffle(range(9, (i) => i + 1), rand).slice(0, keys.length);
    else if (o.mode === "times") values = shuffle(PRODUCTS, rand).slice(0, keys.length);
    else values = keys.map(Number);
    const valueOf = Object.fromEntries(keys.map((k, i) => [k, values[i]]));
    const exercise = (v) => {
      if (o.mode === "plus") { const a = 1 + Math.floor(rand() * (v - 1)); return `${a}+${v - a}`; }
      if (o.mode === "minus") { const b = 1 + Math.floor(rand() * 9); return `${v + b}−${b}`; }
      if (o.mode === "times") {
        const pairs = [];
        for (let a = 2; a <= 10; a++) if (v % a === 0 && v / a >= 1 && v / a <= 10) pairs.push(`${a}×${v / a}`);
        return pick(pairs, rand);
      }
      return String(v);
    };
    const C = Math.floor(Math.min(700 / p.w, 760 / p.h));
    const small = o.mode !== "numbers";
    let s = "";
    p.rows.forEach((row, y) => [...row].forEach((d, x) => {
      s += `<rect x="${x * C}" y="${y * C}" width="${C}" height="${C}" fill="#fff" stroke="#555" stroke-width="1.2"/><text x="${x * C + C / 2}" y="${y * C + C / 2 + (small ? 5 : 8)}" font-size="${small ? Math.min(15, C * 0.28) : Math.min(24, C * 0.42)}" font-weight="700" text-anchor="middle" direction="ltr">${exercise(valueOf[d])}</text>`;
    }));
    const legend = keys.map((k) => `<li><span class="pr-swatch" style="background:${A.COLORS[p.colors[k]][0]}"></span><b><bdi dir="ltr">${valueOf[k]}</bdi></b> = ${esc(colorName(p.colors[k]))}</li>`).join("");
    const sub = o.mode === "numbers" ? "צובעים כל משבצת בצבע של המספר שלה." : "פותרים את התרגיל וצובעים לפי התשובה.";
    return [sheet(`<ul class="pr-legend">${legend}</ul><div class="pr-pix"><svg viewBox="-2 -2 ${p.w * C + 4} ${p.h * C + 4}" aria-hidden="true">${s}<rect x="0" y="0" width="${p.w * C}" height="${p.h * C}" fill="none" stroke="#000" stroke-width="3"/></svg></div>`, {
      title: `${EN ? "Color by number" : "צביעה לפי מספרים"}: ${p.name}`, sub, name: true,
    })];
  }

  // --- Symmetry: copy the colored half ---
  function symmetryPages() {
    const pics = Object.keys(A.PIXELS).filter((k) => A.PIXELS[k].symmetric);
    const one = (k) => {
      const p = A.PIXELS[k];
      const C = Math.floor(Math.min(560 / p.w, 400 / p.h));
      const half = p.w / 2;
      let s = "";
      p.rows.forEach((row, y) => [...row].forEach((d, x) => {
        const shown = EN ? x < half : x >= half;
        s += `<rect x="${x * C}" y="${y * C}" width="${C}" height="${C}" fill="${shown ? A.COLORS[p.colors[d]][0] : "#fff"}" stroke="#555" stroke-width="1.2"/>`;
      }));
      s += `<line x1="${half * C}" y1="-10" x2="${half * C}" y2="${p.h * C + 10}" stroke="#e8414e" stroke-width="4" stroke-dasharray="10 6"/>`;
      return `<div class="pr-sym"><div class="pr-sym-name">${esc(p.name)}</div><svg viewBox="-2 -12 ${p.w * C + 4} ${p.h * C + 24}" aria-hidden="true">${s}<rect x="0" y="0" width="${p.w * C}" height="${p.h * C}" fill="none" stroke="#000" stroke-width="3"/></svg></div>`;
    };
    const pages = [];
    for (let i = 0; i < pics.length; i += 2) pages.push(sheet(pics.slice(i, i + 2).map(one).join(""), { title: "השלמת סימטריה", sub: "צובעים את הצד הריק, כמו מראה של הצד הצבוע.", name: true }));
    return pages;
  }

  // --- Dot to dot ---
  function connectPages() {
    const keys = Object.keys(A.DOTS);
    const one = (k) => {
      const d = A.DOTS[k];
      const cx = d.pts.reduce((s, p) => s + p[0], 0) / d.pts.length;
      const cy = d.pts.reduce((s, p) => s + p[1], 0) / d.pts.length;
      const dots = d.pts.map(([x, y], i) => {
        const dx = x - cx;
        const dy = y - cy;
        const len = Math.hypot(dx, dy) || 1;
        return `<circle cx="${x}" cy="${y}" r="${i === 0 ? 1.9 : 1.4}" fill="${i === 0 ? "#e8414e" : "#000"}"/><text x="${x + (dx / len) * 5}" y="${y + (dy / len) * 5 + 1.6}" font-size="4.4" font-weight="800" text-anchor="middle">${i + 1}</text>`;
      }).join("");
      return `<div class="pr-con"><svg viewBox="-4 -4 108 108" aria-hidden="true">${d.extra || ""}${dots}</svg></div>`;
    };
    const pages = [];
    for (let i = 0; i < keys.length; i += 2) pages.push(sheet(`<div class="pr-con-wrap">${keys.slice(i, i + 2).map(one).join("")}</div>`, { title: "חיבור נקודות", sub: "מחברים את הנקודות לפי הסדר, ובסוף חוזרים ל־1. מה יצא?", name: true }));
    return pages;
  }

  // --- Secret code ---
  const HEB = range(22, (i) => HEB_FILL[i]);
  const FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  const MESSAGES = ["כל הכבוד", "אתה אלוף", "מחר יש הפתעה", "חפשו מתחת לכרית", "הסוד נמצא בתוך הספר"];
  function codePage(o) {
    const latin = EN;
    const abc = latin ? range(26, (i) => String.fromCharCode(65 + i)) : HEB;
    const enc = (ch) => {
      const base = latin ? ch.toUpperCase() : FINALS[ch] || ch;
      const i = abc.indexOf(base);
      if (i < 0) return null;
      return o.kind === "numbers" ? String(i + 1) : abc[abc.length - 1 - i];
    };
    const key = abc.map((ch, i) => `<div class="pr-key"><b>${ch}</b><span>${o.kind === "numbers" ? i + 1 : abc[abc.length - 1 - i]}</span></div>`).join("");
    const msg = (text) => text.split(" ").map((w) => `<div class="pr-code-word">${[...w].map((ch) => { const c = enc(ch); return c ? `<div class="pr-code-ch"><span>${c}</span><i></i></div>` : ""; }).join("")}</div>`).join("");
    const rows = MESSAGES.map((m, i) => `<div class="pr-code-row"><span class="pr-code-n">${i + 1}</span>${msg(m)}</div>`).join("");
    const sub = o.kind === "numbers" ? "כל אות היא מספר. מפענחים בעזרת המפתח וכותבים את האותיות בקווים." : "כל אות מתחלפת באות שמולה (א↔ת, ב↔ש). מפענחים וכותבים בקווים.";
    return [sheet(`<div class="pr-key-grid${latin ? " is-ltr" : ""}">${key}</div><div class="pr-code">${rows}</div><div class="pr-code-own"><b>${EN ? "Your own secret message" : "עכשיו תורכם: כתבו הודעה סודית לחבר"}</b><div class="pr-lines"><i></i><i></i></div></div>`, {
      title: o.kind === "numbers" ? "כתב סתרים: מספרים" : "כתב סתרים: אתב\"ש", sub, name: true,
    })];
  }

  // --- Mandalas ---
  function mandalaPages(o, rand) {
    return range(2, () => sheet(`<div class="pr-mandala">${A.mandala(rand, o.detail === "fine" ? 2 : 1)}</div>`, { title: "מנדלה לצביעה", sub: "צובעים בצבעים שאוהבים. אין טעויות!", name: true }));
  }

  // --- The catalog ---
  const ORI = (id, model, title, ages, back) => ({
    id, type: "craft", ages, title, back, how: "מדפיסים, מקפלים לפי הצעדים ומציירים.",
    opts: ORIGAMI_PAPER[model] === "sq" ? [{ key: "square", label: "ריבוע לגזירה", choices: { yes: "עם ריבוע", no: "בלי" }, def: "yes" }] : [],
    pages: (o) => origamiPages(model, title, o),
  });
  const PIC_OPTS = (set) => [{ key: "lang", label: "שפה", choices: { he: "עברית", en: "English", both: "שתיהן" }, def: "he" }].filter(() => !EN).concat(set || []);

  const ITEMS = [
    ORI("ori-cup", "cup", "אוריגמי: כוס", ["small", "mid", "big"], ["כוס מדף ריבועי", "אפשר לשתות ממנה!"]),
    ORI("ori-dog", "dog", "אוריגמי: כלב", ["small", "mid"], ["פרצוף של כלב", "ארבעה קיפולים"]),
    ORI("ori-cat", "cat", "אוריגמי: חתול", ["small", "mid"], ["פרצוף של חתול", "ארבעה קיפולים"]),
    ORI("ori-tulip", "tulip", "אוריגמי: צבעוני", ["small", "mid"], ["פרח בשלושה צעדים", "מוסיפים גבעול"]),
    ORI("ori-hat", "hat", "אוריגמי: כובע", ["small", "mid", "big"], ["כובע מדף רגיל", "אפשר לחבוש"]),
    ORI("ori-plane", "plane", "אוריגמי: מטוס", ["mid", "big"], ["מטוס נייר", "שעף רחוק"]),
    { id: "box", type: "craft", ages: ["mid", "big"], title: "קופסת הפתעות", back: ["מקפלים, בוחרים צבע", "ומגלים מה בפנים"],
      how: "גוזרים, מקפלים לפי ההוראות ומשחקים עם חבר.", fresh: true,
      opts: [{ key: "kind", label: "בפנים", choices: { tasks: "משימות", questions: "שאלות", times: "כפל" }, def: "tasks" }],
      pages: (o, rand) => [boxPage(o.kind, rand)] },
    { id: "ori-paper", type: "craft", ages: ["small", "mid", "big"], title: "נייר אוריגמי", back: ["ריבועים צבעוניים", "לגזור ולקפל"],
      how: "מדפיסים בצבע, גוזרים את הריבועים ומקפלים.", fresh: true, pages: (o, rand) => paperSquares(2, rand) },
    { id: "die", type: "craft", ages: ["small", "mid", "big"], title: "קובייה להדפסה", back: ["גוזרים ומדביקים", "קובייה למשחקים"],
      how: "גוזרים מסביב, מקפלים בקווים ומדביקים את הלשוניות האפורות.",
      opts: [{ key: "kind", label: "על הקובייה", choices: { dots: "נקודות", numbers: "מספרים", colors: "צבעים", actions: "תנועות", blank: "ריקה" }, def: "dots" }],
      pages: (o) => [sheet(`<div class="pr-die-wrap">${dieNet(o.kind)}${dieNet(o.kind)}</div>`, { title: "קובייה להדפסה" })] },
    { id: "minibook", type: "craft", ages: ["small", "mid"], title: "ספר קטן מדף אחד", back: ["דף אחד, קיפול וגזירה", "ספר של 8 עמודים"],
      how: "מדפיסים, מקפלים לפי העמוד השני — ומציירים בספר.",
      opts: [{ key: "book", label: "הספר", choices: { me: "הספר שלי", count: "ספר ספירה", trip: "הטיול שלי" }, def: "me" }],
      pages: (o) => miniBook(o.book) },
    { id: "masks", type: "craft", ages: ["small", "mid"], title: "מסכות חיות", back: ["צובעים וגוזרים", "ומחברים גומי"],
      how: "צובעים, גוזרים מסביב ואת העיניים, ומחברים גומי.",
      opts: [{ key: "animal", label: "חיה", choices: Object.fromEntries(Object.entries(A.FACES).map(([k, f]) => [k, f.name])), def: "lion" }],
      pages: (o) => [maskPage(o.animal)] },
    { id: "puppets", type: "craft", ages: ["small", "mid"], title: "בובות אצבע", back: ["שמונה חיות", "על האצבעות"],
      how: "צובעים, גוזרים, מגלגלים סביב האצבע ומדביקים.", pages: () => [puppetsPage()] },
    { id: "bookmarks", type: "craft", ages: ["small", "mid", "big"], title: "סימניות לצביעה", back: ["ארבע סימניות", "לצבוע ולגזור"],
      how: "צובעים וגוזרים. אפשר לקשור חוט בחור.", pages: () => [bookmarksPage()] },

    { id: "q-animals", type: "cards", ages: ["small", "mid", "big"], title: "רביעיות: חיות ואוכל", back: ["36 קלפים עם תמונות", "אוספים רביעייה שלמה"],
      how: "גוזרים את הקלפים. מבקשים קלף מחבר — ואוספים רביעיות.", opts: PIC_OPTS(), pages: (o) => picDeck("animals", o.lang) },
    { id: "q-world", type: "cards", ages: ["small", "mid", "big"], title: "רביעיות: העולם שסביבנו", back: ["תחבורה, טבע ועוד", "36 קלפים"],
      how: "גוזרים את הקלפים. מבקשים קלף מחבר — ואוספים רביעיות.", opts: PIC_OPTS(), pages: (o) => picDeck("world", o.lang) },
    { id: "q-people", type: "cards", ages: ["small", "mid", "big"], title: "רביעיות: מקצועות וחגים", back: ["מקצועות, רגשות וחגים", "36 קלפים"],
      how: "גוזרים את הקלפים. מבקשים קלף מחבר — ואוספים רביעיות.", opts: PIC_OPTS(), pages: (o) => picDeck("people", o.lang) },
    { id: "q-math", type: "cards", ages: ["small", "mid", "big"], title: "רביעיות חשבון", back: ["מספר בארבע דרכים", "או לוח הכפל"], fresh: true,
      how: "גוזרים את הקלפים ואוספים רביעיות של אותו מספר.",
      opts: [{ key: "kind", label: "סוג", choices: { count: "מספרים עד 10", times: "כפל" }, def: "count" }], pages: (o, rand) => mathDeck(o.kind, rand) },
    { id: "q-shapes", type: "cards", ages: ["small"], title: "רביעיות צורות וצבעים", back: ["צורה בארבעה צבעים", "לקטנים"],
      how: "גוזרים את הקלפים ואוספים את ארבעת הצבעים של כל צורה.", pages: () => shapeDeck() },
    { id: "memory", type: "cards", ages: ["small", "mid"], title: "משחק זיכרון", back: ["24 קלפים", "מוצאים זוגות"],
      how: "גוזרים, הופכים את כל הקלפים, ומחפשים זוגות.",
      opts: [{ key: "set", label: "נושא", choices: { animals: "חיות ואוכל", world: "תחבורה וטבע", home: "בבית ובכיתה" }, def: "animals" },
        { key: "mode", label: "זוג", choices: EN ? { pics: "Picture + picture", en: "Picture + word" } : { pics: "תמונה ותמונה", he: "תמונה ומילה", en: "תמונה ומילה באנגלית" }, def: "pics" }],
      pages: (o) => memoryPages(o) },
    { id: "domino", type: "cards", ages: ["small", "mid", "big"], title: "דומינו", back: ["28 אבנים לגזירה", "מחברים סימן לסימן"],
      how: "גוזרים את האבנים ומשחקים: מחברים צד לצד עם אותו סימן.",
      opts: [{ key: "kind", label: "על האבנים", choices: { dots: "נקודות", digits: "מספרים", pics: "תמונות" }, def: "dots" }], pages: (o) => dominoPage(o.kind) },
    { id: "bingo", type: "cards", ages: ["small", "mid", "big"], title: "בינגו", back: ["6 לוחות שונים", "וכרטיסי קריאה"], fresh: true,
      how: "כל שחקן מקבל לוח. מי שמכסה 4 בשורה — צועק בינגו!",
      opts: [{ key: "kind", label: "סוג", choices: { numbers: "מספרים", pics: "תמונות", words: "מילים באנגלית" }, def: "pics" }], pages: (o, rand) => bingoPages(o, rand) },

    { id: "snakes", type: "board", ages: ["small", "mid", "big"], title: "סולמות ונחשים", back: ["לוח משחק צבעוני", "זורקים קובייה ומתקדמים"],
      how: "מדפיסים בצבע. צריך קובייה (יש להדפסה) ושני כלים.", pages: () => snakesPage() },
    { id: "ttt", type: "board", ages: ["small", "mid", "big"], title: "איקס עיגול", back: ["12 לוחות בדף", "לשניים"], how: "משחקים בתורות: איקס ועיגול.", pages: () => tttPage() },
    { id: "dots", type: "board", ages: ["mid", "big"], title: "נקודות וריבועים", back: ["מחברים נקודות", "וסוגרים ריבועים"], how: "בתורות מותחים קו. מי שסוגר ריבוע — שלו.", pages: () => dotsPage() },
    { id: "ships", type: "board", ages: ["mid", "big"], title: "צוללות", back: ["מסתירים ספינות", "ומנחשים משבצות"], how: "מדפיסים דף לכל שחקן. מסתירים את הדף מהיריב!", pages: () => shipsPage() },

    { id: "maze", type: "activity", ages: ["small", "mid", "big"], title: "מבוכים", back: ["מבוך חדש בכל פעם", "שלוש רמות"], fresh: true,
      how: "מוצאים את הדרך. רוצים עוד? לוחצים על \"דף חדש\".",
      opts: [{ key: "level", label: "רמה", choices: { easy: "קל", mid: "בינוני", hard: "קשה" }, def: "easy" }], pages: (o, rand) => mazePages(o, rand) },
    { id: "wordsearch", type: "activity", ages: ["mid", "big"], title: "תפזורת", back: ["מילים עם תמונות", "בעברית ובאנגלית"], fresh: true,
      how: "מוצאים את המילים ומקיפים אותן. הפתרון בעמוד השני.",
      opts: [{ key: "theme", label: "נושא", choices: { animals: "חיות", food: "אוכל", transport: "תחבורה", school: "בית הספר", home: "בבית", nature: "טבע" }, def: "animals" },
        ...(EN ? [] : [{ key: "lang", label: "שפה", choices: { he: "עברית", en: "English" }, def: "he" }]),
        { key: "level", label: "רמה", choices: { easy: "קל", hard: "קשה" }, def: "easy" }],
      pages: (o, rand) => wordSearch(o, rand) },
    { id: "sudoku", type: "activity", ages: ["small", "mid", "big"], title: "סודוקו לילדים", back: ["מצורות ועד 9×9", "עם פתרון"], fresh: true,
      how: "בכל שורה ובכל טור — כל סימן פעם אחת. הפתרון בעמוד השני.",
      opts: [{ key: "kind", label: "גודל", choices: { s4: "4×4 צורות", n4: "4×4 מספרים", s6: "6×6", s9: "9×9" }, def: "s4" }], pages: (o, rand) => sudokuPages(o, rand) },
    { id: "colornum", type: "activity", ages: ["small", "mid", "big"], title: "צביעה לפי מספרים", back: ["ציור שמתגלה", "עם חשבון או בלי"], fresh: true,
      how: "צובעים כל משבצת לפי המקרא. בסוף מתגלה ציור!",
      opts: [{ key: "pic", label: "ציור", choices: Object.fromEntries(Object.entries(A.PIXELS).map(([k, p]) => [k, p.name])), def: "house" },
        { key: "mode", label: "משבצות", choices: { numbers: "מספרים", plus: "חיבור", minus: "חיסור", times: "כפל" }, def: "numbers" }],
      pages: (o, rand) => colorPage(o, rand) },
    { id: "symmetry", type: "activity", ages: ["small", "mid"], title: "השלמת סימטריה", back: ["צובעים חצי שני", "כמו במראה"], how: "צובעים את הצד הריק, בדיוק כמו הצד הצבוע.", pages: () => symmetryPages() },
    { id: "connect", type: "activity", ages: ["small", "mid"], title: "חיבור נקודות", back: ["מחברים לפי הסדר", "ומגלים ציור"], how: "מחברים את הנקודות לפי המספרים, וצובעים.", pages: () => connectPages() },
    { id: "mandala", type: "activity", ages: ["small", "mid", "big"], title: "מנדלות לצביעה", back: ["מנדלה חדשה", "בכל לחיצה"], fresh: true,
      how: "צובעים בשקט וברוגע. רוצים אחרת? \"דף חדש\".",
      opts: [{ key: "detail", label: "פרטים", choices: { big: "גדולים", fine: "קטנים" }, def: "big" }], pages: (o, rand) => mandalaPages(o, rand) },
    { id: "code", type: "activity", ages: ["mid", "big"], title: "כתב סתרים", back: ["מפענחים הודעות", "וכותבים אחת משלכם"],
      how: "מפענחים כל הודעה בעזרת המפתח שלמעלה.",
      opts: [{ key: "kind", label: "צופן", choices: EN ? { numbers: "Numbers", mirror: "Mirror" } : { numbers: "מספרים", mirror: "אתב\"ש" }, def: "numbers" }], pages: (o) => codePage(o) },
  ];

  const TYPES = { craft: "יצירה ואוריגמי", cards: "קלפים", board: "משחקי לוח", activity: "דפי פעילות" };
  const AGES = { small: "גיל 4–6", mid: "גיל 6–9", big: "גיל 9+" };

  window.PrintSheets = { ITEMS, TYPES, AGES };
})();
