/* The student's profile picture (the user's ask, 2026-12-16): a pick from
   the app's own stickers, never an upload. The student picks it in the
   personal area (a tap on the picture by the hello); it shows next to the
   name (the hello, the class board). Saved on the file as `pic` (POST
   /api/profile-pic; lib/profile-pics.js keeps the same ids as LIST here).

   The pictures are stickers (the user's ask, 2026-12-16, in place of the
   clay vocab pictures): cool things for big kids — sport, vehicles,
   strong animals, space, nature's power, games and music; nothing for
   little ones (no crowns, colouring, cakes, rainbows). Drawn as the map's
   drawings (no ink, flat colour, a dark shade on the right, a light touch
   on the left) and cut out like a sticker: an SVG filter (ppCut-*) grows a
   coloured paper round the drawing, a black edge round it and a hard
   shadow — the same cut as the personal area's top stickers.

   PleyiPics.svg(id) → the sticker, or "" for an unknown id
   PleyiPics.artHtml({ pic, avatar }) → the sticker, else the character the
     teacher made (avatar.js), else ""
   PleyiPics.open({ pic, avatar, save(id|null) → Promise<{ok, error}>,
     onDone(id|null) }) — the window with every sticker. */

window.PleyiPics = (() => {
  const F = (d, c, more = "") => `<path d="${d}" fill="${c}"${more}/>`;
  const S = (d, o = 0.16) => `<path d="${d}" fill="#000" opacity="${o}"/>`;
  const C = (x, y, r, c, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${more}/>`;
  const E = (x, y, rx, ry, c, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;
  const K = (d, c, w, more = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
  const R = (deg, inner, cx = 24, cy = 24) => `<g transform="rotate(${deg} ${cx} ${cy})">${inner}</g>`;
  const LIGHT = ' opacity=".45"';
  const EYE = (x, y, r = 2.2) => C(x, y, r, "#2b1d0e") + C((x - r * 0.35).toFixed(2), (y - r * 0.35).toFixed(2), (r * 0.36).toFixed(2), "#fff");
  const INK = "#2b2d36";
  const n = (v) => v.toFixed(2);

  // A clip path needs an id of its own on the page.
  let uid = 0;
  const clip = (shape, inner) => {
    const id = `ppClip${++uid}`;
    return `<defs><clipPath id="${id}">${shape}</clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
  };

  // A five-pointed star (never six: no symbol that reads as a sign).
  const star = (cx, cy, out, inn) =>
    "M" +
    Array.from({ length: 10 }, (_, k) => {
      const a = ((-90 + k * 36) * Math.PI) / 180;
      const r = k % 2 ? inn : out;
      return `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
    }).join("L") +
    "Z";

  const pent = (cx, cy, r, rot) =>
    "M" +
    [0, 1, 2, 3, 4]
      .map((k) => {
        const a = ((rot + 72 * k) * Math.PI) / 180;
        return `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
      })
      .join("L") +
    "Z";

  /* ── The drawings, each in a 48 box; P = the sticker's paper colour (to
     fill a hole the cut would leave open). ── */
  const ART = {
    football: () => {
      const dirs = [-90, -18, 54, 126, 198];
      const at = (r, d) => `${n(24 + r * Math.cos((d * Math.PI) / 180))} ${n(24 + r * Math.sin((d * Math.PI) / 180))}`;
      const outer = dirs.map((d) => pent(24 + 18 * Math.cos((d * Math.PI) / 180), 24 + 18 * Math.sin((d * Math.PI) / 180), 5.8, d + 180)).join("");
      const seams =
        dirs.map((d) => `M${at(6.3, d)}L${at(12.2, d)}`).join("") +
        dirs.map((d) => `M${at(20.6, d + 22)}L${at(16.4, d + 36)}L${at(20.6, d + 50)}`).join("");
      return (
        C(24, 24, 19.5, "#f4f6f8") +
        clip(`<circle cx="24" cy="24" r="19.5"/>`, F(pent(24, 24, 6.3, -90) + outer, INK) + K(seams, INK, 1.3)) +
        S("M24 4.5a19.5 19.5 0 0 1 0 39z", 0.13)
      );
    },
    basketball: () =>
      C(24, 24, 19.5, "#ff8a2b") +
      clip(
        `<circle cx="24" cy="24" r="19.5"/>`,
        R(-25, K("M3 25.5C14 20 34 20 45 25.5M13.5 5.5C21.5 14 21.5 34 13.5 42.5M34.5 5.5C26.5 14 26.5 34 34.5 42.5", "#6e3208", 1.7))
      ) +
      S("M24 4.5a19.5 19.5 0 0 1 0 39z", 0.14) +
      E(15.5, 14, 3.4, 2, "#fff", ' opacity=".4" transform="rotate(-40 15.5 14)"'),
    sneaker: () =>
      F("M3 35.5H45v3c0 2.4-1.6 4-4 4H7c-2.3 0-4-1.7-4-4z", "#f1f3f5") +
      K("M4.5 39.4H43.5", "#c3cad1", 1.4) +
      F("M42 14h3l1 8h-3z", INK) +
      F("M4 35.5c0-5 3-7 8-8l8-1.7c4-.8 6.5-4.8 7.5-9.8l1-4H38.5c2.3 0 3.5 1.2 4.1 3.5l2.4 20z", "#ff4d3d") +
      F("M4 35.5c0-4.5 2.5-6.5 6.5-7.3 1 2.3 1.5 4.8 1.5 7.3z", "#fff", ' opacity=".92"') +
      F("M28.5 12h10c1.5 0 2.5.8 3 2-3.5 1.5-9.5 1.5-13.3 0z", INK) +
      K("M14.5 33.2l8-3.7-1.5 3 10-4.6", "#fff", 2.2) +
      K("M19 26.6l2.5 2.4M22.5 24.6l2.5 2.4M25.5 21.6l2.5 2.4", "#fff", 1.6) +
      S("M35 12h3.5c2.3 0 3.5 1.2 4.1 3.5l2.4 20H35z", 0.14),
    skateboard: () =>
      R(
        -20,
        F("M10 29.5h7l-1.5 2.5h-4zM31 29.5h7l-1.5 2.5h-4z", "#8c96a0") +
          C(13.5, 34, 3.8, "#ffd23f") +
          C(13.5, 34, 1.4, "#c99a00") +
          C(34.5, 34, 3.8, "#ffd23f") +
          C(34.5, 34, 1.4, "#c99a00") +
          F("M2.5 24.5c0-2.5 2-3.5 4-2.3l3 2.8h29l3-2.8c2-1.2 4-.2 4 2.3 0 3-2 5-5 5h-33c-3 0-5-2-5-5z", "#ff5a4d") +
          K("M3.6 23.2c1-1 2.1-1.2 3-.7l3 2.7h28.8l3-2.7c.9-.5 2-.3 3 .7", INK, 1.5) +
          K("M13 27.3l4-1.5 3 1.5 4-1.5 3 1.5 4-1.5 3 1.5", "#fff", 1.1, ' opacity=".7"') +
          F("M2.6 26h42.8c-.4 2-2.2 3.5-4.9 3.5h-33c-2.7 0-4.5-1.5-4.9-3.5z", "#000", ' opacity=".15"'),
        24,
        26
      ),
    trophy: () =>
      K("M13.5 11h-5c0 7.5 2.5 10.5 6.5 11.5M34.5 11h5c0 7.5-2.5 10.5-6.5 11.5", "#ffc21a", 2.8) +
      F("M12.5 7.5h23v10c0 7-5 11.5-11.5 11.5S12.5 24.5 12.5 17.5z", "#ffc21a") +
      F("M11.8 5.5h24.4c.7 0 1.2.5 1.2 1.2V8H10.6V6.7c0-.7.5-1.2 1.2-1.2z", "#ffd84d") +
      F("M21.5 28.5h5V34h-5z", "#e0a800") +
      F("M16 34h16c1.1 0 2 .9 2 2v5H14v-5c0-1.1.9-2 2-2z", "#5b4632") +
      F("M17 34h14v2H17z", "#ffc21a") +
      F("M19.5 37.3h9v1.9h-9z", "#ffc21a", ' opacity=".9"') +
      F(star(24, 17, 5.2, 2.2), "#fff", ' opacity=".9"') +
      S("M24 7.5h11.5v10c0 7-5 11.5-11.5 11.5z", 0.14) +
      K("M15.5 10.5V17", "#fff", 1.6, LIGHT),
    pingpong: () =>
      R(-45, F("M27 27h5v17c0 1.2-1 2-2.5 2S27 45.2 27 44z", "#c68a4a") + F("M27 27h5v4h-5z", "#a06a35"), 29.5, 29.5) +
      C(19, 19, 13.5, "#ff3b30") +
      S("M19 5.5a13.5 13.5 0 0 1 0 27z", 0.14) +
      E(13.5, 13, 3.6, 2, "#fff", ' opacity=".4" transform="rotate(-40 13.5 13)"') +
      C(38, 10, 5, "#fbfbf7") +
      S("M38 5a5 5 0 0 1 0 10z", 0.12),

    racecar: () =>
      F("M38 18.5h8v3h-8z", INK) +
      F("M41 21.5h2V25h-2z", INK) +
      F("M3 31c0-3 2-4.5 6-5l8-1c2.5-3.5 6-5.5 10-5.5h4c2 0 3.5 1.5 4 4l7 1c2 .3 3 1.5 3 3.5v3.8c0 1.2-1 2.2-2.5 2.2H5c-1.2 0-2-1-2-2.2z", "#ff3b30") +
      F("M21 24.5c1.5-2.3 3.6-3.3 6-3.3h3.5c1 0 1.9 1.2 2.2 3.3z", "#2f3a4a") +
      F("M23 24c1-1.2 2.2-1.7 3.5-1.7L25 24z", "#fff", ' opacity=".5"') +
      F("M6 28.2h37V30H6z", "#fff", ' opacity=".92"') +
      C(29, 29.1, 3.4, "#fff") +
      K("M27.6 27.6h2.8l-1.8 3.4", INK, 1.2) +
      S("M31 19.5c2 0 3.5 1.5 4 4l7 1c2 .3 3 1.5 3 3.5v3.8c0 1.2-1 2.2-2.5 2.2H33V19.5z", 0.12) +
      C(12, 34, 5.2, INK) +
      C(12, 34, 2.3, "#c9d0d6") +
      C(37, 34, 5.2, INK) +
      C(37, 34, 2.3, "#c9d0d6"),
    motorbike: () =>
      K("M20 33.5 6 32", "#b8c0c8", 2.4) +
      C(11, 33, 7.2, INK) +
      C(11, 33, 3.3, "#c9d0d6") +
      C(11, 33, 1.2, "#7a838c") +
      C(37, 33, 7.2, INK) +
      C(37, 33, 3.3, "#c9d0d6") +
      C(37, 33, 1.2, "#7a838c") +
      K("M11 33l9-3", "#8c96a0", 2.6) +
      K("M37 33 32.5 19.5", "#8c96a0", 2.4) +
      F("M17 27h11l-1 6h-8z", "#7a838c") +
      K("M19 29.2h7M19 31.2h7", "#5d6670", 1) +
      F("M5 21.5l4-.5-.5 2.5-3.5-.5z", "#ff5a4d") +
      F("M13 25c1.5-3.2 5-4.5 9-4.5h6.5c2.3 0 4.1 1.1 4.7 3.1L31 27.5H15.5z", "#ff5a4d") +
      F("M7.5 22.6c.8-1.8 3-2 6-1.6l6 .8-2.3 2.8h-7c-1.8 0-3-.8-2.7-2z", INK) +
      F("M33 19c2.5-.5 4.5 1 4.5 3.5 0 1.5-1 2.5-2.5 2.5l-2.5-1z", "#ff5a4d") +
      C(36, 22, 1.3, "#fff6c8") +
      K("M30.5 17.5l4.5-1", INK, 2.4) +
      S("M24 20.5h4.5c2.3 0 4.1 1.1 4.7 3.1L31 27.5h-7z", 0.14) +
      K("M16 23.5c1.5-1.2 3.5-1.7 6-1.7", "#fff", 1.2, LIGHT),
    jeep: (P) =>
      C(3.5, 28.5, 4.8, INK) +
      C(3.5, 28.5, 2, "#7a838c") +
      F("M9 16h17v9H9z", P) +
      K("M9 25v-9.5h16l1.5 9.5", INK, 2.4) +
      F("M12 19h4.5v6H12z", INK) +
      F("M29.5 25l3-10.5H36L33.5 25z", INK) +
      F("M30.8 24l2.5-8.4h1.5L32.4 24z", "#a9dcf2") +
      F("M3.5 25h41v9c0 1.4-1.1 2.5-2.5 2.5H6c-1.4 0-2.5-1.1-2.5-2.5z", "#5c9e47") +
      F("M3.5 31.5h41V34c0 1.4-1.1 2.5-2.5 2.5H6c-1.4 0-2.5-1.1-2.5-2.5z", "#000", ' opacity=".15"') +
      K("M21 26.5V33", "#000", 1, ' opacity=".25"') +
      F("M23 28h3v1.4h-3z", INK, ' opacity=".6"') +
      F("M42 27h3v3.5h-3z", "#fff6c8") +
      K("M6 27h12", "#fff", 1.3, LIGHT) +
      F("M5.5 36.5a7.5 7.5 0 0 1 15 0zM28.5 36.5a7.5 7.5 0 0 1 15 0z", INK) +
      C(13, 37, 6.4, INK) +
      C(13, 37, 2.8, "#c9d0d6") +
      C(36, 37, 6.4, INK) +
      C(36, 37, 2.8, "#c9d0d6"),
    rocket: () =>
      R(
        40,
        F("M16 27 9.5 35v6l6.5-3.5z", "#3d7bd9") +
          F("M32 27l6.5 8v6L32 37.5z", "#3d7bd9") +
          S("M32 27l6.5 8v6L32 37.5z", 0.18) +
          F("M19.5 37h9l-1.6 5.5L24 46.5l-2.9-4z", "#ff5a4d") +
          F("M21.8 37h4.4l-.8 3.6L24 42.8l-1.4-2.2z", "#ffe14d") +
          F("M24 4c6 5 8.5 13 8.5 22v12h-17V26C15.5 17 18 9 24 4z", "#eef2f6") +
          F("M24 4c3.2 2.7 5.3 6 6.6 9.5H17.4C18.7 10 20.8 6.7 24 4z", "#3d7bd9") +
          S("M24 4c6 5 8.5 13 8.5 22v12H24z", 0.14) +
          C(24, 21, 4.6, "#ff5a4d") +
          C(24, 21, 3.2, "#8fd0f5") +
          C(22.8, 19.8, 1, "#fff", ' opacity=".85"') +
          K("M19 16v18", "#fff", 1.6, ' opacity=".55"')
      ),
    jet: () =>
      R(
        -14,
        F("M4.2 24.4C2 24.8 0 25.4-1.5 26.1c1.5.7 3.5 1.3 5.7 1.7z", "#ffb02e") +
          F("M7 23.5 4.5 12.5h4.3l6.7 11z", "#62738a") +
          F("M4 26c0-1.7 1.5-3 4-3h25c5.5 0 10 1.6 13.5 3.2-3.5 1.6-8 3-13.5 3H8c-2.5 0-4-1.4-4-3.2z", "#7d8fa3") +
          F("M27 23.2c1.2-3.6 4.6-4.6 8-2.4l2.5 2.6z", "#2f3a4a") +
          F("M29.4 22.4c.6-1.4 1.8-2 3.2-1.8L31 22.6z", "#fff", ' opacity=".6"') +
          K("M10 25.6h14", "#fff", 1.1, ' opacity=".55"') +
          S("M4 26.5h42.2c-3.4 1.5-7.8 2.7-13.2 2.7H8c-2.5 0-4-1.2-4-2.7z", 0.14) +
          F("M15 27h14l-9 10h-4.5z", "#62738a"),
        24,
        26
      ),
    helicopter: () =>
      F("M22.8 12.5h2.4V17h-2.4z", INK) +
      F("M3 10.8h42c.8 0 1.2.6 1.2 1.2s-.4 1.2-1.2 1.2H3c-.8 0-1.2-.6-1.2-1.2s.4-1.2 1.2-1.2z", INK) +
      F("M32 21l13 2v2.5L32 28z", "#ff5a4d") +
      F("M42 17.5h3.5v8L42 24z", "#e0483c") +
      K("M44 14.5v8", INK, 1.4) +
      K("M11 38h23M11 38c-1.5 0-2.4-1-2.4-2.2", INK, 2.4) +
      K("M16 32.5 14.5 38M28 32.5l1.5 5.5", INK, 2) +
      F("M9 27c0-6.5 5-10 12-10h6c4.5 0 7.5 3 7.5 7.5v3c0 3-2.1 5-5.1 5H15c-3.4 0-6-2.1-6-5.5z", "#ff5a4d") +
      F("M10.3 25.5c.3-4.2 3.3-6.5 8.2-6.5H20v6.5z", "#a9dcf2") +
      F("M12.3 23.5c.4-1.8 1.6-2.8 3.4-3l-1.4 3z", "#fff", ' opacity=".6"') +
      S("M22 17h5c4.5 0 7.5 3 7.5 7.5v3c0 3-2.1 5-5.1 5H22z", 0.14),

    lion: () => {
      const bumps = Array.from({ length: 14 }, (_, k) => {
        const a = (k * Math.PI) / 7;
        return C(n(24 + 15 * Math.cos(a)), n(24.5 + 15 * Math.sin(a)), 5.4, "#c9651f");
      }).join("");
      return (
        bumps +
        C(24, 24.5, 16, "#d9772a") +
        S("M24 4a20.5 20.5 0 0 1 0 41z", 0.12) +
        C(15, 15.5, 3.6, "#f2b84b") +
        C(15, 15.5, 1.8, "#d18a2e") +
        C(33, 15.5, 3.6, "#f2b84b") +
        C(33, 15.5, 1.8, "#d18a2e") +
        F("M13 25c0-6.5 5-10.5 11-10.5S35 18.5 35 25c0 6.5-4.5 12-11 12s-11-5.5-11-12z", "#f2b84b") +
        S("M24 14.5c6 0 11 4 11 10.5 0 6.5-4.5 12-11 12z", 0.1) +
        E(24, 31, 6.6, 4.6, "#fbe3b0") +
        F("M21.3 27.6h5.4c0 1.6-1.3 3-2.7 3s-2.7-1.4-2.7-3z", "#5a3418") +
        K("M24 30.6v1.6M21.6 33.2c1.2 1 2 .6 2.4-1 .4 1.6 1.2 2 2.4 1", "#5a3418", 1.2) +
        EYE(19.3, 23.6, 1.9) +
        EYE(28.7, 23.6, 1.9) +
        K("M16.3 20.4l5.3 1.4M31.7 20.4l-5.3 1.4", "#8a4b14", 1.9) +
        E(17, 18.6, 2.2, 1.3, "#fff", ' opacity=".35"')
      );
    },
    tiger: () =>
      C(13.5, 13, 4.6, "#ff8c1a") +
      C(13.5, 13, 2.3, "#ffe0c2") +
      C(34.5, 13, 4.6, "#ff8c1a") +
      C(34.5, 13, 2.3, "#ffe0c2") +
      F("M8 25c0-9.5 7-15 16-15s16 5.5 16 15-7 14.5-16 14.5S8 33.5 8 25z", "#ff8c1a") +
      F("M21.8 10.2 24 17l2.2-6.8z", "#2b1d0e") +
      K("M17.5 11.8l2 3.7M30.5 11.8l-2 3.7M8.4 21l4.6 1.5M8.6 26.5h4M39.6 21 35 22.5M39.4 26.5h-4", "#2b1d0e", 1.8) +
      E(19, 31.5, 6.2, 4.6, "#fff6ec") +
      E(29, 31.5, 6.2, 4.6, "#fff6ec") +
      E(24, 35.5, 4, 2.4, "#fff6ec") +
      F("M15.5 23c1.5-1.6 4.1-2 6.1-.6-1.6 2-4.2 2.2-6.1.6z", "#ffd23f") +
      C(19, 22.9, 1.1, "#2b1d0e") +
      F("M32.5 23c-1.5-1.6-4.1-2-6.1-.6 1.6 2 4.2 2.2 6.1.6z", "#ffd23f") +
      C(29, 22.9, 1.1, "#2b1d0e") +
      K("M15.5 20.3l6 .9M32.5 20.3l-6 .9", "#2b1d0e", 1.6) +
      F("M21.4 28h5.2c0 1.6-1.2 3-2.6 3s-2.6-1.4-2.6-3z", "#5a2e1e") +
      K("M24 31v1.4M21.8 33.4c1 .9 1.8.5 2.2-1 .4 1.5 1.2 1.9 2.2 1", "#5a2e1e", 1.1) +
      S("M24 10c9 0 16 5.5 16 15s-7 14.5-16 14.5z", 0.12),
    panther: () =>
      C(13.5, 13, 4.6, "#2f3240") +
      C(13.5, 13, 2.3, "#4a4e5e") +
      C(34.5, 13, 4.6, "#2f3240") +
      C(34.5, 13, 2.3, "#4a4e5e") +
      F("M8 25c0-9.5 7-15 16-15s16 5.5 16 15-7 14.5-16 14.5S8 33.5 8 25z", "#2f3240") +
      E(19, 31.5, 6, 4.4, "#434858") +
      E(29, 31.5, 6, 4.4, "#434858") +
      F("M15 23.2c1.6-2 4.6-2.4 6.8-.8-1.8 2.3-4.8 2.5-6.8.8z", "#9be15d") +
      E(18.6, 22.9, 0.7, 1.4, "#14151b") +
      F("M33 23.2c-1.6-2-4.6-2.4-6.8-.8 1.8 2.3 4.8 2.5 6.8.8z", "#9be15d") +
      E(29.4, 22.9, 0.7, 1.4, "#14151b") +
      F("M21.4 28h5.2c0 1.6-1.2 3-2.6 3s-2.6-1.4-2.6-3z", "#14151b") +
      K("M24 31v1.4M21.8 33.4c1 .9 1.8.5 2.2-1 .4 1.5 1.2 1.9 2.2 1", "#14151b", 1.1) +
      S("M24 10c9 0 16 5.5 16 15s-7 14.5-16 14.5z", 0.18) +
      E(15, 16.5, 3.2, 1.8, "#fff", ' opacity=".22" transform="rotate(-30 15 16.5)"') +
      K("M15.5 19.8l6 1.4M32.5 19.8l-6 1.4", "#14151b", 1.4),
    wolf: () =>
      F("M24 41l-8.5-6.5-5-7.5-1-12-1-10.5 9 7h13l9-7-1 10.5-1 12-5 7.5z", "#8c96a3") +
      F("M11 8.5l5.5 3.8L12 16zM37 8.5l-5.5 3.8L36 16z", "#5d6670") +
      F("M24 41l-6.5-6-2-6.5 5-2 3.5 2 3.5-2 5 2-2 6.5z", "#e6e9ed") +
      F("M24 27.5l-2.8-11h5.6z", "#e6e9ed") +
      F("M15 21.5l6.2 1.1-4.4 2z", "#ffd23f") +
      C(18.2, 23, 1, "#1d2128") +
      F("M33 21.5l-6.2 1.1 4.4 2z", "#ffd23f") +
      C(29.8, 23, 1, "#1d2128") +
      F("M21.4 34.5h5.2L24 37.5z", "#1d2128") +
      S("M24 11.5h6.5l9-7-1 10.5-1 12-5 7.5L24 41z", 0.14),
    eagle: () =>
      F("M15 46c0-7 3-11.5 9-13l12-1.5c4 3.5 6 9 6 14.5z", "#6b4428") +
      S("M30 32.2l6-.7c4 3.5 6 9 6 14.5H30z", 0.14) +
      F("M14 21c0-8.5 6.5-14 14.5-14S41 12.5 41 20.5c0 5.5-1.5 10-4 13l-3.5-2.5-2.5 4-3.5-3.5-3 4-3-4.5-3 2c-2.7-3.5-4.5-7.5-4.5-12z", "#f4f6f8") +
      S("M28.5 7C36 7 41 12.5 41 20.5c0 5.5-1.5 10-4 13l-3.5-2.5-2.5 4-2.5-2.5z", 0.1) +
      F("M17 16.5c-6-.5-12 2.5-12.5 8.5-.2 2.5.8 4.5 2.5 5.5.2-2.7 1.8-4.2 4.2-4.2l9.8.7.5-9.5z", "#ffc21a") +
      K("M11.5 26.4l8.5-.9", "#c98a00", 1.1) +
      E(14.5, 20, 1, 0.6, "#9b6a00") +
      C(24.5, 17.5, 2.6, "#ffd23f") +
      C(24.8, 17.7, 1.4, "#2b1d0e") +
      C(24.3, 17.1, 0.5, "#fff") +
      K("M19.5 14.3l10 1.2", "#3a3f4b", 2.4),
    shark: () =>
      F("M3 27c5-7.5 15-10.5 24.5-10l4-8.5 3.5 9.5c4 1 7 2.5 9 4l3.5-7.5V36L44 29.5c-4 3.5-14 6-24 5-9-1-14-3.5-17-7.5z", "#5b87b0") +
      F("M4.5 28.2c5.5 2.8 13.5 3.8 21.5 3.6 7-.2 12.5-1.6 16.5-3.2-4.5 4-12.5 6.4-22.5 5.9-8-.5-12.8-3-15.5-6.3z", "#eef3f7") +
      F("M19.5 31l6 9 3-9z", "#4a7398") +
      K("M17.5 21.5c-.7 2-.7 4 0 6M20.5 21c-.7 2-.7 4.5 0 6.5", "#1d2b3a", 1, ' opacity=".35"') +
      C(11.5, 23, 1.7, "#1d2b3a") +
      C(11, 22.5, 0.5, "#fff") +
      K("M5.5 27.6c3 1.4 6 1.5 8.5.4", "#1d2b3a", 1.2) +
      F("M7.5 28.4l.9 1.5.9-1.5zM10 28.9l.9 1.5.9-1.5zM12.4 28.6l.8 1.4.8-1.4z", "#fff") +
      S("M35 18c4 1 7 2.5 9 4l3.5-7.5V36L44 29.5c-3 2.5-7 4-11 4.7z", 0.14) +
      K("M9 22c4-2.4 9-3.6 14-3.7", "#fff", 1.2, LIGHT),

    planet: () =>
      R(-18, K("M2.5 24a21.5 6.5 0 0 1 43 0", "#ffd23f", 2.8)) +
      C(24, 24, 12.8, "#ff8f3c") +
      clip(`<circle cx="24" cy="24" r="12.8"/>`, F("M8 18.5h32v2.4H8z", "#ffb26b") + F("M8 26h32v2.8H8z", "#e0702a")) +
      S("M24 11.2a12.8 12.8 0 0 1 0 25.6z", 0.14) +
      E(19, 18.5, 2.6, 1.6, "#fff", LIGHT) +
      R(-18, K("M2.5 24a21.5 6.5 0 0 0 43 0", "#ffd23f", 2.8)) +
      C(41, 7, 1.6, "#fff6c8") +
      C(7, 40, 1.2, "#fff6c8"),
    ufo: () =>
      K("M24 12.5V8", "#5d6d7e", 1.6) +
      C(24, 7.2, 1.8, "#ff5a4d") +
      E(24, 29, 20.5, 6.2, "#8c99a8") +
      E(24, 27, 17, 4.6, "#c9d3dd") +
      F("M14.5 26c0-8.5 4.1-13.5 9.5-13.5s9.5 5 9.5 13.5z", "#8fd0f5") +
      F("M17.5 22c0-3.5 2-6 4.5-6.8-1.5 2.1-2.2 4.4-2.2 6.8z", "#fff", ' opacity=".6"') +
      S("M24 22.8a20.5 6.2 0 0 1 0 12.4z", 0.12) +
      S("M24 12.5c5.4 0 9.5 5 9.5 13.5H24z", 0.1) +
      C(10.5, 29.5, 1.7, "#ffe14d") +
      C(17, 31.6, 1.7, "#ffe14d") +
      C(24, 32.3, 1.7, "#ffe14d") +
      C(31, 31.6, 1.7, "#ffe14d") +
      C(37.5, 29.5, 1.7, "#ffe14d"),
    comet: () =>
      F("M8.6 28.2 41 4l3 3-24.2 32.4z", "#ff5a4d") +
      F("M11 29 39 8l1.5 1.5L19 37z", "#ffb02e") +
      F("M13 30.5 34 14l1 1-17.5 20z", "#ffe14d") +
      C(14.5, 33.5, 9.2, "#ffb02e") +
      C(14.5, 33.5, 6.8, "#8d7b6b") +
      C(12, 32, 1.5, "#6f6052") +
      C(17, 36, 1.2, "#6f6052") +
      C(16.2, 30.4, 0.9, "#6f6052") +
      S("M14.5 26.7a6.8 6.8 0 0 1 0 13.6z", 0.16) +
      E(11.6, 30.2, 1.6, 1, "#fff", LIGHT),
    helmet: () =>
      F("M12.5 35h23v4.5c0 1.7-1.3 3-3 3h-17c-1.7 0-3-1.3-3-3z", "#c9d3dd") +
      K("M13 38.4h22", "#9aa7b4", 1.2) +
      C(24, 22, 16.5, "#eef2f6") +
      C(10, 18, 1.4, "#ff5a4d") +
      F("M12.5 22.5c0-7 5-11 11.5-11s11.5 4 11.5 11c0 5.5-4.7 8.7-11.5 8.7s-11.5-3.2-11.5-8.7z", "#2f3d5c") +
      F("M15.5 20c.5-3.8 3.5-6 7.5-6.2-2.8 1.6-4.6 3.8-5.2 6.6z", "#fff", ' opacity=".55"') +
      C(31, 26, 1.2, "#8fd0f5", ' opacity=".7"') +
      C(28.5, 27.6, 0.7, "#8fd0f5", ' opacity=".6"') +
      S("M24 5.5a16.5 16.5 0 0 1 0 33z", 0.1) +
      S("M24 35h11.5v4.5c0 1.7-1.3 3-3 3H24z", 0.12),
    robot: () =>
      K("M24 13.5V8", "#5d6d7e", 2) +
      C(24, 7, 2.6, "#ff5a4d") +
      F("M6 21.5c0-.8.7-1.5 1.5-1.5H10v12H7.5c-.8 0-1.5-.7-1.5-1.5zM42 21.5c0-.8-.7-1.5-1.5-1.5H38v12h2.5c.8 0 1.5-.7 1.5-1.5z", "#5d6d7e") +
      F("M10 17c0-2 1.5-3.5 3.5-3.5h21c2 0 3.5 1.5 3.5 3.5v19c0 2-1.5 3.5-3.5 3.5h-21c-2 0-3.5-1.5-3.5-3.5z", "#9fb3c8") +
      F("M13.5 19c0-1 .7-1.7 1.7-1.7h17.6c1 0 1.7.7 1.7 1.7v9.5c0 1-.7 1.7-1.7 1.7H15.2c-1 0-1.7-.7-1.7-1.7z", "#2f3a4a") +
      F("M16.5 21.5H22V26h-5.5zM26 21.5h5.5V26H26z", "#4de1ff") +
      F("M17.3 22.3h1.6v1.4h-1.6zM26.8 22.3h1.6v1.4h-1.6z", "#fff", ' opacity=".7"') +
      F("M17 32.5h14V36H17z", "#2f3a4a") +
      K("M20.5 32.8v2.9M24 32.8v2.9M27.5 32.8v2.9", "#9fb3c8", 1) +
      S("M24 13.5h10.5c2 0 3.5 1.5 3.5 3.5v19c0 2-1.5 3.5-3.5 3.5H24z", 0.12) +
      K("M12.3 18v5.5", "#fff", 1.2, LIGHT),

    satellite: () =>
      R(
        -30,
        F("M3 19h13v10H3zM32 19h13v10H32z", "#3b6fd1") +
        K("M7.3 19v10M11.6 19v10M36.3 19v10M40.6 19v10", "#8fb8ff", 1) +
        F("M16 22.8h4v2.4h-4zM28 22.8h4v2.4h-4z", "#8c99a8") +
        F("M19 16.5c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v15c0 1.1-.9 2-2 2h-6c-1.1 0-2-.9-2-2z", "#ffd23f") +
        F("M21 19h6v3h-6z", "#f2a516") +
        K("M24 14.5V10", "#5d6d7e", 1.6) +
        F("M19.5 6.5a4.5 4.5 0 0 0 9 0z", "#c9d3dd") +
        C(24, 6.6, 1.1, "#ff5a4d") +
        S("M24 14.5h3c1.1 0 2 .9 2 2v15c0 1.1-.9 2-2 2h-3z", 0.16) +
        S("M38.5 19H45v10h-6.5z", 0.14) +
        K("M20.5 17v4", "#fff", 1, LIGHT)
      ),
    lightning: () =>
      F("M28.5 3 10.5 27.5h12l-5 17.5 21-26.5h-12l6-15.5z", "#ffd23f") +
      S("M22.5 27.5h3.2L17.5 45zM26.5 18.5h12L31 28z", 0.16) +
      K("M26.6 6.8 15.2 22.8", "#fff", 1.4, LIGHT),
    flame: () =>
      F("M24 45c-9.5 0-15-6.5-15-14.5 0-8 5.5-12 7.5-20 4 3 6 7 5.5 11.5 2.5-3.5 4-9 2.5-16 8.5 4.5 15 13.5 15 24 0 8.5-6 15-15.5 15z", "#ff5a4d") +
      F("M24 45c-6 0-9.5-4.5-9.5-9.5 0-5.5 4-8 5.3-13 2.7 2 4.2 5 4 8 2.2-2 3.7-5.5 3.2-9.5 4.5 3.5 7 8.5 7 14 0 5.8-4 10-10 10z", "#ffb02e") +
      F("M24 45c-3 0-4.8-2.2-4.8-4.8 0-3 2.3-4.6 3.2-7.4 1.6 1.2 2.6 3 2.6 4.8 1.2-1 2-2.6 2-4.2 1.6 1.8 2.2 4 2.2 6.2 0 3.2-2.2 5.4-5.2 5.4z", "#ffe14d") +
      S("M24.5 6c8.5 4.5 15 13.5 15 24 0 8.5-6 15-15.5 15z", 0.1) +
      K("M12.5 28c.6-3 2-5.3 3.6-7.6", "#fff", 1.3, LIGHT),
    gem: () =>
      F("M8 17l7-9h18l7 9-16 23z", "#4dd0e1") +
      F("M8 17h32L24 40z", "#26b5c9") +
      F("M15 8l5 9h8l5-9z", "#8ae8f3") +
      F("M20 17l4 23 4-23z", "#6fdcec") +
      F("M15 8 8 17h6z", "#fff", ' opacity=".5"') +
      S("M33 8l7 9-16 23 4-23z", 0.14) +
      K("M17 12.5l1.5 2", "#fff", 1.2, ' opacity=".8"'),
    mountain: () =>
      F("M1 41.5h46v2.5H1z", "#5cae5c") +
      F("M22 42l12-22 12 22z", "#7a93ad") +
      F("M34 20l-3.7 6.8 2.2-1.2 1.5 1.4 1.8-1.6 2 1.6z", "#fff") +
      S("M34 20l12 22H34z", 0.14) +
      F("M2 42l17-31 17 31z", "#5d7a99") +
      F("M19 11l-5.4 9.8 2.8-1.6 2.2 2.2 2.6-2.6 3.2 2z", "#fff") +
      S("M19 11l17 31H19z", 0.14) +
      K("M19 11V3", INK, 1.4) +
      F("M19.2 3 26 5.2l-6.8 2.2z", "#ff5a4d"),
    wave: () =>
      F("M1 40.5h46V44H1z", "#2f7fe0") +
      F("M3 42c.5-12 7-24 18-29 10-4.5 21-2 24 6 2 6-1.5 11.5-7 11 4-2.5 3.5-8.5-1.5-9.5-6.5-1.3-11 4.5-10 12 .5 3.5 2 7 4.5 9.5z", "#2f7fe0") +
      F("M8 42c1-10 6-18.5 14-22.5 3-1.5 6-2 9-1.7-4.5 1.7-7.5 6.7-7 13.2.3 4.5 2 8.5 4.5 11z", "#5aa2f0") +
      F("M21 13c10-4.5 21-2 24 6 1 3 .5 6-1 8 .5-5-2.5-9.5-8-10.8-6-1.2-11.5.3-16.5 3.3-1.7-2.5-1-5 1.5-6.5z", "#fff") +
      C(41, 31, 1.6, "#fff") +
      C(44.5, 32.5, 1.1, "#fff") +
      S("M33 30.5c-.8-1-1.3-2.2-1.5-3.6 1.2 1.5 2.8 2.5 4.8 2.8z", 0.12) +
      K("M7 37c.8-5 2.6-9.6 5.2-13.2", "#fff", 1.3, LIGHT),
    volcano: () =>
      C(20, 8, 4.2, "#c9d0d6") +
      C(26, 6, 5, "#c9d0d6") +
      C(31, 9.5, 3.6, "#c9d0d6") +
      S("M26 1a5 5 0 0 1 0 10z", 0.1) +
      C(24, 12.8, 2.4, "#ffb02e") +
      C(20.5, 11.6, 1.5, "#ff5a4d") +
      C(28, 11.2, 1.6, "#ff5a4d") +
      F("M3 43l14-26h14l14 26z", "#7a5a46") +
      F("M17 17c1-1.8 3.6-2.8 7-2.8s6 1 7 2.8l-1.5 2.8-1.9-1.6-1.4 5.8-2.2-4.5-2.4 7-1-7.9-2 1.6z", "#ff5a4d") +
      S("M24 17h7l14 26H24z", 0.14) +
      K("M15 22 9 34", "#fff", 1.2, LIGHT),

    controller: () =>
      F("M7 19.5C7 16 9.5 14 13 14h22c3.5 0 6 2 6 5.5l3.8 13.5c1 4-1.3 7.2-4.5 6.6-2.7-.5-4.7-4-6.7-7H14.4c-2 3-4 6.5-6.7 7-3.2.6-5.5-2.6-4.5-6.6z", "#3a3f4b") +
      C(15, 21.5, 4, "#23262e") +
      C(15, 21.5, 2.5, "#6b7280") +
      C(28.5, 28, 3.6, "#23262e") +
      C(28.5, 28, 2.2, "#6b7280") +
      C(34.5, 17.8, 1.8, "#ffd23f") +
      C(38.2, 21.5, 1.8, "#ff5a4d") +
      C(30.8, 21.5, 1.8, "#4d9dff") +
      C(34.5, 25.2, 1.8, "#5cc26a") +
      F("M21 16.6h6v1.8h-6z", "#4de1ff") +
      S("M24 14h11c3.5 0 6 2 6 5.5l3.8 13.5c1 4-1.3 7.2-4.5 6.6-2.7-.5-4.7-4-6.7-7H24z", 0.14) +
      K("M9 19c.5-1.8 1.8-2.7 3.8-2.8", "#fff", 1.2, LIGHT),
    headphones: (P) =>
      F("M13 23c0-7 4.5-10.5 11-10.5S35 16 35 23v15H13z", P) +
      K("M10.5 27v-2.5c0-9 6-15 13.5-15s13.5 6 13.5 15V27", "#3a3f4b", 3.6) +
      F("M5 26c0-2 1.5-3.5 3.5-3.5H14v17H8.5c-2 0-3.5-1.5-3.5-3.5z", "#ff5a4d") +
      F("M14 23.5h2.5c.8 0 1.5.7 1.5 1.5v12c0 .8-.7 1.5-1.5 1.5H14z", "#3a3f4b") +
      F("M43 26c0-2-1.5-3.5-3.5-3.5H34v17h5.5c2 0 3.5-1.5 3.5-3.5z", "#ff5a4d") +
      F("M34 23.5h-2.5c-.8 0-1.5.7-1.5 1.5v12c0 .8.7 1.5 1.5 1.5H34z", "#3a3f4b") +
      S("M43 26c0-2-1.5-3.5-3.5-3.5H34v17h5.5c2 0 3.5-1.5 3.5-3.5z", 0.14) +
      K("M7.5 26v7", "#fff", 1.4, LIGHT),
    guitar: () =>
      `<g transform="rotate(35 24 24) translate(2.2 2.2) scale(.9)">` +
      F("M21.2 1.5h5.6L26 7.5h-4z", INK) +
      C(20.6, 3, 0.9, "#c9d0d6") +
      C(27.4, 3, 0.9, "#c9d0d6") +
      C(20.8, 5.6, 0.9, "#c9d0d6") +
      C(27.2, 5.6, 0.9, "#c9d0d6") +
      F("M22.6 6.5h2.8V30h-2.8z", "#c68a4a") +
      K("M22.6 11h2.8M22.6 15h2.8M22.6 19h2.8M22.6 23h2.8", "#8a5a2a", 0.6) +
      F("M24 25c5.5-2.5 11.5.5 10.5 6.5-.5 3.5 2.5 6-0 9.5-3 4-8 4.5-10.5 4.5s-7.5-.5-10.5-4.5c-2.5-3.5.5-6 0-9.5-1-6 5-9 10.5-6.5z", "#ff5a4d") +
      F("M19 31c2-1.2 4.5-1 6.4 0l.6 9c-2 1.2-5 1-6.4-.4z", "#fff", ' opacity=".9"') +
      F("M20.5 32.5h7v1.8h-7zM20.5 36h7v1.8h-7z", INK) +
      F("M21 40h6v1.4h-6z", "#8c96a0") +
      K("M23.3 7v33.5M24.7 7v33.5", "#fff", 0.5, ' opacity=".8"') +
      C(30.5, 38.5, 1.3, "#ffe14d") +
      C(29, 41.5, 1.3, "#ffe14d") +
      S("M24 25c5.5-2.5 11.5.5 10.5 6.5-.5 3.5 2.5 6 0 9.5-3 4-8 4.5-10.5 4.5z", 0.14) +
      `</g>`,
    camera: () =>
      F("M5 17c0-2 1.5-3 3.5-3H15l3-4h12l3 4h6.5c2 0 3.5 1 3.5 3v19c0 2-1.5 3-3.5 3h-31c-2 0-3.5-1-3.5-3z", "#3a3f4b") +
      F("M5 21h38v3H5z", "#4a5060") +
      F("M35 16.5h5v3h-5z", "#fff6c8") +
      C(10, 18, 1.4, "#ff5a4d") +
      C(24, 26, 9, "#c9d3dd") +
      C(24, 26, 6.5, "#1f232b") +
      C(24, 26, 3.6, "#3d7bd9") +
      C(22.5, 24.5, 1.3, "#fff") +
      S("M24 10h6l3 4h6.5c2 0 3.5 1 3.5 3v19c0 2-1.5 3-3.5 3H24z", 0.14) +
      K("M8 33v-8", "#fff", 1.2, LIGHT),
    knight: () =>
      F("M11.5 38.5h25c1.1 0 2 .9 2 2V43h-29v-2.5c0-1.1.9-2 2-2z", "#394150") +
      F("M14 35h20v3.5H14z", "#4a5263") +
      F("M15 35c-1-3.5.5-6.5 3.5-9 2.3-2 2.5-4 1-5-2 2-5 3.5-8 3.5-2.5 0-3.5-2-2.5-4.5 1.5-4 4-7.5 7.5-10.2l.1-4.8 3.9 3c6.5-.5 12.5 3.5 14 10.5 1 5 0 11-1.5 16.5z", "#394150") +
      S("M26 8.2c4 1.4 7.4 5.1 8.5 10.3 1 5 0 11-1.5 16.5h-7z", 0.2) +
      S("M24 38.5h12.5c1.1 0 2 .9 2 2V43H24z", 0.2) +
      C(18, 14.5, 1.3, "#fff") +
      C(11.2, 21.2, 0.8, "#232831") +
      K("M22.5 9.8c4 1 7.4 4.2 8.6 8.6", "#232831", 1.4) +
      K("M15.5 32.5c-.4-2.4 1-4.6 3.4-6.4M12 18.5c1-2.4 2.6-4.6 4.6-6.4", "#fff", 1.2, LIGHT),
    cube: () => {
      const T = [24, 5.5], Rr = [40.5, 15], M = [24, 24.5], L = [7.5, 15], BL = [7.5, 34], B = [24, 43.5];
      const g = 0.09;
      const face = (o, a, b, colors) => {
        const u = [(a[0] - o[0]) / 3, (a[1] - o[1]) / 3];
        const v = [(b[0] - o[0]) / 3, (b[1] - o[1]) / 3];
        const p = (i, j) => `${n(o[0] + i * u[0] + j * v[0])} ${n(o[1] + i * u[1] + j * v[1])}`;
        let out = "";
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 3; j++)
            out += F(`M${p(i + g, j + g)}L${p(i + 1 - g, j + g)}L${p(i + 1 - g, j + 1 - g)}L${p(i + g, j + 1 - g)}Z`, colors[i * 3 + j]);
        return out;
      };
      const y = "#ffd23f", w = "#f4f6f8", r = "#ff4d3d", o = "#ff9f1c", b = "#3d7bd9", gr = "#3fb950";
      return (
        F("M24 5.5 40.5 15v19L24 43.5 7.5 34V15z", "#1f232b") +
        face(T, Rr, L, [y, y, w, y, gr, y, y, y, o]) +
        face(L, M, BL, [r, r, o, y, r, r, r, b, r]) +
        face(M, Rr, B, [b, gr, b, b, b, w, b, b, gr]) +
        S("M24 24.5 40.5 15v19L24 43.5z", 0.14) +
        F("M24 5.5 40.5 15 24 24.5 7.5 15z", "#fff", ' opacity=".12"')
      );
    },
  };

  // The papers: one soft colour a sticker, picked to stand out of it.
  const PAPER = { y: "#ffe066", b: "#a5d8ff", g: "#b2f2bb", o: "#ffc58f" };

  // [group, [[id, name, paper], …]]
  const LIST = [
    ["ספורט", [["football", "כדורגל", "b"], ["basketball", "כדורסל", "b"], ["sneaker", "נעל ספורט", "y"], ["skateboard", "סקייטבורד", "y"], ["trophy", "גביע", "b"], ["pingpong", "פינג פונג", "g"]]],
    ["כלי רכב", [["racecar", "מכונית מרוץ", "y"], ["motorbike", "אופנוע", "b"], ["jeep", "ג'יפ", "y"], ["rocket", "טיל", "b"], ["jet", "מטוס סילון", "y"], ["helicopter", "מסוק", "g"]]],
    ["חיות", [["lion", "אריה", "b"], ["tiger", "טיגריס", "g"], ["panther", "פנתר", "y"], ["wolf", "זאב", "y"], ["eagle", "נשר", "b"], ["shark", "כריש", "y"]]],
    ["חלל", [["planet", "כוכב לכת", "b"], ["ufo", "חללית", "y"], ["comet", "כוכב שביט", "b"], ["helmet", "קסדת חלל", "o"], ["satellite", "לוויין", "g"], ["robot", "רובוט", "y"]]],
    ["כוחות הטבע", [["lightning", "ברק", "b"], ["flame", "אש", "b"], ["gem", "יהלום", "y"], ["mountain", "הר", "y"], ["wave", "גל", "y"], ["volcano", "הר געש", "b"]]],
    ["משחקים ומוזיקה", [["controller", "שלט משחק", "y"], ["headphones", "אוזניות", "b"], ["guitar", "גיטרה", "y"], ["camera", "מצלמה", "o"], ["knight", "פרש שחמט", "y"], ["cube", "קוביה הונגרית", "g"]]],
  ];

  const ITEMS = new Map(LIST.flatMap(([, items]) => items.map(([id, name, paper]) => [id, { name, paper }])));

  // The sticker cut, one filter a paper colour, put on the page once: the
  // drawing grows into a rounded paper, a black edge round it and a hard
  // shadow (like dieCutDefs in student-portal.js, without its rough edge —
  // the sticker is small).
  function ensureDefs() {
    if (document.getElementById("ppCutDefs") || !document.body) return;
    const filters = Object.entries(PAPER)
      .map(
        ([key, color]) => `
        <filter id="ppCut-${key}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="wide"/>
          <feGaussianBlur in="wide" stdDeviation="1.3" result="soft"/>
          <feComponentTransfer in="soft" result="paper"><feFuncA type="linear" slope="6" intercept="-2"/></feComponentTransfer>
          <feMorphology in="paper" operator="dilate" radius="1.5" result="edge"/>
          <feOffset in="edge" dx="1.3" dy="1.7" result="shadow"/>
          <feFlood flood-color="${color}"/>
          <feComposite in2="paper" operator="in" result="fill"/>
          <feMerge><feMergeNode in="shadow"/><feMergeNode in="edge"/><feMergeNode in="fill"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>`
      )
      .join("");
    const holder = document.createElement("div");
    holder.innerHTML = `<svg id="ppCutDefs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute !important;width:0;height:0;overflow:hidden"><defs>${filters}</defs></svg>`;
    document.body.appendChild(holder.firstChild);
  }

  function has(id) {
    return ITEMS.has(id);
  }

  function svg(id) {
    const item = ITEMS.get(id);
    if (!item) return "";
    ensureDefs();
    const paper = item.paper in PAPER ? item.paper : "y";
    return `<svg class="pp-art" viewBox="-6 -6 60 60" aria-hidden="true" focusable="false"><g filter="url(#ppCut-${paper})">${ART[id](PAPER[paper])}</g></svg>`;
  }

  function artHtml({ pic, avatar } = {}) {
    if (pic && has(pic)) return svg(pic);
    if (avatar && window.PleyiAvatar) return window.PleyiAvatar.headSvg(avatar);
    return "";
  }

  const CLOSE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
  const NONE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/></svg>`;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ── The window: every sticker, the one on now marked; a tap saves it. ── */

  let dlg = null;

  function tileHtml(id, label, on, art, kind = "stk") {
    return `
      <li>
        <button type="button" class="pp-tile pp-tile--${kind}${on ? " is-on" : ""}" data-pic="${esc(id)}" aria-pressed="${on}" aria-label="${esc(label)}">
          ${art}
        </button>
      </li>`;
  }

  function bodyHtml(pic, avatar) {
    // No sticker: the teacher's character when there is one, else none.
    const first = avatar && window.PleyiAvatar
      ? tileHtml("", "הדמות שהמורה הכין", !pic, window.PleyiAvatar.headSvg(avatar), "plain")
      : tileHtml("", "בלי תמונה", !pic, `<span class="pp-none">${NONE}<span>בלי</span></span>`, "plain");
    return `
      <div class="pp-head">
        <h2 class="pp-title" id="ppTitle"><span class="pp-key">תמונת פרופיל</span></h2>
        <button type="button" class="pp-close" aria-label="סגירה">${CLOSE}</button>
      </div>
      <p class="pp-lead">בוחרים מדבקה, והיא תופיע ליד השם שלכם</p>
      <div class="pp-scroll">
        <ul class="pp-grid pp-grid--first">${first}</ul>
        ${LIST.map(
          ([group, items]) => `
          <h3 class="pp-group">${esc(group)}</h3>
          <ul class="pp-grid">
            ${items.map(([id, label]) => tileHtml(id, label, id === pic, svg(id))).join("")}
          </ul>`
        ).join("")}
      </div>
      <p class="pp-msg" role="status" aria-live="polite"></p>`;
  }

  function open({ pic = null, avatar = null, save, onDone } = {}) {
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "pp-dlg";
      dlg.setAttribute("aria-labelledby", "ppTitle");
      document.body.appendChild(dlg);
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    }
    dlg.innerHTML = bodyHtml(pic, avatar);
    const msg = dlg.querySelector(".pp-msg");
    dlg.querySelector(".pp-close").addEventListener("click", () => dlg.close());
    dlg.querySelectorAll(".pp-tile").forEach((tile) =>
      tile.addEventListener("click", async () => {
        const id = tile.dataset.pic || null;
        if (dlg.classList.contains("is-busy")) return;
        dlg.classList.add("is-busy");
        msg.textContent = "";
        const res = save ? await save(id) : { ok: true };
        dlg.classList.remove("is-busy");
        if (!res?.ok) {
          msg.textContent = res?.error || "לא הצלחנו לשמור. נסו שוב.";
          return;
        }
        dlg.querySelectorAll(".pp-tile").forEach((t) => {
          const on = t === tile;
          t.classList.toggle("is-on", on);
          t.setAttribute("aria-pressed", String(on));
        });
        onDone?.(id);
        setTimeout(() => dlg.open && dlg.close(), 350);
      })
    );
    dlg.showModal();
    dlg.querySelector(".pp-tile.is-on")?.focus({ preventScroll: true });
    dlg.querySelector(".pp-tile.is-on")?.scrollIntoView({ block: "center" });
  }

  return { svg, artHtml, open, has, ids: () => [...ITEMS.keys()], name: (id) => ITEMS.get(id)?.name || "" };
})();
