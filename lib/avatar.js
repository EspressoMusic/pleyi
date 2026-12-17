/* The student's own character (public/js/avatar.js draws it and builds it):
   what the student picked, kept on the file as `avatar`. Only choices and
   colours — never a photo (the photo that helps pick the colours stays on
   the student's device; the user's pick, 2026-12-15). These lists must
   match OPTIONS in public/js/avatar.js. */

const CHOICES = {
  hair: ["short", "spiky", "curly", "side", "long", "buzz", "none"],
  peyot: ["none", "short", "curl"],
  mouth: ["smile", "grin", "calm"],
  top: ["none", "knit", "velvet", "white", "cap"],
  glasses: ["none", "round", "square", "sun"],
  car: ["classic", "sport", "jeep", "race"],
};

const COLORS = ["skin", "hairColor", "eyes", "topColor", "carColor"];
const HEX = /^#[0-9a-f]{6}$/;

// null for "no character" (the fox drives again) or a bad value.
function cleanAvatar(raw) {
  if (!raw || typeof raw !== "object") return null;
  const out = {};
  for (const field of COLORS) {
    const value = String(raw[field] || "").toLowerCase();
    if (!HEX.test(value)) return null;
    out[field] = value;
  }
  for (const [field, list] of Object.entries(CHOICES)) {
    if (!list.includes(raw[field])) return null;
    out[field] = raw[field];
  }
  out.freckles = raw.freckles === true;
  const number = Number(raw.number);
  out.number = Number.isInteger(number) && number >= 0 && number <= 99 ? number : 0;
  return out;
}

module.exports = { cleanAvatar };
