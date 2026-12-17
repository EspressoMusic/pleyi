/* The student's own character (the user's ask, 2026-12-15): instead of the
   site's fox driving the car on the map (progress-road.js), a boy drawn like
   the student — skin, hair, eyes, mouth, peyot, a kippah or a cap, glasses —
   in the car he picks, in its colour, with his number on the door.

   A photo helps make it look like him: it never leaves the device (the
   user's pick) — a tap on it reads the colour of the skin, the hair or the
   eyes, and it's gone once the window closes. Only the choices are saved,
   on the student's file (`avatar`; the teacher's POST
   /api/admin/students/:id/avatar; lib/avatar.js checks them against the
   same lists as OPTIONS here).

   Drawn like the fox in the car: flat colours, the road-safety map's ink.

   PleyiAvatar.carSvg(avatar, { cls, smoke }) → the car with him in it
     (the map's car: the same box, -41 -51 73 52, as progress-road.js CAR)
   PleyiAvatar.headSvg(avatar, viewBox) → his head alone
   PleyiAvatar.open({ avatar, save(avatar|null) → Promise, onDone(avatar|null),
     title, photoLabel, clearLabel }) — the last three: the words, when the
     teacher makes it in the student's file (2026-12-16: only the teacher
     sets the profile picture). */

(function () {
  const INK = "#2b1d0e";

  const SKINS = ["#ffe3cc", "#f8cfa9", "#eeb88f", "#dca077", "#c4855a", "#a06a44", "#7d4f30", "#5a3822"];
  const HAIRS = ["#1d1814", "#3a2416", "#5e3b22", "#8a5a33", "#b8652c", "#d9a95b", "#efd28e", "#9a9aa0"];
  const EYES = ["#5a3517", "#2a1a10", "#8a6a2e", "#4f8a4a", "#3f7fc2", "#7f97a8"];
  const PAINTS = ["#00ceb8", "#ff5252", "#3d8bff", "#ffd23f", "#4cc95e", "#ff8f2e", "#9b6bff", "#ff6fb1", "#3a3f4b", "#f2f2f2"];

  // Every choice: its value and its name (lib/avatar.js keeps the same values).
  const OPTIONS = {
    hair: [["short", "קצר"], ["spiky", "קוצים"], ["curly", "מתולתל"], ["side", "הצידה"], ["long", "ארוך"], ["buzz", "קצוץ"], ["none", "בלי"]],
    peyot: [["none", "בלי"], ["short", "קצרות"], ["curl", "מסולסלות"]],
    mouth: [["smile", "חיוך"], ["grin", "צחוק"], ["calm", "רגוע"]],
    top: [["none", "בלי"], ["knit", "סרוגה"], ["velvet", "שחורה"], ["white", "לבנה"], ["cap", "כובע"]],
    glasses: [["none", "בלי"], ["round", "עגולים"], ["square", "מרובעים"], ["sun", "שמש"]],
    car: [["classic", "רגילה"], ["sport", "ספורט"], ["jeep", "ג'יפ"], ["race", "מרוץ"]],
  };

  const DEFAULT = {
    skin: SKINS[2],
    hair: "short",
    hairColor: HAIRS[1],
    eyes: EYES[0],
    mouth: "smile",
    freckles: false,
    peyot: "none",
    top: "knit",
    topColor: PAINTS[2],
    glasses: "none",
    car: "classic",
    carColor: PAINTS[0],
    number: 0,
  };

  const HEX = /^#[0-9a-f]{6}$/i;

  function normalize(raw) {
    const a = { ...DEFAULT };
    if (!raw || typeof raw !== "object") return a;
    ["skin", "hairColor", "eyes", "topColor", "carColor"].forEach((k) => {
      if (HEX.test(raw[k] || "")) a[k] = raw[k].toLowerCase();
    });
    Object.keys(OPTIONS).forEach((k) => {
      if (OPTIONS[k].some(([v]) => v === raw[k])) a[k] = raw[k];
    });
    a.freckles = raw.freckles === true;
    const n = Number(raw.number);
    a.number = Number.isInteger(n) && n >= 0 && n <= 99 ? n : 0;
    return a;
  }

  /* ── Colours ── */

  function rgb(hex) {
    const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, (c) => c + c) : hex;
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function hex([r, g, b]) {
    return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
  }

  function mix(a, b, t) {
    const x = rgb(a);
    const y = rgb(b);
    return hex(x.map((v, i) => v + (y[i] - v) * t));
  }

  function light(color) {
    const [r, g, b] = rgb(color);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  /* ── The head, in a 120 box (the fox's head is in the same box: its middle
     at 60 67), looking at us. ── */

  const ln = (w, color = INK) => ` stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const FLIP = ' transform="matrix(-1 0 0 1 120 0)"';
  const FACE = "M60 35C81 35 93 50 93 68C93 88 79 100 60 100C41 100 27 88 27 68C27 50 39 35 60 35Z";
  const FACE_SHADE = "M60 35C81 35 93 50 93 68C93 88 79 100 60 100C71 92 77 80 77 66C77 51 70 40 60 35Z";
  const EAR = "M31 61C23 57 17 65 20 73C22 80 28 82 32 79Z";

  // The hair over the head: its front, each style (the face shows under its edge).
  const HAIR = {
    short: "M28 63C25 42 39 28 60 28C81 28 95 42 92 63C90 57 88 52 84.5 48.5C77 51 69 50 63 46.5C55 51 45 52 37.5 49.5C33.5 53 30.5 57 28 63Z",
    spiky: "M28 63C27 50 31 41 37 36L34 25L45 30.5L48 19L56.5 27.5L63 17L69 28.5L78.5 21L80 32L89 30L86.5 40.5C91 46 93.5 54 92 63C90 57 88 52 84.5 48.5C77 51 69 50 63 46.5C55 51 45 52 37.5 49.5C33.5 53 30.5 57 28 63Z",
    curly:
      "M27 64C22 61 21 54 25 50C22 45 25 38 31 37C31 31 37 27 43 29C45 23 53 21 58 25C62 21 71 22 73 28C79 26 86 30 86 36C92 37 95 44 92 49C96 53 96 60 92 64C90 58 88 54 85 51C81 54 75 53 72 49C68 53 61 53 58 49C54 53 47 53 44 49C40 53 35 53 33 51C30 54 28 59 27 64Z",
    side: "M28 63C25 40 41 27 62 27C83 27 96 41 92 63C91 56 89 51 86 47.5C80 46 73 43.5 67 39C59 47.5 45 53.5 32.5 54C30.5 56.5 29 59.5 28 63Z",
    long: "M24.5 79C20 51 35 28 60 28C85 28 100 51 95.5 79C92 80 89.5 78 88.5 75L87.5 55.5C79 53.5 70 52.5 60 52.5C50 52.5 41 53.5 32.5 55.5L31.5 75C30.5 78 28 80 24.5 79Z",
    buzz: "M28.5 60C28.5 42 42 32 60 32C78 32 91.5 42 91.5 60C88 50.5 79 45 60 45C41 45 32 50.5 28.5 60Z",
    none: "",
  };
  // A light touch on the hair's top left.
  const HAIR_SHINE = { short: "M38 40Q45 33.5 53 32", spiky: "M38 41Q42 37 47 35", curly: "M36 38Q41 33 47 32", side: "M38 40Q45 33 54 31.5", long: "M35 42Q43 33.5 53 32", buzz: "M38 41Q45 36 53 35" };

  function eye(cx, color) {
    return `<ellipse cx="${cx}" cy="64" rx="6.6" ry="7.6" fill="#fff"${ln(2)}/>
      <circle cx="${cx + 0.6}" cy="65" r="4.6" fill="${color}"/>
      <circle cx="${cx + 0.6}" cy="65" r="2.3" fill="#120c08"/>
      <circle cx="${cx - 1.3}" cy="62.8" r="1.5" fill="#fff"/>`;
  }

  const MOUTH = {
    smile: `<path d="M51 80Q60 87 69 80" fill="none"${ln(2.8)}/>`,
    grin: `<path d="M49 78.6Q60 80.2 71 78.6Q69.6 89 60 89Q50.4 89 49 78.6Z" fill="#8c2f2f"${ln(2.4)}/>
      <path d="M51 79.6Q60 81 69 79.6Q68.6 82.2 67.4 83H52.6Q51.4 82.2 51 79.6Z" fill="#fff"/>
      <path d="M54.5 87Q60 83.6 65.5 87Q63 88.8 60 88.8Q57 88.8 54.5 87Z" fill="#ff7a7a"/>`,
    calm: `<path d="M54 81.5Q60 84.5 66 81.5" fill="none"${ln(2.6)}/>`,
  };

  function peyotSvg(a) {
    if (a.peyot === "short") {
      const d = "M29.5 56C28 63 28.5 71 30.5 78.5C32.8 77.5 34.2 72 34.2 65C34.2 61 33.4 58 31.8 55Z";
      return `<path d="${d}" fill="${a.hairColor}"${ln(2.2)}/><path d="${d}"${FLIP} fill="${a.hairColor}"${ln(2.2)}/>`;
    }
    if (a.peyot === "curl") {
      const d = "M31 55C29 63 31.5 69.5 29.5 75.5C27.5 81.5 30 88 34.5 87C38 86 37 81 33.6 82";
      const one = (flip) => `<path d="${d}"${flip} fill="none"${ln(7)}/><path d="${d}"${flip} fill="none"${ln(3.8, a.hairColor)}/>`;
      return one("") + one(FLIP);
    }
    return "";
  }

  function topSvg(a) {
    const c = a.topColor;
    if (a.top === "knit") {
      return `<path d="M41 35C44 25 76 25 79 35C71 38 49 38 41 35Z" fill="${c}"${ln(2.6)}/>
        <path d="M43.6 33.4C51 35.8 69 35.8 76.4 33.4" fill="none"${ln(2, "#fff")} opacity=".85"/>
        <path d="M47 30.6l2.6-2 2.6 2 2.6-2 2.6 2 2.6-2 2.6 2 2.6-2 2.6 2 2.6-2 2.6 2" fill="none"${ln(1.4, "#fff")} opacity=".85"/>`;
    }
    if (a.top === "velvet") {
      return `<path d="M39.5 36C43 22.5 77 22.5 80.5 36C70 39.5 50 39.5 39.5 36Z" fill="#23232b"${ln(2.6)}/>
        <path d="M47 30Q53 26 60 25.6" fill="none"${ln(2.4, "#fff")} opacity=".35"/>`;
    }
    if (a.top === "white") {
      return `<path d="M35 39C39 19 81 19 85 39C73 43.5 47 43.5 35 39Z" fill="#fbfbf6"${ln(2.6)}/>
        <path d="M37.8 36.2C48 39.8 72 39.8 82.2 36.2" fill="none"${ln(2.2, c)}/>
        <path d="M44 31.5h2M50 32.6h2M56 33h2M62 33h2M68 32.6h2M74 31.5h2" fill="none"${ln(1.8, c)}/>`;
    }
    if (a.top === "cap") {
      const dark = mix(c, "#000", 0.2);
      return `<path d="M29 52C27 31 42 20 60 20C78 20 93 31 91 52C80 47.5 40 47.5 29 52Z" fill="${c}"${ln(3)}/>
        <path d="M60 21.5V47" fill="none"${ln(1.8, dark)}/>
        <path d="M40 27Q47 22.5 55 21.6" fill="none"${ln(2.6, "#fff")} opacity=".4"/>
        <path d="M25 53.5C36 45 84 45 95 53.5C84 59 36 59 25 53.5Z" fill="${dark}"${ln(3)}/>
        <circle cx="60" cy="20.6" r="2.6" fill="${dark}"${ln(1.6)}/>`;
    }
    return "";
  }

  function glassesSvg(a) {
    const frame = "#26262e";
    const arms = `<path d="M36.6 61.5L28.5 59.5M83.4 61.5L91.5 59.5" fill="none"${ln(2.6, frame)}/>`;
    if (a.glasses === "round") {
      return `${arms}<circle cx="47" cy="64" r="10" fill="#fff" fill-opacity=".16"${ln(2.8, frame)}/>
        <circle cx="73" cy="64" r="10" fill="#fff" fill-opacity=".16"${ln(2.8, frame)}/>
        <path d="M57 63Q60 60.6 63 63" fill="none"${ln(2.6, frame)}/>`;
    }
    if (a.glasses === "square" || a.glasses === "sun") {
      const sun = a.glasses === "sun";
      const fill = sun ? ` fill="#1f2733" fill-opacity=".94"` : ` fill="#fff" fill-opacity=".16"`;
      const glint = sun ? `<path d="M40.5 60l5-3.2M66.5 60l5-3.2" fill="none"${ln(2, "#fff")} opacity=".6"/>` : "";
      return `${arms}<rect x="36.5" y="55.6" width="21" height="16" rx="4.5"${fill}${ln(2.8, frame)}/>
        <rect x="62.5" y="55.6" width="21" height="16" rx="4.5"${fill}${ln(2.8, frame)}/>
        <path d="M57.5 62Q60 60 62.5 62" fill="none"${ln(2.6, frame)}/>${glint}`;
    }
    return "";
  }

  // The head's drawing: the parts in the order they cover each other.
  function headParts(raw) {
    const a = normalize(raw);
    const skinDark = mix(a.skin, "#000", 0.32);
    const brow = a.hair === "none" ? mix(a.skin, "#000", 0.45) : mix(a.hairColor, "#000", light(a.hairColor) > 150 ? 0.35 : 0.2);
    // Under a cap, spikes lie down.
    const hair = HAIR[a.hair === "spiky" && a.top === "cap" ? "short" : a.hair];
    const freckles = a.freckles
      ? [[36.5, 71.5], [40.6, 73.2], [37.6, 75.8], [83.5, 71.5], [79.4, 73.2], [82.4, 75.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${skinDark}" opacity=".75"/>`).join("")
      : "";
    return `
      <path d="${EAR}" fill="${a.skin}"${ln(3)}/>
      <path d="${EAR}"${FLIP} fill="${a.skin}"${ln(3)}/>
      <path d="M27 67C25.5 69 25.5 73 27.2 75M93 67C94.5 69 94.5 73 92.8 75" fill="none"${ln(2, skinDark)}/>
      <path d="${FACE}" fill="${a.skin}"${ln(3.4)}/>
      <path d="${FACE_SHADE}" fill="#000" opacity=".07"/>
      <circle cx="39" cy="76" r="5.2" fill="#ff6b6b" opacity=".2"/>
      <circle cx="81" cy="76" r="5.2" fill="#ff6b6b" opacity=".2"/>
      ${freckles}
      ${eye(47, a.eyes)}${eye(73, a.eyes)}
      <path d="M40 53.5Q46.5 50 53 53M67 53Q73.5 50 80 53.5" fill="none"${ln(3.4, brow)}/>
      <path d="M59 70Q57.4 74.6 61.2 75" fill="none"${ln(2.4, skinDark)}/>
      ${MOUTH[a.mouth]}
      ${peyotSvg(a)}
      ${hair ? `<path d="${hair}" fill="${a.hairColor}"${ln(3)}/>` : ""}
      ${hair && HAIR_SHINE[a.hair] && a.top !== "cap" ? `<path d="${HAIR_SHINE[a.hair]}" fill="none"${ln(3, "#fff")} opacity="${light(a.hairColor) > 170 ? 0.5 : 0.28}"/>` : ""}
      ${topSvg(a)}
      ${glassesSvg(a)}`;
  }

  function headSvg(raw, viewBox = "16 14 88 88") {
    return `<svg class="av-head-svg" viewBox="${viewBox}" aria-hidden="true" focusable="false">${headParts(raw)}</svg>`;
  }

  /* ── The car: the map's car (progress-road.js CAR, as the road-safety
     site draws its cars) in four kinds. The same box seen from the side and
     a little from above; `yb` its bottom, `h` its side's height (the classic
     -4 and 10). A part on its top moves with it (T), one at its bottom with
     the bottom (B), one in between half way (M). ── */

  const CARS = {
    classic: { yb: -4, h: 10, wheel: 5.4 },
    sport: { yb: -4, h: 9, wheel: 5.4 },
    jeep: { yb: -6, h: 11, wheel: 6.7 },
    race: { yb: -3.5, h: 7.5, wheel: 5.6 },
  };

  const f = (n) => +n.toFixed(2);

  function wheel(x, y, r) {
    return `<ellipse cx="${x}" cy="${f(y)}" rx="${r}" ry="${f(r * 0.96)}" fill="#2f2a2a" stroke-width="1.3"/><ellipse cx="${x}" cy="${f(y)}" rx="${f(r * 0.44)}" ry="${f(r * 0.43)}" fill="#c9d0d6" stroke="none"/>`;
  }

  function carSvg(raw, { cls = "av-car-svg", smoke = false } = {}) {
    const a = normalize(raw);
    const kind = CARS[a.car] || CARS.classic;
    const bs = kind.yb + 4;
    const ts = bs + (10 - kind.h);
    const B = (y) => f(y + bs);
    const T = (y) => f(y + ts);
    const M = (y) => f(y + (bs + ts) / 2);
    const front = a.carColor;
    const top = mix(front, "#fff", 0.2);
    const side = mix(front, "#000", 0.13);
    const dark = mix(front, "#000", 0.34);
    const r = kind.wheel;
    const nearY = -0.3 - r * 0.96;
    const farY = nearY - 9.8;
    const sideTop = T(-14);
    const sideBottom = B(-4);
    const mid = f((sideTop + sideBottom) / 2);

    // Behind the driver: the sport car's and the race car's wing, the jeep's bar.
    let back = "";
    if (a.car === "sport" || a.car === "race") {
      const up = a.car === "race" ? 9 : 6;
      const post = (x, y) => `<path d="M${x} ${f(y)}V${f(y - up)}" fill="none" stroke-width="3"/><path d="M${x} ${f(y)}V${f(y - up)}" fill="none" stroke="${dark}" stroke-width="1.4"/>`;
      back += post(17.7, T(-22.3)) + post(25, T(-14));
      back += `<path d="M20.5 ${T(-14 - up)}H30L21.8 ${T(-23.4 - up)}H12.3Z" fill="${top}" stroke-width="1.3"/>`;
      back += `<path d="M20.5 ${T(-14 - up)}H30V${T(-12.4 - up)}H20.5Z" fill="${side}" stroke-width="1.1"/>`;
    }
    if (a.car === "jeep") {
      const bar = `M23.5 ${T(-14)}V${T(-27)}L15.5 ${T(-36.1)}V${T(-23.1)}`;
      back += `<path d="${bar}" fill="none" stroke-width="3.8"/><path d="${bar}" fill="none" stroke="#5b5f6b" stroke-width="2"/>`;
    }

    // On the side: the sport car's stripes, the race car's chequers.
    let deco = "";
    if (a.car === "sport") {
      deco = `<path d="M-25.9 ${f(mid - 1.4)}H25.9M-25.9 ${f(mid + 1.2)}H25.9" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="butt" opacity=".9"/>`;
      deco += `<path d="M-22.4 ${sideTop}H-18.6L-27.7 ${T(-24.4)}H-31.5Z" fill="#fff" stroke="none" opacity=".85"/>`;
    }
    if (a.car === "race") {
      const s = 1.6;
      let sq = "";
      for (let i = 0, x = -25.9; x < 25.8; i++, x += s) {
        const w = Math.min(s, 25.9 - x);
        sq += `<rect x="${f(x)}" y="${f(sideTop + (i % 2 ? s : 0))}" width="${f(w)}" height="${s}"/>`;
      }
      deco = `<path d="M-25.9 ${sideTop}H25.9V${f(sideTop + 2 * s)}H-25.9Z" fill="#fff" stroke="none"/><g fill="#1d1d22" stroke="none">${sq}</g>`;
    }
    if (a.car === "jeep") {
      deco = `<path d="M-25.9 ${f(sideBottom - 2.4)}H25.9" fill="none" stroke="${dark}" stroke-width="1.6" stroke-linecap="butt"/>`;
    }

    // The number on the door (turned back the right way on a flipped car:
    // .av-num in progress-road.css).
    const nr = Math.min(4.3, kind.h / 2 - 0.4);
    const num = a.number
      ? `<g class="av-num"><circle cx="-4.5" cy="${mid}" r="${f(nr)}" fill="#fff" stroke-width="1"/><text x="-4.5" y="${f(mid + nr * 0.4)}" text-anchor="middle" font-size="${f(nr * (a.number > 9 ? 1.05 : 1.3))}" font-weight="700" font-family="Fredoka, Rubik, sans-serif" fill="#000" stroke="none">${a.number}</text></g>`
      : "";

    const puffs = smoke
      ? `<g class="pr-smoke">
          <circle cx="30" cy="${B(-6)}" r="3.4" style="--dx:13px;--dy:-7px"/>
          <circle cx="30" cy="${B(-6)}" r="4.2" style="--dx:18px;--dy:-14px"/>
          <circle cx="30" cy="${B(-6)}" r="3" style="--dx:9px;--dy:-17px"/>
        </g>`
      : "";

    return `<svg class="${cls}" viewBox="-41 -51 73 52" aria-hidden="true" focusable="false" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" overflow="visible">
      ${puffs}
      <path d="M18.7 -11.5H-38.9L-27.8 1.2H29.8Z" fill="#000" fill-opacity=".22" stroke="none"/>
      <rect x="24" y="${B(-7.4)}" width="6" height="2.6" rx="1.1" fill="#6b6f78" stroke-width=".9"/>
      ${wheel(7.7, farY, r)}${wheel(-25.4, farY, r)}
      <path d="M25.9 ${sideBottom}H-25.9L-35 ${B(-14.4)}V${T(-24.4)}H16.8L25.9 ${sideTop}Z" fill="${INK}" stroke-width="3.2"/>
      <path d="M-35 ${B(-14.4)}-25.9 ${sideBottom}V${sideTop}L-35 ${T(-24.4)}Z" fill="${front}"/>
      <path d="M16.8 ${T(-24.4)}H-35L-25.9 ${sideTop}H25.9Z" fill="${top}"/>
      <path d="M12.1 ${T(-23.2)}H-13.8L-6.8 ${T(-15.2)}H19.2Z" fill="#3b302b" stroke-width="1.2"/>
      ${back}
      <path d="M10.2 ${T(-22.9)} 16.7 ${T(-15.4)} 18.2 ${T(-22.4)} 11.6 ${T(-29.9)}Z" fill="#5a4a40" stroke-width="1.2"/>
      <g class="av-in-car" transform="translate(6.3 ${T(-24.5)}) scale(.44) translate(-60 -67)">${headParts(a)}</g>
      <path d="M25.9 ${sideBottom}H-25.9V${sideTop}H25.9Z" fill="${side}"/>
      ${deco}
      <path d="M2.2 ${B(-5.5)}V${T(-13)}" fill="none" stroke-width="1"/>
      <path d="M7.9 ${T(-11)}H4.7V${T(-12)}H7.9Z" fill="${dark}" stroke-width=".8"/>
      ${num}
      <path d="M-14.5 ${T(-23.2)}-7.5 ${T(-15.2)}-4.2 ${T(-22.7)}-11.3 ${T(-30.7)}Z" fill="#a9dcf2" fill-opacity=".75" stroke-width="1.2"/>
      <path d="M-12.8 ${T(-23.5)}-9.8 ${T(-26.8)}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.4"/>
      <path d="M-35 ${B(-13.4)}-25.9 ${B(-3)}V${B(-6)}L-35 ${B(-16.4)}Z" fill="#5b5d66" stroke-width="1"/>
      <path d="M-34.4 ${M(-18.6)}-32.6 ${M(-16.6)}V${M(-19.8)}L-34.4 ${M(-21.8)}Z" fill="#fff6c8" stroke-width=".8"/>
      <path d="M-28.3 ${M(-11.7)}-26.5 ${M(-9.7)}V${M(-12.9)}L-28.3 ${M(-14.9)}Z" fill="#fff6c8" stroke-width=".8"/>
      <path d="M25.9 ${M(-9)}H23.4V${M(-12.2)}H25.9Z" fill="#e8483b" stroke-width=".8"/>
      ${wheel(16.3, nearY, r)}${wheel(-16.8, nearY, r)}
    </svg>`;
  }

  /* ── The builder: a window over the page. On top the car with him in it,
     then the parts (tabs), each with its choices — swatches and little
     pictures of him with that choice. ── */

  const ICON = {
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
    camera: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 15h8l3-5h10l3 5h8a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V18a3 3 0 0 1 3-3z" fill="#5aa9ff" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/><circle cx="24" cy="27" r="8" fill="#d6ebff" stroke="#000" stroke-width="2.6"/><circle cx="24" cy="27" r="3.4" fill="#2b3a55"/><rect x="34" y="19" width="4" height="3" rx="1" fill="#ffd23f"/></svg>`,
    check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  const TABS = [
    ["photo", "תמונה"],
    ["face", "פנים"],
    ["hair", "שיער"],
    ["top", "כיפה"],
    ["car", "מכונית"],
  ];

  let dlg = null;

  function open({ avatar, save, onDone, title = "הדמות שלי", photoLabel = "צילום או תמונה שלכם", clearLabel = "להחזיר את השועל" } = {}) {
    dlg?.remove();
    const had = !!avatar;
    let a = normalize(avatar);
    let tab = had ? "face" : "photo";
    // The photo: only here, on the device, while the window is open.
    let photo = null; // { canvas, marks: { skin, hair, eyes }: [x, y] in parts of it }
    let pickWhat = "skin";
    // What a tap on the photo missed, said where the hint is.
    let miss = "";
    // Colours read from the photo, offered first on their rows.
    const fromPhoto = {};
    let busy = false;

    dlg = document.createElement("dialog");
    dlg.className = "av-dlg";
    dlg.setAttribute("aria-labelledby", "avTitle");
    dlg.innerHTML = `
      <div class="av-top">
        <h2 class="av-title" id="avTitle"><span class="av-key">${title}</span></h2>
        <button type="button" class="av-x" aria-label="סגירה">${ICON.close}</button>
      </div>
      <div class="av-stage" aria-hidden="true"><div class="av-car"></div><div class="av-road"></div></div>
      <div class="av-tabs" role="tablist">${TABS.map(([id, name]) => `<button type="button" class="av-tab" role="tab" data-tab="${id}">${name}</button>`).join("")}</div>
      <div class="av-panel" role="tabpanel"></div>
      <p class="av-err" role="alert" hidden></p>
      <div class="av-foot">
        <button type="button" class="btn btn-primary btn-candy av-save">שמירה</button>
        ${had ? `<button type="button" class="av-fox">${clearLabel}</button>` : ""}
      </div>
      <input type="file" class="av-file" accept="image/*" hidden>`;
    document.body.append(dlg);

    const carBox = dlg.querySelector(".av-car");
    const panel = dlg.querySelector(".av-panel");
    const err = dlg.querySelector(".av-err");
    const file = dlg.querySelector(".av-file");

    function drawCar() {
      carBox.innerHTML = carSvg(a);
    }

    // A row of colour swatches; `extra` (a colour from the photo) first.
    function swatches(field, list, label, extra) {
      const all = extra && !list.includes(extra) ? [extra, ...list] : list;
      return `
        <div class="av-row">
          <h3 class="av-row-name"><span class="av-key">${label}</span></h3>
          <div class="av-swatches">${all
            .map(
              (c) =>
                `<button type="button" class="av-swatch${c === extra ? " is-photo" : ""}" data-field="${field}" data-value="${c}" style="--c:${c};--on:${light(c) > 150 ? "#000" : "#fff"}" aria-pressed="${a[field] === c}" aria-label="${c === extra ? "הצבע מהתמונה" : "צבע"}">${a[field] === c ? ICON.check : ""}</button>`
            )
            .join("")}</div>
        </div>`;
    }

    // A row of little pictures, one per choice: his head (or his car) with it.
    function tiles(field, label, picture) {
      return `
        <div class="av-row">
          <h3 class="av-row-name"><span class="av-key">${label}</span></h3>
          <div class="av-tiles${field === "car" ? " is-cars" : ""}">${OPTIONS[field]
            .map(([v, name]) => {
              const with_ = { ...a, [field]: v };
              return `<button type="button" class="av-tile" data-field="${field}" data-value="${v}" aria-pressed="${a[field] === v}">
                <span class="av-tile-pic">${picture(with_)}</span>
                <span class="av-tile-name">${name}</span>
              </button>`;
            })
            .join("")}</div>
        </div>`;
    }

    const face = (x) => headSvg(x);

    function photoHtml() {
      if (!photo) {
        return `
          <button type="button" class="av-pick-photo">
            <span class="av-cam">${ICON.camera}</span>
            <span class="av-pick-big">${photoLabel}</span>
          </button>
          <p class="av-note">התמונה נשארת רק אצלכם במכשיר.</p>
          <p class="av-note">היא לא נשלחת ולא נשמרת.</p>
          <p class="av-note">היא רק עוזרת לבחור צבעים.</p>`;
      }
      const what = [
        ["skin", "עור"],
        ["hair", "שיער"],
        ["eyes", "עיניים"],
      ];
      const marks = Object.entries(photo.marks)
        .map(([k, [x, y]]) => `<span class="av-mark" style="left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%;--c:${k === "skin" ? a.skin : k === "hair" ? a.hairColor : a.eyes}"></span>`)
        .join("");
      return `
        <p class="av-say">${miss || `הקישו בתמונה על ה${what.find(([k]) => k === pickWhat)[1]}`}</p>
        <div class="av-what">${what.map(([k, name]) => `<button type="button" class="av-what-btn" data-what="${k}" aria-pressed="${pickWhat === k}">${name}</button>`).join("")}</div>
        <div class="av-photo"><span class="av-photo-in">${marks}</span></div>
        <button type="button" class="av-again">תמונה אחרת</button>`;
    }

    function panelHtml() {
      if (tab === "photo") return photoHtml();
      if (tab === "face") {
        return (
          swatches("skin", SKINS, "צבע עור", fromPhoto.skin) +
          swatches("eyes", EYES, "עיניים", fromPhoto.eyes) +
          tiles("mouth", "פה", face) +
          `<div class="av-row">
            <h3 class="av-row-name"><span class="av-key">נמשים</span></h3>
            <div class="av-tiles">${[
              [false, "בלי"],
              [true, "עם"],
            ]
              .map(
                ([v, name]) => `<button type="button" class="av-tile" data-field="freckles" data-value="${v}" aria-pressed="${a.freckles === v}">
                  <span class="av-tile-pic">${headSvg({ ...a, freckles: v }, "24 50 72 40")}</span>
                  <span class="av-tile-name">${name}</span>
                </button>`
              )
              .join("")}</div>
          </div>`
        );
      }
      if (tab === "hair") {
        return tiles("hair", "תסרוקת", face) + swatches("hairColor", HAIRS, "צבע שיער", fromPhoto.hair) + tiles("peyot", "פאות", face);
      }
      if (tab === "top") {
        const colorful = a.top === "knit" || a.top === "cap" || a.top === "white";
        return (
          tiles("top", "על הראש", face) +
          (colorful ? swatches("topColor", PAINTS, a.top === "cap" ? "צבע הכובע" : "צבע הכיפה") : "") +
          tiles("glasses", "משקפיים", face)
        );
      }
      return (
        tiles("car", "דגם", (x) => carSvg(x)) +
        swatches("carColor", PAINTS, "צבע") +
        `<div class="av-row">
          <h3 class="av-row-name"><span class="av-key">מספר על הדלת</span></h3>
          <div class="av-num-row">
            <button type="button" class="av-step" data-step="-1" aria-label="פחות">−</button>
            <span class="av-num-val" aria-live="polite">${a.number || "בלי"}</span>
            <button type="button" class="av-step" data-step="1" aria-label="יותר">+</button>
          </div>
        </div>`
      );
    }

    function drawPanel(keepScroll) {
      const y = panel.scrollTop;
      panel.innerHTML = panelHtml();
      if (tab === "photo" && photo) dlg.querySelector(".av-photo-in").prepend(photo.canvas);
      panel.scrollTop = keepScroll ? y : 0;
      dlg.querySelectorAll(".av-tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    }

    function set(field, value) {
      a = { ...a, [field]: value };
      drawCar();
      drawPanel(true);
    }

    /* The photo: drawn on a canvas (up to 480 wide), read where tapped. */

    function readPatch(x, y, r, vivid = false) {
      const ctx = photo.canvas.getContext("2d", { willReadFrequently: true });
      const w = photo.canvas.width;
      const h = photo.canvas.height;
      const x0 = Math.max(0, Math.round(x - r));
      const y0 = Math.max(0, Math.round(y - r));
      const size = Math.max(1, Math.min(2 * r + 1, w - x0, h - y0));
      const d = ctx.getImageData(x0, y0, size, size).data;
      const px = [];
      for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
      // The middle of them by brightness: no glints, no shadows. For the
      // eyes the most colourful third: the iris, not the pupil or the white.
      let keep;
      if (vivid) {
        const sat = (p) => Math.max(...p) - Math.min(...p);
        px.sort((p, q) => sat(q) - sat(p));
        keep = px.slice(0, Math.max(1, Math.ceil(px.length / 3)));
      } else {
        px.sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]));
        keep = px.slice(Math.floor(px.length * 0.2), Math.ceil(px.length * 0.8));
      }
      const sum = keep.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]);
      return hex(sum.map((v) => v / keep.length));
    }

    function nearest(color, list) {
      const c = rgb(color);
      let best = list[0];
      let bestD = Infinity;
      list.forEach((x) => {
        const d = rgb(x).reduce((s, v, i) => s + (v - c[i]) ** 2, 0);
        if (d < bestD) {
          bestD = d;
          best = x;
        }
      });
      return best;
    }

    // A tap on the photo: false when what's there doesn't look like it
    // (the wall behind, a shirt) — nothing changes then.
    function pickAt(what, fx, fy) {
      const w = photo.canvas.width;
      const r = Math.max(2, Math.round(w * (what === "eyes" ? 0.008 : 0.025)));
      const color = readPatch(fx * w, fy * photo.canvas.height, r, what === "eyes");
      if ((what === "skin" && !skinLike(color)) || (what === "hair" && !hairLike(color))) return false;
      photo.marks[what] = [fx, fy];
      if (what === "skin") {
        // A photo's light is dimmer than a drawing's.
        fromPhoto.skin = mix(color, "#fff", 0.12);
        a = { ...a, skin: fromPhoto.skin };
      } else if (what === "hair") {
        fromPhoto.hair = color;
        if (a.hair === "none") a = { ...a, hair: "short" };
        a = { ...a, hairColor: color };
      } else {
        fromPhoto.eyes = nearest(mix(color, "#fff", 0.1), EYES);
        a = { ...a, eyes: fromPhoto.eyes };
      }
      return true;
    }

    // Hue (0–360) and saturation (0–1) of a colour.
    function hueSat(color) {
      const [r, g, b] = rgb(color).map((v) => v / 255);
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const d = max - min;
      if (!d) return [0, 0];
      const sat = d / (1 - Math.abs(max + min - 1));
      const hue = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return [hue * 60, sat];
    }

    // Does it look like skin? Warm (red to orange), not too dark or light.
    function skinLike(color) {
      const [hue, sat] = hueSat(color);
      const l = light(color);
      return (hue <= 50 || hue >= 345) && sat > 0.12 && l > 35 && l < 240;
    }

    // Like hair? Black, or browns to blond and ginger — not a gray or white
    // wall, not green or blue.
    function hairLike(color) {
      const [hue, sat] = hueSat(color);
      return light(color) < 70 || ((hue <= 55 || hue >= 340) && sat >= 0.15);
    }

    function loadPhoto(blob) {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 480 / img.naturalWidth);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        canvas.className = "av-photo-canvas";
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        photo = { canvas, marks: {} };
        miss = "";
        // A first guess: the skin in the photo's middle (a face, mostly).
        pickWhat = "skin";
        const guess = readPatch(canvas.width * 0.5, canvas.height * 0.5, Math.round(canvas.width * 0.05));
        if (skinLike(guess)) {
          pickAt("skin", 0.5, 0.5);
          pickWhat = "hair";
        }
        drawCar();
        drawPanel();
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        showErr("לא הצלחנו לפתוח את התמונה. נסו תמונה אחרת.");
      };
      img.src = url;
    }

    function showErr(text) {
      err.textContent = text;
      err.hidden = !text;
    }

    async function finish(value) {
      if (busy) return;
      busy = true;
      showErr("");
      const btn = dlg.querySelector(value ? ".av-save" : ".av-fox");
      const was = btn.textContent;
      btn.textContent = "שומר…";
      btn.disabled = true;
      try {
        await save(value);
        dlg.close();
        onDone?.(value);
      } catch {
        showErr("לא הצלחנו לשמור. בדקו את החיבור ונסו שוב.");
        btn.textContent = was;
        btn.disabled = false;
      }
      busy = false;
    }

    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) {
        // A tap on the dark around the window.
        const r = dlg.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
        return;
      }
      if (e.target.closest(".av-x")) {
        dlg.close();
        return;
      }
      const tabBtn = e.target.closest(".av-tab");
      if (tabBtn) {
        tab = tabBtn.dataset.tab;
        drawPanel();
        return;
      }
      if (e.target.closest(".av-pick-photo, .av-again")) {
        file.click();
        return;
      }
      const what = e.target.closest(".av-what-btn");
      if (what) {
        pickWhat = what.dataset.what;
        miss = "";
        drawPanel(true);
        return;
      }
      if (e.target.closest(".av-photo-canvas")) {
        const r = photo.canvas.getBoundingClientRect();
        if (!pickAt(pickWhat, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)) {
          miss = pickWhat === "skin" ? "זה לא נראה כמו עור. הקישו על הלחי" : "זה לא נראה כמו שיער. נסו שוב";
          drawPanel(true);
          return;
        }
        miss = "";
        // On to the next part not picked yet.
        const next = ["skin", "hair", "eyes"].find((k) => !photo.marks[k]);
        if (next) pickWhat = next;
        drawCar();
        drawPanel(true);
        return;
      }
      const opt = e.target.closest("[data-field]");
      if (opt) {
        const field = opt.dataset.field;
        const raw = opt.dataset.value;
        set(field, field === "freckles" ? raw === "true" : raw);
        return;
      }
      const step = e.target.closest(".av-step");
      if (step) {
        set("number", (a.number + Number(step.dataset.step) + 100) % 100);
        return;
      }
      if (e.target.closest(".av-save")) {
        finish(a);
        return;
      }
      if (e.target.closest(".av-fox")) finish(null);
    });

    file.addEventListener("change", () => {
      const picked = file.files?.[0];
      file.value = "";
      if (picked) loadPhoto(picked);
    });

    dlg.addEventListener("close", () => {
      photo = null;
      dlg.remove();
      dlg = null;
    });

    drawCar();
    drawPanel();
    dlg.showModal();
  }

  window.PleyiAvatar = { carSvg, headSvg, open, normalize, OPTIONS };
})();
