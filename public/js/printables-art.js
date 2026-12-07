/* Printable activities (/services/printables) — the drawings: origami step
   diagrams, animal faces for masks and finger puppets, pixel pictures (color
   by number, symmetry), dot-to-dot outlines and the mandala maker. Plain SVG
   strings; printables.js puts them on the A4 sheets. */

(function () {
  const r1 = (n) => Math.round(n * 10) / 10;
  const pt = (p) => `${r1(p[0])},${r1(p[1])}`;
  const INK = "#000";
  const ARROW = "#e8414e";

  // --- Origami: one figure per step, its viewBox fitted to what it draws ---
  const PAPER = { c: "#8fe3d8", w: "#ffffff", d: "#5fd0c3" };

  function fig() {
    const parts = [];
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    const grow = (p) => {
      box[0] = Math.min(box[0], p[0]);
      box[1] = Math.min(box[1], p[1]);
      box[2] = Math.max(box[2], p[0]);
      box[3] = Math.max(box[3], p[1]);
    };
    const api = {
      poly(points, side = "c") {
        points.forEach(grow);
        parts.push(`<polygon points="${points.map(pt).join(" ")}" fill="${PAPER[side] || side}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
        return api;
      },
      line(a, b, kind = "valley") {
        grow(a); grow(b);
        const dash = kind === "valley" ? "8 5" : kind === "mountain" ? "10 4 2 4" : "";
        parts.push(`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${kind === "crease" ? "rgba(0,0,0,.35)" : INK}" stroke-width="${kind === "crease" ? 1.4 : 2.4}"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linecap="round"/>`);
        return api;
      },
      // A curved arrow from a to b; bend > 0 bows it to the left of a→b.
      arrow(a, b, bend = 0.3) {
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const c = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend];
        grow(a); grow(b); grow(c);
        const tx = b[0] - c[0];
        const ty = b[1] - c[1];
        const len = Math.hypot(tx, ty) || 1;
        const ux = tx / len;
        const uy = ty / len;
        const s = 11;
        const back = [b[0] - ux * s, b[1] - uy * s];
        const h1 = [back[0] - uy * s * 0.55, back[1] + ux * s * 0.55];
        const h2 = [back[0] + uy * s * 0.55, back[1] - ux * s * 0.55];
        parts.push(`<path d="M${pt(a)} Q${pt(c)} ${pt(back)}" fill="none" stroke="${ARROW}" stroke-width="3" stroke-linecap="round"/>`);
        parts.push(`<polygon points="${pt(b)} ${pt(h1)} ${pt(h2)}" fill="${ARROW}"/>`);
        return api;
      },
      raw(svg, ...points) {
        points.forEach(grow);
        parts.push(svg);
        return api;
      },
      svg(pad = 12) {
        const [x0, y0, x1, y1] = box;
        const w = x1 - x0 + pad * 2;
        const h = y1 - y0 + pad * 2;
        return `<svg viewBox="${r1(x0 - pad)} ${r1(y0 - pad)} ${r1(w)} ${r1(h)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${parts.join("")}</svg>`;
      },
    };
    return api;
  }

  const DIAMOND = [[100, 20], [180, 100], [100, 180], [20, 100]];
  const DOWN_TRI = [[20, 60], [180, 60], [100, 140]];

  function diamondFoldDown() {
    return fig().poly(DIAMOND, "w").line([20, 100], [180, 100]).arrow([100, 24], [100, 172], -0.32).svg();
  }

  function diamondFoldUp() {
    return fig().poly(DIAMOND, "w").line([20, 100], [180, 100]).arrow([100, 176], [100, 28], -0.32).svg();
  }

  const ORIGAMI = {
    cup: [
      { svg: diamondFoldUp(), text: "מניחים את הדף כמו יהלום, הצד הלבן למעלה. מקפלים את הפינה התחתונה אל הפינה העליונה." },
      {
        svg: fig().poly([[20, 140], [180, 140], [100, 60]]).line([113.8, 140], [133.2, 93.2]).arrow([176, 136], [70, 95], 0.3).svg(),
        text: "מקפלים את הפינה הימנית אל הצד השמאלי. הקצה העליון של הקיפול ישר.",
      },
      {
        svg: fig().poly([[20, 140], [113.8, 140], [133.2, 93.2], [100, 60]]).poly([[113.8, 140], [133.2, 93.2], [66.9, 93.1]], "d")
          .line([86.2, 140], [66.8, 93.2]).arrow([24, 136], [130, 95], -0.3).svg(),
        text: "מקפלים את הפינה השמאלית אל הצד הימני.",
      },
      {
        svg: fig().poly([[86.2, 140], [113.8, 140], [133.2, 93.2], [100, 60], [66.8, 93.2]]).poly([[113.8, 140], [133.2, 93.2], [66.9, 93.1]], "d")
          .poly([[86.2, 140], [66.8, 93.2], [133.1, 93.1]], "d").line([62, 93.1], [138, 93.1]).arrow([100, 64], [100, 122], 0.55).svg(),
        text: "מקפלים את המשולש העליון למטה. את המשולש שמאחור מקפלים אחורה.",
      },
      {
        svg: fig().poly([[66.8, 93.1], [133.2, 93.1], [113.8, 140], [86.2, 140]]).poly([[66.8, 93.1], [133.2, 93.1], [100, 126]], "d")
          .raw(`<path d="M74 86 Q100 78 126 86" fill="none" stroke="${INK}" stroke-width="2.4" stroke-dasharray="3 5" stroke-linecap="round"/>`, [70, 76]).svg(22),
        text: "פותחים מעט את הפתח למעלה — והכוס מוכנה!",
      },
    ],
    hat: [
      {
        svg: fig().poly([[50, 30], [150, 30], [150, 171], [50, 171]]).line([46, 100.5], [154, 100.5]).arrow([100, 34], [100, 166], 0.32).svg(),
        text: "לוקחים דף רגיל לאורך. מקפלים את הקצה העליון אל הקצה התחתון.",
      },
      {
        svg: fig().poly([[25, 60], [175, 60], [175, 166], [25, 166]]).line([100, 60], [25, 135]).line([100, 60], [175, 135])
          .line([100, 60], [100, 166], "crease").arrow([29, 64], [96, 131], -0.35).arrow([171, 64], [104, 131], 0.35).svg(),
        text: "מקפלים את שתי הפינות העליונות אל קו האמצע.",
      },
      {
        svg: fig().poly([[100, 60], [175, 135], [175, 166], [25, 166], [25, 135]]).poly([[100, 60], [25, 135], [100, 135]], "d").poly([[100, 60], [175, 135], [100, 135]], "d")
          .line([21, 135], [179, 135]).arrow([60, 162], [60, 108], 0.4).svg(),
        text: "מקפלים את הרצועה התחתונה למעלה. הופכים, ועושים אותו דבר גם מאחור.",
      },
      {
        svg: fig().poly([[100, 60], [175, 135], [25, 135]]).poly([[25, 104], [175, 104], [175, 135], [25, 135]], "d")
          .raw(`<circle cx="100" cy="58" r="7" fill="#ffe135" stroke="${INK}" stroke-width="2.4"/>`, [100, 50]).svg(22),
        text: "פותחים את הכובע מלמטה — וחובשים!",
      },
    ],
    plane: [
      {
        svg: fig().poly([[43.5, 20], [156.5, 20], [156.5, 180], [43.5, 180]]).line([100, 16], [100, 184]).arrow([52, 110], [148, 110], -0.35).svg(),
        text: "לוקחים דף רגיל לאורך. מקפלים לחצי לאורך, ופותחים שוב.",
      },
      {
        svg: fig().poly([[43.5, 20], [156.5, 20], [156.5, 180], [43.5, 180]]).line([100, 20], [100, 180], "crease").line([100, 20], [43.5, 76.5]).line([100, 20], [156.5, 76.5])
          .arrow([47, 24], [96, 72], 0.35).arrow([153, 24], [104, 72], -0.35).svg(),
        text: "מקפלים את שתי הפינות העליונות אל קו האמצע.",
      },
      {
        svg: fig().poly([[100, 20], [156.5, 76.5], [156.5, 180], [43.5, 180], [43.5, 76.5]]).poly([[100, 20], [43.5, 76.5], [100, 76.5]], "d").poly([[100, 20], [156.5, 76.5], [100, 76.5]], "d")
          .line([100, 20], [43.5, 156.4]).line([100, 20], [156.5, 156.4]).arrow([46, 84], [95, 104], 0.3).arrow([154, 84], [105, 104], -0.3).svg(),
        text: "מקפלים שוב את הצדדים המשופעים אל קו האמצע.",
      },
      {
        svg: fig().poly([[100, 20], [156.5, 156.4], [156.5, 180], [43.5, 180], [43.5, 156.4]]).poly([[100, 20], [100, 100], [43.5, 156.4]], "d").poly([[100, 20], [100, 100], [156.5, 156.4]], "d")
          .line([100, 14], [100, 186], "mountain").svg(),
        text: "מקפלים לחצי לאורך, אחורה. הקיפולים נשארים בחוץ.",
      },
      {
        svg: fig().poly([[20, 140], [156.4, 83.5], [180, 83.5], [180, 140]]).line([63.5, 122], [184, 122]).arrow([150, 92], [150, 152], -0.4).svg(),
        text: "מקפלים כנף אחת למטה, קרוב לקצה התחתון. הופכים ועושים כך גם לכנף השנייה.",
      },
      {
        svg: fig().poly([[100, 18], [34, 160], [94, 160]]).poly([[100, 18], [166, 160], [106, 160]]).poly([[100, 18], [94, 160], [97, 180], [103, 180], [106, 160]], "d")
          .raw(`<g stroke="${ARROW}" stroke-width="3" stroke-linecap="round"><path d="M60 192 L46 206"/><path d="M100 196 L100 212"/><path d="M140 192 L154 206"/></g>`, [46, 210], [154, 210]).svg(),
        text: "פותחים את הכנפיים — ומעיפים!",
      },
    ],
    tulip: [
      { svg: diamondFoldDown(), text: "מניחים את הדף כמו יהלום, הצד הלבן למעלה. מקפלים את הפינה העליונה אל הפינה התחתונה." },
      {
        svg: fig().poly(DOWN_TRI).line([52, 60], [96, 136]).line([148, 60], [104, 136]).arrow([24, 64], [66, 36], -0.5).arrow([176, 64], [134, 36], 0.5).svg(),
        text: "מקפלים את שתי הפינות למעלה, כך שיבלטו מעל הקצה.",
      },
      {
        svg: fig().raw(`<path d="M100 140 C98 165 100 185 100 200" fill="none" stroke="#2e9e48" stroke-width="7" stroke-linecap="round"/><path d="M100 186 C120 160 145 160 150 168 C140 182 118 188 100 186 Z" fill="#3cc45a" stroke="${INK}" stroke-width="2.4"/>`, [100, 200], [150, 160])
          .poly([[52, 60], [148, 60], [104, 136], [100, 140], [96, 136]]).poly([[52, 60], [67.8, 32], [96, 136]], "d").poly([[148, 60], [132.2, 32], [104, 136]], "d").svg(),
        text: "מוסיפים גבעול ועלה — והצבעוני מוכן!",
      },
    ],
    dog: [
      { svg: diamondFoldDown(), text: "מניחים את הדף כמו יהלום, הצד הלבן למעלה. מקפלים את הפינה העליונה אל הפינה התחתונה." },
      {
        svg: fig().poly(DOWN_TRI).line([73, 60], [38.9, 78.9]).line([127, 60], [161.1, 78.9]).arrow([22, 64], [44, 102], 0.5).arrow([178, 64], [156, 102], -0.5).svg(),
        text: "מקפלים את שתי הפינות למטה — אלה האוזניים.",
      },
      {
        svg: fig().poly([[73, 60], [127, 60], [161.1, 78.9], [100, 140], [38.9, 78.9]]).poly([[73, 60], [38.9, 78.9], [45, 105]], "d").poly([[127, 60], [161.1, 78.9], [155, 105]], "d")
          .line([74, 118], [126, 118]).arrow([100, 138], [100, 100], 0.6).svg(),
        text: "מקפלים את הקצה התחתון קצת למעלה — זה האף.",
      },
      {
        svg: fig().poly([[73, 60], [127, 60], [161.1, 78.9], [122, 118], [78, 118], [38.9, 78.9]]).poly([[73, 60], [38.9, 78.9], [45, 105]], "d").poly([[127, 60], [161.1, 78.9], [155, 105]], "d")
          .poly([[78, 118], [122, 118], [100, 96]], "d")
          .raw(`<circle cx="86" cy="84" r="5" fill="${INK}"/><circle cx="114" cy="84" r="5" fill="${INK}"/><ellipse cx="100" cy="107" rx="8" ry="6" fill="${INK}"/>`).svg(),
        text: "מציירים עיניים ואף — והכלב מוכן!",
      },
    ],
    cat: [
      { svg: diamondFoldDown(), text: "מניחים את הדף כמו יהלום, הצד הלבן למעלה. מקפלים את הפינה העליונה אל הפינה התחתונה." },
      {
        svg: fig().poly(DOWN_TRI).line([50, 60], [80, 120]).line([150, 60], [120, 120]).arrow([22, 64], [64, 38], -0.6).arrow([178, 64], [136, 38], 0.6).svg(),
        text: "מקפלים את שתי הפינות למעלה — אלה האוזניים.",
      },
      {
        svg: fig().poly([[50, 60], [150, 60], [120, 120], [100, 140], [80, 120]]).poly([[50, 60], [68, 36], [80, 120]], "d").poly([[150, 60], [132, 36], [120, 120]], "d")
          .line([76, 120], [124, 120], "mountain").arrow([100, 138], [112, 112], -0.8).svg(),
        text: "מקפלים את הקצה התחתון אחורה.",
      },
      {
        svg: fig().poly([[50, 60], [150, 60], [120, 120], [80, 120]]).poly([[50, 60], [68, 36], [80, 120]], "d").poly([[150, 60], [132, 36], [120, 120]], "d")
          .raw(`<g stroke="${INK}" stroke-width="2.2" stroke-linecap="round" fill="none"><ellipse cx="88" cy="80" rx="4.5" ry="6.5" fill="${INK}"/><ellipse cx="112" cy="80" rx="4.5" ry="6.5" fill="${INK}"/><path d="M95 93 L105 93 L100 99 Z" fill="${INK}"/><path d="M100 99 Q96 106 90 104 M100 99 Q104 106 110 104"/><path d="M86 97 L60 92 M86 101 L60 104 M114 97 L140 92 M114 101 L140 104"/></g>`).svg(),
        text: "מציירים עיניים, אף ושפם — והחתול מוכן!",
      },
    ],
  };

  // --- Animal faces (line art to color). Each draws in a 200x200 box. ---
  const S = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const W = `fill="#fff" ${S}`;
  const hole = (cx, cy, rx = 15, ry = 10) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${INK}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
  const eye = (cx, cy, r = 6) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/><circle cx="${cx + r * 0.35}" cy="${cy - r * 0.35}" r="${r * 0.3}" fill="#fff"/>`;
  const eyes = (holes, y, dx = 25) => (holes ? hole(100 - dx, y) + hole(100 + dx, y) : eye(100 - dx, y) + eye(100 + dx, y));
  const whiskers = (y, x = 72) => `<g fill="none" ${S}><path d="M${x} ${y} L${x - 36} ${y - 8} M${x} ${y + 6} L${x - 38} ${y + 6} M${x} ${y + 12} L${x - 34} ${y + 22} M${200 - x} ${y} L${236 - x} ${y - 8} M${200 - x} ${y + 6} L${238 - x} ${y + 6} M${200 - x} ${y + 12} L${234 - x} ${y + 22}"/></g>`;

  const FACES = {
    lion: { name: "אריה", draw(h) {
      let mane = "";
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        mane += `<circle cx="${r1(100 + Math.cos(a) * 74)}" cy="${r1(100 + Math.sin(a) * 74)}" r="22" ${W}/>`;
      }
      return `${mane}<circle cx="100" cy="100" r="74" fill="#fff"/><circle cx="58" cy="50" r="15" ${W}/><circle cx="142" cy="50" r="15" ${W}/><circle cx="100" cy="102" r="62" ${W}/>${eyes(h, 88, 24)}
        <circle cx="88" cy="128" r="14" ${W}/><circle cx="112" cy="128" r="14" ${W}/><path d="M88 108 Q100 103 112 108 L100 121 Z" fill="${INK}" ${S}/><path d="M100 121 L100 128" ${S}/>
        <g fill="${INK}"><circle cx="84" cy="126" r="1.8"/><circle cx="90" cy="132" r="1.8"/><circle cx="110" cy="132" r="1.8"/><circle cx="116" cy="126" r="1.8"/></g>`;
    } },
    bear: { name: "דוב", draw(h) {
      return `<circle cx="50" cy="48" r="24" ${W}/><circle cx="50" cy="48" r="12" ${W}/><circle cx="150" cy="48" r="24" ${W}/><circle cx="150" cy="48" r="12" ${W}/>
        <circle cx="100" cy="104" r="70" ${W}/>${eyes(h, 90, 26)}<ellipse cx="100" cy="132" rx="32" ry="24" ${W}/><ellipse cx="100" cy="120" rx="11" ry="8" fill="${INK}"/>
        <path d="M100 128 L100 136 M100 136 Q92 145 84 140 M100 136 Q108 145 116 140" fill="none" ${S}/>`;
    } },
    cat: { name: "חתול", draw(h) {
      return `<path d="M40 82 L50 16 L92 50 Z" ${W}/><path d="M52 64 L57 32 L80 52 Z" ${W}/><path d="M160 82 L150 16 L108 50 Z" ${W}/><path d="M148 64 L143 32 L120 52 Z" ${W}/>
        <ellipse cx="100" cy="106" rx="72" ry="64" ${W}/>${eyes(h, 92, 26)}<path d="M92 118 L108 118 L100 127 Z" fill="${INK}" ${S}/>
        <path d="M100 127 Q94 138 85 134 M100 127 Q106 138 115 134" fill="none" ${S}/>${whiskers(124, 76)}`;
    } },
    rabbit: { name: "ארנב", draw(h) {
      return `<ellipse cx="74" cy="44" rx="18" ry="46" transform="rotate(-10 74 44)" ${W}/><ellipse cx="74" cy="46" rx="8" ry="32" transform="rotate(-10 74 46)" ${W}/>
        <ellipse cx="126" cy="44" rx="18" ry="46" transform="rotate(10 126 44)" ${W}/><ellipse cx="126" cy="46" rx="8" ry="32" transform="rotate(10 126 46)" ${W}/>
        <circle cx="100" cy="124" r="62" ${W}/>${eyes(h, 112, 24)}<ellipse cx="100" cy="136" rx="9" ry="6" fill="${INK}"/>
        <path d="M100 142 Q94 150 86 147 M100 142 Q106 150 114 147" fill="none" ${S}/><path d="M93 149 L93 162 L107 162 L107 149 M100 149 L100 162" ${W}/>${whiskers(138, 78)}`;
    } },
    dog: { name: "כלב", draw(h) {
      return `<circle cx="100" cy="100" r="62" ${W}/><path d="M48 62 C24 70 18 120 34 140 C50 134 56 104 58 80 Z" ${W}/><path d="M152 62 C176 70 182 120 166 140 C150 134 144 104 142 80 Z" ${W}/>
        ${eyes(h, 92, 24)}<ellipse cx="100" cy="128" rx="26" ry="20" ${W}/><ellipse cx="100" cy="118" rx="11" ry="8" fill="${INK}"/>
        <path d="M100 126 L100 134 M100 134 Q92 142 86 138 M100 134 Q108 142 114 138" fill="none" ${S}/><path d="M94 140 Q100 156 106 140" ${W}/>`;
    } },
    frog: { name: "צפרדע", draw(h) {
      return `<ellipse cx="100" cy="116" rx="80" ry="56" ${W}/><circle cx="64" cy="66" r="26" ${W}/><circle cx="136" cy="66" r="26" ${W}/>
        ${h ? hole(64, 66, 13, 11) + hole(136, 66, 13, 11) : eye(64, 66, 10) + eye(136, 66, 10)}<circle cx="90" cy="104" r="2.5" fill="${INK}"/><circle cx="110" cy="104" r="2.5" fill="${INK}"/>
        <path d="M54 124 Q100 160 146 124" fill="none" ${S}/><circle cx="58" cy="138" r="9" ${W}/><circle cx="142" cy="138" r="9" ${W}/>`;
    } },
    owl: { name: "ינשוף", draw(h) {
      return `<path d="M36 40 L66 58 L134 58 L164 40 L170 120 C170 166 30 166 30 120 Z" ${W}/><path d="M60 140 Q100 168 140 140" fill="none" ${S}/>
        <circle cx="72" cy="92" r="27" ${W}/><circle cx="128" cy="92" r="27" ${W}/>${h ? hole(72, 92, 14, 12) + hole(128, 92, 14, 12) : eye(72, 92, 11) + eye(128, 92, 11)}
        <path d="M92 108 L108 108 L100 126 Z" ${W}/><path d="M82 146 Q86 140 90 146 M96 150 Q100 144 104 150 M110 146 Q114 140 118 146" fill="none" ${S}/>`;
    } },
    mouse: { name: "עכבר", draw(h) {
      return `<circle cx="46" cy="58" r="34" ${W}/><circle cx="46" cy="58" r="20" ${W}/><circle cx="154" cy="58" r="34" ${W}/><circle cx="154" cy="58" r="20" ${W}/>
        <ellipse cx="100" cy="112" rx="62" ry="58" ${W}/>${eyes(h, 100, 24)}<circle cx="100" cy="128" r="9" fill="${INK}"/>
        <path d="M100 137 Q94 146 86 143 M100 137 Q106 146 114 143" fill="none" ${S}/>${whiskers(128, 82)}`;
    } },
  };

  // --- Pixel pictures: digits name a color in the picture's own legend ---
  const COLORS = {
    sky: ["#bfe6ff", "תכלת"],
    blue: ["#3d7be0", "כחול"],
    red: ["#ff5c5c", "אדום"],
    yellow: ["#ffe135", "צהוב"],
    green: ["#3cc45a", "ירוק"],
    brown: ["#a0653a", "חום"],
    orange: ["#ff9f40", "כתום"],
    pink: ["#ff8fc0", "ורוד"],
    gray: ["#b8c0c8", "אפור"],
    black: ["#333333", "שחור"],
  };

  const PIXELS = {
    house: { name: "בית", colors: { 1: "sky", 2: "red", 3: "yellow", 4: "blue", 5: "brown", 6: "green" }, rows: [
      "111111111111", "111112211111", "111122221111", "111222222111", "112222222211", "122222222221", "113333333311",
      "113443344311", "113443344311", "113333333311", "113335533311", "113335533311", "666666666666"] },
    tree: { name: "עץ", colors: { 1: "sky", 2: "green", 3: "brown", 4: "red" }, rows: [
      "111112211111", "111222222111", "112422224211", "122222222221", "122242242221", "122222222221", "112222222211",
      "111222222111", "111113311111", "111113311111", "111113311111", "222222222222"] },
    icecream: { name: "גלידה", colors: { 1: "sky", 2: "pink", 3: "brown", 4: "orange", 5: "red" }, rows: [
      "111115511111", "111122221111", "111222222111", "112222222211", "112222222211", "113333333311", "113333333311",
      "111444444111", "111444444111", "111144441111", "111144441111", "111114411111"] },
    rocket: { name: "חללית", colors: { 1: "sky", 2: "gray", 3: "blue", 4: "red", 5: "orange", 6: "yellow" }, rows: [
      "1111441111", "1114444111", "1112222111", "1122222211", "1122332211", "1122332211", "1122222211",
      "1122222211", "1422222241", "4422222244", "4415555144", "1115665111", "1111661111"] },
    butterfly: { name: "פרפר", colors: { 1: "sky", 2: "orange", 3: "yellow", 4: "brown" }, rows: [
      "111141141111", "122114411221", "222224422222", "223224422322", "222224422222", "122224422221",
      "112224422211", "122224422221", "223224422322", "122214412221", "111114411111"] },
    flower: { name: "פרח", colors: { 1: "sky", 2: "pink", 3: "yellow", 4: "green", 5: "brown" }, rows: [
      "111112211111", "111122221111", "122122221221", "122233332221", "112233332211", "122233332221", "122122221221",
      "111122221111", "111114411111", "144114411441", "114414414411", "111114411111", "555555555555"] },
    fish: { name: "דג", colors: { 1: "sky", 2: "orange", 3: "red", 4: "black", 5: "yellow" }, rows: [
      "11111111111111", "11111333311111", "11122252221113", "11224252222133", "12222252222333",
      "11222252222133", "11122252221113", "11111333311111", "11111111111111"] },
    boat: { name: "סירה", colors: { 1: "sky", 2: "orange", 3: "brown", 4: "red", 5: "blue", 6: "yellow" }, rows: [
      "11111111111166", "11111131111166", "11111132111111", "11111132211111", "11111132221111", "11111132222111",
      "11111132222211", "11111131111111", "14444444444441", "11444444444411", "55555555555555", "55555555555555"] },
  };
  Object.values(PIXELS).forEach((p) => {
    p.w = p.rows[0].length;
    p.h = p.rows.length;
    p.symmetric = p.rows.every((row) => row === row.split("").reverse().join(""));
  });

  // --- Dot to dot: outlines in a 100x100 box, numbered in order ---
  const DOTS = {
    star: { name: "כוכב", pts: Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 19 : 46;
      return [50 + Math.cos(a) * r, 52 + Math.sin(a) * r];
    }) },
    house: { name: "בית", pts: [[20, 92], [20, 50], [8, 50], [50, 14], [64, 26], [64, 16], [76, 16], [76, 37], [92, 50], [80, 50], [80, 92], [58, 92], [58, 66], [42, 66], [42, 92]] },
    fish: { name: "דג", pts: [[8, 50], [18, 38], [30, 30], [44, 27], [58, 29], [70, 37], [78, 45], [92, 30], [88, 50], [92, 70], [78, 55], [70, 63], [58, 71], [44, 73], [30, 70], [18, 62]], extra: '<circle cx="24" cy="46" r="3" fill="#000"/>' },
    boat: { name: "סירה", pts: [[50, 8], [80, 58], [53, 58], [53, 66], [90, 66], [77, 86], [23, 86], [10, 66], [47, 66], [47, 58], [20, 58]] },
    rocket: { name: "חללית", pts: [[50, 4], [62, 18], [66, 34], [66, 64], [80, 78], [80, 92], [62, 82], [38, 82], [20, 92], [20, 78], [34, 64], [34, 34], [38, 18]] },
    tree: { name: "עץ", pts: [[50, 6], [70, 30], [60, 30], [78, 52], [65, 52], [86, 76], [56, 76], [56, 94], [44, 94], [44, 76], [14, 76], [35, 52], [22, 52], [40, 30], [30, 30]] },
  };

  // --- Mandala: rings of petals, a new one for every seed ---
  function mandala(rand, detail = 1) {
    const cx = 100;
    const cy = 100;
    const out = [];
    const ring = (r, n, shape, size, rot) => {
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * 360;
        let d;
        if (shape === 0) d = `<ellipse cx="0" cy="${-r}" rx="${size * 0.45}" ry="${size}" ${W}/>`;
        else if (shape === 1) d = `<circle cx="0" cy="${-r}" r="${size * 0.55}" ${W}/>`;
        else if (shape === 2) d = `<path d="M0 ${-r + size} Q${size * 0.8} ${-r} 0 ${-r - size} Q${-size * 0.8} ${-r} 0 ${-r + size} Z" ${W}/>`;
        else if (shape === 3) d = `<path d="M${-size * 0.6} ${-r + size * 0.6} L0 ${-r - size} L${size * 0.6} ${-r + size * 0.6} Z" ${W}/>`;
        else d = `<path d="M0 ${-r + size} C${size} ${-r + size * 0.2} ${size * 0.5} ${-r - size} 0 ${-r - size * 0.6} C${-size * 0.5} ${-r - size} ${-size} ${-r + size * 0.2} 0 ${-r + size} Z" ${W}/>`;
        out.push(`<g transform="translate(${cx} ${cy}) rotate(${r1(a)})">${d}</g>`);
      }
    };
    const rings = detail > 1 ? 7 : 4;
    const counts = [8, 10, 12, 16];
    let r = 90;
    const layers = [];
    for (let k = 0; k < rings; k++) {
      const size = detail > 1 ? 7 + rand() * 4 : 12 + rand() * 5;
      const n = k === 0 ? (detail > 1 ? 24 : 16) : counts[Math.floor(rand() * counts.length)];
      layers.push([r - size - 1, n, Math.floor(rand() * 5), size, rand() < 0.5 ? 0 : 180 / n]);
      r -= size * 2 + 4;
      if (r < 20) break;
    }
    // Rings from the outside in, each inside its own circle, so every part can be colored.
    layers.forEach((l) => {
      out.push(`<circle cx="${cx}" cy="${cy}" r="${r1(l[0] + l[3] + 2)}" ${W}/>`);
      ring(...l);
    });
    out.push(`<circle cx="${cx}" cy="${cy}" r="${r1(Math.max(r, 8))}" ${W}/>`);
    out.push(`<circle cx="${cx}" cy="${cy}" r="${r1(Math.max(r, 8) * 0.45)}" ${W}/>`);
    return `<svg viewBox="0 0 200 200" aria-hidden="true">${out.join("")}</svg>`;
  }

  window.PrintArt = { ORIGAMI, FACES, COLORS, PIXELS, DOTS, mandala };
})();
