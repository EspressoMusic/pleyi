/* The student's profile picture (the user's ask, 2026-12-16): one of the
   app's own stickers (drawn in public/js/profile-pics.js — sport, vehicles,
   strong animals, space, nature, games and music; nothing for little ones),
   never an upload. The student picks it in the personal area; it shows next
   to the hello. Kept on the file as `pic`. This list must match LIST in
   public/js/profile-pics.js — an old id (the clay pictures before) reads
   as none. */

const PICS = [
  "football", "basketball", "sneaker", "skateboard", "trophy", "pingpong",
  "racecar", "motorbike", "jeep", "rocket", "jet", "helicopter",
  "lion", "tiger", "panther", "wolf", "eagle", "shark",
  "planet", "ufo", "comet", "helmet", "satellite", "robot",
  "lightning", "flame", "gem", "mountain", "wave", "volcano",
  "controller", "headphones", "guitar", "camera", "knight", "cube",
];

const SET = new Set(PICS);

// The picture's id, or null for none / a wrong value.
function cleanPic(raw) {
  const id = String(raw || "");
  return SET.has(id) ? id : null;
}

module.exports = { PICS, cleanPic };
