/* The student's level (the user's ask, 2026-12-16): in the middle of the
   personal area, a big character and "רמה N"; the more points the student
   earns (the class board's all-time points, lib/student-progress.js), the
   higher the level — and every level has a character of its own.

   2 levels for now (2026-12-16): level 1 — the default character everyone
   starts with — is the boy on a motorbike (Downloads/444.glb); level 2,
   from 3,000 points, the boy on the hood of a black jeep (Downloads/555.glb).
   Both simplified by scripts/decimate-level-model.js. Levels 3 and 4
   aren't ready yet: when their characters come, add rows here.

   PleyiLevel.of(points) → { level, art, model, zoom, from, to, next, pct, left, max }
   PleyiLevel.LEVELS — [{ from, art, model?, zoom? }], level 1 first. */

window.PleyiLevel = (() => {
  // `from`: the all-time points that open the level.
  // `model`: a 3D character (.glb) the student turns with a finger
  // (model-spin.js); `art` is then its still picture, made by
  // scripts/capture-level-model.js — shown while it loads and in the
  // levels window.
  // `zoom`: how much bigger than his square the character is drawn on the
  // student's page (the user's ask, 2026-12-16) — a wide one (the
  // motorbike, the jeep) has room to grow; a tall one fits as is (1).
  // `id` + `name`: the student can pick the character in "הדמות שלי"
  // instead of the rider he dresses (the user's ask, 2026-12-16) — saved
  // by id, which must match PICKS in lib/rider.js.
  const LEVELS = [
    { id: "moto", name: "אופנוע", from: 0, art: "/images/levels/level-1.webp?v=3", model: "/images/levels/level-1.glb?v=3", zoom: 1.3 },
    { id: "jeep", name: "ג׳יפ", from: 3000, art: "/images/levels/level-2.webp?v=2", model: "/images/levels/level-2.glb?v=2", zoom: 1.7 },
  ];

  function of(points) {
    const p = Math.max(0, Number(points) || 0);
    let i = 0;
    while (i + 1 < LEVELS.length && p >= LEVELS[i + 1].from) i++;
    const here = LEVELS[i];
    const next = LEVELS[i + 1] || null;
    const span = next ? next.from - here.from : 1;
    return {
      level: i + 1,
      art: here.art,
      model: here.model || null,
      zoom: here.zoom || 1,
      from: here.from,
      to: next ? next.from : null,
      next: next ? i + 2 : null,
      pct: next ? Math.min(100, Math.round(((p - here.from) / span) * 100)) : 100,
      left: next ? next.from - p : 0,
      max: !next,
    };
  }

  return { of, LEVELS };
})();
