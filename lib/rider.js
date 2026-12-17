/* The student's 3D rider (public/js/rider-3d.js): what he wears and rides,
   picked in the personal area. Only the choices are kept — an item's
   shape and colour, by id. The lists must match PARTS in rider-3d.js. */

const PARTS = {
  helmet: { styles: ["stripe", "plain", "spikes"], colors: ["black", "white", "red", "blue", "yellow", "green", "orange", "purple"] },
  shirt: { styles: ["tee", "hoodie", "jacket"], colors: ["beige", "white", "black", "red", "blue", "green", "yellow", "teal", "grey"] },
  pants: { styles: ["cargo", "jeans"], colors: ["black", "grey", "khaki", "denim", "navy", "brown", "green"] },
  shoes: { styles: ["sneakers", "boots"], colors: ["white", "black", "red", "blue", "grey", "yellow"] },
  bag: { styles: ["backpack", "none"], colors: ["black", "grey", "red", "blue", "green", "orange", "khaki"] },
  bike: {
    styles: ["sport", "dirt", "scooter"],
    colors: ["black", "white", "red", "blue", "green", "yellow", "orange", "teal"],
    accents: ["red", "orange", "yellow", "green", "teal", "blue", "white", "black"],
  },
};

// The other built characters (rider-3d.js CHARS, the user's ask,
// 2026-12-17): his pick is kept as `char` (none = the rider), and each
// one's items under `looks`. A part with no styles has colours only.
// Must match CHARS in rider-3d.js.
const HAIR = { styles: ["short", "curly"], colors: ["black", "brown", "blond", "ginger"] };
const CHARS = {
  skater: {
    cap: { styles: ["back", "beanie", "none"], colors: ["black", "white", "red", "blue", "yellow", "green", "orange", "purple"] },
    glasses: { styles: ["shades", "round"], colors: ["black", "white", "red", "blue", "yellow", "orange"] },
    shirt: { styles: ["tee", "hoodie"], colors: ["white", "black", "red", "blue", "green", "yellow", "teal", "grey", "orange"] },
    pants: { styles: ["baggy", "shorts"], colors: ["denim", "black", "grey", "khaki", "navy", "brown", "green"] },
    board: { styles: [], colors: ["red", "blue", "green", "yellow", "orange", "teal", "purple", "black"], accents: ["white", "yellow", "red", "green", "teal", "blue", "orange", "black"] },
    spray: { styles: [], colors: ["red", "orange", "yellow", "lime", "green", "teal", "blue", "purple"] },
  },
  hoops: {
    hair: HAIR,
    band: { styles: ["band", "none"], colors: ["white", "red", "blue", "yellow", "green", "orange", "black", "purple"] },
    shirt: { styles: [], colors: ["red", "blue", "yellow", "green", "purple", "black", "white", "orange"], accents: ["white", "yellow", "black", "red", "blue", "green"] },
    pants: { styles: [], colors: ["red", "blue", "yellow", "green", "purple", "black", "white", "orange"] },
    shoes: { styles: [], colors: ["white", "black", "red", "blue", "yellow", "grey"] },
    ball: { styles: [], colors: ["orange", "brown", "red", "blue", "black", "green"] },
  },
  kicker: {
    hair: HAIR,
    shirt: { styles: ["plain", "stripes"], colors: ["red", "blue", "green", "yellow", "white", "black", "orange", "purple"], accents: ["white", "yellow", "black", "red", "blue", "green"] },
    pants: { styles: [], colors: ["white", "black", "blue", "navy", "red", "green"] },
    socks: { styles: [], colors: ["white", "black", "red", "blue", "yellow", "green", "orange", "navy"] },
    shoes: { styles: [], colors: ["black", "white", "red", "blue", "yellow", "orange", "green", "teal"] },
    ball: { styles: [], colors: ["black", "blue", "red", "green", "orange", "purple"] },
  },
  astro: {
    suit: { styles: [], colors: ["white", "orange", "grey", "blue", "red", "green", "yellow"], accents: ["red", "blue", "orange", "yellow", "green", "black", "white"] },
    visor: { styles: [], colors: ["gold", "sky", "black", "silver", "green", "purple"] },
    pack: { styles: [], colors: ["grey", "white", "red", "blue", "orange", "black", "green", "yellow"] },
    flame: { styles: [], colors: ["orange", "yellow", "red", "blue", "green", "purple"] },
    gloves: { styles: [], colors: ["grey", "white", "black", "red", "blue", "orange", "yellow"] },
    shoes: { styles: [], colors: ["grey", "white", "black", "red", "blue", "orange"] },
  },
};

// One character's items, all valid, or null.
function cleanItems(parts, raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = {};
  for (const [id, part] of Object.entries(parts)) {
    const got = raw[id];
    if (!got || typeof got !== "object") return null;
    if (!part.colors.includes(got.color)) return null;
    const item = {};
    if (part.styles.length) {
      if (!part.styles.includes(got.style)) return null;
      item.style = got.style;
    }
    item.color = got.color;
    if (part.accents) {
      if (!part.accents.includes(got.accent)) return null;
      item.accent = got.accent;
    }
    out[id] = item;
  }
  return out;
}

// The ready 3D characters the user uploaded (public/js/student-level.js,
// a LEVELS row's `id`): the student may ride one of them instead of the
// rider he dresses (the user's ask, 2026-12-16). Kept as `pick`; none =
// his own rider. Must match the ids in student-level.js.
const PICKS = ["moto", "jeep"];

// A full outfit, or null for none / a wrong value (the default shows then).
function cleanRider(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = {};
  for (const [id, part] of Object.entries(PARTS)) {
    const got = raw[id];
    if (!got || typeof got !== "object") return null;
    if (!part.styles.includes(got.style) || !part.colors.includes(got.color)) return null;
    out[id] = { style: got.style, color: got.color };
    if (part.accents) {
      if (!part.accents.includes(got.accent)) return null;
      out[id].accent = got.accent;
    }
  }
  if (PICKS.includes(raw.pick)) out.pick = raw.pick;
  if (Object.hasOwn(CHARS, raw.char)) out.char = raw.char;
  // A character's items that don't check out are dropped (his defaults show).
  if (raw.looks && typeof raw.looks === "object") {
    const looks = {};
    for (const [id, parts] of Object.entries(CHARS)) {
      const items = cleanItems(parts, raw.looks[id]);
      if (items) looks[id] = items;
    }
    if (Object.keys(looks).length) out.looks = looks;
  }
  return out;
}

module.exports = { PARTS, CHARS, PICKS, cleanRider };
