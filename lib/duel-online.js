/* Duel on two phones (דו-קרב, public/js/english-duel.js, 2026-12-16 — the
   user's ask): each player plays on their own phone, and sees the other
   one's screen live.

   One player opens a room (a 4-digit code) and picks the topic, the rule
   and the number of questions; the other types the code (or opens the link
   #duel/code/<code>). Whoever starts a round builds its questions from the
   topic and sends them; the server passes them on to both. Each phone runs
   its own game and sends where it is after every change (a whole snapshot,
   so a lost message costs nothing); the server passes it to the other phone
   and decides who won. Nothing is stored — a room lives in memory while
   someone is in it.

   Client → server (all with a callback):
     duel:create   { name, settings }      → { ok, code, token, me: 0, room }
     duel:join     { code, name }          → { ok, code, token, me: 1, room }
     duel:rejoin   { code, token }         → { ok, code, token, me, room, round?, mine?, peer? }
     duel:settings { settings }            the room's opener, in the lobby
     duel:lobby                            the opener, from the result: back to the lobby
     duel:start    { questions, order }    the opener from the lobby; either player from the result
     duel:move     { round, i, m, opts?, tap?, ok?, done?, time? }   a player, during the round
     duel:buzz     { round, q, tap }       "who's first": a tap on the shared question
     duel:leave
   Server → client:
     duel:room   room view (roomView)
     duel:round  round view (roundView)
     duel:peer   the other player's snapshot
     duel:buzz   "who's first": the question's state (buzzView)
     duel:closed the opener left: the room is gone

   Kinds of duel (settings.game, 2026-12-16): race (the same questions, by
   the rule), tug (a rope: ROPE_WIN right answers ahead, or ahead when
   TUG_MS is up; i = right answers, the questions come round again), buzz
   (one question for both at once, the server says who was first), pairs
   (match pairs; i = pairs found, opts = their keys) and order (build the
   sentence; i = sentences done).

   Inviting a classmate (the class board's window, the user's ask,
   2026-12-16): a student's pages say who they are (duel:hello, by their
   link's key), and a room can be opened for one classmate — their row's
   `ref` on the board (student-progress.js duelClassmate). The classmate's
   open pages hear it at once; one opened later within INVITE_MS still does.
     duel:hello   { key }                  a student's page → { ok }
     duel:create  { …, invite: { key, ref, topic } }   → { ok, …, invited: { name, online } }
     duel:decline { code }                 the invited student: "לא עכשיו"
   Server → client:
     duel:invite      { code, from, topic }   the invited student's pages
     duel:invite-gone { code }                taken, turned down or the room closed */

const crypto = require("crypto");

const RULES = ["first", "fewest"];
const COUNTS = [6, 10, 15];
// "pairs" was taken out on 2026-12-16 (the user's ask); its checks stay.
const GAMES = ["race", "tug", "buzz", "order"];
const OPTION_KINDS = ["sentence", "sentences", "tf", "picture", "word"];
const KINDS = [...OPTION_KINDS, "pair", "order"];
// What each game's round is made of.
const GAME_KINDS = { race: OPTION_KINDS, tug: OPTION_KINDS, buzz: OPTION_KINDS, pairs: ["pair"], order: ["order"] };
// The tug: this many right answers ahead wins; or ahead when the time is up.
const ROPE_WIN = 5;
const TUG_MS = 120000;
// "Who's first": the answer stays this long before the next question.
const BUZZ_NEXT_MS = 1300;
const BUZZ_NONE_MS = 1700;
const ORDER_MAX_WORDS = 12;
const MAX_QUESTIONS = 15;
const MIN_QUESTIONS = 4;
const MAX_ROOMS = 2000;
// The phones' "player VS player" opening (english-duel.js INTRO_MS,
// 2026-12-20, the user's ask), their 3-2-1 (COUNT_STEP_MS × 3) and a
// little for the line.
const INTRO_MS = 2400;
const COUNTDOWN_MS = INTRO_MS + 2250 + 150;
// A player whose line dropped (a reload, a locked screen) keeps their place this long.
const DROP_GRACE_MS = 25000;
const EMPTY_ROOM_MS = 2 * 60000;
const MAX_ROOM_MS = 6 * 3600000;
// Finishing this close together with the same mistakes is a tie.
const TIE_MS = 500;
// No faster than a question every this long.
const MIN_STEP_MS = 250;
const MOVES_PER_SEC = 12;
const NAME_MAX = 14;
// An invite waits this long for the classmate (while the room is open).
const INVITE_MS = 10 * 60000;

const rooms = new Map();
// code → { code, to (the classmate's file id), from, topic, timer }
const invites = new Map();

function newCode() {
  let code;
  do {
    code = String(1000 + Math.floor(Math.random() * 9000));
  } while (rooms.has(code));
  return code;
}

function cleanName(name) {
  return String(name || "")
    .replace(/[\u0000-\u001f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, NAME_MAX);
}

function str(value, max) {
  return typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b-\u001f]/g, "").slice(0, max) : "";
}

function img(value) {
  const v = typeof value === "string" ? value : "";
  return /^\/images\/[\w\-./]{1,200}\.(?:svg|webp|png|jpe?g)$/.test(v) && !v.includes("..") ? v : "";
}

function cleanSettings(raw, fallback) {
  raw = raw && typeof raw === "object" ? raw : {};
  const base = fallback || { topicId: "", exId: "", rule: "first", count: 10, game: "race" };
  const topicId = /^[A-Za-z0-9_-]{1,60}$/.test(String(raw.topicId || "")) ? String(raw.topicId) : base.topicId;
  // The one exercise the round's questions are all from (2026-12-20).
  const exId = /^[A-Za-z0-9_.:-]{1,80}$/.test(String(raw.exId || "")) ? String(raw.exId) : topicId === base.topicId ? base.exId || "" : "";
  return {
    topicId,
    exId,
    rule: RULES.includes(raw.rule) ? raw.rule : base.rule,
    count: COUNTS.includes(Number(raw.count)) ? Number(raw.count) : base.count,
    game: GAMES.includes(raw.game) ? raw.game : base.game || "race",
  };
}

// A pair's side: a word (with its direction) or a picture.
function pairSide(s) {
  const pic = img(s?.img);
  if (pic) return { img: pic };
  const label = str(s?.label, 200).trim();
  return label ? { label, dir: s?.dir === "rtl" ? "rtl" : "ltr" } : null;
}

// A question as english-duel.js builds it — only the fields it draws, and
// only pictures of the site. The phones escape every text they show.
function cleanQuestion(q) {
  if (!q || typeof q !== "object" || !KINDS.includes(q.kind)) return null;
  if (q.kind === "pair") {
    const key = str(q.key, 120);
    const a = pairSide(q.a);
    const b = pairSide(q.b);
    return key && a && b ? { kind: "pair", key, a, b } : null;
  }
  if (q.kind === "order") {
    const answer = str(q.answer, 200).trim().replace(/\s+/g, " ");
    const words = answer.split(" ").length;
    return answer && words >= 2 && words <= ORDER_MAX_WORDS ? { kind: "order", title: str(q.title, 120), instr: str(q.instr, 300), answer, he: str(q.he, 300) } : null;
  }
  const seen = new Set();
  const options = (Array.isArray(q.options) ? q.options : [])
    .slice(0, 4)
    .map((o) => ({ key: str(o?.key, 120), label: str(o?.label, 200), img: img(o?.img) }))
    .filter((o) => o.key && (o.label || o.img) && !seen.has(o.key) && seen.add(o.key));
  const answer = str(q.answer, 120);
  if (options.length < 2 || !options.some((o) => o.key === answer)) return null;
  const picImg = img(q.pic?.img);
  return {
    kind: q.kind,
    title: str(q.title, 120),
    // The exercise's instructions, over the frame (the practice screen's look).
    instr: str(q.instr, 300),
    text: str(q.text, 300),
    hint: str(q.hint, 80),
    context: str(q.context, 300),
    he: str(q.he, 300),
    img: img(q.img),
    pic: picImg ? { img: picImg } : null,
    options,
    answer,
    optDir: q.optDir === "rtl" ? "rtl" : "ltr",
    textDir: q.textDir === "rtl" ? "rtl" : "ltr",
    letters: !!q.letters,
    long: !!q.long,
    pics: !!q.pics,
    tf: q.kind === "tf",
  };
}

function cleanRound(raw, game = "race") {
  raw = raw && typeof raw === "object" ? raw : {};
  const questions = (Array.isArray(raw.questions) ? raw.questions.slice(0, MAX_QUESTIONS) : []).map(cleanQuestion);
  const kinds = GAME_KINDS[game] || OPTION_KINDS;
  if (questions.length < MIN_QUESTIONS || questions.some((q) => !q || !kinds.includes(q.kind))) return null;
  // Pairs: one key, one pair.
  if (game === "pairs" && new Set(questions.map((q) => q.key)).size !== questions.length) return null;
  const n = questions.length;
  const order = Array.isArray(raw.order) ? raw.order.map((i) => Math.floor(Number(i))) : [];
  const valid = order.length === n && new Set(order).size === n && order.every((i) => i >= 0 && i < n);
  return { questions, order: valid ? order : questions.map((_, i) => i) };
}

function newPlayer(name, socketId) {
  return {
    name,
    token: crypto.randomBytes(16).toString("hex"),
    socketId,
    connected: true,
    dropTimer: null,
    moves: [],
    snap: null,
  };
}

function freshSnap() {
  return { i: 0, m: 0, opts: [], tap: "", ok: false, done: false, time: 0 };
}

function roomView(room) {
  return {
    code: room.code,
    phase: room.phase,
    settings: room.settings,
    roundId: room.round?.id || 0,
    players: room.players.map((p) => (p ? { name: p.name, connected: p.connected } : null)),
    result: room.phase === "result" ? room.result : null,
    // The classmate the room was opened for: "sent" or "declined".
    invite: room.invite ? { name: room.invite.name, state: room.invite.state, online: room.invite.online } : null,
  };
}

function inviteView(inv) {
  return { code: inv.code, from: inv.from, topic: inv.topic };
}

function roundView(room) {
  const r = room.round;
  const now = Date.now();
  return {
    id: r.id,
    rule: r.rule,
    game: r.game,
    topicId: r.topicId,
    questions: r.questions,
    order: r.order,
    // Relative times — the phones' clocks don't agree with ours.
    startIn: Math.max(0, r.startsAt - now),
    elapsed: Math.max(0, now - r.startsAt),
    buzz: r.buzz ? buzzView(r) : null,
  };
}

// "Who's first": which question, the score, who missed it, who took it.
function buzzView(r) {
  const b = r.buzz;
  return { round: r.id, q: b.q, scores: b.scores, out: b.out, miss: b.miss, state: b.state, by: b.by };
}

function freshBuzz() {
  return { q: 0, scores: [0, 0], out: [false, false], miss: [0, 0], state: "ask", by: -1, timer: null };
}

function clearRoundTimers(room) {
  clearTimeout(room.round?.timer);
  clearTimeout(room.round?.buzz?.timer);
}

// identity(key) → { id, name, ownerUid } | null; classmate(key, ref) →
// { me, mate: { id, name } } | null (student-progress.js). Without them
// there are no invites.
function mount(io, { identity = null, classmate = null } = {}) {
  function emitRoom(room) {
    io.to(`duel:${room.code}`).emit("duel:room", roomView(room));
  }

  // The invite is over (taken, turned down, the room closed or it waited
  // too long): the classmate's pages drop it.
  function dropInvite(code) {
    const inv = invites.get(code);
    if (!inv) return null;
    clearTimeout(inv.timer);
    invites.delete(code);
    io.to(`stu:${inv.to}`).emit("duel:invite-gone", { code });
    return inv;
  }

  function deleteRoom(room) {
    clearTimeout(room.emptyTimer);
    clearTimeout(room.maxTimer);
    clearRoundTimers(room);
    room.players.forEach((p) => p && clearTimeout(p.dropTimer));
    dropInvite(room.code);
    rooms.delete(room.code);
  }

  function stats(room, p, i) {
    const s = p?.snap || freshSnap();
    const b = room.round?.buzz;
    if (b) return { name: p?.name || "", mistakes: b.miss[i], at: b.q, points: b.scores[i], done: false, time: 0 };
    return { name: p?.name || "", mistakes: s.m, at: s.i, points: s.i, done: s.done, time: s.time };
  }

  function finish(room, winner, why) {
    if (room.phase !== "playing") return;
    clearRoundTimers(room);
    room.phase = "result";
    room.result = { round: room.round.id, winner, why, players: [0, 1].map((i) => stats(room, room.players[i], i)) };
    emitRoom(room);
  }

  // The tug: how far the rope is to player 0's side.
  function ropeLead(room) {
    const [a, b] = room.players.map((p) => p?.snap || freshSnap());
    return a.i - b.i;
  }

  function finishRope(room, timeUp) {
    const lead = ropeLead(room);
    if (!lead) return finish(room, -1, "whyTimeTie");
    finish(room, lead > 0 ? 0 : 1, timeUp ? "whyTime" : "whyRope");
  }

  // After a move: did someone win?
  function judge(room) {
    if (room.phase !== "playing") return;
    if (room.round.game === "tug") {
      if (Math.abs(ropeLead(room)) >= ROPE_WIN) finishRope(room, false);
      return;
    }
    // The first "done" to arrive wins.
    if (room.round.rule === "first") {
      if (room.round.firstDone >= 0) finish(room, room.round.firstDone, "whyFirst");
      return;
    }
    const [a, b] = room.players.map((p) => p?.snap || freshSnap());
    if (!a.done || !b.done) return;
    if (a.m !== b.m) return finish(room, a.m < b.m ? 0 : 1, "whyFewest");
    const dt = a.time - b.time;
    if (Math.abs(dt) < TIE_MS) return finish(room, -1, "whyTie");
    finish(room, dt < 0 ? 0 : 1, "whyFaster");
  }

  function closeRoom(room) {
    io.to(`duel:${room.code}`).emit("duel:closed");
    room.players.forEach((p) => {
      const s = p && io.sockets.sockets.get(p.socketId);
      if (s) {
        s.leave(`duel:${room.code}`);
        if (s.data.duel?.code === room.code) s.data.duel = null;
      }
    });
    deleteRoom(room);
  }

  // A player left for good. The opener leaving closes the room; the other
  // one leaving frees their place (and loses a round that was on).
  function removePlayer(room, index) {
    const player = room.players[index];
    if (!player) return;
    clearTimeout(player.dropTimer);
    if (index === 0) return closeRoom(room);
    if (room.phase === "playing") finish(room, 0, "whyLeft");
    room.players[1] = null;
    emitRoom(room);
  }

  function watchEmpty(room) {
    clearTimeout(room.emptyTimer);
    if (room.players.some((p) => p?.connected)) return;
    room.emptyTimer = setTimeout(() => {
      if (rooms.get(room.code) === room) deleteRoom(room);
    }, EMPTY_ROOM_MS);
  }

  function attach(socket, room, index) {
    const player = room.players[index];
    clearTimeout(player.dropTimer);
    clearTimeout(room.emptyTimer);
    // The same player on another tab: the old one stops hearing the room.
    const old = player.socketId !== socket.id && io.sockets.sockets.get(player.socketId);
    if (old && old.data.duel?.code === room.code) {
      old.leave(`duel:${room.code}`);
      old.data.duel = null;
    }
    // One room per socket.
    const prev = socket.data.duel;
    if (prev && prev.code !== room.code) leaveRoom(socket);
    player.socketId = socket.id;
    player.connected = true;
    socket.data.duel = { code: room.code, index };
    socket.join(`duel:${room.code}`);
  }

  function context(socket) {
    const ref = socket.data.duel;
    if (!ref) return {};
    const room = rooms.get(ref.code);
    const player = room?.players[ref.index];
    if (!room || !player || player.socketId !== socket.id) return {};
    return { room, player, index: ref.index };
  }

  function leaveRoom(socket) {
    const { room, index } = context(socket);
    socket.data.duel = null;
    if (!room) return;
    socket.leave(`duel:${room.code}`);
    removePlayer(room, index);
  }

  function welcome(room, index) {
    const player = room.players[index];
    const res = { ok: true, code: room.code, token: player.token, me: index, room: roomView(room) };
    if (room.round && room.phase === "playing") {
      res.round = roundView(room);
      res.mine = player.snap;
      res.peer = room.players[1 - index]?.snap || null;
    }
    return res;
  }

  // "Who's first": on to the next question — or the end, when it's the last
  // or the one behind can't catch up.
  function nextBuzz(room, round) {
    if (room.phase !== "playing" || room.round !== round) return;
    const b = round.buzz;
    const n = round.questions.length;
    const q = b.q + 1;
    const [x, y] = b.scores;
    if (q >= n || Math.abs(x - y) > n - q) {
      b.q = n;
      return finish(room, x === y ? -1 : x > y ? 0 : 1, x === y ? "whyTiePoints" : "whyPoints");
    }
    Object.assign(b, { q, out: [false, false], state: "ask", by: -1 });
    io.to(`duel:${room.code}`).emit("duel:buzz", buzzView(round));
  }

  function startRound(room, round) {
    clearRoundTimers(room);
    const game = room.settings.game || "race";
    room.round = {
      id: (room.round?.id || 0) + 1,
      rule: room.settings.rule,
      game,
      topicId: room.settings.topicId,
      questions: round.questions,
      order: round.order,
      startsAt: Date.now() + COUNTDOWN_MS,
      firstDone: -1,
      buzz: game === "buzz" ? freshBuzz() : null,
      timer: null,
    };
    // The tug ends when the time is up, with the rope where it is.
    if (game === "tug") {
      const r = room.round;
      r.timer = setTimeout(() => {
        if (room.phase === "playing" && room.round === r) finishRope(room, true);
      }, COUNTDOWN_MS + TUG_MS);
    }
    room.players.forEach((p) => {
      p.snap = freshSnap();
      p.moves = [];
    });
    room.phase = "playing";
    room.result = null;
    io.to(`duel:${room.code}`).emit("duel:round", roundView(room));
    emitRoom(room);
  }

  // Is any page of this student open (said hello)?
  function online(id) {
    return (io.sockets.adapter.rooms.get(`stu:${id}`)?.size || 0) > 0;
  }

  io.on("connection", (socket) => {
    // A student's page: their invites come here, the waiting ones at once.
    socket.on("duel:hello", async ({ key } = {}, cb) => {
      const who = identity && (await identity(String(key || "")).catch(() => null));
      if (!who) return cb?.({ ok: false });
      if (socket.data.stu && socket.data.stu.id !== who.id) socket.leave(`stu:${socket.data.stu.id}`);
      socket.data.stu = who;
      socket.join(`stu:${who.id}`);
      cb?.({ ok: true });
      invites.forEach((inv) => {
        if (inv.to !== who.id) return;
        socket.emit("duel:invite", inviteView(inv));
        // The inviter's lobby: he is on the site now.
        const room = rooms.get(inv.code);
        if (room?.invite && !room.invite.online) {
          room.invite.online = true;
          emitRoom(room);
        }
      });
    });

    socket.on("duel:create", async ({ name, settings, invite } = {}, cb) => {
      const clean = cleanName(name);
      if (!clean) return cb?.({ ok: false, error: "name" });
      if (rooms.size >= MAX_ROOMS) return cb?.({ ok: false, error: "busy" });
      const roomSettings = cleanSettings(settings);
      if (!roomSettings.topicId) return cb?.({ ok: false, error: "topic" });
      // A room for one classmate: they must be in the inviter's class.
      let pair = null;
      if (invite) {
        pair = classmate && (await classmate(str(invite.key, 80), str(invite.ref, 40)).catch(() => null));
        if (!pair) return cb?.({ ok: false, error: "invite" });
        if (!socket.connected) return;
      }
      leaveRoom(socket);
      const code = newCode();
      const room = {
        code,
        phase: "lobby",
        settings: roomSettings,
        players: [newPlayer(clean, socket.id), null],
        round: null,
        result: null,
        invite: pair ? { to: pair.mate.id, name: pair.mate.name, state: "sent", online: online(pair.mate.id) } : null,
      };
      rooms.set(code, room);
      room.maxTimer = setTimeout(() => closeRoom(room), MAX_ROOM_MS);
      attach(socket, room, 0);
      if (pair) {
        const inv = { code, to: pair.mate.id, from: pair.me.name || clean, topic: str(invite.topic, 80) };
        inv.timer = setTimeout(() => dropInvite(code), INVITE_MS);
        invites.set(code, inv);
        io.to(`stu:${inv.to}`).emit("duel:invite", inviteView(inv));
      }
      cb?.({ ...welcome(room, 0), invited: room.invite ? { name: room.invite.name, online: room.invite.online } : null });
    });

    // The invited classmate: "לא עכשיו".
    socket.on("duel:decline", ({ code } = {}, cb) => {
      const inv = invites.get(String(code || ""));
      if (!inv || socket.data.stu?.id !== inv.to) return cb?.({ ok: false });
      dropInvite(inv.code);
      const room = rooms.get(inv.code);
      if (room?.invite && !room.players[1]) {
        room.invite.state = "declined";
        emitRoom(room);
      }
      cb?.({ ok: true });
    });

    socket.on("duel:join", ({ code, name } = {}, cb) => {
      const room = rooms.get(String(code || "").trim());
      if (!room) return cb?.({ ok: false, error: "no-room" });
      const clean = cleanName(name);
      if (!clean) return cb?.({ ok: false, error: "name" });
      const { room: mine, index: myIndex } = context(socket);
      if (mine === room) return cb?.(welcome(room, myIndex));
      if (room.players[1]) return cb?.({ ok: false, error: "full" });
      room.players[1] = newPlayer(clean, socket.id);
      // The room is full: the invite (if any) is taken.
      dropInvite(room.code);
      // Someone joining after the last round: a fresh lobby.
      if (room.phase === "result") {
        room.phase = "lobby";
        room.result = null;
      }
      attach(socket, room, 1);
      cb?.(welcome(room, 1));
      emitRoom(room);
    });

    socket.on("duel:rejoin", ({ code, token } = {}, cb) => {
      const room = rooms.get(String(code || ""));
      const index = room ? room.players.findIndex((p) => p && typeof token === "string" && p.token === token) : -1;
      if (index < 0) return cb?.({ ok: false, error: "no-room" });
      attach(socket, room, index);
      cb?.(welcome(room, index));
      emitRoom(room);
    });

    socket.on("duel:settings", ({ settings } = {}, cb) => {
      const { room, index } = context(socket);
      if (!room || index !== 0 || room.phase === "playing") return cb?.({ ok: false });
      room.settings = cleanSettings(settings, room.settings);
      cb?.({ ok: true });
      emitRoom(room);
    });

    socket.on("duel:lobby", (_payload, cb) => {
      const { room, index } = context(socket);
      if (!room || index !== 0 || room.phase !== "result") return cb?.({ ok: false });
      room.phase = "lobby";
      room.result = null;
      cb?.({ ok: true });
      emitRoom(room);
    });

    socket.on("duel:start", (payload = {}, cb) => {
      const { room, index } = context(socket);
      if (!room) return cb?.({ ok: false, error: "no-room" });
      if (room.phase === "playing") return cb?.({ ok: false, error: "playing" });
      // From the lobby only the opener starts; after a round, either one.
      if (room.phase === "lobby" && index !== 0) return cb?.({ ok: false });
      if (!room.players[1]?.connected || !room.players[0]?.connected) return cb?.({ ok: false, error: "no-peer" });
      const round = cleanRound(payload, room.settings.game);
      if (!round) return cb?.({ ok: false, error: "round" });
      startRound(room, round);
      cb?.({ ok: true });
    });

    socket.on("duel:move", (raw = {}, cb) => {
      const { room, player, index } = context(socket);
      if (!room || room.phase !== "playing" || Number(raw?.round) !== room.round.id) return cb?.({ ok: false });
      const now = Date.now();
      player.moves = player.moves.filter((at) => now - at < 1000);
      if (player.moves.length >= MOVES_PER_SEC && !raw.done) return cb?.({ ok: false });
      player.moves.push(now);
      const prev = player.snap || freshSnap();
      const game = room.round.game;
      // "Who's first" goes by duel:buzz.
      if (prev.done || game === "buzz") return cb?.({ ok: false });
      const n = room.round.questions.length;
      const elapsed = Math.max(0, now - room.round.startsAt);
      // Only forward, and no faster than a quick player could. The tug's
      // questions come round again: no end to how many.
      const quick = Math.floor(elapsed / MIN_STEP_MS) + 1;
      const cap = game === "tug" ? quick : Math.min(n, quick);
      const i = Math.max(prev.i, Math.min(cap, Math.floor(Number(raw.i)) || 0));
      const m = Math.max(prev.m, Math.min(999, Math.floor(Number(raw.m)) || 0));
      const done = game !== "tug" && !!raw.done && i >= n;
      const time = done ? Math.min(elapsed, Math.max(n * MIN_STEP_MS, Math.floor(Number(raw.time)) || elapsed)) : 0;
      if (game === "pairs" || game === "order") {
        // Pairs: the ones found (back on the board after a reload).
        const keys = game === "pairs" ? new Set(room.round.questions.map((q) => q.key)) : null;
        const opts = keys && Array.isArray(raw.opts) ? [...new Set(raw.opts.slice(0, MAX_QUESTIONS).map((k) => str(k, 120)).filter((k) => keys.has(k)))] : prev.opts;
        player.snap = { i, m, opts, tap: "", ok: false, done, time };
      } else {
        const q = room.round.questions[room.round.order[game === "tug" ? i % n : Math.min(i, n - 1)]];
        const keys = new Set(q.options.map((o) => o.key));
        const opts = Array.isArray(raw.opts) ? raw.opts.slice(0, 4).map((k) => str(k, 120)).filter((k) => keys.has(k)) : prev.i === i ? prev.opts : [];
        const tap = keys.has(raw.tap) ? raw.tap : "";
        player.snap = { i, m, opts, tap, ok: !!tap && tap === q.answer, done, time };
      }
      if (done && room.round.firstDone < 0) room.round.firstDone = index;
      const other = room.players[1 - index];
      const otherSocket = other && io.sockets.sockets.get(other.socketId);
      if (otherSocket && other.connected) otherSocket.emit("duel:peer", { round: room.round.id, ...player.snap });
      cb?.({ ok: true });
      if (done || game === "tug") judge(room);
    });

    // "Who's first": a tap on the shared question. The first right one takes
    // the point; a wrong one is out of this question.
    socket.on("duel:buzz", (raw = {}, cb) => {
      const { room, player, index } = context(socket);
      if (!room || room.phase !== "playing" || room.round.game !== "buzz" || Number(raw?.round) !== room.round.id) return cb?.({ ok: false });
      const now = Date.now();
      player.moves = player.moves.filter((at) => now - at < 1000);
      if (player.moves.length >= MOVES_PER_SEC) return cb?.({ ok: false });
      player.moves.push(now);
      const round = room.round;
      const b = round.buzz;
      if (now < round.startsAt || b.state !== "ask" || Number(raw.q) !== b.q || b.out[index]) return cb?.({ ok: false, error: "late" });
      const q = round.questions[round.order[b.q]];
      const tap = str(raw.tap, 120);
      if (!q.options.some((o) => o.key === tap)) return cb?.({ ok: false });
      if (tap === q.answer) {
        b.scores[index]++;
        b.state = "won";
        b.by = index;
      } else {
        b.out[index] = true;
        b.miss[index]++;
        if (b.out.every(Boolean)) b.state = "none";
      }
      cb?.({ ok: true });
      io.to(`duel:${room.code}`).emit("duel:buzz", buzzView(round));
      if (b.state !== "ask") b.timer = setTimeout(() => nextBuzz(room, round), b.state === "won" ? BUZZ_NEXT_MS : BUZZ_NONE_MS);
    });

    socket.on("duel:leave", (_payload, cb) => {
      leaveRoom(socket);
      cb?.({ ok: true });
    });

    socket.on("disconnect", () => {
      const { room, player, index } = context(socket);
      if (!room) return;
      player.connected = false;
      player.dropTimer = setTimeout(() => {
        if (rooms.get(room.code) === room && room.players[index] === player && !player.connected) removePlayer(room, index);
      }, DROP_GRACE_MS);
      watchEmpty(room);
      emitRoom(room);
    });
  });
}

module.exports = { mount, cleanRound, cleanQuestion };
