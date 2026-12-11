/* The pictures of the student's stickers ("המדבקות שלי", under the class
   leaderboard): a sticker is only its picture (the user's ask, 2026-12-11)
   and every one is completely different from the next — 40 drawings, each
   on a colour of its own. Drawn as the map's drawings (progress-road.js
   DECO, which a few of them are): no ink, flat colour, a dark shade on the
   right, a light touch on the left, a soft shadow on the ground. Animals,
   things and nature only (no people).

   CheerArt.svg(n): the n-th sticker's picture, counted from the student's
   first sticker, so a sticker keeps its picture as new ones come.
   CheerArt.color(n): its colour. After all 40 the pictures come round
   again on another colour. */

window.CheerArt = (() => {
  const F = (d, c, more = "") => `<path d="${d}" fill="${c}"${more}/>`;
  const S = (d, o = 0.16) => `<path d="${d}" fill="#000" opacity="${o}"/>`;
  const C = (x, y, r, c, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${more}/>`;
  const E = (x, y, rx, ry, c, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
  const K = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
  const G = (rx, cx = 24, cy = 44.5) => E(cx, cy, rx, 2.4, "#000", ' opacity=".13"');
  const LIGHT = ' opacity=".45"';
  const EYE = (x, y, r = 2.2) => C(x, y, r, "#2b1d0e") + C((x - r * 0.35).toFixed(2), (y - r * 0.35).toFixed(2), (r * 0.36).toFixed(2), "#fff");
  // A clip path needs an id of its own on the page.
  let uid = 0;

  // One of the map's own drawings (a 40 box), in the sticker's 48 box.
  const deco = (name, color, place = "translate(0 0.5) scale(1.2)") => () => {
    const draw = window.ProgressRoad?.DECO?.[name];
    return draw ? `<g transform="${place}">${draw(color)}</g>` : "";
  };

  const sunRays = Array.from({ length: 10 }, (_, k) => {
    const a = (k * Math.PI) / 5;
    const p = (r, d) => `${(24 + r * Math.cos(a + d)).toFixed(1)} ${(24 + r * Math.sin(a + d)).toFixed(1)}`;
    return `M${p(11, -0.22)}L${p(21.5, 0)}L${p(11, 0.22)}Z`;
  }).join("");

  const maneBumps = Array.from({ length: 12 }, (_, k) => {
    const a = (k * Math.PI) / 6;
    return C((24 + 14 * Math.cos(a)).toFixed(1), (24.5 + 14 * Math.sin(a)).toFixed(1), 5.6, "#d9772a");
  }).join("");

  const ART = {
    rocket: () =>
      F("M16 27 9.5 35v6l6.5-3.5z", "#ff5a4d") +
      F("M32 27l6.5 8v6L32 37.5z", "#ff5a4d") +
      S("M32 27l6.5 8v6L32 37.5z", 0.18) +
      F("M19.5 37h9l-1.6 5.5L24 46.5l-2.9-4z", "#ffb02e") +
      F("M21.8 37h4.4l-.8 3.6L24 42.8l-1.4-2.2z", "#ffe14d") +
      F("M24 4c6 5 8.5 13 8.5 22v12h-17V26C15.5 17 18 9 24 4z", "#e3e9f0") +
      F("M24 4c3.2 2.7 5.3 6 6.6 9.5H17.4C18.7 10 20.8 6.7 24 4z", "#ff5a4d") +
      S("M24 4c6 5 8.5 13 8.5 22v12H24z", 0.14) +
      C(24, 21, 4.6, "#3d7bd9") +
      C(24, 21, 3.2, "#8fd0f5") +
      C(22.8, 19.8, 1, "#fff", ' opacity=".85"') +
      K("M19 16v18", "#fff", 1.6, ' opacity=".55"'),
    apple: () =>
      G(13) +
      F("M24 15c-4-3-13-3-15 6-2 9 4 21 10 21 2 0 3-1 5-1s3 1 5 1c6 0 12-12 10-21-2-9-11-9-15-6z", "#ff4d3d") +
      S("M24 15c4-3 13-3 15 6 2 9-4 21-10 21-2 0-3-1-5-1z") +
      K("M24 15c0-4 1-7 3-9", "#7a5a3a", 2.4) +
      F("M26.5 10c3-5 9-5.5 11-3-3 4-8 5-11 3z", "#4fae5c") +
      E(15.5, 23, 2.2, 4, "#fff", ' opacity=".45" transform="rotate(20 15.5 23)"'),
    owl: () =>
      G(12) +
      F("M11.5 14 10.5 5l7 4.5zM36.5 14l1-9-7 4.5z", "#a0764c") +
      F("M11 40V20c0-8 5.8-13 13-13s13 5 13 13v20q-13 4-26 0z", "#a0764c") +
      F("M16 40V28.5c0-4.4 3.6-7 8-7s8 2.6 8 7V40q-8 2-16 0z", "#e8c99a") +
      S("M24 7c7.2 0 13 5 13 13v20q-6.5 2-13 2z", 0.14) +
      C(18.5, 19, 5, "#fff") +
      C(29.5, 19, 5, "#fff") +
      EYE(18.8, 19.4, 2.6) +
      EYE(29.8, 19.4, 2.6) +
      F("M22 23h4l-2 3.5z", "#ffb02e") +
      K("M20 31l1.5 1.5 1.5-1.5M25 31l1.5 1.5 1.5-1.5M22.5 35.5l1.5 1.5 1.5-1.5", "#a0764c", 1.2) +
      F("M18 40.5h4.4v2.4H18zM25.6 40.5H30v2.4h-4.4z", "#ffb02e"),
    rainbow: () => {
      const band = (r, c) => K(`M${24 - r} 36a${r} ${r} 0 0 1 ${2 * r} 0`, c, 3.4);
      const cloud = (m) => {
        const x = (v) => (m ? 48 - v : v);
        return C(x(8), 37, 4.2, "#fff") + C(x(12.5), 35.6, 5, "#fff") + C(x(16.5), 38.4, 3.6, "#fff") + E(x(12), 40.2, 8, 2.8, "#fff") + E(x(12.5), 41.6, 7, 1.4, "#000", ' opacity=".08"');
      };
      return band(18, "#ff5a4d") + band(14.6, "#ffb02e") + band(11.2, "#ffe14d") + band(7.8, "#5cc26a") + band(4.4, "#4d9dff") + cloud(false) + cloud(true);
    },
    car: () =>
      G(19, 24, 40.4) +
      F("M5 33v-5c0-2 1.5-3 3.5-3.4L15 23l5-6.5c.8-1 2-1.5 3.3-1.5H32c1.6 0 3 .8 3.8 2L40 23.5c2 .4 3.5 1.8 3.5 3.8V33a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z", "#ff5a4d") +
      F("M17.5 23l4-5.4c.4-.5 1-.8 1.7-.8H27V23zM29 23v-6.2h3c.8 0 1.4.4 1.8 1L37 23z", "#a9dcf2") +
      F("M5 30h38.5v3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z", "#000", ' opacity=".15"') +
      F("M41 26.5h2.5V29H41z", "#fff6c8") +
      K("M9 27.5h8", "#fff", 1.4, ' opacity=".5"') +
      C(14, 35, 4.6, "#2f2a2a") +
      C(14, 35, 2, "#c9d0d6") +
      C(34, 35, 4.6, "#2f2a2a") +
      C(34, 35, 2, "#c9d0d6"),
    cupcake: () =>
      G(12) +
      F("M12 27h24l-3 16H15z", "#4d9dff") +
      S("M24 27h12l-3 16h-9z") +
      K("M17 29.5l1.4 12M24 29.5v12M31 29.5l-1.4 12", "#fff", 1.2, ' opacity=".45"') +
      F("M10 28c-1-6 4-9 8-9 0-5 4-9 6-9s6 4 6 9c4 0 9 3 8 9z", "#ff9cc2") +
      S("M24 10c2 0 6 4 6 9 4 0 9 3 8 9H24z", 0.12) +
      K("M15 24l2-1M27 22l2 .5M19.5 25.5l.5 1.8", "#ffd23f", 1.6) +
      K("M21 17l1.5 1.2M32 25l1-1.6", "#4d9dff", 1.6) +
      C(24, 8.5, 2.8, "#ff4d3d") +
      C(23.1, 7.6, 0.8, "#fff"),
    turtle: () =>
      G(17) +
      F("M38 27c3-1.2 6.5-.4 7 2.2.4 2.4-2.4 3.6-5.6 3z", "#7cc96b") +
      E(14, 35.5, 3.6, 2.8, "#7cc96b") +
      E(33, 35.5, 3.6, 2.8, "#7cc96b") +
      F("M8 31l-4.5 1.6L8 34z", "#7cc96b") +
      F("M7 33c0-10 7.5-17 17-17s17 7 17 17z", "#3f9a4c") +
      K("M17 32.5l-1.6-7 5.6-5.5h6l5.6 5.5-1.6 7M15.4 25.5H9.5M32.6 25.5h6", "#2b6e34", 1.5, ' opacity=".55"') +
      S("M24 16c9.5 0 17 7 17 17H24z", 0.14) +
      F("M6 32.5h36a1.5 1.5 0 0 1 0 3H6a1.5 1.5 0 0 1 0-3z", "#d8c27a") +
      EYE(41.6, 28.4, 1.1),
    crown: () =>
      G(16) +
      F("M8 38 5 15l10 8 9-13 9 13 10-8-3 23z", "#ffd23f") +
      S("M24 10l9 13 10-8-3 23H24z", 0.14) +
      F("M8 33h32v5H8z", "#f2b705") +
      C(5, 14.5, 2.4, "#ff5a4d") +
      C(24, 9.5, 2.6, "#4d9dff") +
      C(43, 14.5, 2.4, "#5cc26a") +
      C(16, 35.5, 1.6, "#ff5a4d") +
      C(24, 35.5, 1.6, "#4d9dff") +
      C(32, 35.5, 1.6, "#5cc26a") +
      K("M10.5 30l-1.4-9", "#fff", 1.6, ' opacity=".55"'),
    kite: () =>
      F("M24 4 36 17 24 34 12 17z", "#ffd23f") +
      F("M24 4 36 17H24zM12 17h12v17z", "#ff5a4d") +
      S("M24 4 36 17 24 34z", 0.12) +
      K("M24 4v30M12 17h24", "#7a5a3a", 1.1, ' opacity=".5"') +
      K("M24 34q4 3 0 6t1 6", "#7a5a3a", 1.4) +
      F("M21 37.6l3 1.4-3 1.4zM27 37.6l-3 1.4 3 1.4z", "#4d9dff") +
      F("M21.8 42.4l3 1.4-3 1.4zM27.8 42.4l-3 1.4 3 1.4z", "#5cc26a"),
    whale: () =>
      K("M3 44.5q3-2 6 0t6 0 6 0 6 0 6 0 6 0 6 0", "#6fcaf2", 1.6) +
      F("M5 27c0-8 7-14 17-14 9 0 15 5 17 11l5-6c1.5-1.8 3.5-.5 3 1.5l-2 9c-.5 2-2 3-4 3h-2c-3 6-9 8-15 8H14c-6 0-9-5-9-12z", "#4d9dff") +
      F("M6 30c2 6 5 9.5 9 9.5h9c4 0 8-1.5 11-4.5-9 1-20-1-29-5z", "#d6ebff") +
      S("M39 24l5-6c1.5-1.8 3.5-.5 3 1.5l-2 9c-.5 2-2 3-4 3h-2z", 0.14) +
      EYE(13, 26, 1.6) +
      K("M7.5 31q4 2 8 1", "#2b5fa8", 1.3) +
      K("M20 12q-1-4-4.5-6M20 12q1-4 4.5-6M20 12V5", "#6fcaf2", 1.8) +
      E(16, 18, 4, 1.6, "#fff", ' opacity=".4" transform="rotate(-20 16 18)"'),
    tree: deco("tree", "#5cbf60"),
    sun: () =>
      F(sunRays, "#ffb02e") +
      C(24, 24, 12, "#ffd23f") +
      S("M24 12a12 12 0 0 1 0 24z", 0.12) +
      C(19.4, 19.4, 2.6, "#fff", LIGHT) +
      C(20, 22.5, 1.4, "#8a5200") +
      C(28, 22.5, 1.4, "#8a5200") +
      K("M19.5 27q4.5 4 9 0", "#8a5200", 1.8) +
      E(17.5, 26.5, 1.8, 1.1, "#ff8a5c", ' opacity=".6"') +
      E(30.5, 26.5, 1.8, 1.1, "#ff8a5c", ' opacity=".6"'),
    gift: () =>
      G(17) +
      F("M9 22h30v21H9z", "#ff5a4d") +
      F("M7 16h34v7H7z", "#ff7a6b") +
      F("M21 16h6v27h-6z", "#ffd23f") +
      S("M24 16h17v7H24zM24 23h15v20H24z", 0.14) +
      S("M9 23h30v2H9z", 0.15) +
      F("M24 16c-3-6-10-8-11-4s6 4 11 4zM24 16c3-6 10-8 11-4s-6 4-11 4z", "#ffd23f") +
      S("M24 16c3-6 10-8 11-4s-6 4-11 4z", 0.12) +
      C(24, 16, 2, "#f0b800"),
    cat: () =>
      F("M9 20 10 5l11 7zM39 20 38 5l-11 7z", "#ff9f43") +
      F("M12 16l.6-7 5.6 3.6zM36 16l-.6-7-5.6 3.6z", "#ffd0a8") +
      E(24, 26, 16, 14, "#ff9f43") +
      S("M24 12a16 14 0 0 1 0 28z", 0.14) +
      K("M24 13v4M20 13.5l.8 3.5M28 13.5l-.8 3.5", "#d9772a", 1.6) +
      E(24, 31, 6.5, 4.6, "#fff1d9") +
      EYE(17.5, 24, 2.4) +
      EYE(30.5, 24, 2.4) +
      F("M22 28h4l-2 2.4z", "#ff6f91") +
      K("M5 29l8 1M5 34l8-1.5M43 29l-8 1M43 34l-8-1.5", "#2b1d0e", 1.1, ' opacity=".5"'),
    mushroom: () =>
      G(12) +
      F("M18 30h12l1.5 13h-15z", "#f3e3c3") +
      S("M24 30h6l1.5 13H24z", 0.14) +
      F("M5 31C5 18 13 9 24 9s19 9 19 22z", "#ff5a4d") +
      S("M24 9c11 0 19 9 19 22H24z") +
      S("M5 31h38v2.2H5z", 0.12) +
      C(15, 21, 3, "#fff") +
      C(25, 15, 2.6, "#fff") +
      C(33, 23, 3.2, "#fff", ' opacity=".9"') +
      C(22, 26, 2, "#fff"),
    lighthouse: () =>
      G(14) +
      F("M30 10.5l12-4v8zM18 10.5l-12-4v8z", "#fff6b0", ' opacity=".85"') +
      F("M17 42l3-28h8l3 28z", "#f7f2ea") +
      F("M19.57 18h8.86l.49 4.6h-9.84zM18.5 28h11l.75 7h-12.5z", "#ff5a4d") +
      S("M24 14h4l3 28h-7z", 0.14) +
      F("M17.5 14h13v2h-13z", "#3a4050") +
      F("M19.5 9h9v5h-9z", "#ffd23f") +
      F("M18 9.2l6-5.2 6 5.2z", "#ff5a4d") +
      F("M22 42v-4a2 2 0 0 1 4 0v4z", "#7a5a3a") +
      F("M6 44.5c1-3 4-4.4 7.4-3.4l2 3.4zM42 44.5c-1-3-4-4.4-7.4-3.4l-2 3.4z", "#9fb3c8"),
    bee: () => {
      const id = `cheer-bee-${++uid}`;
      return (
        E(18, 13, 6, 8.5, "#d6f0ff", ' transform="rotate(-25 18 13)"') +
        E(29, 13, 6, 8.5, "#d6f0ff", ' transform="rotate(25 29 13)"') +
        `<clipPath id="${id}"><ellipse cx="25" cy="27" rx="13" ry="10"/></clipPath>` +
        E(25, 27, 13, 10, "#ffd23f") +
        `<g clip-path="url(#${id})">` +
        F("M19.5 15H24v24h-4.5zM28.5 15H33v24h-4.5z", "#2b1d0e") +
        S("M25 15h14v24H25z", 0.12) +
        `</g>` +
        F("M37.5 25.6l5 1.4-5 1.6z", "#2b1d0e") +
        C(11, 26.5, 5.6, "#2b1d0e") +
        C(9.4, 25, 1.6, "#fff") +
        C(9.1, 25, 0.8, "#000") +
        K("M9 21.5q-2-5-5-6M12 21q0-5 2.2-7", "#2b1d0e", 1.3) +
        E(22, 21, 4, 1.6, "#fff", LIGHT)
      );
    },
    icecream: () =>
      C(18.5, 19, 6.5, "#ff9cc2") +
      S("M18.5 12.5a6.5 6.5 0 0 1 0 13z", 0.12) +
      C(29.5, 19, 6.5, "#a8e6cf") +
      S("M29.5 12.5a6.5 6.5 0 0 1 0 13z", 0.12) +
      C(24, 12, 7, "#8a5a32") +
      S("M24 5a7 7 0 0 1 0 14z", 0.14) +
      C(24, 4.6, 2.6, "#ff4d3d") +
      F("M15 22h18l-9 23z", "#e8a85a") +
      K("M17.5 27h13M19.5 32h9M21.5 37h5", "#b8742f", 1.3) +
      S("M24 22h9l-9 23z", 0.16) +
      C(21.5, 10, 1.4, "#fff", LIGHT),
    planet: () =>
      C(8, 9, 1.4, "#fff") +
      C(40, 7, 1.1, "#fff") +
      C(42, 41, 1.3, "#fff") +
      `<ellipse cx="24" cy="25" rx="20" ry="5.5" fill="none" stroke="#ffc93c" stroke-width="3.2" transform="rotate(-18 24 25)"/>` +
      C(24, 25, 12, "#a98bff") +
      F("M13 21q11 3 22 0v2.6q-11 3-22 0zM12.4 28.4q11.6 3 23.2 0v2.2q-11.6 3-23.2 0z", "#c7b4ff") +
      S("M24 13a12 12 0 0 1 0 24z") +
      C(18.5, 19.5, 2.2, "#fff", ' opacity=".35"') +
      `<path d="M4 25A20 5.5 0 0 0 44 25" fill="none" stroke="#ffc93c" stroke-width="3.2" stroke-linecap="round" transform="rotate(-18 24 25)"/>`,
    frog: () =>
      G(16, 24, 42) +
      C(15, 14, 7, "#5cc26a") +
      C(33, 14, 7, "#5cc26a") +
      E(24, 27, 18, 13, "#5cc26a") +
      S("M24 14a18 13 0 0 1 0 26z", 0.14) +
      C(15, 13.5, 4.6, "#fff") +
      C(33, 13.5, 4.6, "#fff") +
      EYE(15.5, 14, 2.4) +
      EYE(33.5, 14, 2.4) +
      K("M13 29q11 8 22 0", "#2b6e34", 2) +
      E(11.5, 31, 2.6, 1.6, "#ff9cc2", ' opacity=".85"') +
      E(36.5, 31, 2.6, 1.6, "#ff9cc2", ' opacity=".85"'),
    pencil: () =>
      G(15, 24, 44) +
      `<g transform="rotate(-45 24 24) translate(2.5 0)">` +
      F("M8 19h26v10H8z", "#ffd23f") +
      F("M8 19h26v3.3H8z", "#ffe680") +
      S("M8 25.7h26V29H8z") +
      F("M34 19l9 5-9 5z", "#f3d3a0") +
      F("M39.6 22.1 43 24l-3.4 1.9z", "#3a4050") +
      F("M5 19h4v10H5z", "#c9d0d6") +
      F("M1.5 19H5v10H1.5A1.5 1.5 0 0 1 0 27.5v-7A1.5 1.5 0 0 1 1.5 19z", "#ff9cc2") +
      `</g>`,
    cactus: deco("cactus", "#4fae5c"),
    balloon: () =>
      K("M24 32q-3 4.5 0 8.5t0 5", "#7a5a3a", 1.5) +
      F("M24 4c7.5 0 12 5.8 12 12.6C36 24 29.5 31 24 31S12 24 12 16.6C12 9.8 16.5 4 24 4z", "#4d9dff") +
      F("M22 30.6h4l1 2.6h-6z", "#3d7bd9") +
      S("M24 4c7.5 0 12 5.8 12 12.6C36 24 29.5 31 24 31z") +
      E(18.5, 12.5, 2.2, 4, "#fff", ' opacity=".55" transform="rotate(25 18.5 12.5)"'),
    lion: () =>
      maneBumps +
      C(24, 24.5, 14.5, "#d9772a") +
      S("M24 5a19.5 19.5 0 0 1 0 39z", 0.1) +
      C(15.5, 15.5, 3.2, "#ffc35c") +
      C(32.5, 15.5, 3.2, "#ffc35c") +
      C(24, 25, 11, "#ffc35c") +
      S("M24 14a11 11 0 0 1 0 22z", 0.12) +
      E(24, 29.5, 5.5, 4, "#fff1d9") +
      EYE(19.5, 22.5, 1.8) +
      EYE(28.5, 22.5, 1.8) +
      F("M21.6 26h4.8L24 28.8z", "#7a4a1e") +
      K("M24 28.8v1.6M21.5 31.4q2.5 1.4 5 0", "#7a4a1e", 1.2),
    watermelon: () =>
      G(17) +
      F("M5 22h38a19 19 0 0 1-38 0z", "#3f9a4c") +
      F("M7.6 22h32.8a16.4 16.4 0 0 1-32.8 0z", "#e9f7d0") +
      F("M9.5 22h29a14.5 14.5 0 0 1-29 0z", "#ff5a6e") +
      E(17, 27, 1, 1.6, "#2b1d0e") +
      E(24, 31, 1, 1.6, "#2b1d0e") +
      E(31, 27, 1, 1.6, "#2b1d0e") +
      E(20, 33.5, 1, 1.6, "#2b1d0e") +
      E(28, 33.5, 1, 1.6, "#2b1d0e") +
      S("M24 22h19a19 19 0 0 1-19 19z", 0.14) +
      F("M9.5 22h29v1.6h-29z", "#fff", ' opacity=".35"'),
    boat: deco("boat", "#ff5a4d"),
    penguin: () =>
      G(11) +
      F("M13 22q-5 7-3 14l4-3zM35 22q5 7 3 14l-4-3z", "#2f3a4a") +
      F("M24 5c7 0 11 7 11 17v13c0 5-5 8-11 8s-11-3-11-8V22c0-10 4-17 11-17z", "#2f3a4a") +
      F("M24 13c4.5 0 7 5 7 11v10c0 4-3 6-7 6s-7-2-7-6V24c0-6 2.5-11 7-11z", "#fff") +
      S("M24 5c7 0 11 7 11 17v13c0 5-5 8-11 8z", 0.14) +
      EYE(21, 17.5, 1.5) +
      EYE(27, 17.5, 1.5) +
      F("M22 20.5h4l-2 3z", "#ffb02e") +
      E(20, 43, 3.2, 1.6, "#ffb02e") +
      E(28, 43, 3.2, 1.6, "#ffb02e"),
    gem: () =>
      G(12, 24, 45.5) +
      F("M13 10h22l9 11-20 22L4 21z", "#2fb5a8") +
      F("M13 10h22l9 11H4z", "#7fe3d8") +
      F("M17 21l7-11 7 11z", "#a8f0e8") +
      F("M17 21h14l-7 22z", "#4fd1c5") +
      S("M24 21h20L24 43z", 0.16) +
      F("M39 3l1.2 3 3 1.2-3 1.2L39 11.4l-1.2-3-3-1.2 3-1.2z", "#fff"),
    umbrella: () =>
      G(8, 22) +
      K("M24 25v14a3.5 3.5 0 0 1-7 0", "#7a5a3a", 2.6) +
      F("M5 25a19 19 0 0 1 38 0q-3.17-2.6-6.33 0-3.17-2.6-6.34 0-3.16-2.6-6.33 0-3.17-2.6-6.33 0-3.17-2.6-6.34 0-3.16-2.6-6.33 0z", "#ff5a4d") +
      F("M24 6Q18 13 17.67 25q3.17-2.6 6.33 0 3.17-2.6 6.33 0Q30 13 24 6z", "#ffd23f") +
      S("M24 6A19 19 0 0 1 43 25q-3.17-2.6-6.33 0-3.17-2.6-6.34 0-3.16-2.6-6.33 0z", 0.14) +
      C(24, 5.4, 1.8, "#7a5a3a") +
      K("M10 18q3-6 8-9", "#fff", 1.6, ' opacity=".5"'),
    snail: () =>
      G(19) +
      F("M5 42q0-4 5-4h26q3 0 3.5-6l.5-6a3 3 0 0 1 6 0l-.5 7q-1 9-9 9z", "#ffc35c") +
      K("M41.5 24l-2-5.5M44.5 24l1.5-5.5", "#d9a24a", 1.4) +
      C(39.3, 18.2, 1.4, "#d9a24a") +
      C(46.2, 18.2, 1.4, "#d9a24a") +
      EYE(43.4, 28, 1) +
      C(22, 27, 11, "#c96f4a") +
      S("M22 16a11 11 0 0 1 0 22z", 0.14) +
      K("M22.5 27.5a2.5 2.5 0 1 1 2.5-2.5a5.5 5.5 0 1 1-5.5-5.5a8.5 8.5 0 0 1 8.5 8.5", "#8a4a2e", 1.8) +
      C(17, 21, 1.8, "#fff", ' opacity=".35"'),
    flower: deco("flower", "#ff6fa8"),
    basketball: () =>
      G(14, 24, 42.6) +
      C(24, 24, 17, "#ff8a3d") +
      K("M7 24h34M24 7v34M12 12q8 12 0 24M36 12q-8 12 0 24", "#7a3a12", 1.6) +
      S("M24 7a17 17 0 0 1 0 34z", 0.14) +
      C(16.5, 16, 3, "#fff", ' opacity=".35"'),
    moon: () =>
      F("M20.09 8.12A16 16 0 1 0 36.71 30.28A14 14 0 0 1 20.09 8.12Z", "#ffd23f") +
      C(13.5, 27, 2.4, "#000", ' opacity=".1"') +
      C(19.5, 35, 1.7, "#000", ' opacity=".1"') +
      C(11, 19.5, 1.4, "#000", ' opacity=".1"') +
      K("M11 14q-3 5-3 10", "#fff", 1.6, ' opacity=".5"') +
      F("M37 6l1.3 3.4 3.4 1.3-3.4 1.3L37 15.4l-1.3-3.4-3.4-1.3 3.4-1.3z", "#fff") +
      C(43, 20, 1.3, "#fff") +
      C(31, 39, 1.1, "#fff"),
    fish: deco("fish", "#ff9f43", "translate(24 24) scale(1.75) translate(-21.5 -20)"),
    airballoon: () =>
      K("M18.5 33.5l1.5 4.5M29.5 33.5l-1.5 4.5", "#7a5a3a", 1.2) +
      F("M24 3c9 0 15 6.5 15 14.5 0 7-6 12-9 16H18c-3-4-9-9-9-16C9 9.5 15 3 24 3z", "#ff6fa8") +
      F("M24 3c-3.5 0-6 6.5-6 14.5 0 6 2.5 11.5 3 16h6c.5-4.5 3-10 3-16C30 9.5 27.5 3 24 3z", "#ffd23f") +
      S("M24 3c9 0 15 6.5 15 14.5 0 7-6 12-9 16h-6z", 0.14) +
      E(14.5, 15, 2, 5, "#fff", ' opacity=".4"') +
      F("M18.5 38h11l-1.2 6h-8.6z", "#c98a4b") +
      S("M24 38h5.5l-1.2 6H24z", 0.18),
    star: () =>
      G(12) +
      F("M24 4l5.9 12 13.2 1.9-9.6 9.3 2.3 13.1L24 34.1l-11.8 6.2 2.3-13.1-9.6-9.3 13.2-1.9z", "#ffd23f") +
      S("M24 4l5.9 12 13.2 1.9-9.6 9.3 2.3 13.1L24 34.1z", 0.14) +
      C(20.5, 23, 1.6, "#8a5200") +
      C(27.5, 23, 1.6, "#8a5200") +
      K("M21 27.5q3 2.6 6 0", "#8a5200", 1.6) +
      K("M14 19l4-.6", "#fff", 1.8, ' opacity=".6"'),
    palm: deco("palm", "#2a8a44"),
    mountain: deco("mountain", "#8fa6bd"),
    snowman: deco("snowman", "#a9c8e8"),
    pine: deco("pine", "#2f9e5a"),
  };

  // In this order, so that next to each other they differ the most; each
  // with its colour (BG), chosen so the picture stands out on it.
  const BG = ["#ffec99", "#a5d8ff", "#b2f2bb", "#fcc2d7", "#d0bfff", "#ffd8a8", "#99e9f2", "#c3fae8"];
  const POOL = [
    ["rocket", 4], ["apple", 2], ["owl", 6], ["rainbow", 1], ["car", 0], ["cupcake", 5], ["turtle", 3], ["crown", 4],
    ["kite", 1], ["whale", 0], ["tree", 5], ["sun", 1], ["gift", 2], ["cat", 4], ["mushroom", 7], ["lighthouse", 1],
    ["bee", 3], ["icecream", 0], ["planet", 1], ["frog", 5], ["pencil", 6], ["cactus", 0], ["balloon", 3], ["lion", 7],
    ["watermelon", 4], ["boat", 6], ["penguin", 0], ["gem", 3], ["umbrella", 2], ["snail", 4], ["flower", 6], ["basketball", 1],
    ["moon", 4], ["fish", 2], ["airballoon", 7], ["star", 3], ["palm", 5], ["mountain", 0], ["snowman", 1], ["pine", 3],
  ];

  function pick(n) {
    const k = Math.max(0, Math.floor(n) || 0);
    const [name, bg] = POOL[k % POOL.length];
    return { name, bg: BG[(bg + Math.floor(k / POOL.length) * 3) % BG.length] };
  }

  function svg(n, cls = "") {
    return `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 48 48" aria-hidden="true" focusable="false">${ART[pick(n).name]()}</svg>`;
  }

  return { svg, color: (n) => pick(n).bg, count: POOL.length };
})();
