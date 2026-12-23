/* The progress path ("מפת ההתקדמות"): a student's learning path drawn as
   one winding road, from the first topic down to the final goal. Every
   stage is a land of its own (the user's ask, 2026-12-09: divided, no box
   around the map): forest, desert, jungle, snow, sea, mountains, autumn,
   flowers — a blob with an ink edge, a few plain drawings where there's
   room, its name on a dark road sign. The road is the road-safety site's:
   rough asphalt between thick ink edges, a worn white dashed line and a
   zebra into every land. Every topic is a square on the road with its
   name and up to 3 stars (the student's average score in it): in its
   land's colour once done, faded gray until then; the topic they are on
   now is teal and glows, and the site's fox drives a little car on the
   road just before it. On a wide map the squares are bigger. The side
   stages (reading by topic, vocabulary) aren't a must: their topics are
   "בונוס" treasure islands — sand in a ring of water, a chest by its sign —
   a small one after every road stage (BONUS), a treasure-map trail to it;
   the goal doesn't count them.

   A tap on a square (the user's ask, 2026-12-09; no card under the road):
   the student goes straight into the topic's lesson — its page when it has
   none — and a stage's stop into its test; the teacher gets a small menu by
   the square: how far the student got, the lesson, "שליחה כמשימה" and the
   topic's page.

   The same map shows on the student's page (/s/<key>, "המפה") and in the
   teacher's file of the student (/admin/students). The map itself comes
   from lib/english-map.js (`map` / `subjects[].map`).

   ProgressRoad.mount(host, map, {
     who: "student" | "teacher",     // talks to the student, or about him
     lessonUrl(topic, lesson),       // the way into a lesson of a topic
     topicUrl(topic),                // the way into a topic
     subjects: [{ id, title }],      // the subjects to switch between …
     subject, onSubject(id),         // … the one shown, and a pick
     onSend(topic, btn),             // the teacher's "שליחה כמשימה" (topics with lessons)
     testUrl(test, stage),           // the way into a stage's summary test (its stop)
     head: false,                    // no line on top (only the subject menu, with 2+ subjects)
     avatar,                         // the student's own character (avatar.js) drives instead of the fox
    rider,                          // his 3D rider's outfit (rider-3d.js; null = the default) rides instead of both
   }) → { destroy() } */

(function () {
  // Each stage's land, in turn: its ground, its done squares (a stronger
  // shade, never yellow: the lesson tiles never are) and the drawings
  // scattered on it, each [kind, colour] (DECO).
  // `sign`: the stage's wooden sign (stageHtml, the user's ask 2026-12-16):
  // its wood, the colour of "שלב N" on it and its legs.
  const BIOMES = [
    { id: "forest", land: "#a9df8c", tile: "#6fd36a", sign: { wood: "#e2a868", ink: "#1d5a28", post: "#a0764c" }, deco: [["pine", "#3f9e4f"], ["tree", "#5cb84f"], ["pine", "#2f8a45"], ["tuft", "#7cc865"]] },
    { id: "desert", land: "#f7d58f", tile: "#ffa95c", sign: { wood: "#c98448", ink: "#3d1200", post: "#8f6038" }, deco: [["cactus", "#3f9e4f"], ["dune", "#ebbb66"], ["rock", "#d29f5f"], ["cactus", "#2f8a45"]] },
    { id: "jungle", land: "#7fd492", tile: "#35d0a0", sign: { wood: "#ead66e", ink: "#155c2f", post: "#8fae43" }, deco: [["palm", "#2a8a44"], ["leaves", "#2f9a4c"], ["flower", "#ff5f7a"], ["leaves", "#237d40"]] },
    { id: "snow", land: "#d3e9f8", tile: "#a8beff", sign: { wood: "#d69c5c", ink: "#123f66", post: "#a0764c" }, deco: [["snowpine", "#3f8fa0"], ["snowman", "#7fa9c8"], ["flake", "#9cc7e3"], ["snowpine", "#347f90"]] },
    { id: "sea", land: "#86cff5", tile: "#5aa9ff", sign: { wood: "#eddcba", ink: "#0b4f7c", post: "#8a7058" }, deco: [["wave", "#5bb6e3"], ["boat", "#ff7a7a"], ["fish", "#ff9a3c"], ["wave", "#4aa8d8"]] },
    { id: "mountains", land: "#cdbcf2", tile: "#a98bff", sign: { wood: "#dca56a", ink: "#3b2580", post: "#a0764c" }, deco: [["mountain", "#a48ddf"], ["mountain", "#8f76d2"], ["rock", "#b7a3ea"]] },
    { id: "autumn", land: "#f9c08a", tile: "#ff8461", sign: { wood: "#c4834c", ink: "#4a1400", post: "#8f6038" }, deco: [["tree", "#ff8a3c"], ["tree", "#e0602e"], ["leaf", "#e8892f"], ["tree", "#eea52a"]] },
    { id: "flowers", land: "#cdeb8f", tile: "#ff95c0", sign: { wood: "#f2cb8c", ink: "#8c1048", post: "#a0764c" }, deco: [["flower", "#ff6fa8"], ["flower", "#9b7cff"], ["tuft", "#86c45e"], ["flower", "#ff9a3c"]] },
  ];
  // The bonus islands' sign: treasure wood, rope round its ends.
  const ISLE_SIGN = { wood: "#dca25e", ink: "#5e2a00", post: "#a0764c" };
  const NOW_TILE = "#00e5cc";
  // A topic not done yet: faded gray (the user's ask, 2026-12-09).
  const TODO_TILE = "#e3e7e8";
  // The side stages: treasure islands — gray stone in a ring of water
  // (not yellow sand: too like stage 2's desert; not pink either — the
  // user's ask 2026-12-16), their done squares gold-mint, a palm or two.
  const ISLE_ZONE = "#cdd3d6";
  // Their water: deep at its edge, lighter toward the sand; its width.
  const ISLE_SEA = { deep: "#3ea7df", mid: "#6fcaf2", shallow: "#b4ecf8", rim: "#2a8fcf" };
  const seaWidth = (big) => (big ? 17 : 15);
  const ISLE_TILE = "#8fe3c8";
  const ISLE_DECO = [["palm", "#2a8a44"], ["rock", "#9ea7ac"]];

  // The bonus islands (the user's ask, 2026-12-09: not a huge lot at once):
  // the side stages' topics, a few after every road stage (by its id) —
  // mostly vocabulary, and the reading themes' short texts, 3 sentences and
  // questions (their `-mini` exercise). A side topic not named here goes on
  // islands of up to BONUS_MAX after the last stage.
  const BONUS = {
    "read-letters": ["vocabulary", "vocab-numbers", "vocab-colors"],
    "first-sentence": ["vocab-animals", "vocab-family", "vocab-body"],
    "have-and-where": ["vocab-school", "vocab-food", "vocab-kitchen"],
    "what-i-do": ["vocab-clothes", "vocab-home", "read-animals"],
    "say-and-ask": ["vocab-places", "read-school"],
    asking: ["vocab-transport", "read-family"],
    when: ["vocab-actions", "read-food"],
    "now-and-then": ["vocab-feelings", "read-sports"],
    "more-past": ["vocab-hobbies", "read-nature"],
    future: ["vocab-jobs", "read-israel"],
    "longer-sentences": ["vocab-nature", "read-science"],
    "advanced-sentences": ["vocab-holidays", "read-holidays"],
    "hard-sentences": ["vocab-opposites", "read-stories"],
  };
  const BONUS_MAX = 5;
  // The vocabulary topics are off the road's islands (the user's ask,
  // 2026-12-23: fewer topics on the way): a "אוצר מילים" plank on the
  // subject's sign opens them in a window of their own; the islands keep
  // only the reading themes' short texts. true puts them back on the islands.
  const VOCAB_ON_MAP = false;
  // The bonus islands are off the map for now (the user's ask, 2026-12-23);
  // true puts them back.
  const ISLES_ON_MAP = false;
  // Stage 8, "קוראים ומבינים", is off the road (the user's ask, 2026-12-23):
  // its topics (קטעי קריאה, שאלות בגרות) and the vocabulary are in the
  // window of the button by the trophy (endBtnHtml), not on the subject's sign.
  const END_STAGES = ["read-and-understand"];
  const END_TITLE = "קריאה ואוצר מילים";
  // Road topics moved into that window too, both routes (the user's ask,
  // 2026-12-23: "מה השעה?" to the special square) — at the head of its
  // "אוצר מילים" part.
  const END_TOPICS = ["telling-time"];
  function offRoad(map) {
    const moved = [];
    const stages = map.stages.map((stage) => {
      if (END_STAGES.includes(stage.id)) return { ...stage, side: true, end: true };
      if (stage.side || !stage.topics.some((topic) => END_TOPICS.includes(topic.id))) return stage;
      moved.push(...stage.topics.filter((topic) => END_TOPICS.includes(topic.id)));
      return { ...stage, topics: stage.topics.filter((topic) => !END_TOPICS.includes(topic.id)) };
    });
    if (!moved.length) return { ...map, stages };
    stages.push({ id: "end-topics", title: "", side: true, end: true, extra: true, topics: moved });
    // Where the student is, on a moved topic: the next one on the road.
    const full = map.stages.filter((stage) => !stage.side && !END_STAGES.includes(stage.id)).flatMap((stage) => stage.topics);
    const at = full.findIndex((topic) => topic.id === map.here);
    const here = at >= 0 && moved.includes(full[at]) ? full.slice(at).find((topic) => !moved.includes(topic))?.id || null : map.here;
    return { ...map, stages, here };
  }

  // A reading theme on a bonus island is its short texts only
  // (english-reading-sets.js `<theme>-mini`): done once they are.
  function shortRead(topic) {
    return /^read-/.test(topic.id) ? `${topic.id}-mini` : null;
  }

  function sideDone(topic) {
    const mini = shortRead(topic);
    return mini ? (topic.done || []).some((ex) => ex.id === mini) : topic.status === "done";
  }

  // The drawings on the lands: flat shapes, no ink (the squares and the
  // road keep the ink), a light side and a shade side, and a soft shadow on
  // the ground under the ones that stand (style ב, the user's pick
  // 2026-12-09). Each in a 40×40 box standing on its bottom.
  const TRUNK = "#a0764c";
  const STEM = "#4fae5c";
  const dFill = (d, f, more = "") => `<path d="${d}" fill="${f}"${more}/>`;
  const dShade = (d, o = 0.18) => `<path d="${d}" fill="#000" opacity="${o}"/>`;
  const dLight = (d, o = 0.4) => `<path d="${d}" fill="#fff" opacity="${o}"/>`;
  const dGround = (rx) => `<ellipse cx="20" cy="38.6" rx="${rx}" ry="2.4" fill="#000" opacity=".13"/>`;
  const PETALS = [[20, 8], [25.7, 12.15], [23.5, 18.85], [16.5, 18.85], [14.3, 12.15]];
  const PINE = "M20 2 29 14H25L32 24H27L35 33H5L13 24H8L15 14H11Z";
  const MOUNT_BIG = "M1 39 15 8 30 39z";
  const MOUNT_SMALL = "M17 39 28 18 39 39z";
  const ROCK = "M5 39C5 32 9 28 14 28C17 23 25 23 28 27C33 28 36 33 35 39z";
  const LEAF = "M8 31C10 17 22 9 33 10C31 22 22 31 8 31z";
  const CROWN = "M10 25a6.5 6.5 0 0 1 0-11a10 10 0 0 1 20 0a6.5 6.5 0 0 1 0 11a5.5 5.5 0 0 1-10 1a5.5 5.5 0 0 1-10-1z";
  const TUFT = "M14 39C13 32 10 27 5 24C11 25 16 30 17.5 39zM18 39C18 30 19 22 21 15C23.5 22 23.5 31 22.5 39zM23 39C24 31 28 26 35 24C30 28 27 33 27 39z";
  const DECO = {
    pine: (c) => dGround(13) + dFill("M17.5 32h5v7h-5z", TRUNK) + dShade("M20 32h2.5v7H20z", 0.2) + dFill(PINE, c) + dShade("M20 2 29 14H25L32 24H27L35 33H20Z"),
    snowpine: (c) =>
      DECO.pine(c) +
      dFill("M20 2 24.6 8.2 22.4 7.3 20 9.2 17.6 7.3 15.4 8.2z", "#fff") +
      dFill("M8 24h5l-1.6 1.6-1.6-.8zM27 24h5l-1.4 1.4-1.8-.6zM5 33h7l-2 1.6-2-1zM28 33h7l-1.8 1.2-2.4-.8z", "#fff", ' opacity=".9"'),
    tree: (c) => dGround(11) + dFill("M18 39V25h4v14z", TRUNK) + dShade("M20 25h2v14h-2z", 0.2) + dFill(CROWN, c) + dShade("M20 4a10 10 0 0 1 10 10a6.5 6.5 0 0 1 0 11a5.5 5.5 0 0 1-10 1z") + `<circle cx="14" cy="12" r="2.6" fill="#fff" opacity=".35"/>`,
    tuft: (c) => dGround(11) + dFill(TUFT, c) + dShade("M18 39C18 30 19 22 21 15C23.5 22 23.5 31 22.5 39z", 0.16),
    cactus: (c) =>
      dGround(10) +
      dFill("M16.5 39V11a3.5 3.5 0 0 1 7 0v28zM16.5 28h-5a4.5 4.5 0 0 1-4.5-4.5V17a3 3 0 0 1 6 0v5h3.5zM23.5 24h4a3.5 3.5 0 0 0 3.5-3.5V14a3 3 0 0 0-6 0v4.5h-1.5z", c) +
      dShade("M20 7.5a3.5 3.5 0 0 1 3.5 3.5v28H20zM10 14a3 3 0 0 1 3 3v5h-3zM28 11a3 3 0 0 1 3 3v6.5a3.5 3.5 0 0 1-3.5 3.5H28z", 0.16) +
      `<path d="M18.3 12v24" stroke="#fff" stroke-opacity=".35" stroke-width="1.1" stroke-linecap="round"/><circle cx="20" cy="7.4" r="2" fill="#ff6fa8"/>`,
    dune: (c) =>
      dFill("M0 40Q11 24 22 32Q31 24 40 40z", c) +
      dShade("M28 29.3Q34.5 31 40 40H31Q32 34 28 29.3zM14.7 29.3Q19 29.5 22 32Q20 35 20 40H17.5Q18 34 14.7 29.3z", 0.12) +
      `<path d="M5 37.5q4-2 8 0M24 37q3-1.6 6 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>`,
    rock: (c) => dGround(14) + dFill(ROCK, c) + dShade("M24 24.3C26 25 27.2 26 28 27C33 28 36 33 35 39H24C26 34 26 29 24 24.3z", 0.2) + dLight("M11 31q2-4 6-4q-3 2-4 5z", 0.45),
    palm: (c) =>
      dGround(9) +
      dFill("M19 39Q17 27 21 15h3Q20.5 27 23 39z", TRUNK) +
      `<path d="M18.6 33.5h4.2M18.6 28h3.6M19.4 22.5h3" stroke="#000" stroke-opacity=".2" stroke-width="1.2"/>` +
      dFill("M22.5 15C17 10 8 11 4 17C10 14 16 14 22.5 15zM22.5 15C19 9 13 5 8 5C14 8 18 11 22.5 15z", c) +
      dFill("M22.5 15C28 10 36 11 39 17C33 14 28 14 22.5 15zM22.5 15C25 8 31 4 36 5C30 8 26 11 22.5 15z", c) +
      dShade("M22.5 15C28 10 36 11 39 17C33 14 28 14 22.5 15zM22.5 15C25 8 31 4 36 5C30 8 26 11 22.5 15z", 0.16) +
      `<circle cx="21" cy="16.6" r="2.1" fill="#8a5a32"/><circle cx="24.6" cy="17" r="2.1" fill="#734a28"/>`,
    leaves: (c) =>
      dGround(10) +
      dFill("M20 39C7 34 4 18 13 7c4 10 7 20 7 32z", c) +
      dFill("M20 39c13-5 16-21 7-32-4 10-7 20-7 32z", c) +
      dShade("M20 39c13-5 16-21 7-32-4 10-7 20-7 32z", 0.16) +
      dFill("M20 39C16 28 17 17 20 11C23 17 24 28 20 39z", c) +
      dLight("M20 39C16 28 17 17 20 11C23 17 24 28 20 39z", 0.2) +
      `<path d="M19 37Q14 24 13.5 10M21 37Q26 24 26.5 10M20 37V15" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1.1" stroke-linecap="round"/>`,
    flower: (c) =>
      dGround(8) +
      `<path d="M20 39V19" stroke="${STEM}" stroke-width="2.6" stroke-linecap="round"/>` +
      dFill("M20 33C15.5 33.5 12 31 10.5 27C15 26.5 18.5 29 20 33z", STEM) +
      dFill("M20 29C24.5 29.5 28 27 29.5 23C25 22.5 21.5 25 20 29z", "#3f9a4c") +
      PETALS.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.2" fill="${c}"/>` + (i === 2 || i === 3 ? `<circle cx="${x}" cy="${y}" r="5.2" fill="#000" opacity=".1"/>` : "")).join("") +
      `<circle cx="20" cy="14" r="3.8" fill="#ffd23a"/><circle cx="21" cy="15" r="2.2" fill="#f5a623"/><circle cx="13.6" cy="10.6" r="1.4" fill="#fff" opacity=".6"/>`,
    snowman: (c) =>
      dGround(10) +
      `<path d="M11.5 26 6 21.5M28.5 26l5.5-4.5" stroke="#8a5a32" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="20" cy="29.5" r="9" fill="${c}" opacity=".55"/><circle cx="18.9" cy="28.5" r="7.8" fill="#fff"/>` +
      `<circle cx="20" cy="14.5" r="6.5" fill="${c}" opacity=".55"/><circle cx="19.2" cy="13.8" r="5.6" fill="#fff"/>` +
      dFill("M13.6 19.6h12.8a1.5 1.5 0 0 1 0 3H13.6a1.5 1.5 0 0 1 0-3zM22.5 21h3.2v6h-3.2z", "#ff6b6b") +
      `<circle cx="17.8" cy="12.8" r=".95" fill="#333"/><circle cx="21.6" cy="12.8" r=".95" fill="#333"/><path d="M19.8 14.6l5.4 1.1-5.4 1.2z" fill="#ff9a52"/><circle cx="20" cy="27" r="1" fill="#333"/><circle cx="20" cy="31.5" r="1" fill="#333"/>`,
    flake: (c) =>
      [0, 60, 120].map((a) => `<path d="M20 6v28M16.6 9.6 20 12.4l3.4-2.8M16.6 30.4 20 27.6l3.4 2.8" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${a} 20 20)"/>`).join("") +
      `<circle cx="20" cy="20" r="2.6" fill="#fff"/>`,
    wave: (c) =>
      dFill("M3 33C6 25 14 20 21 23C16 23 13 26 14 30C17 26 23 27 25 31C28 27 33 27 37 30V35H3z", c) +
      dShade("M25 31C28 27 33 27 37 30V35H26z", 0.1) +
      `<path d="M6 28C9 24 14 22 18 22.5" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/><circle cx="15.5" cy="29.5" r="1.5" fill="#fff" opacity=".8"/><circle cx="27" cy="28.5" r="1.1" fill="#fff" opacity=".7"/>`,
    boat: (c) =>
      `<path d="M4 38.6q4-2.2 8 0t8 0 8 0 8 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M19 4v25" stroke="#7a5a3a" stroke-width="2"/>` +
      dFill("M21 6l11 20H21z", "#fff") + dShade("M21 6l11 20h-5z", 0.08) +
      dFill("M17 9 8 26h9z", c) + dShade("M17 9 12.5 26H17z", 0.14) +
      dFill("M5 29h30l-5 8.5H10z", TRUNK) + dShade("M27 29h8l-5 8.5h-4z", 0.18) + `<path d="M7 31.6h26.4" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>`,
    fish: (c) =>
      dFill("M7 20q10-10 22 0-12 10-22 0zM28 20l8-6v12z", c) +
      dShade("M28 20l8-6v12zM17 15.4q3-4.2 7.4-2.4l-2.2 3z", 0.16) +
      dLight("M9 21.2q9 5.8 18-1q-9 3-18 1z", 0.35) +
      `<circle cx="12.5" cy="19" r="2.1" fill="#fff"/><circle cx="12.9" cy="19" r="1.1" fill="#000"/>`,
    mountain: (c) =>
      dGround(18) +
      dFill(MOUNT_SMALL, c) + dShade("M28 18 39 39H31L29 30z", 0.22) + dFill("M28 18 31.4 24.5 29.6 23.4 27.8 25 26 23.4 24.6 24.5z", "#fff") +
      dFill(MOUNT_BIG, c) + dShade("M15 8 30 39H19L16.5 29 17.5 20z", 0.2) + dFill("M15 8 20.5 19.4 18 17.8 15.3 20.2 12.5 17.8 9.85 19.4z", "#fff") + dShade("M15 8 20.5 19.4 18 17.8 16.6 19z", 0.08),
    leaf: (c) => dFill(LEAF, c) + dShade("M9.5 29.5 33 10C31 22 22 31 8 31z", 0.16) + `<path d="M10 29 30 12" stroke="#000" stroke-opacity=".22" stroke-width="1.4" stroke-linecap="round"/>`,
  };

  // The stage signs' dress, by land (the user's ask, 2026-12-16): wooden
  // boards on two legs as the subject's, each in its land's style — drawn
  // as the lands' drawings (flat, no ink, light and shade). Each a list of
  // pieces: `cap` across the board's top, `tl` / `tr` on its top corners,
  // `under` under its bottom between the legs, `foot` round the legs on the
  // ground (a 140×24 box, the legs at x 36 and 104, the ground at y 21.5).
  const art = (cls, vb, body, more = "") => `<svg class="pr-art ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false"${more}>${body}</svg>`;
  // A land's drawing (DECO, a 40-box standing on its bottom) at x, on the ground.
  const put = (inner, cx, s, base = 21.5) =>
    `<g transform="translate(${(cx - 20 * s).toFixed(1)} ${(base - 39 * s).toFixed(1)}) scale(${s})">${inner}</g>`;
  const thin = ' vector-effect="non-scaling-stroke"';
  // A drape along the board's top (stretched to its width): moss or snow.
  const DRAPE = "M0 9Q0 2 7 2H93Q100 2 100 9V10Q97 10 96 12.5Q95 15 93 12.5Q91 10 78 10.5Q75 11 74 13Q73 15 71 13Q69 10.5 54 10.5Q50 10.5 49 12Q48 13.5 46.5 12Q45 10.5 28 10.5Q24 10.5 23 13Q22 15 20 13Q18 10.5 7 10.5Q2 10.5 0 10Z";
  const MOSS = "M0 9Q0 2 8 2.5Q14 0 20 2.5Q27 0 34 2.5Q41 0 48 2.5Q55 0 62 2.5Q69 0 76 2.5Q83 0 90 2.5Q100 2 100 9V10.5Q97 10 95.5 12Q93.5 14 92 11.5Q88 10 82 11Q79 13.5 76 11Q67 10 58 11Q55 13.8 52 11Q44 10 36 11Q32 13.5 29 11Q20 10 13 11Q10 13 7.5 11Q3 10.5 0 10.5Z";
  const STARFISH = "M13 1 15.9 9 24.4 9.3 17.8 14.6 20.1 22.7 13 18 5.9 22.7 8.2 14.6 1.6 9.3 10.1 9Z";
  // A long leaf (pointed at both ends), 11 long, from (x, y) toward angle a.
  const vineLeaf = (x, y, a, c) => `<path d="M0 0C3-3.4 8-3.4 11 0C8 3.4 3 3.4 0 0z" fill="${c}" transform="translate(${x} ${y}) rotate(${a})"/>`;
  // A flower's head (DECO.flower's, without its stem) round (x, y).
  const bloom = (x, y, s, c) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${PETALS.map(([px, py], i) => `<circle cx="${px - 20}" cy="${py - 13.5}" r="5.2" fill="${c}"/>` + (i === 2 || i === 3 ? `<circle cx="${px - 20}" cy="${py - 13.5}" r="5.2" fill="#000" opacity=".1"/>` : "")).join("")}<circle r="3.8" fill="#ffd23a"/><circle cx="1" cy="1" r="2.2" fill="#f5a623"/></g>`;
  const SIGN_ART = {
    // moss along its top, grass round its legs
    forest: {
      cap: art("is-cap", "0 0 100 14", `${dFill(MOSS, "#5cb84f")}<path d="M0 8.6Q50 11.5 100 8.6V10.5Q97 10 95.5 12Q93.5 14 92 11.5Q88 10 82 11Q79 13.5 76 11Q67 10 58 11Q55 13.8 52 11Q44 10 36 11Q32 13.5 29 11Q20 10 13 11Q10 13 7.5 11Q3 10.5 0 10.5Z" fill="#000" opacity=".16"/><path d="M9 4.6q4-1.6 8 0M39 4.6q4-1.6 8 0M69 4.6q4-1.6 8 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"${thin}/>`, ' preserveAspectRatio="none"'),
      foot: art("is-foot", "0 0 140 24", put(DECO.tuft("#5cb84f"), 30, 0.42) + put(DECO.tuft("#4aa84a"), 110, 0.38) + put(DECO.tuft("#7cc865"), 122, 0.3)),
    },
    // sun-dried wood, sand round its legs and a little cactus
    desert: {
      foot: art("is-foot", "0 0 140 24", `<path d="M14 22Q34 13 58 16.5Q72 12.5 88 16.5Q114 13 132 22Z" fill="#ebbb66"/><path d="M88 16.5Q114 13 132 22H104Q104 18 88 16.5Z" fill="#000" opacity=".1"/><path d="M40 18.4q6-2 12-.6M96 17.6q6-1.6 11 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>` + put(DECO.cactus("#3f9e4f"), 10, 0.44)),
    },
    // bamboo poles, a vine with leaves over its corner, leaves by its legs
    jungle: {
      tr: art("is-tr is-vine", "0 0 48 44", `<path d="M2 7Q18 1 32 6Q44 11 42 26Q41 34 44 42" fill="none" stroke="#2a7a3c" stroke-width="2.4" stroke-linecap="round"/>${vineLeaf(8, 5, 160, "#3f9e4f")}${vineLeaf(20, 3, -20, "#2f8a45")}${vineLeaf(31, 6, 200, "#3f9e4f")}${vineLeaf(40, 13, 30, "#2f8a45")}${vineLeaf(42, 24, 150, "#3f9e4f")}${vineLeaf(42, 33, 40, "#2f8a45")}`),
      foot: art("is-foot", "0 0 140 24", put(DECO.leaves("#2f9a4c"), 22, 0.4) + put(DECO.leaves("#237d40"), 118, 0.36)),
    },
    // snow on its top, icicles under it, snow round its legs
    snow: {
      cap: art("is-cap", "0 0 100 14", `<path d="${DRAPE}" fill="#b9d6ee" transform="translate(0 1.6)"/>${dFill(DRAPE, "#fff")}<path d="M8 4.4H40M60 4.4H70" fill="none" stroke="#d8ebf8" stroke-width="1.6" stroke-linecap="round"${thin}/>`, ' preserveAspectRatio="none"'),
      under: art("is-under", "0 0 50 9", `<path d="M2 0h46l-2 1-2 6-2.5-6h-4l-1.4 4L34.6 1h-6l-2 7.5L24.6 1h-5l-1.5 4.5L16.6 1h-5l-2 6.5L7.6 1H4z" fill="#e6f3fc"/><path d="M26.6 8.5 28.6 1h-2.2zM9.6 7.5 11.6 1H9.4z" fill="#b9d6ee"/>`),
      foot: art("is-foot", "0 0 140 24", `<path d="M21 22Q25 14.5 36 15Q47 14.5 51 22ZM89 22Q93 14.5 104 15Q115 14.5 119 22Z" fill="#b9d6ee" transform="translate(1.4 0)"/><path d="M21 22Q25 14.5 36 15Q47 14.5 51 22ZM89 22Q93 14.5 104 15Q115 14.5 119 22Z" fill="#fff"/>`),
    },
    // driftwood, rope round its ends (CSS), a starfish, its legs in the water
    sea: {
      tl: art("is-tl is-star", "0 0 26 24", `<path d="${STARFISH}" fill="#ff8a5c" stroke="#ff8a5c" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 1 15.9 9 24.4 9.3 17.8 14.6 20.1 22.7 13 18Z" fill="#000" opacity=".14"/><circle cx="13" cy="7" r="1" fill="#fff" opacity=".7"/><circle cx="8" cy="11" r="1" fill="#fff" opacity=".7"/><circle cx="13" cy="13" r="1.3" fill="#fff" opacity=".7"/><circle cx="18" cy="11" r="1" fill="#fff" opacity=".7"/>`),
      foot: art("is-foot", "0 0 140 24", `<ellipse cx="36" cy="20.5" rx="12" ry="2.6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.6"/><ellipse cx="104" cy="20.5" rx="12" ry="2.6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.6"/><path d="M56 19.5q5-2.6 10 0t10 0M4 21q4-2.2 8 0M126 20q4-2.2 8 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>`),
    },
    // a summit flag on its corner, rocks round its legs
    mountains: {
      tr: art("is-tr is-flag", "0 0 22 24", `<path d="M5 2.5v21.5" stroke="#7a5a3a" stroke-width="2" stroke-linecap="round"/><path d="M6 3.5 20 8 6 12.5z" fill="#ff5f5f"/><path d="M6 8H20L6 12.5z" fill="#000" opacity=".15"/><circle cx="5" cy="2.4" r="1.6" fill="#ffc93c"/>`),
      foot: art("is-foot", "0 0 140 24", put(DECO.rock("#9c8fc4"), 32, 0.5) + put(DECO.rock("#b7a3ea"), 46, 0.32) + put(DECO.rock("#9c8fc4"), 108, 0.46)),
    },
    // fallen leaves on its corner and round its legs
    autumn: {
      tr: art("is-tr is-leaves", "0 0 34 26", `<g transform="translate(2 -3) scale(.62) rotate(10 20 20)">${DECO.leaf("#ff8a3c")}</g><g transform="translate(12 2) scale(.55) rotate(-40 20 20)">${DECO.leaf("#e0602e")}</g><g transform="translate(-2 6) scale(.45) rotate(70 20 20)">${DECO.leaf("#eea52a")}</g>`),
      foot: art("is-foot", "0 0 140 24", `<g transform="translate(10 12) scale(.36) rotate(-15 20 20)">${DECO.leaf("#e0602e")}</g><g transform="translate(112 13) scale(.32) rotate(25 20 20)">${DECO.leaf("#eea52a")}</g><g transform="translate(58 14) scale(.28) rotate(60 20 20)">${DECO.leaf("#ff8a3c")}</g>`),
    },
    // flowers on its corners and by its legs
    flowers: {
      tl: art("is-tl is-blooms", "0 0 34 22", `${vineLeaf(14, 14, 200, "#4fae5c")}${vineLeaf(20, 14, -20, "#3f9a4c")}${bloom(9, 10, 0.8, "#ff6fa8")}${bloom(24, 9, 0.62, "#9b7cff")}`),
      tr: art("is-tr is-blooms", "0 0 22 22", `${vineLeaf(10, 15, -25, "#4fae5c")}${bloom(11, 10, 0.72, "#ff9a3c")}`),
      foot: art("is-foot", "0 0 140 24", put(DECO.flower("#ff6fa8"), 20, 0.42) + put(DECO.flower("#9b7cff"), 120, 0.38) + put(DECO.tuft("#86c45e"), 130, 0.28)),
    },
    // the bonus islands': rope round its ends (CSS), gold coins by its legs
    isle: {
      foot: art("is-foot", "0 0 140 24", `<ellipse cx="22" cy="21" rx="6" ry="2.2" fill="#000" opacity=".13"/><ellipse cx="22" cy="18.6" rx="5.2" ry="2.3" fill="#e0a800"/><ellipse cx="22" cy="17.2" rx="5.2" ry="2.3" fill="#ffc93c"/><ellipse cx="23.5" cy="14.8" rx="5.2" ry="2.3" fill="#e0a800"/><ellipse cx="23.5" cy="13.4" rx="5.2" ry="2.3" fill="#ffc93c"/><path d="M20 13q2-1.2 4.4-.6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1"/><ellipse cx="117" cy="20.6" rx="5.2" ry="2.3" fill="#e0a800"/><ellipse cx="117" cy="19.2" rx="5.2" ry="2.3" fill="#ffc93c"/>`),
    },
  };
  // A stage's sign: its board (the text and what's on it) on two legs, what's
  // round them; its colours from `sign`.
  function woodSign(cls, sign, dress, inner, style = "") {
    const d = dress || {};
    const pieces = (d.cap || "") + (d.tl || "") + (d.tr || "") + (d.under || "");
    return `<div class="${cls}" style="${style}--pr-wood:${sign.wood};--pr-ink:${sign.ink};--pr-post:${sign.post}"><div class="pr-board">${inner}${pieces}</div><span class="pr-sign-legs is-low" aria-hidden="true"><i></i><i></i></span>${d.foot || ""}</div>`;
  }

  // A light motion on the map (the user's ask, 2026-12-16: things moving,
  // but calm): trees and plants sway in the wind, the boat rocks, fish
  // swim, waves roll, a flake turns, a leaf floats. Rocks, dunes,
  // mountains, cacti and the snowman stay still.
  const MOVES = {
    pine: "sway", snowpine: "sway", tree: "sway", palm: "sway", leaves: "sway", tuft: "sway", flower: "sway",
    boat: "rock", fish: "swim", wave: "roll", flake: "spin", leaf: "float",
  };
  // 0..1 from a place, the same each time.
  const hash = (a, b) => {
    const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };

  // As the teacher's score pills (admin-students.js `level`).
  const GOOD = 90;
  const OK = 70;

  const WORDS = {
    student: {
      left: (n) => (n === 1 ? "עוד נושא אחד" : `עוד ${n} נושאים`),
      done: "הגעת ליעד! כל הכבוד!",
      testNone: "עוד לא נבחנת",
    },
    teacher: {
      left: (n) => (n === 1 ? "עוד נושא אחד" : `עוד ${n} נושאים`),
      done: "סיים את כל הדרך!",
      testNone: "עוד לא נבחן",
      testFirst: "עוד לא סיים את כל הנושאים בשלב.",
    },
  };

  // The lesson a tap on a topic opens: its first one the student hasn't
  // seen, or else its first.
  function lessonOf(topic) {
    const list = (topic.lessons || []).filter((lesson) => lesson.id);
    return list.find((lesson) => !lesson.seen) || list[0] || null;
  }

  // The stars of a topic, as at the end of an exercise: 3 at 90% and up, 2
  // from 70%, 1 from 40%.
  function starsFor(score) {
    if (score == null) return 0;
    return score >= GOOD ? 3 : score >= OK ? 2 : score >= 40 ? 1 : 0;
  }

  const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>`;

  function starsHtml(n, cls = "pr-stars") {
    return `<span class="${cls}" aria-hidden="true">${[1, 2, 3].map((k) => `<i class="pr-star${k <= n ? " is-on" : ""}">${STAR}</i>`).join("")}</span>`;
  }

  const CHECK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="#000" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;  const CLOSE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
  // The final goal (the user's ask, 2026-12-09): a big shining trophy —
  // golden, a star on it, light rays turning behind it and sparkles
  // twinkling around — leaning 8° (the user's ask, 2026-12-09), the site's
  // fox in its cap standing behind it: drawn before the cup, its feet on
  // the plinth's ground, peeking out on the right of the base (head, ears,
  // a bit of body, a foot and the tail show). No arms. The fox leans with
  // the cup. `id` keeps the glow's gradient apart from another map's.
  // Drawn as the lands' drawings (DECO, the user's ask 2026-12-11): no ink,
  // flat gold, a dark shade side on the right, light touches on the left
  // and a soft shadow on the ground — the fox too.
  const SPARK = "M0-11 2.6-2.6 11 0 2.6 2.6 0 11-2.6 2.6-11 0-2.6-2.6Z";
  function goalArt(id) {
    const rays = Array.from({ length: 12 }, (_, k) => {
      const a = (k * Math.PI) / 6;
      const p = (r, d) => `${(100 + r * Math.cos(a + d)).toFixed(1)} ${(74 + r * Math.sin(a + d)).toFixed(1)}`;
      return `M100 74L${p(92, -0.13)}L${p(92, 0.13)}Z`;
    }).join("");
    const sparks = [
      [30, 34, 1],
      [170, 26, 0.8],
      [184, 78, 1.1],
      [22, 108, 0.75],
      [140, 10, 0.6],
    ]
      .map(([x, y, s], k) => `<path class="pr-spark" style="animation-delay:${(k * 0.37).toFixed(2)}s" transform="translate(${x} ${y}) scale(${s})" d="${SPARK}"/>`)
      .join("");
    return `<svg class="pr-goal-art" viewBox="0 0 200 176" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="${id}-glow">
          <stop offset="0" stop-color="#fff9c4"/>
          <stop offset="1" stop-color="#fff9c4" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="100" cy="74" r="80" fill="url(#${id}-glow)"/>
      <path class="pr-rays" d="${rays}"/>
      <g transform="rotate(-8 100 74)">
      <ellipse cx="106" cy="166.5" rx="56" ry="5.5" fill="#000" opacity=".13"/>
      <g transform="translate(36 -67.5)">
        <g class="pr-goal-holder">
          <path class="f-body" d="M106 219C122 224 140 214 138 192C130 203 119 207 109 209Z"/>
          <path class="f-shade" d="M106 219C122 224 140 214 138 192C136 210 122 219 106 219Z"/>
          <path class="f-tip" d="M138 192C136 201 132 205 127 207C129 200 133 195 138 192Z"/>
          <ellipse class="f-body" cx="100" cy="216" rx="13" ry="12"/>
          <path class="f-shade" d="M100 204a13 12 0 0 1 0 24Z"/>
          <ellipse class="f-cream" cx="100" cy="219" rx="7" ry="7.5"/>
          <ellipse class="f-foot" cx="93" cy="229" rx="6.5" ry="4.5"/>
          <ellipse class="f-foot" cx="107" cy="229" rx="6.5" ry="4.5"/>
        </g>
        <g class="pr-goal-fox" transform="translate(100 194) scale(.44) translate(-60 -67)">
          <path class="f-body" d="${FOX_EAR}"/>
          <path class="f-body" transform="matrix(-1 0 0 1 120 0)" d="${FOX_EAR}"/>
          <path class="f-shade" transform="matrix(-1 0 0 1 120 0)" d="${FOX_EAR}"/>
          <path class="f-ear" d="M44 46C38 36 27 25 18 19C17 31 21 43 31 53Z"/>
          <path class="f-ear" transform="matrix(-1 0 0 1 120 0)" d="M44 46C38 36 27 25 18 19C17 31 21 43 31 53Z"/>
          <path class="f-body" d="${FOX_HEAD}"/>
          <path class="f-shade" d="M60 40C79 40 95 51 95 67C95 81 79 94 60 94Z"/>
          <path class="f-cream" d="M60 72C70 72 77 78 80 85C74 91 67 94 60 94C53 94 46 91 40 85C43 78 50 72 60 72Z"/>
          <circle class="f-dot" cx="45" cy="62.5" r="5.6"/>
          <circle class="f-dot" cx="71" cy="62.5" r="5.6"/>
          <circle class="f-glint" cx="43.2" cy="60.6" r="1.8"/>
          <circle class="f-glint" cx="69.2" cy="60.6" r="1.8"/>
          <path class="f-dot" d="M54 77Q60 74 66 77Q63.5 83 60 83.5Q56.5 83 54 77Z"/>
          <path class="f-band" d="M44 41V34Q60 29 76 34V41Q60 47 44 41Z"/>
          <path class="f-cap" d="M60 21L89 30.5L60 40L31 30.5Z"/>
          <path class="f-shade" d="M60 21L89 30.5L60 40Z"/>
        </g>
      </g>
      <g class="pr-cup">
        <path class="pr-cup-handle" d="M64 40C40 40 38 74 68 80M136 40C160 40 162 74 132 80"/>
        <path class="pr-cup-handle is-shade" d="M136 40C160 40 162 74 132 80"/>
        <path class="pr-cup-gold" d="M60 26H140V62A40 40 0 0 1 60 62Z"/>
        <path class="pr-cup-shade" d="M100 26H140V62A40 40 0 0 1 100 102Z"/>
        <path class="pr-cup-shade is-soft" d="M60 31H140V36H60Z"/>
        <rect class="pr-cup-rim" x="55" y="18" width="90" height="13" rx="6"/>
        <path class="pr-cup-shade" d="M100 18H139A6 6 0 0 1 145 24V25A6 6 0 0 1 139 31H100Z"/>
        <path class="pr-cup-neck" d="M91 101 93 118H107L109 101Z"/>
        <path class="pr-cup-shade" d="M100 101H109L107 118H100Z"/>
        <rect class="pr-cup-rim" x="83" y="116" width="34" height="9" rx="4"/>
        <path class="pr-cup-shade" d="M100 116H113A4 4 0 0 1 117 120V121A4 4 0 0 1 113 125H100Z"/>
        <path class="pr-cup-gold" d="M70 150 78 124H122L130 150Z"/>
        <path class="pr-cup-shade" d="M100 124H122L130 150H100Z"/>
        <rect class="pr-cup-plinth" x="58" y="148" width="84" height="18" rx="5"/>
        <path class="pr-cup-shade is-deep" d="M100 148H137A5 5 0 0 1 142 153V161A5 5 0 0 1 137 166H100Z"/>
        <path class="pr-cup-star" d="M100 44 105.3 54.7 117.1 56.4 108.6 64.7 110.6 76.4 100 70.9 89.4 76.4 91.4 64.7 82.9 56.4 94.7 54.7Z"/>
        <path class="pr-cup-shade is-soft" d="M100 44 105.3 54.7 117.1 56.4 108.6 64.7 110.6 76.4 100 70.9Z"/>
        <path class="pr-cup-shine" d="M72 34Q68 60 82 86"/>
        <path class="pr-cup-shine" d="M66 22H84"/>
        <path class="pr-cup-shine is-thin" d="M80 145 85 130"/>
        <path class="pr-cup-shine is-thin" d="M65 154H88"/>
      </g>
      </g>
      ${sparks}
    </svg>`;
  }

  // The site's fox (as site-fox.js draws it) driving a little car on the
  // road just before the topic the student is on (the user's ask,
  // 2026-12-09). The car faces left; on a row going right it turns.
  // The car as the road-safety site's map draws its cars (the user's ask,
  // 2026-12-09; scripts/road-city/entry.ts paintSideCar): a box seen from
  // the side and a little from above — its side, front and top in three
  // shades of its color, an ink edge round it all — but open on top: the
  // fox sits in it behind the windscreen, its chin behind the door.
  const FOX_HEAD = "M60 40C79 40 95 51 95 67C95 81 79 94 60 94C41 94 25 81 25 67C25 51 41 40 60 40Z";
  const FOX_EAR = "M50 44C42 30 22 13 9 5C6 22 13 45 30 61Z";
  const CAR_WHEEL = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="5.2" fill="#2f2a2a" stroke-width="1.3"/><ellipse cx="${x}" cy="${y}" rx="2.4" ry="2.3" fill="#c9d0d6" stroke="none"/>`;
  // Now and then a few puffs of smoke from its exhaust, at the back (the
  // user's ask, 2026-12-11; .pr-smoke in the CSS).
  const CAR = `<svg class="pr-car-svg" viewBox="-41 -51 73 52" aria-hidden="true" focusable="false">
      <g class="pr-smoke">
        <circle cx="30" cy="-6" r="3.4" style="--dx:13px;--dy:-7px"/>
        <circle cx="30" cy="-6" r="4.2" style="--dx:18px;--dy:-14px"/>
        <circle cx="30" cy="-6" r="3" style="--dx:9px;--dy:-17px"/>
      </g>
      <path d="M18.7 -11.5H-38.9L-27.8 1.2H29.8Z" fill="#000" fill-opacity=".22" stroke="none"/>
      <rect x="24" y="-7.4" width="6" height="2.6" rx="1.1" fill="#6b6f78" stroke-width=".9"/>
      ${CAR_WHEEL(7.7, -15.3)}${CAR_WHEEL(-25.4, -15.3)}
      <path d="M25.9 -4H-25.9L-35 -14.4V-24.4H16.8L25.9 -14Z" fill="#2b1d0e" stroke-width="3.2"/>
      <path d="M-35 -14.4-25.9 -4V-14L-35 -24.4Z" fill="#00ceb8"/>
      <path d="M16.8 -24.4H-35L-25.9 -14H25.9Z" fill="#1fe8d2"/>
      <path d="M12.1 -23.2H-13.8L-6.8 -15.2H19.2Z" fill="#3b302b" stroke-width="1.2"/>
      <path d="M10.2 -22.9 16.7 -15.4 18.2 -22.4 11.6 -29.9Z" fill="#5a4a40" stroke-width="1.2"/>
      <g class="f-head" transform="translate(6.3 -22.7) scale(.4) translate(-60 -67)">
        <path class="f-body" d="${FOX_EAR}"/>
        <path class="f-body" transform="matrix(-1 0 0 1 120 0)" d="${FOX_EAR}"/>
        <path class="f-body" d="${FOX_HEAD}"/>
        <path class="f-cream" d="M60 72C70 72 77 78 80 85C74 91 67 94 60 94C53 94 46 91 40 85C43 78 50 72 60 72Z"/>
        <path class="f-line" d="${FOX_HEAD}"/>
        <circle class="f-dot" cx="45" cy="62.5" r="5.6"/>
        <circle class="f-dot" cx="71" cy="62.5" r="5.6"/>
        <path class="f-dot" d="M54 77Q60 74 66 77Q63.5 83 60 83.5Q56.5 83 54 77Z"/>
        <path class="f-cap" d="M44 41V34Q60 29 76 34V41Q60 47 44 41Z"/>
        <path class="f-cap" d="M60 21L89 30.5L60 40L31 30.5Z"/>
      </g>
      <path d="M25.9 -4H-25.9V-14H25.9Z" fill="#00b39f"/>
      <path d="M2.2 -5.5V-13" fill="none" stroke-width="1"/>
      <path d="M7.9 -11H4.7V-12H7.9Z" fill="#00897a" stroke-width=".8"/>
      <path d="M-14.5 -23.2-7.5 -15.2-4.2 -22.7-11.3 -30.7Z" fill="#a9dcf2" fill-opacity=".75" stroke-width="1.2"/>
      <path d="M-12.8 -23.5-9.8 -26.8" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.4"/>
      <path d="M-35 -13.4-25.9 -3V-6L-35 -16.4Z" fill="#5b5d66" stroke-width="1"/>
      <path d="M-34.4 -18.6-32.6 -16.6V-19.8L-34.4 -21.8Z" fill="#fff6c8" stroke-width=".8"/>
      <path d="M-28.3 -11.7-26.5 -9.7V-12.9L-28.3 -14.9Z" fill="#fff6c8" stroke-width=".8"/>
      <path d="M25.9 -9H23.4V-12.2H25.9Z" fill="#e8483b" stroke-width=".8"/>
      ${CAR_WHEEL(16.3, -5.5)}${CAR_WHEEL(-16.8, -5.5)}
    </svg>`;
  // The car on the map: the fox's, or — once the student designed one
  // ("הדמות שלי", avatar.js; the user's ask, 2026-12-15) — his own
  // character in the car he picked, in the same box.
  function carArt(avatar) {
    return avatar && window.PleyiAvatar ? window.PleyiAvatar.carSvg(avatar, { cls: "pr-car-svg", smoke: true }) : CAR;
  }
  // Its size (the viewBox's), and its near wheels' bottom in parts of its height.
  const CAR_RATIO = 52 / 73;
  const CAR_BOTTOM = 51 / 52;
  // The student's own 3D rider on his motorbike (rider-3d.js, "הדמות
  // שלי" in the personal area) rides the road in place of the fox's car
  // (the user's ask, 2026-12-16): his still picture (PleyiRider.still),
  // its wheels on the box's bottom. The box's height in parts of its width.
  const RIDER_RATIO = 0.95;

  // A small seeded random, so the lands' drawings stay put on every draw.
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // "השוואה: bigger, the biggest" → its Hebrew name and its English words.
  function titleParts(title) {
    const match = /^(.+?)(?::\s+|\s+[–-]\s+|(?<=\?)\s+)([A-Za-z].*)$/.exec(title || "");
    return match ? [match[1], match[2]] : [title || "", ""];
  }

  function fmtDay(iso) {
    return new Date(iso).toLocaleDateString("he-IL", { day: "numeric", month: "long", timeZone: "Asia/Jerusalem" });
  }

  // The student's average in some solved exercises, in %, or null.
  function average(done) {
    const list = (done || []).filter((ex) => ex.total);
    if (!list.length) return null;
    return Math.round((list.reduce((sum, ex) => sum + ex.score / ex.total, 0) / list.length) * 100);
  }

  function lastPractice(map) {
    return map.stages.flatMap((stage) => stage.topics).reduce((last, topic) => (topic.lastAt > last ? topic.lastAt : last), "");
  }

  // The stage the placement test said to start in, while the student hasn't
  // practiced since; -1 otherwise.
  function placedStage(map) {
    const placed = map.placement;
    if (!placed?.stageId) return -1;
    const last = lastPractice(map);
    if (last && last > placed.at) return -1;
    return map.stages.findIndex((stage) => stage.id === placed.stageId);
  }

  // Where the student is now: the topic they practiced last while it isn't
  // done, or else the first one after it on the road that isn't (then from
  // the road's start, then the side topics). Just after a placement test, the
  // first open topic of its stage. None once every topic is done.
  function nextTopic(map) {
    const road = map.stages.filter((stage) => !stage.side).flatMap((stage) => stage.topics);
    // Not a vocabulary topic in its own window: the car stays on the map.
    const side = map.stages
      .filter((stage) => stage.side)
      .flatMap((stage) => stage.topics)
      .filter((topic) => VOCAB_ON_MAP || shortRead(topic));
    const open = (topic) => topic.status !== "done";
    const sideOpen = (topic) => !sideDone(topic);
    const placed = placedStage(map);
    if (placed >= 0) {
      const from = road.indexOf(map.stages[placed].topics[0]);
      const after = from >= 0 ? road.slice(from).find(open) : null;
      if (after) return after;
    }
    const here = road.find((topic) => topic.id === map.here);
    if (here && open(here)) return here;
    const hereSide = side.find((topic) => topic.id === map.here);
    if (hereSide && sideOpen(hereSide)) return hereSide;
    return road.slice(road.indexOf(here) + 1).find(open) || road.find(open) || side.find(sideOpen) || null;
  }

  // The map's stages as the road draws them: every topic with its number on
  // the whole path, its score and its colour ("kind"); every stage done, the
  // one the student is in ("cur") or still ahead.
  function model(map) {
    const now = nextTopic(map);
    const road = [];
    const side = [];
    const all = [];
    const checks = [];
    let onRoad = 0;
    map.stages.forEach((stage) => {
      if (!stage.topics.length) return;
      const biome = BIOMES[road.length % BIOMES.length];
      const group = stage.side
        ? { stage, num: 0, topics: [], zone: ISLE_ZONE, tile: ISLE_TILE }
        : { stage, num: road.length + 1, topics: [], biome, zone: biome.land, tile: biome.tile };
      stage.topics.forEach((topic) => {
        // A reading theme on a bonus island: its short texts only.
        const mini = stage.side ? shortRead(topic) : null;
        const got = mini ? (topic.done || []).find((ex) => ex.id === mini) : null;
        const score = mini ? (got?.total ? Math.round((got.score / got.total) * 100) : null) : average(topic.done);
        const isNow = topic === now;
        const kind = isNow ? "now" : score != null ? (score >= GOOD ? "good" : score >= OK ? "ok" : "low") : topic.did ? "seen" : "none";
        const done = stage.side ? sideDone(topic) : topic.status === "done";
        // Its number: along the road, 1 to the last; an island counts its own from 1.
        const num = stage.side ? group.topics.length + 1 : ++onRoad;
        // Coloured once the student finished its lesson (every one seen) or
        // has a score in it, not only once all of it is done (the user's ask,
        // 2026-12-09); faded gray until then.
        const learned = !mini && (topic.lessons || []).length > 0 && topic.lessons.every((lesson) => lesson.seen);
        const lit = done || learned || score != null;
        const dot = { topic, i: all.length, num, score, kind, now: isNow, done, lit, stars: starsFor(score), group, mini };
        dot.color = isNow ? NOW_TILE : lit ? group.tile : TODO_TILE;
        group.topics.push(dot);
        all.push(dot);
      });
      group.kind = stage.topics.every((topic) => topic.status === "done")
        ? "done"
        : group.topics.some((t) => t.now || t.topic.did)
          ? "cur"
          : "later";
      // The stop at the stage's end: its summary test on all of its topics
      // ("all", english-tests.js), done once. Open from the start, even
      // before the stage's topics are done (the user's ask, 2026-12-13):
      // light blue until taken, coloured after. `ready`: every topic done.
      const test = !stage.side && (stage.tests || []).find((x) => x.kind === "all");
      if (test) {
        const got = test.done;
        const score = got?.total ? Math.round((got.score / got.total) * 100) : null;
        const check = { ci: checks.length, group, test, done: !!got, score, stars: starsFor(score), ready: group.kind === "done" };
        check.kind = score == null ? "none" : score >= GOOD ? "good" : score >= OK ? "ok" : "low";
        check.color = check.done ? group.tile : "#d6ebff";
        group.check = check;
        checks.push(check);
      }
      (stage.side ? side : road).push(group);
    });
    const sideAll = side.flatMap((g) => g.topics);
    const endDots = sideAll.filter((t) => t.group.stage.end && !t.group.stage.extra);
    const extraDots = sideAll.filter((t) => t.group.stage.extra);
    const sideDots = sideAll.filter((t) => !t.group.stage.end);
    const isleDots = VOCAB_ON_MAP ? sideDots : sideDots.filter((t) => t.mini);
    const wordDots = VOCAB_ON_MAP ? [] : sideDots.filter((t) => !t.mini);
    return { road, side: ISLES_ON_MAP ? bonusIslands(road, isleDots) : [], words: wordsGroup(road, endDots, wordDots, extraDots), all, checks, now };
  }

  // Side topics in the order BONUS gives them: a list after each road stage
  // (index `at`), then the rest in lists of up to BONUS_MAX after the last.
  function bonusLists(road, dots) {
    const byId = new Map(dots.map((t) => [t.topic.id, t]));
    const used = new Set();
    const lists = [];
    road.forEach((r, at) => {
      const list = (BONUS[r.stage.id] || []).map((id) => byId.get(id)).filter((t) => t && !used.has(t));
      list.forEach((t) => used.add(t));
      if (list.length) lists.push({ at, list });
    });
    const rest = dots.filter((t) => !used.has(t));
    for (let k = 0; k < rest.length; k += BONUS_MAX) lists.push({ at: road.length - 1, list: rest.slice(k, k + BONUS_MAX) });
    return lists;
  }

  // The window by the trophy: the reading stage's topics (END_STAGES), then
  // the vocabulary topics (VOCAB_ON_MAP false) in the path's order — each
  // part counted from 1; the road topics moved here (END_TOPICS) open the
  // vocabulary part. null when there are none.
  function wordsGroup(road, reads, dots, extra = []) {
    const vocab = [...extra, ...bonusLists(road, dots).flatMap((x) => x.list)];
    const group = { stage: { id: "words", title: END_TITLE }, num: 0, topics: [], parts: [], zone: ISLE_ZONE, tile: ISLE_TILE };
    [
      ["קריאה", reads, "book"],
      ["אוצר מילים", vocab, "chest"],
    ].forEach(([title, list, art]) => {
      if (!list.length) return;
      list.forEach((t, k) => {
        t.num = k + 1;
        t.group = group;
      });
      group.parts.push({ title, topics: list, art });
      group.topics.push(...list);
    });
    if (!group.topics.length) return null;
    if (group.parts.length === 1) group.stage.title = group.parts[0].title;
    return group;
  }

  // The side stages' topics as small bonus islands, each after the road
  // stage BONUS names it for (index `at`), its squares counted from 1.
  function bonusIslands(road, dots) {
    return bonusLists(road, dots).map(({ at, list }) => {
      const reads = list.filter((t) => t.mini).length;
      const title = !reads ? "אוצר מילים" : reads === list.length ? "קטעים קצרים" : "מילים וקטעים קצרים";
      const group = { stage: { id: `bonus-${at}`, title }, num: 0, topics: list, zone: ISLE_ZONE, tile: ISLE_TILE, at };
      list.forEach((t, k) => {
        t.num = k + 1;
        t.group = group;
      });
      return group;
    });
  }

  /* ── Around the road ── */

  // The subject: a wooden sign at the top of the map, by the road's start
  // (the user's ask, 2026-12-09) — a menu of the others when there are more.
  function subjectHtml(opts) {
    const subjects = opts.subjects || [];
    const shown = subjects.find((subject) => subject.id === opts.subject);
    if (subjects.length > 1) {
      return `<span class="pr-subj-wrap">
          <button type="button" class="pr-subj" aria-haspopup="true" aria-expanded="false" aria-label="מקצוע: ${esc(shown?.title || "")}, החלפה">${esc(shown?.title || "")}</button>
          <ul class="pr-subj-menu" hidden>
            ${subjects
              .map(
                (subject) =>
                  `<li><button type="button" class="pr-subj-pick" data-subject="${esc(subject.id)}" aria-pressed="${subject.id === opts.subject}">${esc(subject.title)}</button></li>`
              )
              .join("")}
          </ul>
        </span>`;
    }
    return shown ? `<span class="pr-subj-wrap"><span class="pr-subj is-static">${esc(shown.title)}</span></span>` : "";
  }

  // The sign at the road's start: the subject's board, and under it, on the
  // same legs, a smaller plank with the map's look (the user's ask,
  // 2026-12-09: part of the map, not a button over it).
  // So does the route's plank, "מפה מורחבת" / "מסלול מקוצר" (`route`: null
  // on a map with no short route).
  function signHtml(opts, look, route) {
    const board = subjectHtml(opts);
    const legs = (cls = "") => `<span class="pr-sign-legs${cls}" aria-hidden="true"><i></i><i></i></span>`;
    const planks = [board, routeHtml(route), lookHtml(look)].filter(Boolean);
    if (!planks.length) return "";
    return `<div class="pr-sign">${planks.join(legs(" is-mid"))}${legs()}</div>`;
  }

  // The special stage's squares (it was a button by the trophy, the user's
  // ask 2026-12-23), one a part (the user's ask, 2026-12-23: "שהקריאה יהיה
  // ריבוע נפרד והאוצר מילים יהיה ריבוע נפרד"): a treasure chest and the
  // part's name (a book on "קריאה"); each opens its own window. Placed by
  // draw(), side by side on the road in the special stage.
  function endBtnHtml(p, k, open, style = "") {
    return `<button type="button" class="pr-words-btn pr-end-btn" data-part="${k}" style="${style}" aria-haspopup="dialog" aria-expanded="${open}" aria-label="${esc(p.title)}"><span class="pr-words-chest">${p.art === "book" ? BOOK : CHEST}</span><span class="pr-end-t">${esc(p.title)}</span></button>`;
  }

  // A window a part, over the map's bottom: its title, a close button and
  // its squares (a tap on a square does what a tap on the map does).
  function wordsHtml(g) {
    return g.parts
      .map(
        (p, k) => `<div class="pr-words" data-part="${k}" role="dialog" aria-label="${esc(p.title)}" hidden>
        <div class="pr-words-head">
          <h3 class="pr-words-title"><span class="pr-words-key">${esc(p.title)}</span></h3>
          <button type="button" class="pr-words-x" aria-label="סגירה">${CLOSE}</button>
        </div>
        <div class="pr-words-dots">
          ${p.topics.map((t) => dotHtml(t, "", sideName(t))).join("")}
        </div>
      </div>`
      )
      .join("");
  }

  // The map's look (the user's ask, 2026-12-09): drawn (lands, drawings,
  // asphalt, the fox's car, islands in water, the trophy) or simple (the
  // road a plain line, a pale band per stage, no drawings). Kept on the
  // device, the same for the student's page and the teacher's file.
  const LOOK_KEY = "pleyi-map-look";
  // The look picker is hidden for now (the user's ask, 2026-12-15): every
  // map is drawn. true brings the "מצוירת" / "פשוטה" plank back.
  const LOOK_PICKER = false;
  function savedLook() {
    if (!LOOK_PICKER) return "drawn";
    try {
      return localStorage.getItem(LOOK_KEY) === "simple" ? "simple" : "drawn";
    } catch {
      return "drawn";
    }
  }
  function saveLook(look) {
    try {
      localStorage.setItem(LOOK_KEY, look);
    } catch {
      /* private mode: this visit only */
    }
  }
  function lookHtml(look) {
    if (!LOOK_PICKER) return "";
    const btn = (id, text) => `<button type="button" class="pr-look-btn" data-look="${id}" aria-pressed="${look === id}">${text}</button>`;
    return `<div class="pr-look" role="group" aria-label="סגנון המפה">${btn("drawn", "מצוירת")}${btn("simple", "פשוטה")}</div>`;
  }

  // The route (the user's ask, 2026-12-23): "מפה מורחבת" is the whole road,
  // "מסלול מקוצר" only the topics a student can't do without — SHORT, by
  // the stage's id; the rest of a stage are off the road. Kept on the
  // device, as the look; a map with none of these stages has no plank.
  const ROUTE_KEY = "pleyi-map-route";
  // false: the student's page has the short route only, no plank.
  const STUDENT_ROUTE_PICK = false;
  // Three topics a stage here too (the user's ask, 2026-12-23): each stage
  // of the short route takes its id, test and sign from `stage` (a stage of
  // the road), its topics from any stage of the road, in this order; `title`
  // renames it. The road's stages it doesn't name are off it. It ends with
  // the present and the past (the user's ask, 2026-12-23: "שזה יהיה השלב
  // האחרון"); after it, the special stage.
  const SHORT = [
    { stage: "read-letters", topics: ["letters", "phonics", "sight-words"] },
    { stage: "first-sentence", topics: ["pronouns", "tobe", "plurals"] },
    { stage: "what-i-do", topics: ["have-has", "prepositions", "verbs"] },
    // telling-time moved to the special stage's window (END_TOPICS).
    { stage: "say-and-ask", title: "שואלים ועונים", topics: ["negation", "questions"] },
    { stage: "now-and-then", topics: ["present-simple", "past-simple", "irregular-verbs"] },
  ];
  const hasShort = (map) => (map?.stages || []).some((stage) => !stage.side && SHORT.some((group) => group.stage === stage.id));
  function savedRoute() {
    try {
      return localStorage.getItem(ROUTE_KEY) === "short" ? "short" : "full";
    } catch {
      return "full";
    }
  }
  function saveRoute(route) {
    try {
      localStorage.setItem(ROUTE_KEY, route);
    } catch {
      /* private mode: this visit only */
    }
  }
  // The map with the short route's topics only. Where the student is (a
  // topic off it) moves on to the next one on it.
  function shortMap(map) {
    const road = map.stages.filter((stage) => !stage.side);
    const topicById = new Map(road.flatMap((stage) => stage.topics).map((topic) => [topic.id, topic]));
    const stages = SHORT.map((group) => {
      const stage = road.find((s) => s.id === group.stage);
      const topics = group.topics.map((id) => topicById.get(id)).filter(Boolean);
      return stage && topics.length ? { ...stage, ...(group.title ? { title: group.title } : {}), topics } : null;
    }).filter(Boolean);
    stages.push(...map.stages.filter((stage) => stage.side));
    const full = road.flatMap((stage) => stage.topics);
    const kept = new Set(stages.filter((stage) => !stage.side).flatMap((stage) => stage.topics));
    const at = full.findIndex((topic) => topic.id === map.here);
    const here = at >= 0 && !kept.has(full[at]) ? full.slice(at).find((topic) => kept.has(topic))?.id || null : map.here;
    return { ...map, stages, here };
  }
  function routeHtml(route) {
    if (!route) return "";
    const btn = (id, text) => `<button type="button" class="pr-look-btn" data-route="${id}" aria-pressed="${route === id}">${text}</button>`;
    return `<div class="pr-look pr-route" role="group" aria-label="המסלול">${btn("full", "מפה מורחבת")}${btn("short", "מסלול מקוצר")}</div>`;
  }

  // The subject's sign on top, when there's no road to hold it. The "שלב 1
  // מתוך 8 · ממוצע 80%" line was removed (the user's ask, 2026-12-09).
  function headHtml(m, opts) {
    const chip = m.road.length ? "" : subjectHtml(opts);
    if (!chip) return "";
    return `
      <div class="pr-head">
        ${chip}
      </div>`;
  }

  function dotLabel(t) {
    const [name, en] = titleParts(t.topic.title);
    const state = t.now ? "כאן עכשיו" : t.done ? "הושלם" : t.lit ? "בדרך" : "עוד לא הושלם";
    return `נושא ${t.num}: ${name}${en ? ` ${en}` : ""} — ${state}, ${t.stars === 1 ? "כוכב אחד" : `${t.stars} כוכבים`} מתוך 3`;
  }

  // A topic's square: its number on a tab over its top, its name and its
  // stars. `name` stands in for the topic's own (the side stages drop the
  // stage's word in front).
  function dotHtml(t, style = "", name = titleParts(t.topic.title)[0]) {
    const state = t.now ? "is-now" : t.lit ? "is-done" : "is-todo";
    const tilt = t.i % 2 ? "-2.5deg" : "2.5deg";
    return `<button type="button" class="pr-dot ${state}" data-i="${t.i}" style="--pr-tile:${t.color};--pr-tilt:${tilt};${style}" aria-label="${esc(dotLabel(t))}">
        <span class="pr-dot-num" aria-hidden="true">${t.num}</span>
        <span class="pr-dot-name" dir="auto">${esc(name)}</span>
        ${starsHtml(t.stars)}
      </button>`;
  }

  // A stage's stop: a board across the road, a finish strip on top,
  // "מבחן מסכם N" (numbered along the road, the user's ask 2026-12-23) and
  // its stars once taken.
  function checkHtml(c, style) {
    const state = c.done ? "is-done" : "is-ready";
    const label = `מבחן מסכם ${c.ci + 1}, של שלב ${c.group.num}: ${c.group.stage.title} — ${
      c.done ? `${c.score ?? 0}%, ${c.stars === 1 ? "כוכב אחד" : `${c.stars} כוכבים`} מתוך 3` : "עוד לא נעשה"
    }`;
    return `<button type="button" class="pr-check ${state}" data-c="${c.ci}" style="--pr-tile:${c.color};${style}" aria-label="${esc(label)}">
        <span class="pr-check-t">מבחן<br />מסכם ${c.ci + 1}</span>
        ${c.done ? starsHtml(c.stars) : ""}
      </button>`;
  }

  // A stage's name on a wooden sign as the subject's, dressed for its land
  // (the user's ask, 2026-12-16; it was a dark road sign): "שלב N" and its
  // name, a check once every topic in it is done.
  function stageHtml(g, top = 0, side = 38) {
    const inner = `<span class="pr-stage-n">שלב ${g.num}</span><span class="pr-stage-t">${esc(g.stage.title)}</span>${
      g.kind === "done" ? `<span class="pr-stage-ok">${CHECK}</span>` : ""
    }`;
    return woodSign(`pr-stage is-${g.kind} is-${g.biome.id}`, g.biome.sign, SIGN_ART[g.biome.id], inner, `top:${top}px;right:${side}px;max-width:calc(100% - ${2 * side}px);`);
  }

  // The special stage at the road's end (the user's ask, 2026-12-23: the
  // "קריאה ואוצר מילים" button "בתור שלב מיוחד בסוף"): a land of the
  // treasure islands' gray stone (no water ring: the road runs along the
  // map's sides), palms and rocks, their rope-and-coins sign "שלב מיוחד";
  // its chest square on the road opens the window, as the button by the
  // trophy did.
  const SPECIAL = { id: "isle", land: ISLE_ZONE, tile: ISLE_TILE, sign: ISLE_SIGN, deco: ISLE_DECO };
  function specialHtml(title, top = 0, side = 38) {
    const inner = `<span class="pr-stage-n">שלב מיוחד</span><span class="pr-stage-t">${esc(title)}</span>`;
    return woodSign("pr-stage is-special is-isle", ISLE_SIGN, SIGN_ART.isle, inner, `top:${top}px;right:${side}px;max-width:calc(100% - ${2 * side}px);`);
  }

  // A side topic's name, without the stage's word in front; a reading theme
  // keeps it, beside the vocabulary ("קריאה: חיות" by "בעלי חיים").
  function sideName(t) {
    const name = titleParts(t.topic.title)[0];
    return t.mini ? name : name.replace(/^[^:]+:\s+/, "");
  }

  // An island's sign, as a stage's: wooden, rope round its ends, "בונוס"
  // and its name (its chest is beside it).
  function isleHeadHtml(g, style = "") {
    return `<div class="pr-isle-head" style="${style}">${woodSign("pr-isle-t", ISLE_SIGN, SIGN_ART.isle, `<span class="pr-isle-n">בונוס</span><span>${esc(g.stage.title)}</span>`)}</div>`;
  }

  // A treasure chest on every side island: not a must, but treasure. Drawn
  // as the lands' drawings (DECO): no ink, a light side and a shade side, a
  // soft shadow on the sand.
  const CHEST = `<svg class="pr-chest-svg" viewBox="0 0 60 52" aria-hidden="true" focusable="false">
      <ellipse cx="30" cy="48.6" rx="25" ry="2.8" fill="#000" opacity=".13"/>
      <path d="M8 28v-6q0-10 22-10t22 10v6z" fill="#c98a4b"/>
      <path d="M8 26h44v19a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="#a8693a"/>
      <path d="M8 26h44v3H8z" fill="#000" opacity=".2"/>
      <path d="M12.5 21.5q1.5-6.5 13-7.6" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>
      <path d="M15 13.6h4.4V48H15zM41 13.6h4.4V48H41z" fill="#ffc93c"/>
      <path d="M15 13.6h1.4V48H15zM41 13.6h1.4V48H41z" fill="#fff" opacity=".45"/>
      <rect x="25" y="22" width="10" height="12.5" rx="2" fill="#ffc93c"/>
      <path d="M26.2 23.4h3v9.6h-3z" fill="#fff" opacity=".4"/>
      <circle cx="30" cy="27.4" r="1.9" fill="#6b4a1e"/><path d="M29.1 28.4h1.8l.5 3.4h-2.8z" fill="#6b4a1e"/>
      <path d="M38 12.4Q47 12.8 52 22v23a3 3 0 0 1-3 3H38z" fill="#000" opacity=".16"/>
      <path d="M45 3l1.7 4.6L51.3 9.3l-4.6 1.7L45 15.6l-1.7-4.6L38.7 9.3l4.6-1.7z" fill="#ffb800"/>
      <path d="M45 3l1.7 4.6L51.3 9.3H45z" fill="#fff" opacity=".5"/>
      <path d="M11.5 7l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1z" fill="#ffb800"/>
    </svg>`;

  // An open book, the special stage's "קריאה" square's (the user's ask,
  // 2026-12-23; the chest stays on "אוצר מילים"): drawn as the chest, its
  // sparkles too — a red cover, cream pages with lines, a yellow ribbon.
  const BOOK = `<svg class="pr-chest-svg" viewBox="0 0 60 52" aria-hidden="true" focusable="false">
      <ellipse cx="30" cy="48.6" rx="25" ry="2.8" fill="#000" opacity=".13"/>
      <path d="M3.5 19.5Q17 15.5 30 20.5Q43 15.5 56.5 19.5V45.5Q43 41.5 30 47Q17 41.5 3.5 45.5z" fill="#e2574c"/>
      <path d="M30 20.5Q43 15.5 56.5 19.5V45.5Q43 41.5 30 47z" fill="#000" opacity=".16"/>
      <path d="M5.5 21v23.5" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>
      <path d="M7 15Q18.5 11 29.4 16.5V44Q18.5 39 7 42.5z" fill="#fff8e6"/>
      <path d="M53 15Q41.5 11 30.6 16.5V44Q41.5 39 53 42.5z" fill="#fff8e6"/>
      <path d="M53 15Q41.5 11 30.6 16.5V44Q41.5 39 53 42.5z" fill="#000" opacity=".08"/>
      <path d="M26 15.2Q28 15.8 29.4 16.5V44Q28 43.2 26 42.4z" fill="#000" opacity=".07"/>
      <path d="M11 20.5Q18 18.4 25.5 21.5M11 26Q18 23.9 25.5 27M11 31.5Q18 29.4 25.5 32.5M11 37Q18 34.9 22 36.6" fill="none" stroke="#d2c6a9" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M49 20.5Q42 18.4 34.5 21.5M49 26Q42 23.9 34.5 27M49 31.5Q42 29.4 34.5 32.5M49 37Q42 34.9 38 36.6" fill="none" stroke="#c4b89c" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M34 41.6h3.6v8.4l-1.8-1.7-1.8 1.7z" fill="#ffc93c"/>
      <path d="M34 41.6h1.2v8.4H34z" fill="#fff" opacity=".45"/>
      <path d="M48 1l1.5 4L53.5 6.5l-4 1.5L48 12l-1.5-4L42.5 6.5l4-1.5z" fill="#ffb800"/>
      <path d="M48 1l1.5 4L53.5 6.5H48z" fill="#fff" opacity=".5"/>
      <path d="M11.5 3l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1z" fill="#ffb800"/>
    </svg>`;

  // The side stages with no road to sit by: their topics as loose squares.
  function sideHtml(m) {
    return [...m.side, ...(m.words ? [m.words] : [])]
      .map(
        (g) => `
      <section class="pr-side" style="background:${g.zone}">
        <h3 class="pr-side-title">בונוס: ${esc(g.stage.title)}</h3>
        <div class="pr-side-dots">
          ${g.topics.map((t) => dotHtml(t, "", sideName(t))).join("")}
        </div>
      </section>`
      )
      .join("");
  }

  // A name too long for two lines in its square gets a smaller font, on
  // three.
  function fitNames(scope) {
    scope.querySelectorAll(".pr-dot-name").forEach((el) => {
      el.classList.remove("is-long");
      if (el.scrollHeight > el.clientHeight + 1) el.classList.add("is-long");
    });
  }

  /* ── The lands ──
     Every stage is a land of its own (the user's ask, 2026-12-09: divided,
     no box around the map): a round-cornered blob with a gently uneven ink
     edge and a hard shadow; the road runs from one to the next. A side
     stage is a sand island in a ring of water. The drawings go where
     nothing else is: `blocks` are the boxes taken ([x0, y0, x1, y1]). */

  // A point on a round-cornered box's edge, `s` along it clockwise from its
  // top's left end, with the edge's outward normal.
  function onRoundRect(x0, y0, x1, y1, r, s) {
    const w = x1 - x0 - 2 * r;
    const h = y1 - y0 - 2 * r;
    const a = (Math.PI * r) / 2;
    const arc = (cx, cy, from, t) => {
      const ang = from + (t / a) * (Math.PI / 2);
      return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, Math.cos(ang), Math.sin(ang)];
    };
    if (s < w) return [x0 + r + s, y0, 0, -1];
    s -= w;
    if (s < a) return arc(x1 - r, y0 + r, -Math.PI / 2, s);
    s -= a;
    if (s < h) return [x1, y0 + r + s, 1, 0];
    s -= h;
    if (s < a) return arc(x1 - r, y1 - r, 0, s);
    s -= a;
    if (s < w) return [x1 - r - s, y1, 0, 1];
    s -= w;
    if (s < a) return arc(x0 + r, y1 - r, Math.PI / 2, s);
    s -= a;
    if (s < h) return [x0, y1 - r - s, -1, 0];
    s -= h;
    return arc(x0 + r, y0 + r, Math.PI, Math.min(s, a));
  }

  // A blob's own unevenness: where its edge goes out and in.
  function blobShape(rnd) {
    return { ph1: rnd() * 6.283, ph2: rnd() * 6.283, turns1: 2 + Math.floor(rnd() * 3), turns2: 6 + Math.floor(rnd() * 4) };
  }

  // A blob: a round-cornered box with its edge pushed out and in a little
  // (by up to `wob`, as `shape` says), as one smooth closed path.
  function blobPath(x0, y0, x1, y1, r, wob, shape) {
    r = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2);
    const per = 2 * (x1 - x0 + y1 - y0 - 4 * r) + 2 * Math.PI * r;
    const n = Math.max(14, Math.round(per / 28));
    const { ph1, ph2, turns1, turns2 } = shape;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const [px, py, nx, ny] = onRoundRect(x0, y0, x1, y1, r, (i / n) * per);
      const off = wob * (0.6 * Math.sin((i / n) * 6.283 * turns1 + ph1) + 0.4 * Math.sin((i / n) * 6.283 * turns2 + ph2));
      pts.push([px + nx * off, py + ny * off]);
    }
    const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    let d = `M${f(pts[0])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      d += ` C${f([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${f([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${f(p2)}`;
    }
    return `${d}Z`;
  }

  // An island's water (the user's ask, 2026-12-09: like real water, and
  // moving a little, as waves): deep blue at its edge, lighter and turquoise
  // toward the sand (soft, blurred), no surf line round the beach (the
  // user's ask, 2026-12-11), two broken wave lines washing in to the sand, glints on the deep
  // water. An svg of its own under the lands' one, so only it repaints as it
  // moves. `edge`: the water's edge's unevenness; `shape`: the sand's (the
  // surf and the waves follow the beach).
  function seaHtml(sh, edge, shape, R, WOB, big) {
    const SEA = seaWidth(big);
    const M = SEA + WOB + 4; // the svg's room round the sand
    const box = { x: sh.x0 - M, y: sh.y0 - M, w: sh.x1 - sh.x0 + 2 * M, h: sh.y1 - sh.y0 + 2 * M };
    const vb = `${box.x} ${box.y} ${box.w} ${box.h}`;
    const id = `pr-sea${++uids}`;
    // A line round the sand, `o` out from it.
    const ring = (o, s = shape) => blobPath(sh.x0 - o, sh.y0 - o, sh.x1 + o, sh.y1 + o, R + o, WOB, s);
    const outer = ring(SEA, edge);
    // A wave starts near the water's edge and shrinks in to the beach.
    const out = SEA - 3;
    const inn = 4;
    const sw = sh.x1 - sh.x0;
    const shh = sh.y1 - sh.y0;
    const wash = `--sx:${((sw + 2 * inn) / (sw + 2 * out)).toFixed(4)};--sy:${((shh + 2 * inn) / (shh + 2 * out)).toFixed(4)}`;
    // Glints: little wave marks along the deep water, here and there.
    const rnd = seeded(sh.seed + 17);
    const go = SEA * 0.62;
    const gx0 = sh.x0 - go;
    const gy0 = sh.y0 - go;
    const gx1 = sh.x1 + go;
    const gy1 = sh.y1 + go;
    const gr = Math.min(R + go, (gx1 - gx0) / 2, (gy1 - gy0) / 2);
    const per = 2 * (gx1 - gx0 + gy1 - gy0 - 4 * gr) + 2 * Math.PI * gr;
    const count = Math.max(6, Math.round(per / (big ? 80 : 64)));
    let glints = "";
    for (let i = 0; i < count; i++) {
      if (rnd() < 0.2) continue;
      const [x, y] = onRoundRect(gx0, gy0, gx1, gy1, gr, ((i + 0.2 + rnd() * 0.6) / count) * per);
      const half = big ? 5.5 : 4.5;
      glints += `<path class="pr-sea-glint" d="M${(x - half).toFixed(1)} ${y.toFixed(1)}q${half / 2} -2.4 ${half} 0t${half} 0" style="animation-delay:-${(rnd() * 4).toFixed(1)}s"/>`;
    }
    return `<svg class="pr-sea" style="left:${box.x}px;top:${box.y}px" width="${box.w}" height="${box.h}" viewBox="${vb}" aria-hidden="true">
        <defs>
          <clipPath id="${id}-in"><path d="${outer}"/></clipPath>
          <filter id="${id}-soft" filterUnits="userSpaceOnUse" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}"><feGaussianBlur stdDeviation="${big ? 4 : 3}"/></filter>
        </defs>
        <path d="${outer}" fill="${ISLE_SEA.deep}"/>
        <g clip-path="url(#${id}-in)">
          <g filter="url(#${id}-soft)">
            <path d="${ring(SEA * 0.5)}" fill="${ISLE_SEA.mid}"/>
            <path d="${ring(3)}" fill="${ISLE_SEA.shallow}"/>
          </g>
          ${glints}
          <path class="pr-sea-wave" d="${ring(out)}" style="${wash}"/>
          <path class="pr-sea-wave is-late" d="${ring(out)}" style="${wash}"/>
        </g>
        <path d="${outer}" fill="none" stroke="${ISLE_SEA.rim}" stroke-width="1.5"/>
      </svg>`;
  }

  // shapes: [{ x0, y0, x1, y1, fill, seed, water }] — the lands and islands;
  // areas: [{ x0, y0, x1, y1, kinds, seed }] — where drawings may go.
  function landHtml(W, H, shapes, areas, blocks, big) {
    const C = 6; // the grid that keeps the free room
    const cols = Math.ceil(W / C);
    const lines = Math.ceil(H / C);
    const grid = new Uint8Array(cols * lines).fill(1);
    // Every cell of a box through `fn`; false from it stops (and answers false).
    function cells(x0, y0, x1, y1, fn) {
      const c0 = Math.max(0, Math.floor(x0 / C));
      const c1 = Math.min(cols - 1, Math.floor(x1 / C));
      const r0 = Math.max(0, Math.floor(y0 / C));
      const r1 = Math.min(lines - 1, Math.floor(y1 / C));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (fn(r * cols + c) === false) return false;
      return true;
    }
    const set = (v) => (x0, y0, x1, y1) => cells(x0, y0, x1, y1, (i) => void (grid[i] = v));
    areas.forEach((a) => set(0)(a.x0, a.y0, a.x1, a.y1));
    blocks.forEach((b) => set(1)(...b));
    const isFree = (x0, y0, x1, y1) => cells(x0, y0, x1, y1, (i) => !grid[i]);

    const R = big ? 46 : 32; // the lands' corners
    const WOB = big ? 5 : 3.5;
    const SHADOW = big ? "5 6" : "4 5";
    let ground = "";
    let sea = "";
    shapes.forEach((sh) => {
      const rnd = seeded(sh.seed);
      // An island: its water's edge first (uneven its own way), then the sand.
      const edge = sh.water ? blobShape(rnd) : null;
      const shape = blobShape(rnd);
      if (sh.water) sea += seaHtml(sh, edge, shape, R, WOB, big);
      const d = blobPath(sh.x0, sh.y0, sh.x1, sh.y1, R, WOB, shape);
      ground += `<path d="${d}" transform="translate(${SHADOW})"/><path d="${d}" fill="${sh.fill}" stroke="#000" stroke-width="3"/>`;
    });

    // A drawing's size (bigger at the user's ask, 2026-12-09) and the step
    // of the search for room (as dense as before, so as many fit); where a
    // big one doesn't fit, a smaller one tries.
    const D = big ? 64 : 42;
    const S = big ? 70 : 46;
    const SMALLER = [0.8, 0.66];
    // Every corner of a drawing's box well inside its land's round-cornered
    // edge (past the edge's wobble and ink), so none is cut at a corner.
    const KEEP = WOB + 5;
    const inLand = ([x0, y0, x1, y1], px, py) => {
      const r = Math.min(R, (x1 - x0) / 2, (y1 - y0) / 2);
      const cx = Math.min(Math.max(px, x0 + r), x1 - r);
      const cy = Math.min(Math.max(py, y0 + r), y1 - r);
      return Math.hypot(px - cx, py - cy) <= r - KEEP;
    };
    const fits = (edge, x, y, s) => !edge || (inLand(edge, x, y) && inLand(edge, x + s, y) && inLand(edge, x, y + s) && inLand(edge, x + s, y + s));
    let art = "";
    let moving = "";
    const put = (area, rnd, dx, dy, size) => {
      set(1)(dx - 3, dy - 3, dx + size + 3, dy + size + 3);
      const [kind, color] = area.kinds[Math.floor(rnd() * area.kinds.length)];
      // About half of the drawings that can move do, each at its own
      // moment (from its place, so the seeded layout stays as it was).
      const h = hash(dx, dy);
      if (MOVES[kind] && h < 0.5) {
        moving += `<span class="pr-deco is-${MOVES[kind]}" style="left:${dx.toFixed(1)}px;top:${dy.toFixed(1)}px;width:${size}px;height:${size}px;--dl:-${(hash(dy, dx) * 6).toFixed(2)}s"><svg viewBox="0 0 40 40">${DECO[kind](color)}</svg></span>`;
      } else {
        art += `<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${(size / 40).toFixed(3)})">${DECO[kind](color)}</g>`;
      }
    };
    areas.forEach((area) => {
      const rnd = seeded(area.seed);
      const placed = [];
      for (let y = area.y0; y + D * 0.5 <= area.y1; y += S) {
        for (let x = area.x0; x + D * 0.5 <= area.x1; x += S) {
          if (rnd() < 0.3) continue;
          for (let tries = 0; tries <= SMALLER.length; tries++) {
            const size = Math.round(D * (tries ? SMALLER[tries - 1] : 0.85 + rnd() * 0.3));
            const dx = x + rnd() * Math.max(0, S - size);
            const dy = y + rnd() * Math.max(0, S - size);
            if (!fits(area.edge, dx, dy, size) || !isFree(dx - 3, dy - 3, dx + size + 3, dy + size + 3)) continue;
            put(area, rnd, dx, dy, size);
            placed.push([dx + size / 2, dy + size / 2]);
            break;
          }
        }
      }
      // Then the pockets the grid missed (the user's ask, 2026-12-15: parts
      // of the map had too few drawings): a fine scan, one drawing in every
      // free pocket with no drawing near it, so the density stays as is.
      // Each try starts at a grid cell's edge (+3, the room kept around a
      // drawing), so a pocket just big enough is not missed by a few px.
      const NEAR = S * 0.95;
      const MIN = D * SMALLER[SMALLER.length - 1];
      const from = (v) => Math.floor(v / C) * C + 3;
      for (let y = from(area.y0); y + MIN <= area.y1; y += C) {
        for (let x = from(area.x0); x + MIN <= area.x1; x += C) {
          for (const k of [0.9, ...SMALLER]) {
            const size = Math.round(D * k);
            const cx = x + size / 2;
            const cy = y + size / 2;
            if (placed.some(([px, py]) => Math.hypot(px - cx, py - cy) < NEAR)) break;
            if (!fits(area.edge, x, y, size) || !isFree(x - 3, y - 3, x + size + 3, y + size + 3)) continue;
            put(area, rnd, x, y, size);
            placed.push([cx, cy]);
            break;
          }
        }
      }
    });
    // The islands' water under the lands (an svg each, before the lands' one).
    // The moving ones: html boxes over the lands (a transform there costs no
    // repaint of the whole map), under the road.
    return `${sea}<svg class="pr-land" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${ground}${art}</svg>${moving}`;
  }

  // A colour `k` of the way to white.
  function paler(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (v) => Math.round(v + (255 - v) * k);
    return `rgb(${mix(n >> 16)} ${mix((n >> 8) & 255)} ${mix(n & 255)})`;
  }

  // The simple look's ground: a pale round-cornered band per stage, no edge;
  // an island a pale sand box with a dashed edge (not a must). No drawings.
  function plainLandHtml(W, H, shapes, big) {
    const R = big ? 26 : 18;
    const ground = shapes
      .map((sh) => {
        const attrs = `x="${sh.x0}" y="${sh.y0}" width="${sh.x1 - sh.x0}" height="${sh.y1 - sh.y0}" rx="${R}"`;
        return sh.water
          ? `<rect ${attrs} fill="${paler(sh.fill, 0.45)}" stroke="#97a1a6" stroke-width="2.5" stroke-dasharray="9 7"/>`
          : `<rect ${attrs} fill="${paler(sh.fill, 0.55)}"/>`;
      })
      .join("");
    return `<svg class="pr-land" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${ground}</svg>`;
  }

  // The road-safety site's asphalt and its worn paint (road-traffic.js
  // `asphalt` and `street`), drawn once as tiles: patches, grit and a few
  // cracks; the paint's wear as a mask (dark specks hide it).
  let TEX = null;
  function textures() {
    if (TEX) return TEX;
    const rand = (a, b) => a + Math.random() * (b - a);
    const K = 2;
    const S = 160;
    const tile = document.createElement("canvas");
    tile.width = tile.height = S * K;
    const ctx = tile.getContext("2d");
    ctx.scale(K, K);
    ctx.fillStyle = "#2a2c30";
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      ctx.ellipse(rand(0, S), rand(0, S), rand(6, 22), rand(3, 9), rand(0, Math.PI), 0, Math.PI * 2);
      ctx.fillStyle = Math.random() < 0.5 ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.1)";
      ctx.fill();
    }
    for (let i = 0; i < (S * S) / 5; i++) {
      const r = rand(0.25, 0.9);
      ctx.fillStyle = Math.random() < 0.55 ? `rgba(150, 156, 166, ${rand(0.25, 0.6).toFixed(2)})` : `rgba(0, 0, 0, ${rand(0.3, 0.6).toFixed(2)})`;
      ctx.fillRect(rand(0, S), rand(0, S), r, r);
    }
    ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
    ctx.lineWidth = 0.6;
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      let x = rand(0, S);
      let y = rand(4, S - 4);
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let j = 0; j < 4; j++) {
        x += rand(3, 8) * (Math.random() < 0.5 ? -1 : 1);
        y += rand(-4, 4);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const WS = 48;
    const wear = document.createElement("canvas");
    wear.width = wear.height = WS * K;
    const wc = wear.getContext("2d");
    wc.scale(K, K);
    wc.fillStyle = "#fff";
    wc.fillRect(0, 0, WS, WS);
    for (let i = 0; i < (WS * WS) / 7; i++) {
      const r = rand(0.3, 1);
      wc.fillStyle = `rgba(0, 0, 0, ${rand(0.35, 0.8).toFixed(2)})`;
      wc.fillRect(rand(0, WS), rand(0, WS), r, r);
    }
    TEX = { asphalt: tile.toDataURL(), S, wear: wear.toDataURL(), WS };
    return TEX;
  }
  let uids = 0;

  /* ── The road ── */

  // The map, drawn again from the start when its route is switched.
  function mount(host, map, opts = {}) {
    let cur = null;
    const again = (focus) => {
      cur?.destroy();
      cur = mountOne(host, map, opts, again);
      if (focus) host.querySelector(`[data-route="${focus}"]`)?.focus({ preventScroll: true });
    };
    again();
    return {
      destroy() {
        cur?.destroy();
      },
    };
  }

  function mountOne(host, map, opts, remount) {
    const teacher = opts.who === "teacher";
    const words = WORDS[teacher ? "teacher" : "student"];
    const base = offRoad(map);
    // The student sees the short route only, no plank to pick (the user's
    // ask, 2026-12-23: "בינתיים"); STUDENT_ROUTE_PICK = true brings it back.
    const shortOnly = !teacher && !STUDENT_ROUTE_PICK && hasShort(base);
    const route = shortOnly ? "short" : hasShort(base) ? savedRoute() : null;
    const m = model(route === "short" ? shortMap(base) : base);
    // The square whose menu is open: { i } a topic, { c } a stage's stop.
    const state = { w: 0, open: null, look: savedLook() };
    host.innerHTML = `
      <div class="pr${state.look === "simple" ? " is-simple" : ""}" dir="rtl">
        ${headHtml(m, opts)}
        ${m.road.length ? `<div class="pr-map"></div>` : sideHtml(m)}
        ${m.road.length && m.words ? wordsHtml(m.words) : ""}
        <div class="pr-pop" role="dialog" hidden></div>
      </div>`;
    const root = host.querySelector(".pr");
    const mapEl = root.querySelector(".pr-map");
    const pop = root.querySelector(".pr-pop");
    const wordsEls = [...root.querySelectorAll(".pr-words")];
    const wordsOpen = () => wordsEls.find((el) => !el.hidden) || null;

    // The special stage's windows, one a square: opened by its square
    // (`part`, its index; another open one closes), closed by its X, Escape
    // or a tap on the map outside it.
    function setWords(open, refocus, part = 0) {
      const el = open ? wordsEls[part] : wordsOpen();
      if (!el || el.hidden !== open) return;
      wordsEls.forEach((w) => (w.hidden = !open || w !== el));
      root.querySelectorAll(".pr-words-btn").forEach((b) => b.setAttribute("aria-expanded", String(open && b.dataset.part === el.dataset.part)));
      if (open) {
        fitNames(el);
        el.querySelector(".pr-words-x")?.focus({ preventScroll: true });
        const at = el.getBoundingClientRect();
        if (at.top < 0 || at.top > innerHeight - 120) el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (refocus) root.querySelector(`.pr-words-btn[data-part="${el.dataset.part}"]`)?.focus();
    }

    // The rider in place of the car: `rider` given (null = the outfit
    // everyone starts with) and the 3D files on the page. If he can't be
    // drawn (no WebGL), the car comes back.
    const R = window.PleyiRider;
    let riderOk = opts.rider !== undefined && !!R?.still && !!window.PleyiModel;
    // An uploaded character picked in "הדמות שלי" (the rider's `pick`, a
    // student-level.js LEVELS row) rides as his still picture (2026-12-16).
    const pickedLv = opts.rider?.pick ? window.PleyiLevel?.LEVELS.find((lv) => lv.id === opts.rider.pick && lv.art) : null;
    let riderPic = !riderOk ? null : pickedLv ? { src: pickedLv.art } : R.stillNow(opts.rider);
    let riderJob = null;
    function loadRider() {
      if (riderJob || pickedLv) return;
      riderJob = R.still(opts.rider).then(
        (pic) => {
          riderPic = pic;
          const img = mapEl?.querySelector(".pr-rider-img");
          if (img) img.src = pic.src;
        },
        () => {
          riderOk = false;
          state.w = 0;
          draw();
        }
      );
    }

    function draw() {
      if (!mapEl) return;
      const W = Math.round(mapEl.clientWidth);
      if (!W || W === state.w) return;
      state.w = W;
      const big = W >= 640;
      root.classList.toggle("is-big", big);
      // The simple look: no drawings, no car for the fox (the "now" square's
      // ring shows where the student is).
      const simple = state.look === "simple";

      const RW = big ? 46 : 32; // the road's width (bigger, user's ask 2026-12-23)
      const L = big ? 54 : 36; // its middle's distance from the map's sides
      const R = big ? 54 : 38; // its turns
      const SIDE = L + RW / 2 + 10; // the stage names, clear of the road
      // The lands: from X0 to X1 (room on the right for their shadow), GAP
      // between two.
      const X0 = 2;
      const X1 = W - 6;
      const GAP = big ? 44 : 30;
      // An island: away from the road by IGAP (its trail and water), its
      // sign and squares PAD inside its edge, its chest beside the sign.
      const IGAP = big ? 96 : 60;
      const PAD = big ? 18 : 12;
      const ISLE_W = W - L - IGAP - 26;
      const CHEST_W = simple ? 0 : big ? 64 : 46;
      const CHEST_H = Math.round((CHEST_W * 52) / 60);
      const ISLE_AIR = big ? 34 : 28; // between an island and the lands
      // The subject's sign and the stage names first, alone, to know how
      // tall each one comes out.
      const sign = signHtml(opts, state.look, shortOnly ? null : route);
      const special = m.words && wordsEls.length ? { stage: { title: m.words.stage.title }, biome: SPECIAL, special: true } : null;
      mapEl.innerHTML =
        sign +
        m.road.map((g) => stageHtml(g, 0, SIDE)).join("") +
        (special ? specialHtml(special.stage.title, 0, SIDE) : "") +
        m.side.map((g) => isleHeadHtml(g, `position:absolute;top:0;width:${ISLE_W - 2 * PAD - 5 - (CHEST_W ? CHEST_W + 8 : 0)}px;visibility:hidden`)).join("");
      const signH = mapEl.querySelector(".pr-sign")?.offsetHeight || 0;
      const nameH = [...mapEl.querySelectorAll(".pr-stage")].map((el) => el.offsetHeight);
      const isleH = [...mapEl.querySelectorAll(".pr-isle-head")].map((el) => el.offsetHeight);

      const DOT = big ? 58 : 40; // half a square (bigger, user's ask 2026-12-23)
      // The fox drives on the road in a slot of its own, just before the
      // square the student is on.
      const rider = riderOk && !simple;
      const CAR_W = rider ? (big ? 100 : 70) : big ? 104 : 72;
      const CAR_H = Math.round(CAR_W * (rider ? RIDER_RATIO : CAR_RATIO));
      const CAR_FOOT = rider ? 1 : CAR_BOTTOM; // its wheels' bottom, in parts of its height
      const CAR_FEET = Math.round(RW * 0.3); // its wheels, under the road's middle line
      const CAR_RISE = CAR_H * CAR_FOOT - CAR_FEET; // the fox's ears, over the road's line
      const NOW = DOT;
      // A stage's stop: a square, a little bigger than a topic's (the user's
      // ask, 2026-12-23: "ריבוע ולא מלבן").
      const CW = big ? 128 : 92;
      const CH = CW;
      const xMin = L + RW / 2 + 6 + DOT;
      const xMax = W - xMin;
      const perRow = Math.max(2, Math.min(8, Math.floor((xMax - xMin) / (2 * DOT + (big ? 24 : 8))) + 1));
      // An island's wheel tracks: two ruts, TW wide in all, TG between them;
      // WAVE: how far their line bends off the straight one.
      const TW = big ? 30 : 22;
      const TG = big ? 12 : 9;
      const WAVE = big ? 6 : 4.5;

      // The tracks on an island: from its beach on the trail's side along
      // every row of squares, round at a row's end to the next one, to the
      // last square; and the boxes they take (no drawings on them). Not
      // ruler-straight (the user's ask, 2026-12-11): their line bends gently,
      // as a car's on sand; two ruts along it with a tyre's slanted tread
      // in them, and the sand they pushed up, lighter, along their outsides.
      function isleTrack(rows, start, minX, maxX, seed) {
        const half = TW / 2;
        const TR = big ? 26 : 18; // the turns
        const first = rows[0];
        // The straight line, as points ~2px apart.
        const pts = [[start, first.cy]];
        const put = (x, y) => {
          const [px, py] = pts[pts.length - 1];
          if (Math.hypot(x - px, y - py) > 0.01) pts.push([x, y]);
        };
        const line = (x, y) => {
          const [x0, y0] = pts[pts.length - 1];
          const n = Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / 2));
          for (let i = 1; i <= n; i++) put(x0 + ((x - x0) * i) / n, y0 + ((y - y0) * i) / n);
        };
        const turn = (cx, cy, x, y) => {
          const [x0, y0] = pts[pts.length - 1];
          for (let i = 1; i <= 14; i++) {
            const t = i / 14;
            const u = 1 - t;
            put(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y);
          }
        };
        const room = half + WAVE;
        const boxes = [[Math.min(start, first.lo), first.cy - room, Math.max(start, first.hi), first.cy + room]];
        rows.forEach((row, i) => {
          const next = rows[i + 1];
          if (!next) {
            line(row.end, row.cy);
            return;
          }
          const out = row.dir > 0 ? Math.min(Math.max(row.hi, next.hi) + DOT + 12, maxX - room) : Math.max(Math.min(row.lo, next.lo) - DOT - 12, minX + room);
          const r = Math.min(TR, (next.cy - row.cy) / 2);
          line(out - row.dir * r, row.cy);
          turn(out, row.cy, out, row.cy + r);
          line(out, next.cy - r);
          turn(out, next.cy, out - row.dir * r, next.cy);
          boxes.push([out - room, row.cy, out + room, next.cy], [Math.min(out, next.lo), next.cy - room, Math.max(out, next.hi), next.cy + room]);
        });
        // Every STEP px along it, a little off the line: two slow waves.
        const cum = [0];
        for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const total = cum[cum.length - 1] || 1;
        const STEP = 3;
        const count = Math.max(2, Math.round(total / STEP));
        const rnd = seeded(seed);
        const l1 = (big ? 150 : 115) * (0.85 + rnd() * 0.3);
        const l2 = l1 * 0.38;
        const p1 = rnd() * 6.283;
        const p2 = rnd() * 6.283;
        const base = [];
        for (let k = 0, j = 1; k <= count; k++) {
          const s = (k / count) * total;
          while (j < pts.length - 1 && cum[j] < s) j++;
          const f = cum[j] > cum[j - 1] ? (s - cum[j - 1]) / (cum[j] - cum[j - 1]) : 0;
          const [ax, ay] = pts[j - 1];
          const [bx, by] = pts[j];
          base.push({ s, x: ax + (bx - ax) * f, y: ay + (by - ay) * f });
        }
        // A point's normal (left of the way it goes) on a list of points.
        const normal = (list, k) => {
          const a = list[Math.max(0, k - 1)];
          const b = list[Math.min(list.length - 1, k + 1)];
          const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          return [-(b.y - a.y) / len, (b.x - a.x) / len, (b.x - a.x) / len, (b.y - a.y) / len];
        };
        // From its very start on the beach the bend comes in softly.
        const mid = base.map((p, k) => {
          const [nx, ny] = normal(base, k);
          const w = WAVE * Math.min(1, p.s / 40) * (0.65 * Math.sin((6.283 * p.s) / l1 + p1) + 0.35 * Math.sin((6.283 * p.s) / l2 + p2));
          return { s: p.s, x: p.x + nx * w, y: p.y + ny * w };
        });
        const RUT = (TW - TG) / 2; // a rut's width
        const off = (TG + RUT) / 2; // a rut's middle, off the line
        const fmt = (list) => `M ${list.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")}`;
        const ruts = [];
        const berms = [];
        let tread = "";
        const TS = big ? 7 : 6; // the tread's marks, apart
        const h = RUT / 2 - 0.4;
        [1, -1].forEach((side, si) => {
          // each rut sways a hair on its own, as a tyre does
          const q = rnd() * 6.283;
          const rut = [];
          const berm = [];
          mid.forEach((p, k) => {
            const [nx, ny, tx, ty] = normal(mid, k);
            const o = side * (off + 0.6 * Math.sin(p.s / 23 + q));
            rut.push({ x: p.x + nx * o, y: p.y + ny * o, nx: nx * side, ny: ny * side, tx, ty });
            const b = side * (off + RUT / 2 + 1.4);
            berm.push({ x: p.x + nx * b, y: p.y + ny * b });
          });
          ruts.push(fmt(rut));
          berms.push(fmt(berm));
          // the tread: slanted marks across the rut, the two ruts' mirrored (a ">" pattern)
          const every = Math.max(1, Math.round(TS / STEP));
          for (let k = si; k < rut.length; k += every) {
            const p = rut[k];
            const lean = h * 0.9;
            tread += `M ${(p.x - p.nx * h).toFixed(1)} ${(p.y - p.ny * h).toFixed(1)} L ${(p.x + p.nx * h - p.tx * lean).toFixed(1)} ${(p.y + p.ny * h - p.ty * lean).toFixed(1)} `;
          }
        });
        return { ruts, berm: berms.join(" "), tread, RUT, boxes };
      }

      // Rows of squares, right to left, then left to right, and on.
      const rows = [];
      const lands = [];
      const dots = [];
      const isles = [];
      const isleDots = [];
      let foxAt = null;
      // The subject's sign inside the first land, at its top (the user's ask, 2026-12-09).
      const SIGN_TOP = big ? 16 : 12;
      let y = 0;
      let lastIsle = false;
      m.road.forEach((g, gi) => {
        const top = y;
        const nameTop = gi === 0 && signH ? SIGN_TOP + signH + 6 : top + (big ? 18 : 14);
        y = nameTop + Math.max(40, nameH[gi] + 24); // room for the number badges over the squares
        const firstRow = rows.length;
        const items = g.topics;
        // The stage the student is in keeps a slot free in each row, for the fox.
        const room = !simple && g.topics.some((t) => t.now) ? Math.max(1, perRow - 1) : perRow;
        const count = Math.ceil(items.length / room);
        let k = 0;
        for (let r = 0; r < count; r++) {
          const size = Math.floor(items.length / count) + (r < items.length % count ? 1 : 0);
          const part = items.slice(k, k + size);
          k += size;
          const hasNow = !simple && part.some((t) => t.now);
          // Along the road: the squares, and the fox just before the one now.
          const slots = hasNow ? part.flatMap((t) => (t.now ? ["fox", t] : [t])) : part;
          const radius = hasNow ? NOW : DOT;
          // The fox is taller than a square: room for its ears over the row.
          const cy = y + radius + 4 + (hasNow ? Math.max(0, Math.round(CAR_RISE - radius - 12)) : 0);
          const dir = rows.length % 2 === 0 ? -1 : 1;
          const step = slots.length > 1 ? Math.min((xMax - xMin) / (slots.length - 1), 2 * DOT + 32) : 0;
          const x0 = (W - step * (slots.length - 1)) / 2;
          const xs = slots.map((_, i) => x0 + i * step);
          if (dir < 0) xs.reverse();
          slots.forEach((t, i) => {
            if (t === "fox") foxAt = { x: xs[i], cy, dir };
            else dots.push({ t, x: xs[i], cy, row: rows.length });
          });
          rows.push({ cy, dir });
          y = cy + radius + 22;
        }
        // The stage's stop, a row of its own in the middle of the road.
        if (g.check) {
          const cy = y + CH / 2 + 2;
          dots.push({ c: g.check, x: W / 2, cy, row: rows.length });
          rows.push({ cy, dir: rows.length % 2 === 0 ? -1 : 1 });
          y = cy + CH / 2 + 20;
        }
        const land = { g, top, bottom: y - 6, nameTop, firstRow, seed: gi * 131 + 7 };
        lands.push(land);
        y = land.bottom;
        lastIsle = false;
        // The side stages after this one: treasure islands beside the road
        // where it goes down to the next land, a trail from the road to each.
        m.side.forEach((s, si) => {
          if (s.at !== gi) return;
          lastIsle = true;
          const last = rows[rows.length - 1];
          const roadLeft = last.dir < 0; // the road goes down on the left
          const x1 = roadLeft ? L + IGAP : 20;
          const isleTop = y + ISLE_AIR;
          // Its squares in rows, right to left, as many as fit; the row with
          // the topic the student is on keeps a slot for the fox.
          const S = 2 * DOT;
          const GX = big ? 22 : 12;
          const inner = ISLE_W - 2 * PAD;
          const per = Math.max(1, Math.floor((inner + GX) / (S + GX)));
          const hasNowHere = !simple && s.topics.some((t) => t.now);
          const room = hasNowHere ? Math.max(1, per - 1) : per;
          const count = Math.ceil(s.topics.length / room);
          const cx = x1 + ISLE_W / 2;
          let iy = isleTop + PAD + Math.max(isleH[si], CHEST_H) + 20; // room for the number badges
          let k = 0;
          // The rows wind as the road's (the user's ask, 2026-12-09: wheel
          // tracks in the sand through the squares): the first from the
          // trail's side, the next back.
          const trackRows = [];
          for (let r = 0; r < count; r++) {
            const size = Math.floor(s.topics.length / count) + (r < s.topics.length % count ? 1 : 0);
            const part = s.topics.slice(k, k + size);
            k += size;
            const hasNow = !simple && part.some((t) => t.now);
            const slots = hasNow ? part.flatMap((t) => (t.now ? ["fox", t] : [t])) : part;
            const cy = iy + DOT + (hasNow ? Math.max(0, Math.round(CAR_RISE - DOT - 12)) : 0);
            // Spread out a little where there's room, so the tracks show.
            const step = slots.length > 1 ? Math.max(S + GX, Math.min((inner - S) / (slots.length - 1), S + (big ? 44 : 26))) : 0;
            const dir = (r % 2 === 0) === roadLeft ? 1 : -1;
            const xs = slots.map((_, i) => cx - (step * (slots.length - 1)) / 2 + i * step);
            if (dir < 0) xs.reverse();
            slots.forEach((t, i) => {
              if (t === "fox") foxAt = { x: xs[i], cy, dir };
              else isleDots.push({ t, x: xs[i], cy });
            });
            trackRows.push({ cy, dir, lo: Math.min(...xs), hi: Math.max(...xs), end: xs[xs.length - 1] });
            iy = cy + DOT + 26;
          }
          const isleBottom = iy - 26 + PAD + 4;
          // The trail: from the road's line to the island's water, at the
          // height of the tracks' first row (they go on from its beach).
          const ty = Math.round(trackRows[0].cy);
          const tx0 = roadLeft ? L : W - L;
          const sea = simple ? 0 : seaWidth(big);
          const tx1 = roadLeft ? x1 - sea : x1 + ISLE_W + sea;
          const track = isleTrack(trackRows, roadLeft ? x1 + 5 : x1 + ISLE_W - 5, x1 + 10, x1 + ISLE_W - 10, 977 + si * 53);
          isles.push({ g: s, left: x1, top: isleTop, height: isleBottom - isleTop, tx0, tx1, ty, track, seed: 977 + si * 53 });
          y = isleBottom + 14;
        });
        y += lastIsle ? ISLE_AIR : GAP;
      });
      // The special stage: its sign, then its chest squares (one a part,
      // the first on the right) side by side on the road, a row of their
      // own in the middle (as a stage's stop).
      let endAt = null;
      if (special) {
        const top = y;
        const nameTop = top + (big ? 18 : 14);
        y = nameTop + nameH[m.road.length] + (big ? 30 : 24);
        const EB = big ? 168 : 124; // .pr-end-btn's size
        const cy = y + EB / 2;
        const firstRow = rows.length;
        const n = m.words.parts.length;
        const step = n > 1 ? Math.min(EB + (big ? 48 : 26), (W - EB - 16) / (n - 1)) : 0;
        endAt = m.words.parts.map((p, k) => ({ x: W / 2 + ((n - 1) / 2 - k) * step, cy, size: EB }));
        rows.push({ cy, dir: rows.length % 2 === 0 ? -1 : 1 });
        y = cy + EB / 2 + 24;
        lands.push({ g: special, top, bottom: y - 6, nameTop, firstRow, seed: m.road.length * 131 + 7 });
        y -= 6;
        lastIsle = false;
      }
      // The goal, far enough under the last row for the road's two turns:
      // inside the last land (or under the islands after it).
      const lastRow = rows[rows.length - 1];
      const tail = lands[lands.length - 1];
      const goalTop = Math.max((lastIsle ? y - ISLE_AIR + 14 : tail.bottom) + (big ? 18 : 12), lastRow.cy + 3 * R + 6);
      const yA = goalTop - R - 4; // where the road turns in toward it

      // The road, from the top corner along every row to the goal.
      function path() {
        const first = rows[0];
        let d = `M ${W - L} 0 L ${W - L} ${first.cy - R} Q ${W - L} ${first.cy} ${W - L - R} ${first.cy}`;
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          const edge = row.dir < 0 ? L : W - L;
          const end = row.dir < 0 ? L + R : W - L - R;
          d += ` L ${end} ${row.cy} Q ${edge} ${row.cy} ${edge} ${row.cy + R}`;
          const next = rows[i + 1];
          if (next) {
            d += ` L ${edge} ${next.cy - R} Q ${edge} ${next.cy} ${end} ${next.cy}`;
          } else {
            const inward = row.dir < 0 ? 1 : -1;
            d += ` L ${edge} ${yA - R} Q ${edge} ${yA} ${edge + inward * R} ${yA} L ${W / 2 - inward * R} ${yA} Q ${W / 2} ${yA} ${W / 2} ${yA + R} L ${W / 2} ${goalTop + 20}`;
          }
        }
        return d;
      }
      const full = path();

      // The road as the road-safety site's (the user's ask, 2026-12-09):
      // rough asphalt between thick ink edges, a worn white dashed line
      // down its middle, and a zebra where it comes into every land.
      const tex = simple ? null : textures();
      const id = `pr${++uids}`;
      const roadH = goalTop + 30;
      const dash = big ? "20 15" : "14 11";
      const lineW = big ? 4.5 : 3.5;
      const ZL = Math.round(RW * 0.8); // a zebra's length along the road
      const CLEAR = big ? 10 : 7;
      const zebras = simple ? [] : lands.slice(1).flatMap((land) => {
        const prev = rows[land.firstRow - 1];
        const next = rows[land.firstRow];
        if (!prev || !next) return [];
        const zy = land.top + (big ? 24 : 18);
        if (zy - ZL / 2 - CLEAR < prev.cy + R || zy + ZL / 2 + CLEAR > next.cy - R) return [];
        return [{ x: prev.dir < 0 ? L : W - L, y: zy }];
      });
      const n = big ? 5 : 4; // its stripes
      const u = (RW - 6) / (2 * n - 1);
      // The islands' wheel tracks in the sand (the user's ask, 2026-12-09):
      // two ruts with a tyre's tread in them (in the simple look, plain).
      const tracks = isles
        .map(({ track: k }) => `<g class="pr-tracks">
            ${simple ? "" : `<path d="${k.berm}" class="pr-rut-berm" stroke-width="${big ? 2.6 : 2}"/>`}
            ${k.ruts.map((d) => `<path d="${d}" class="pr-rut" stroke-width="${k.RUT}"/>`).join("")}
            ${simple ? "" : `<path d="${k.tread}" class="pr-rut-tread" stroke-width="${big ? 1.8 : 1.4}"/>`}
          </g>`)
        .join("");
      let html = sign;
      if (simple)
        html += `
        <svg class="pr-road" width="${W}" height="${roadH}" viewBox="0 0 ${W} ${roadH}" aria-hidden="true">
          ${isles.map((s) => `<path d="M ${s.tx0} ${s.ty} L ${s.tx1} ${s.ty}" class="pr-trail"/>`).join("")}
          ${tracks}
          <path d="${full}" class="pr-road-plain" stroke-width="${Math.round(RW * 0.55)}"/>
        </svg>`;
      else
        html += `
        <svg class="pr-road" width="${W}" height="${roadH}" viewBox="0 0 ${W} ${roadH}" aria-hidden="true">
          <defs>
            <pattern id="${id}-asph" patternUnits="userSpaceOnUse" width="${tex.S}" height="${tex.S}"><image href="${tex.asphalt}" width="${tex.S}" height="${tex.S}"/></pattern>
            <pattern id="${id}-wear" patternUnits="userSpaceOnUse" width="${tex.WS}" height="${tex.WS}"><image href="${tex.wear}" width="${tex.WS}" height="${tex.WS}"/></pattern>
            <mask id="${id}-paint" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${roadH}"><rect width="${W}" height="${roadH}" fill="url(#${id}-wear)"/></mask>
          </defs>
          ${isles.map((s) => `<path d="M ${s.tx0} ${s.ty} L ${s.tx1} ${s.ty}" class="pr-trail"/>`).join("")}
          ${tracks}
          <path d="${full}" class="pr-road-edge" stroke-width="${RW + 8}"/>
          <path d="${full}" class="pr-road-way" stroke="url(#${id}-asph)" stroke-width="${RW}"/>
          <path d="${full}" class="pr-road-line" stroke-width="${lineW}" stroke-dasharray="${dash}" mask="url(#${id}-paint)"/>
          ${zebras.map((z) => `<rect x="${z.x - RW / 2}" y="${z.y - ZL / 2 - CLEAR}" width="${RW}" height="${ZL + 2 * CLEAR}" fill="url(#${id}-asph)"/>`).join("")}
          <g class="pr-zebra" mask="url(#${id}-paint)">
            ${zebras
              .map((z) =>
                Array.from({ length: n }, (_, i) => `<rect x="${(z.x - RW / 2 + 3 + i * 2 * u).toFixed(1)}" y="${z.y - ZL / 2}" width="${u.toFixed(1)}" height="${ZL}"/>`).join("")
              )
              .join("")}
          </g>
        </svg>`;
      html += lands.map((land) => (land.g.special ? specialHtml(land.g.stage.title, land.nameTop, SIDE) : stageHtml(land.g, land.nameTop, SIDE))).join("");
      // The islands: their sign and chest (the sand and water are drawn
      // with the lands); their squares as the road's.
      html += isles
        .map(
          (s) =>
            `<div class="pr-isle" style="left:${s.left}px;top:${s.top}px;width:${ISLE_W}px;height:${s.height}px;padding:${PAD}px"><div class="pr-isle-top">${isleHeadHtml(s.g)}${CHEST_W ? `<span class="pr-chest" style="width:${CHEST_W}px">${CHEST}</span>` : ""}</div></div>`
        )
        .join("");
      isleDots.forEach(({ t, x, cy }) => {
        html += dotHtml(t, `left:${x - DOT}px;top:${cy - DOT}px;width:${2 * DOT}px;height:${2 * DOT}px`, sideName(t));
      });
      dots.forEach((dot) => {
        if (dot.c) {
          html += checkHtml(dot.c, `left:${dot.x - CW / 2}px;top:${dot.cy - CH / 2}px;width:${CW}px;height:${CH}px`);
          return;
        }
        const t = dot.t;
        const r = t.now ? NOW : DOT;
        html += dotHtml(t, `left:${dot.x - r}px;top:${dot.cy - r}px;width:${2 * r}px;height:${2 * r}px`);
      });
      if (foxAt) {
        // On the road, its wheels just under the line; facing the square.
        const left = foxAt.x - CAR_W / 2;
        const top = foxAt.cy + CAR_FEET - CAR_H * CAR_FOOT;
        // A tap: the fox (or the rider) says something (carSay).
        const art = rider
          ? `<span class="pr-rider"><img class="pr-rider-img" alt="" decoding="async"${riderPic ? ` src="${esc(riderPic.src)}"` : ""}></span>`
          : carArt(opts.avatar);
        const label = rider ? "הדמות על האופנוע" : opts.avatar ? "הדמות שלי במכונית" : "השועל במכונית";
        const size = rider ? `width:${CAR_W}px;height:${CAR_H}px` : `width:${CAR_W}px`;
        html += `<button type="button" class="pr-car${rider ? " is-rider" : ""}${foxAt.dir > 0 ? " is-flip" : ""}" style="left:${Math.round(left)}px;top:${Math.round(top)}px;${size}" aria-label="${label}">${art}</button>`;
      }
      // The islands aren't a must: the goal counts the road's topics. No
      // count on it (the user's ask, 2026-12-09): a tap tells what's left.
      const left = m.road.flatMap((g) => g.topics).filter((t) => t.topic.status !== "done").length;
      html += `
        <button type="button" class="pr-goal${left ? "" : " is-done"}" style="top:${goalTop}px" aria-label="היעד הסופי: מה נשאר" aria-haspopup="dialog">
          ${simple ? "" : goalArt(`pr-goal${++uids}`)}
          <span class="pr-goal-title">היעד הסופי</span>
        </button>`;
      (endAt || []).forEach((at, k) => {
        const tilt = k % 2 ? "rotate:2.5deg;" : "";
        html += endBtnHtml(m.words.parts[k], k, !!wordsEls[k] && !wordsEls[k].hidden, `left:${Math.round(at.x - at.size / 2)}px;top:${Math.round(at.cy - at.size / 2)}px;${tilt}`);
      });
      mapEl.innerHTML = html;
      if (foxAt && rider && !riderPic) loadRider();
      const goalEl = mapEl.querySelector(".pr-goal");
      const goalBottom = goalTop + goalEl.offsetHeight;
      if (!lastIsle) tail.bottom = goalBottom + (big ? 22 : 16);
      const H = Math.max(goalBottom, tail.bottom) + 12;
      mapEl.style.height = `${H}px`;
      fitNames(mapEl);

      // The lands under it all, and their drawings where nothing else is:
      // not over anything on the map, nor the road.
      const box = mapEl.getBoundingClientRect();
      // The "now" square's ring spreads ~15px past it: more room there.
      const blocks = [...mapEl.querySelectorAll(".pr-dot, .pr-dot-num, .pr-check, .pr-stage, .pr-sign, .pr-goal, .pr-end-btn, .pr-car,.pr-isle-head, .pr-chest, .pr-art")].map((el) => {
        const r = el.getBoundingClientRect();
        const m = el.matches(".pr-dot.is-now") ? 18 : 6;
        return [r.left - box.left - m, r.top - box.top - m, r.right - box.left + m, r.bottom - box.top + m];
      });
      isles.forEach((s) => blocks.push([Math.min(s.tx0, s.tx1), s.ty - 10, Math.max(s.tx0, s.tx1), s.ty + 10], ...s.track.boxes.map(([a, b, c, e]) => [a - 4, b - 4, c + 4, e + 4])));
      const half = RW / 2 + 10;
      const seg = (x0, y0, x1, y1) => blocks.push([Math.min(x0, x1) - half, Math.min(y0, y1) - half, Math.max(x0, x1) + half, Math.max(y0, y1) + half]);
      seg(W - L, 0, W - L, rows[0].cy);
      rows.forEach((row, i) => {
        const edge = row.dir < 0 ? L : W - L;
        seg(L, row.cy, W - L, row.cy);
        const next = rows[i + 1];
        if (next) seg(edge, row.cy, edge, next.cy);
        else {
          seg(edge, row.cy, edge, yA);
          seg(edge, yA, W / 2, yA);
          seg(W / 2, yA, W / 2, goalTop + 20);
        }
      });
      const shapes = [
        ...lands.map((land) => ({ x0: X0, y0: land.top, x1: X1, y1: land.bottom, fill: land.g.biome.land, seed: land.seed })),
        ...isles.map((s) => ({ x0: s.left, y0: s.top, x1: s.left + ISLE_W, y1: s.top + s.height, fill: ISLE_ZONE, seed: s.seed, water: true })),
      ];
      const IN = big ? 18 : 14; // the drawings, this far inside an edge
      const areas = [
        ...lands.map((land) => ({ x0: X0 + IN, y0: land.top + IN, x1: X1 - IN, y1: land.bottom - IN, kinds: land.g.biome.deco, seed: land.seed, edge: [X0, land.top, X1, land.bottom] })),
        ...isles.map((s) => ({ x0: s.left + IN, y0: s.top + IN, x1: s.left + ISLE_W - IN, y1: s.top + s.height - IN, kinds: ISLE_DECO, seed: s.seed, edge: [s.left, s.top, s.left + ISLE_W, s.top + s.height] })),
      ];
      mapEl.insertAdjacentHTML("afterbegin", simple ? plainLandHtml(W, H, shapes, big) : landHtml(W, H, shapes, areas, blocks, big));
      markPicked();
      if (state.open) placePop(false);
    }

    /* A tap on a square: the student goes straight in; the teacher gets a
       small menu by it. */

    // Where the student's tap goes: the topic's page (its lesson and
    // exercises, the lesson NOT opened over it: user request, 2026-12-09),
    // or the stage's test. Nothing there → the menu instead.
    function hrefOf(open) {
      if (open.c != null) {
        const c = m.checks[open.c];
        return (c && opts.testUrl?.(c.test, c.group.stage)) || "";
      }
      const t = m.all[open.i];
      const topic = t?.topic;
      if (!topic) return "";
      if (t.mini) return miniUrl(t);
      const lesson = lessonOf(topic);
      return opts.topicUrl?.(topic) || (lesson && opts.lessonUrl?.(topic, lesson)) || "";
    }

    function popHtml(title, sub, lines, actions) {
      return `
        <div class="pr-pop-head">
          <h3 class="pr-pop-name">${esc(title)}${sub}</h3>
          <button type="button" class="pr-pop-x" aria-label="סגירה">${CLOSE}</button>
        </div>
        ${lines
          .filter(Boolean)
          .map((line) => `<p class="pr-pop-facts">${line}</p>`)
          .join("")}
        ${actions.filter(Boolean).join("")}`;
    }

    // A reading theme's short texts: its page's "#<topic>" and the exercise.
    function miniUrl(t) {
      const page = opts.topicUrl?.(t.topic);
      return page ? `${page}/${encodeURIComponent(t.mini)}` : "";
    }

    // A topic's menu: how far the student got, its lesson, sending it as a
    // task and its page. The teacher's links open in a new tab (the file
    // stays), except those that come back to the file's map (?from=map,
    // 2026-12-09): they open in place.
    function topicPopHtml(t) {
      const topic = t.topic;
      const [name, en] = titleParts(topic.title);
      const tab = (href) => (teacher && !/[?&]from=map/.test(href) ? ` target="_blank" rel="noopener"` : "");
      if (t.mini) {
        const href = miniUrl(t);
        const fact = t.done ? `3 משפטים ושאלות · ציון ${t.score ?? 0}%` : "3 משפטים ושאלות";
        return popHtml(name, "", [esc(fact)], [href ? `<a class="pr-act is-lesson" href="${esc(href)}"${tab(href)}>פתיחת התרגיל</a>` : ""]);
      }
      const seen = topic.lessons.filter((lesson) => lesson.seen).length;
      const facts = [
        topic.lessons.length ? `שיעורים ${seen}/${topic.lessons.length}` : "",
        topic.exercises ? `תרגילים ${topic.done.length}/${topic.exercises}` : "",
        t.score != null ? `ממוצע ${t.score}%` : "",
      ].filter(Boolean);
      const lesson = lessonOf(topic);
      const lessonHref = lesson ? opts.lessonUrl?.(topic, lesson) : "";
      const topicHref = opts.topicUrl?.(topic);
      return popHtml(name, en ? `<span class="pr-pop-sub" dir="ltr" lang="en">${esc(en)}</span>` : "", [esc(facts.join(" · "))], [
        lessonHref ? `<a class="pr-act is-lesson" href="${esc(lessonHref)}"${tab(lessonHref)}>פתיחת השיעור</a>` : "",
        opts.onSend && topic.lessons.length ? `<button type="button" class="pr-act pr-send">שליחה כמשימה</button>` : "",
        topicHref ? `<a class="pr-act is-topic" href="${esc(topicHref)}"${tab(topicHref)}>לצפייה בנושא</a>` : "",
      ]);
    }

    // A stage's stop: its summary test, the grade once taken, and the way
    // into it where there is one.
    function checkPopHtml(c) {
      const g = c.group;
      const got = c.test.done;
      const facts = c.done
        ? [
            [c.score != null ? `ציון ${c.score}%` : "", got.total ? `<span dir="ltr">${got.score}/${got.total}</span> נכונות` : ""].filter(Boolean).join(" · "),
            got.at ? esc(fmtDay(got.at)) : "",
          ]
        : [esc(words.testNone), c.ready || !words.testFirst ? "" : esc(words.testFirst)];
      const href = opts.testUrl?.(c.test, g.stage);
      return popHtml(`מבחן מסכם ${c.ci + 1}`, `<span class="pr-pop-sub">שלב ${g.num}: ${esc(g.stage.title)}</span>`, facts, [
        href ? `<a class="pr-act is-lesson" href="${esc(href)}">${c.done ? "לראות את התוצאה" : "להתחיל את המבחן"}</a>` : "",
      ]);
    }

    // The goal's menu: what's left on the road — the topics, the stages'
    // tests, the next topic, and the stages still open (the user's ask,
    // 2026-12-09).
    function goalPopHtml() {
      const open = m.road
        .map((g) => ({ g, left: g.topics.filter((t) => !t.done).length, test: !!(g.check && !g.check.done) }))
        .filter((s) => s.left || s.test);
      const head = (title) => `
        <div class="pr-pop-head">
          <h3 class="pr-pop-name">${esc(title)}</h3>
          <button type="button" class="pr-pop-x" aria-label="סגירה">${CLOSE}</button>
        </div>`;
      if (!open.length) return `${head("היעד הסופי")}<p class="pr-pop-facts">${esc(words.done)}</p>`;
      const topics = open.reduce((n, s) => n + s.left, 0);
      const tests = open.filter((s) => s.test).length;
      const testsText = tests === 1 ? "מבחן מסכם אחד" : `${tests} מבחנים מסכמים`;
      const total = [topics ? words.left(topics) : "", tests ? (topics ? `ו־${testsText}` : `עוד ${testsText}`) : ""].filter(Boolean).join(" ");
      const nowDot = m.all.find((t) => t.topic === m.now);
      const next = nowDot?.group.num ? titleParts(m.now.title)[0] : "";
      const SHOW = 4;
      const rows = open
        .slice(0, SHOW)
        .map(({ g, left, test }) => {
          const what = [left ? (left === 1 ? "נושא אחד" : `${left} נושאים`) : "", test ? "מבחן מסכם" : ""].filter(Boolean).join(" + ");
          return `<li><b>שלב ${g.num}: ${esc(g.stage.title)}</b><span>${esc(what)}</span></li>`;
        })
        .join("");
      const more = open.length - SHOW;
      return `
        ${head("מה נשאר עד היעד")}
        <p class="pr-pop-facts"><b>${esc(total)}</b></p>
        ${next ? `<p class="pr-pop-facts">הנושא הבא: <b>${esc(next)}</b></p>` : ""}
        <ul class="pr-goal-list">${rows}</ul>
        ${more > 0 ? `<p class="pr-pop-facts">${more === 1 ? "ועוד שלב אחד" : `ועוד ${more} שלבים`}</p>` : ""}`;
    }

    function targetOf(open) {
      if (!open) return null;
      if (open.goal) return root.querySelector(".pr-goal");
      return root.querySelector(open.c != null ? `.pr-check[data-c="${open.c}"]` : `.pr-dot[data-i="${open.i}"]`);
    }

    // The square whose menu is open gets a black outline (the "now" one has
    // its ring).
    function markPicked() {
      root.querySelectorAll(".pr-dot.is-sel, .pr-check.is-sel").forEach((btn) => btn.classList.remove("is-sel"));
      const btn = targetOf(state.open);
      if (btn && !state.open.goal && !btn.classList.contains("is-now")) btn.classList.add("is-sel");
    }

    // Under its square (over it when there's no room under), the notch at
    // the square's middle; scrolled into view on a tap.
    function placePop(scroll) {
      const btn = targetOf(state.open);
      if (!btn) {
        closePop();
        return;
      }
      const box = root.getBoundingClientRect();
      const sq = btn.getBoundingClientRect();
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      const cx = sq.left + sq.width / 2 - box.left;
      const left = Math.max(4, Math.min(box.width - w - 4, cx - w / 2));
      const below = sq.bottom - box.top + 14;
      const above = sq.top - box.top - 14 - h;
      const up = below + h > box.height && above >= 0;
      pop.style.left = `${Math.round(left)}px`;
      pop.style.top = `${Math.round(up ? above : below)}px`;
      pop.style.setProperty("--pr-notch", `${Math.round(Math.max(24, Math.min(w - 24, cx - left)))}px`);
      pop.classList.toggle("is-up", up);
      if (scroll) {
        const at = pop.getBoundingClientRect();
        if (at.bottom > innerHeight || at.top < 0) pop.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }

    function openPop(open) {
      if (open.goal) {
        state.open = open;
        pop.innerHTML = goalPopHtml();
        pop.setAttribute("aria-label", "מה נשאר עד היעד");
        pop.hidden = false;
        markPicked();
        placePop(true);
        return;
      }
      const c = open.c != null ? m.checks[open.c] : null;
      const t = open.c != null ? null : m.all[open.i];
      if (!c && !t) return;
      state.open = open;
      pop.innerHTML = c ? checkPopHtml(c) : topicPopHtml(t);
      pop.setAttribute("aria-label", c ? `מבחן מסכם, שלב ${c.group.num}` : titleParts(t.topic.title)[0]);
      pop.hidden = false;
      markPicked();
      placePop(true);
    }

    function closePop(refocus) {
      if (!state.open) return;
      const btn = targetOf(state.open);
      state.open = null;
      pop.hidden = true;
      markPicked();
      if (refocus) btn?.focus();
    }

    // The subject's sign: a small menu of the others (looked up each time —
    // the sign is drawn again with the map).
    // The fox in the car, tapped (the user's ask, 2026-12-11): a speech
    // bubble over it, another line each tap, and a little honk shake.
    let sayCount = 0;
    let sayTimer = 0;
    function carSay(car) {
      const name = m.now ? titleParts(m.now.title)[0] : "";
      const lines = ["ביפ ביפ! יוצאים לדרך", name ? `הבא בתור: ${name}` : "", "לחצו על הריבוע שלידי", "כל שיעור מקרב אותי ליעד", "יאללה, ממשיכים!", "אני מחכה לכם כאן"].filter(Boolean);
      root.querySelectorAll(".pr-car-say").forEach((el) => el.remove());
      const say = document.createElement("span");
      say.className = "pr-car-say";
      say.setAttribute("role", "status");
      say.textContent = lines[sayCount++ % lines.length];
      car.append(say);
      // Kept inside the map: moved in where it would cross its edge (its
      // width without the pop-in's scale).
      const box = (mapEl || root).getBoundingClientRect();
      const r = say.getBoundingClientRect();
      const mid = (r.left + r.right) / 2;
      const half = say.offsetWidth / 2;
      const dx = Math.max(0, box.left + 6 - (mid - half)) - Math.max(0, mid + half - (box.right - 6));
      say.style.setProperty("--dx", `${Math.round(dx)}px`);
      car.classList.remove("is-honk");
      void car.offsetWidth;
      car.classList.add("is-honk");
      clearTimeout(sayTimer);
      sayTimer = setTimeout(() => {
        say.classList.add("is-out");
        setTimeout(() => say.remove(), 300);
      }, 2800);
    }

    const subjMenu = () => root.querySelector(".pr-subj-menu");
    const subjBtn = () => root.querySelector("button.pr-subj");
    function setMenu(open) {
      const menu = subjMenu();
      if (!menu) return;
      menu.hidden = !open;
      subjBtn()?.setAttribute("aria-expanded", String(open));
    }

    root.addEventListener("click", (e) => {
      if (wordsOpen() && !e.target.closest(".pr-words, .pr-pop, .pr-words-btn")) setWords(false);
      const wordsBtn = e.target.closest(".pr-words-btn");
      if (wordsBtn) {
        setMenu(false);
        closePop();
        const part = Number(wordsBtn.dataset.part) || 0;
        setWords(!!wordsEls[part]?.hidden, false, part);
        return;
      }
      if (e.target.closest(".pr-words-x")) {
        closePop();
        setWords(false, true);
        return;
      }
      const routeBtn = e.target.closest("[data-route]");
      if (routeBtn) {
        const pick = routeBtn.dataset.route === "short" ? "short" : "full";
        setMenu(false);
        closePop();
        if (pick === route) return;
        saveRoute(pick);
        remount(pick);
        return;
      }
      const lookBtn = e.target.closest(".pr-look-btn");
      if (lookBtn) {
        const look = lookBtn.dataset.look === "simple" ? "simple" : "drawn";
        setMenu(false);
        closePop();
        if (look === state.look) return;
        state.look = look;
        saveLook(look);
        root.classList.toggle("is-simple", look === "simple");
        root.querySelectorAll(".pr-look-btn").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.look === look)));
        state.w = 0;
        draw();
        return;
      }
      const car = e.target.closest(".pr-car");
      if (car) {
        setMenu(false);
        closePop();
        carSay(car);
        return;
      }
      if (e.target.closest(".pr-goal")) {
        setMenu(false);
        if (state.open?.goal) closePop();
        else openPop({ goal: true });
        return;
      }
      const square = e.target.closest(".pr-dot, .pr-check");
      if (square) {
        setMenu(false);
        const open = square.matches(".pr-check") ? { c: Number(square.dataset.c) } : { i: Number(square.dataset.i) };
        const href = teacher ? "" : hrefOf(open);
        if (href) {
          location.href = href;
          return;
        }
        if (targetOf(state.open) === square) closePop();
        else openPop(open);
        return;
      }
      if (e.target.closest(".pr-pop-x")) {
        closePop(true);
        return;
      }
      const send = e.target.closest(".pr-send");
      if (send) {
        const t = state.open && m.all[state.open.i];
        if (t) opts.onSend(t.topic, send);
        return;
      }
      if (e.target.closest(".pr-pop")) return;
      const subject = e.target.closest(".pr-subj-pick");
      if (subject) {
        setMenu(false);
        if (subject.dataset.subject !== opts.subject) opts.onSubject?.(subject.dataset.subject);
        return;
      }
      if (e.target.closest("button.pr-subj")) {
        closePop();
        setMenu(subjMenu().hidden);
        return;
      }
      setMenu(false);
      closePop();
    });
    root.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (state.open) {
        closePop(true);
        return;
      }
      if (wordsOpen()) {
        setWords(false, true);
        return;
      }
      const menu = subjMenu();
      if (!menu || menu.hidden) return;
      setMenu(false);
      subjBtn()?.focus();
    });
    // A tap anywhere else on the page closes the menus.
    function onOutside(e) {
      if (!root.isConnected) {
        document.removeEventListener("click", onOutside);
        return;
      }
      if (root.contains(e.target)) return;
      setMenu(false);
      closePop();
      setWords(false);
    }
    document.addEventListener("click", onOutside);

    fitNames(root);
    document.fonts?.ready.then(() => fitNames(root));
    let resize = null;
    if (mapEl) {
      resize = new ResizeObserver(draw);
      resize.observe(mapEl);
      draw();
    }

    return {
      destroy() {
        resize?.disconnect();
        document.removeEventListener("click", onOutside);
        host.innerHTML = "";
      },
    };
  }

  // DECO: the lands' drawings, also on the student's stickers (cheer-art.js).
  window.ProgressRoad = { mount, nextTopic, titleParts, DECO, carArt };
})();
