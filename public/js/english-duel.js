/* Duel (דו-קרב) — two players, each on their own phone, with the friend's
   progress on top of the screen. (Built 2026-12-15 as one screen split in
   two; on 2026-12-16 the user said: no split screen, only each on their
   own phone — ONE_SCREEN = false hides it, the code stays.) Each player
   has the same questions of one English topic. The winner is the one who finishes
   first, or the one with the fewest mistakes (the teacher's pick).

   Route: #duel/<topic id> on the English topics page (english-learning.js
   calls EnglishDuel.open / close). The players pick ONE of the topic's
   exercises, and every question of the round is from it (2026-12-20, the
   user's ask — never a mix): a multiple-choice one (choice,
   sentence-choice, true/false, picture, pick-picture, translate) or a
   "build the sentence" one — nothing to type, no sound (two players, one
   speaker). Nothing is saved but the setup (names, rule, count) in this
   browser.

   Keyboard (a teacher's laptop): the player on the right answers with
   7 8 9 0, the one on the left with 1 2 3 4. On a touch screen both tap at
   once (pointerdown, so two fingers don't cancel each other's click).

   Two phones (2026-12-16, the user's ask): each player on their own phone
   (lib/duel-online.js, socket.io, loaded only then). The other one's screen
   isn't shown (it confused): a road on top, me and the friend driving on it
   to the finish line. One opens a room — a 4-digit code and a link,
   #duel/code/<code> — the other joins with it. The opener picks the topic,
   the rule and the count; either one starts another round after a result.
   The room's code and token stay in sessionStorage, so a reload goes back in.

   Inviting a classmate (2026-12-16, the user's ask): the class board's
   window on the student's page opens #duel/invite/<ref>/<name> — two
   phones, the topic picked here, and "שליחת הזמנה" opens a room for him
   (lib/duel-online.js sends it to his pages, duel-invite.js). He accepts
   into #duel/code/<code>/go, which joins at once with his first name.

   Appended to <body>: position: fixed needs !important there
   (ambient-bg.css), see english-duel.css. */

(function () {
  "use strict";

  const SUPPORTED = ["choice", "sentence-choice", "truefalse", "picture", "pick-picture", "translate"];
  // A topic with fewer questions than this gets no duel.
  const MIN_ITEMS = 6;
  const COUNTS = [6, 10, 15];
  const RULES = ["first", "fewest"];
  const MAX_OPTIONS = 4;
  const RIGHT_NEXT_MS = 450;
  // "Fewest mistakes": time to see the right answer before the next question.
  const WRONG_NEXT_MS = 1300;
  // "First to finish": a wrong answer stops the player this long, then they try again.
  const PENALTY_MS = 1500;
  const COUNT_STEP_MS = 750;
  // The "player VS player" opening before the 3-2-1 (2026-12-20, the user's
  // ask). Two phones: the server's start waits for it (lib/duel-online.js
  // INTRO_MS); a phone back in with less time left skips it.
  const INTRO_MS = 2400;
  const INTRO_OUT_MS = 380;
  const INTRO_MIN_MS = 900;
  // Finishing this close together with the same mistakes is a tie.
  const TIE_MS = 500;
  const NAME_MAX = 14;
  const SAVE_KEY = "pleyi-duel";
  const KEYS_RIGHT = ["7", "8", "9", "0"];
  const KEYS_LEFT = ["1", "2", "3", "4"];
  // One screen split in two: OFF (2026-12-16, the user's ask: "only each
  // on their own phone"). The setup then has no "מסך אחד / שני טלפונים".
  const ONE_SCREEN = false;
  const MODES = ONE_SCREEN ? ["one", "online"] : ["online"];
  const NET_KEY = "pleyi-duel-net";
  // No setup screen (2026-12-24, the user's ask: "תסיר את כל אפשרויות
  // הבחירה, שישר ייפתח קרב עם תלמיד שמזמינים"): no name, exercise, game,
  // rule or count to pick. The topic's "דו-קרב" asks only who to invite
  // (a classmate from the class board; without a student's link, a room
  // with a code), the board's "הזמנה לדו-קרב" invites at once, and the
  // round starts by itself when the friend comes in. The duel is a question
  // race (or "בונים משפטים") on one of the topic's exercises, DEFAULT_COUNT
  // questions, first to finish wins. false brings the setup screen back.
  const QUICK = true;
  const DEFAULT_COUNT = 10;

  /* Kinds of duel (2026-12-16, the user's ask: "כמה סוגים, לפי העניין"):
     each topic offers the ones its exercises can feed.
       race  — the same questions, first to finish (or fewest mistakes).
       tug   — a rope: every right answer pulls it a step; ROPE_WIN steps
               ahead wins, or whoever has it when TUG_MS is up.
       buzz  — one question for both at once: the first right answer takes
               the point; most points wins.
       order — the topic's "build the sentence" items, tapped word by word.
     "pairs" (the topic's match pairs on boards) was taken out on
     2026-12-16 (the user: "בלי משחק הזיכרון"); its code stays, unreachable. */
  const GAMES = ["race", "tug", "buzz", "order"];
  // Which games have the "who wins" choice; the others have their own rule.
  const RULE_GAMES = ["race", "order"];
  // Which ones ask "how many".
  const COUNT_GAMES = ["race", "buzz", "order"];
  const QUESTION_GAMES = ["race", "tug", "buzz"];
  const ROPE_WIN = 5;
  const TUG_MS = 120000;
  // The tug's questions come round again; this many in its round.
  const TUG_POOL = 15;
  const BUZZ_NEXT_MS = 1300;
  const BUZZ_NONE_MS = 1700;
  const BOARD_MAX = 6;
  const ORDER_MAX_WORDS = 8;
  const PAIR_PENALTY_MS = 1200;

  const STR = {
    he: {
      title: "דו-קרב",
      player: (n) => `שחקן ${n}`,
      nameLabel: (n) => `השם של שחקן ${n}`,
      namePlaceholder: "כתבו שם",
      topic: "נושא",
      change: "החלפה",
      pickTopic: "בוחרים נושא",
      exercise: "תרגיל",
      changeTopic: "החלפת נושא",
      pickExercise: "על איזה תרגיל מתחרים?",
      back: "חזרה",
      rule: "מי מנצח?",
      ruleFirst: "מי שמסיים ראשון",
      ruleFewest: "הכי פחות טעויות",
      ruleFirstNote: "טעות עוצרת את השחקן לרגע",
      ruleFewestNote: "אותן טעויות? המהיר מנצח",
      count: "כמה שאלות?",
      start: "מתחילים!",
      go: "צאו!",
      mistakes: (n) => (n === 1 ? "טעות אחת" : `${n} טעויות`),
      mistakesShort: "טעויות",
      tryAgain: "נסו שוב",
      done: "סיימת!",
      waiting: (name) => `מחכים ל${name}`,
      wins: (name) => `${name} ניצח!`,
      tie: "תיקו!",
      whyFirst: "סיים ראשון",
      whyFewest: "הכי פחות טעויות",
      whyFaster: "אותן טעויות, אבל מהר יותר",
      whyTie: "אותן טעויות ואותו זמן",
      stoppedAt: (n, total) => `עצר ב־${n}/${total}`,
      again: "עוד סיבוב",
      otherTopic: "נושא אחר",
      exit: "יציאה",
      close: "סגירה",
      rotate: "סיבוב החצי העליון",
      yes: "נכון",
      no: "לא נכון",
      progress: (n, total) => `שאלה ${n} מתוך ${total}`,
      modeOne: "מסך אחד",
      modeOnline: "שני טלפונים",
      myName: "השם שלך",
      openRoom: "פתיחת חדר",
      backToRoom: "חזרה לחדר",
      haveCode: "קיבלתם קוד מחבר?",
      join: "הצטרפות",
      code: "הקוד",
      roomCode: "הקוד של החדר",
      shareLink: "שליחת קישור",
      linkCopied: "הקישור הועתק",
      shareText: (code) => `בואו לדו-קרב באנגלית! הקוד: ${code}`,
      sendCode: "שלחו לחבר את הקוד או את הקישור",
      me: "אני",
      friend: "חבר",
      waitFriend: "מחכים לחבר",
      waitHost: (name) => `מחכים ש־${name} יתחיל`,
      questionsN: (n) => `${n} שאלות`,
      edit: "שינוי",
      leaveRoom: "יציאה מהחדר",
      errNoRoom: "אין חדר עם הקוד הזה",
      errFull: "בחדר הזה כבר יש שני שחקנים",
      errNet: "אין חיבור לאינטרנט. נסו שוב",
      errCode: "הקוד הוא 4 ספרות",
      errStart: "לא הצלחנו להתחיל. נסו שוב",
      away: "הקשר נותק",
      reconnecting: "מתחברים מחדש",
      whyLeft: "היריב יצא מהמשחק",
      closedTitle: "החדר נסגר",
      closedText: "מי שפתח את החדר יצא ממנו",
      rival: "היריב",
      sendInvite: "שליחת הזמנה",
      inviteSent: (name) => `ההזמנה נשלחה ל${name}`,
      inviteAway: (name) => `${name} לא באתר עכשיו. ההזמנה תחכה לו 10 דקות`,
      inviteDeclined: (name) => `${name} לא יכול עכשיו`,
      errInvite: "לא הצלחנו לשלוח את ההזמנה",
      pickMate: "את מי מזמינים?",
      loadingMates: "טוענים את הכיתה",
      openingRoom: "פותחים את החדר",
      sendingInvite: (name) => `שולחים הזמנה ל${name}`,
      otherMate: "להזמין מישהו אחר",
      startingSoon: "מיד מתחילים",
      retry: "נסו שוב",
      game: "איזה משחק?",
      game_race: "מרוץ שאלות",
      game_tug: "משיכת חבל",
      game_buzz: "מי ראשון?",
      game_pairs: "זוגות",
      game_order: "בונים משפטים",
      note_race: "אותן שאלות לשניים",
      note_tug: "כל תשובה נכונה מושכת את החבל אליכם",
      note_buzz: "שאלה אחת לשניים. מי שעונה נכון ראשון מקבל נקודה",
      note_pairs: "מוצאים את הזוגות הכי מהר",
      note_order: "לוחצים על המילים לפי הסדר",
      countQ: "כמה שאלות?",
      countPairs: "כמה זוגות?",
      countOrder: "כמה משפטים?",
      pairsN: (n) => `${n} זוגות`,
      sentencesN: (n) => `${n} משפטים`,
      ropeTime: "2 דקות",
      points: (n) => (n === 1 ? "נקודה אחת" : `${n} נקודות`),
      rights: (n) => (n === 1 ? "תשובה נכונה אחת" : `${n} תשובות נכונות`),
      whyRope: "משך את החבל עד הסוף",
      whyTime: "הזמן נגמר והחבל אצלו",
      whyTimeTie: "הזמן נגמר והחבל באמצע",
      whyPoints: "הכי הרבה נקודות",
      whyTiePoints: "אותו מספר נקודות",
      faster: (name) => `${name} היה מהיר יותר`,
      nextOne: "חכו לשאלה הבאה",
      noneRight: "אף אחד לא צדק",
      pickPair: "לוחצים על מילה ואז על הזוג שלה",
      orderTap: "לחצו על המילים לפי הסדר",
    },
    en: {
      title: "Duel",
      player: (n) => `Player ${n}`,
      nameLabel: (n) => `Player ${n}'s name`,
      namePlaceholder: "Name",
      topic: "Topic",
      change: "Change",
      pickTopic: "Choose a topic",
      exercise: "Exercise",
      changeTopic: "Change topic",
      pickExercise: "Which exercise is the duel on?",
      back: "Back",
      rule: "Who wins?",
      ruleFirst: "First to finish",
      ruleFewest: "Fewest mistakes",
      ruleFirstNote: "A mistake stops the player for a moment",
      ruleFewestNote: "Same mistakes? The faster one wins",
      count: "How many questions?",
      start: "Start!",
      go: "Go!",
      mistakes: (n) => (n === 1 ? "1 mistake" : `${n} mistakes`),
      mistakesShort: "mistakes",
      tryAgain: "Try again",
      done: "Done!",
      waiting: (name) => `Waiting for ${name}`,
      wins: (name) => `${name} wins!`,
      tie: "A tie!",
      whyFirst: "Finished first",
      whyFewest: "Fewest mistakes",
      whyFaster: "Same mistakes, but faster",
      whyTie: "Same mistakes and the same time",
      stoppedAt: (n, total) => `Stopped at ${n}/${total}`,
      again: "Play again",
      otherTopic: "Another topic",
      exit: "Exit",
      close: "Close",
      rotate: "Turn the top half",
      yes: "True",
      no: "False",
      progress: (n, total) => `Question ${n} of ${total}`,
      modeOne: "One screen",
      modeOnline: "Two phones",
      myName: "Your name",
      openRoom: "Open a room",
      backToRoom: "Back to the room",
      haveCode: "Got a code from a friend?",
      join: "Join",
      code: "Code",
      roomCode: "Room code",
      shareLink: "Send a link",
      linkCopied: "Link copied",
      shareText: (code) => `Come to an English duel! The code: ${code}`,
      sendCode: "Send your friend the code or the link",
      me: "Me",
      friend: "Friend",
      waitFriend: "Waiting for a friend",
      waitHost: (name) => `Waiting for ${name} to start`,
      questionsN: (n) => `${n} questions`,
      edit: "Change",
      leaveRoom: "Leave the room",
      errNoRoom: "There's no room with this code",
      errFull: "This room already has two players",
      errNet: "No internet connection. Try again",
      errCode: "The code is 4 digits",
      errStart: "Couldn't start. Try again",
      away: "Connection lost",
      reconnecting: "Reconnecting",
      whyLeft: "The other player left",
      closedTitle: "The room was closed",
      closedText: "The player who opened it left",
      rival: "Rival",
      sendInvite: "Send the invite",
      inviteSent: (name) => `The invite was sent to ${name}`,
      inviteAway: (name) => `${name} isn't on the site now. The invite will wait 10 minutes`,
      inviteDeclined: (name) => `${name} can't play now`,
      errInvite: "Couldn't send the invite",
      pickMate: "Who do you invite?",
      loadingMates: "Loading the class",
      openingRoom: "Opening the room",
      sendingInvite: (name) => `Inviting ${name}`,
      otherMate: "Invite someone else",
      startingSoon: "Starting in a moment",
      retry: "Try again",
      game: "Which game?",
      game_race: "Question race",
      game_tug: "Tug of war",
      game_buzz: "Who's first?",
      game_pairs: "Pairs",
      game_order: "Build sentences",
      note_race: "The same questions for both",
      note_tug: "Every right answer pulls the rope to you",
      note_buzz: "One question for both. The first right answer gets the point",
      note_pairs: "Find the pairs as fast as you can",
      note_order: "Tap the words in the right order",
      countQ: "How many questions?",
      countPairs: "How many pairs?",
      countOrder: "How many sentences?",
      pairsN: (n) => `${n} pairs`,
      sentencesN: (n) => `${n} sentences`,
      ropeTime: "2 minutes",
      points: (n) => (n === 1 ? "1 point" : `${n} points`),
      rights: (n) => (n === 1 ? "1 right answer" : `${n} right answers`),
      whyRope: "Pulled the rope all the way",
      whyTime: "Time's up, and the rope was on their side",
      whyTimeTie: "Time's up, and the rope was in the middle",
      whyPoints: "Most points",
      whyTiePoints: "The same points",
      faster: (name) => `${name} was faster`,
      nextOne: "Wait for the next question",
      noneRight: "Nobody got it",
      pickPair: "Tap a word, then its pair",
      orderTap: "Tap the words in order",
    },
  };

  const ICONS = {
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`,
    swap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>`,
    rotate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg>`,
    cross: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`,
    share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M8.3 10.8l7.4-4M8.3 13.2l7.4 4"/></svg>`,
    screen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M12 4v12.5M8.5 20.5h7"/></svg>`,
    phones: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="7.5" height="14" rx="1.8"/><rect x="14" y="5" width="7.5" height="14" rx="1.8"/><path d="M5.5 16h1.5M17 16h1.5"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2z" fill="#ffe135" stroke="#000" stroke-width="2" stroke-linejoin="round"/></svg>`,
    star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill="#ffe135" stroke="#000" stroke-width="2" stroke-linejoin="round"/></svg>`,
  };

  // The games' chips in the setup: flat, a light and a shade, no ink.
  const GAME_ICONS = {
    race: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 4v25" stroke="#44454f" stroke-width="3" stroke-linecap="round"/><path d="M9 5h17l-3.5 5.5L26 16H9z" fill="#fff"/><path d="M9 5h4.2v3.7H9zM17.5 5h4.3v3.7h-4.3zM13.2 8.7h4.3v3.6h-4.3zM21.8 8.7h3l-1.6 2.6 .8 1H21.8zM9 12.3h4.2V16H9zM17.5 12.3h4.3V16h-4.3z" fill="#2b2b33"/></svg>`,
    tug: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 17c4-2 7 2 10 0s5-2 8 0 7 2 10 0" fill="none" stroke="#c98a3c" stroke-width="3.4" stroke-linecap="round"/><path d="M2 16.2c4-2 7 2 10 0" fill="none" stroke="#e8b46a" stroke-width="1.2" stroke-linecap="round"/><circle cx="16" cy="16.6" r="4" fill="#ff5a5a"/><circle cx="14.8" cy="15.4" r="1.3" fill="#ffb0b0"/><path d="M3 9v14M29 9v14" stroke="#4da6ff" stroke-width="3" stroke-linecap="round"/></svg>`,
    buzz: `<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="25" rx="12" ry="4" fill="#44454f"/><path d="M6 21c0-6 4.5-10 10-10s10 4 10 10c0 2.2-4.5 4-10 4s-10-1.8-10-4z" fill="#ff4d5e"/><path d="M10 17c1.2-2.6 3.4-4 6-4.2" fill="none" stroke="#ffb3ba" stroke-width="2.2" stroke-linecap="round"/><path d="M16 2.5v4M8.5 5l2 3M23.5 5l-2 3" stroke="#ffb400" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    pairs: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="6" width="13" height="18" rx="3" fill="#4da6ff" transform="rotate(-8 9.5 15)"/><rect x="16" y="8" width="13" height="18" rx="3" fill="#ff9f43" transform="rotate(8 22.5 17)"/><path d="M7 13h6M7 17h4" stroke="#d6ebff" stroke-width="2.2" stroke-linecap="round" transform="rotate(-8 9.5 15)"/><circle cx="22.5" cy="17" r="3.2" fill="#ffe6c9" transform="rotate(8 22.5 17)"/></svg>`,
    order: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="7" width="12" height="8" rx="2.2" fill="#7ee08c"/><rect x="16" y="7" width="14" height="8" rx="2.2" fill="#ffd23f"/><rect x="6" y="18" width="16" height="8" rx="2.2" fill="#4da6ff"/><path d="M5 10.5h6M19 10.5h8M9 21.5h10" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/></svg>`,
  };

  // The opening's bolt behind the VS: flat yellow, a light side, ink.
  const INTRO_BOLT = `<svg class="duel-intro-bolt" viewBox="0 0 100 140" aria-hidden="true"><path d="M60 4 14 78h30l-12 58 56-84H56z" fill="#ffe135" stroke="#000" stroke-width="6" stroke-linejoin="round"/><path d="M55 16 25 70h10" fill="none" stroke="#fff6b0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const TROPHY = `
    <svg class="duel-trophy" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M33 24H16v10c0 14 10 22 22 22" class="duel-tr-handle"/>
      <path d="M87 24h17v10c0 14-10 22-22 22" class="duel-tr-handle"/>
      <path d="M32 14h56v28c0 18-12 32-28 32S32 60 32 42z" class="duel-tr-cup"/>
      <path d="M44 22v18c0 9 5 16 12 19" class="duel-tr-shine"/>
      <path d="M52 74h16v14H52z" class="duel-tr-cup"/>
      <path d="M38 88h44v16H38z" class="duel-tr-base"/>
      <path d="M60 30l3.5 7.4 8 1-5.9 5.5 1.5 8-7.1-3.9-7.1 3.9 1.5-8-5.9-5.5 8-1z" class="duel-tr-star"/>
    </svg>`;

  /* ── Helpers ── */

  function lang() {
    return window.I18n?.lang === "en" ? "en" : "he";
  }

  function t(key, ...args) {
    const val = STR[lang()][key];
    return typeof val === "function" ? val(...args) : val;
  }

  function loc(obj, field) {
    return (lang() === "en" && obj?.[`${field}En`]) || obj?.[field] || "";
  }

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  }

  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function clockText(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  }

  function cleanName(name, n) {
    const clean = String(name || "")
      .replace(/[\u0000-\u001f<>]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, NAME_MAX);
    return clean || t("player", n);
  }

  function readSaved() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    } catch {
      return {};
    }
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ names: setup.names, rule: setup.rule, count: setup.count, flip: setup.flip, mode: setup.mode, me: setup.me, game: setup.game }));
    } catch {
      /* ignore */
    }
  }

  /* ── Questions: the topic's multiple-choice items, one shape for all ──
     { kind, title, text?, hint?, context?, he?, img?, pic?, options: [{ key,
       label?, img? }], answer: key, optDir, long?, tf? } */

  function topics() {
    return window.ENGLISH_TOPICS || [];
  }

  function findTopic(id) {
    return topics().find((topic) => topic.id === id) || null;
  }

  function vocabItem(id) {
    const v = window.ENGLISH_VOCAB?.[id];
    return v ? { word: id, en: v.en, he: v.he, img: `/images/english/vocab/${v.img || id}.svg` } : null;
  }

  // The right answer and up to three others, as option objects.
  function textOptions(list, answer) {
    const all = [...new Set((list || []).map(String))];
    const right = String(answer);
    if (!all.includes(right)) return null;
    const others = shuffle(all.filter((opt) => opt !== right)).slice(0, MAX_OPTIONS - 1);
    return others.length ? [right, ...others].map((opt) => ({ key: opt, label: opt })) : null;
  }

  // The item and up to three other words of the exercise, none with the same label.
  function wordOptions(ex, item, label) {
    const seen = new Set([label(item)]);
    const others = shuffle((ex.words || []).map(vocabItem).filter(Boolean))
      .filter((w) => w.word !== item.word && !seen.has(label(w)) && seen.add(label(w)))
      .slice(0, MAX_OPTIONS - 1);
    return others.length ? [item, ...others] : null;
  }

  function itemsOf(ex) {
    const title = loc(ex, "title");
    const questions = ex.questions || [];
    const words = (ex.words || []).map(vocabItem).filter(Boolean);
    switch (ex.type) {
      case "choice":
        return questions.flatMap((q) => {
          if (!q.text || q.math || q.fig || q.answer == null) return [];
          const options = textOptions(q.options || ex.options, q.answer);
          if (!options) return [];
          const letters = options.every((opt) => opt.label.length === 1);
          return [{ kind: "sentence", title, text: q.text, hint: q.hint || "", context: q.context || "", pic: q.pic ? vocabItem(q.pic) : null, options, answer: String(q.answer), optDir: "ltr", letters }];
        });
      case "sentence-choice":
        return questions.flatMap((q) => {
          const options = textOptions(q.options, q.answer);
          return options ? [{ kind: "sentences", title, he: q.he || "", context: q.context || "", options, answer: String(q.answer), optDir: "ltr", long: true }] : [];
        });
      case "truefalse":
        return questions
          .filter((q) => q.text && typeof q.correct === "boolean" && !q.math && !q.fig)
          .map((q) => ({
            kind: "tf",
            title,
            text: q.text,
            img: q.img || "",
            options: [
              { key: "t", label: t("yes"), icon: ICONS.check },
              { key: "f", label: t("no"), icon: ICONS.cross },
            ],
            answer: q.correct ? "t" : "f",
            optDir: lang() === "he" ? "rtl" : "ltr",
            tf: true,
          }));
      case "picture":
        return words.flatMap((item) => {
          const opts = wordOptions(ex, item, (w) => w.en);
          // `sayUnder` (a reading exercise): the word's sound under the picture.
          const say = ex.sayUnder ? window.ENGLISH_SAY?.[String(item.en).toLowerCase()] || "" : "";
          return opts ? [{ kind: "picture", title, img: item.img, say, options: opts.map((w) => ({ key: w.word, label: w.en })), answer: item.word, optDir: "ltr" }] : [];
        });
      case "pick-picture":
        return words.flatMap((item) => {
          const opts = wordOptions(ex, item, (w) => w.img);
          return opts ? [{ kind: "word", title, text: item.en, textDir: "ltr", options: opts.map((w) => ({ key: w.word, img: w.img })), answer: item.word, optDir: "ltr", pics: true }] : [];
        });
      case "translate": {
        const toHe = ex.dir === "en-he";
        const label = (w) => (toHe ? w.he : w.en);
        return words.flatMap((item) => {
          const opts = wordOptions(ex, item, label);
          return opts
            ? [{ kind: "word", title, text: toHe ? item.en : item.he, textDir: toHe ? "ltr" : "rtl", options: opts.map((w) => ({ key: w.word, label: label(w) })), answer: item.word, optDir: toHe ? "rtl" : "ltr" }]
            : [];
        });
      }
      default:
        return [];
    }
  }

  const HEBREW = /[֐-׿]/;

  function pairSide(label, img = "") {
    if (img) return { img };
    const text = String(label ?? "").trim();
    return { label: text, dir: HEBREW.test(text) ? "rtl" : "ltr" };
  }

  // The match exercises' pairs, { kind: "pair", key, a, b }: a word or a
  // phrase (a), and its picture, translation or short form (b).
  function pairsOf(ex) {
    if (Array.isArray(ex.pairs)) {
      return ex.pairs
        .filter((p) => String(p?.a ?? "").trim() && String(p?.b ?? "").trim())
        .map((p) => ({ kind: "pair", key: `${String(p.a).trim()}|${String(p.b).trim()}`.slice(0, 120), a: pairSide(p.a), b: pairSide(p.b) }));
    }
    return (ex.words || [])
      .map(vocabItem)
      .filter(Boolean)
      .map((w) => ({ kind: "pair", key: `${w.en}|pic`.slice(0, 120), a: pairSide(w.en), b: pairSide("", w.img) }));
  }

  // "Build the sentence": its words tapped in order. Long ones don't fit half a screen.
  function sentencesOf(ex) {
    const title = loc(ex, "title");
    return (ex.questions || [])
      .filter((q) => {
        const n = String(q?.answer || "").trim().split(/\s+/).length;
        return n >= 2 && n <= ORDER_MAX_WORDS;
      })
      .map((q) => ({ kind: "order", title, answer: String(q.answer).trim().replace(/\s+/g, " "), he: q.he || "" }));
  }

  // The exercise's instructions on each of its items, shown above the frame
  // as on the practice screen. Not one that sends to the speaker: the duel
  // has no sound.
  function withInstr(ex, list) {
    const text = loc(ex, "instructions");
    const instr = /רמקול|speaker/i.test(text) ? "" : text;
    return list.map((item) => ({ ...item, instr }));
  }

  /* One exercise a duel (2026-12-20, the user's ask: "כל התרגילים בדו קרב
     יהיו מסוג התרגיל שבחרו ובדיוק באותו התרגיל"): the players pick one of
     the topic's exercises, and every question of the round is from it —
     never a mix of the topic's exercises. A "build the sentence" exercise
     plays "בונים משפטים"; the others the question games. */

  // An exercise's items for its duel, its instructions on each.
  function exItems(ex) {
    if (!ex) return [];
    if (ex.type === "order") return withInstr(ex, sentencesOf(ex));
    return SUPPORTED.includes(ex.type) ? withInstr(ex, itemsOf(ex)) : [];
  }

  // The games one exercise can be played as.
  function gamesForEx(ex) {
    if (!ex) return [];
    return ex.type === "order" ? ["order"] : QUESTION_GAMES.slice();
  }

  const norm = (text) => String(text || "").trim().toLowerCase().replace(/\s+/g, " ");

  // What makes two items the same: a pair's either side (one word twice on a
  // board would match two cards), a question's whole text.
  function itemKeys(item) {
    if (item.kind === "pair") return [`a:${norm(item.a.label)}`, `b:${norm(item.b.label || item.b.img)}`];
    if (item.kind === "order") return [`o:${norm(item.answer)}`];
    return [[item.kind, item.text, item.he, item.img, item.answer].join("|")];
  }

  // The exercise's items, shuffled, each once, up to count.
  function buildRound(ex, count) {
    const out = [];
    const seen = new Set();
    for (const item of shuffle(exItems(ex))) {
      if (out.length >= count) break;
      const keys = itemKeys(item);
      if (keys.some((k) => seen.has(k))) continue;
      keys.forEach((k) => seen.add(k));
      out.push(item);
    }
    return out;
  }

  const sizeCache = new Map();

  // How many different items the exercise has.
  function poolSize(topic, ex) {
    if (!topic || !ex) return 0;
    const id = `${topic.id}/${ex.id}`;
    if (!sizeCache.has(id)) sizeCache.set(id, buildRound(ex, Infinity).length);
    return sizeCache.get(id);
  }

  // The topic's exercises a duel can be played on, in the topic's order.
  function duelExercises(topic) {
    return (topic?.exercises || []).filter((ex) => ex.id && gamesForEx(ex).length && poolSize(topic, ex) >= MIN_ITEMS);
  }

  function findExercise(topic, id) {
    return id ? duelExercises(topic).find((ex) => ex.id === id) || null : null;
  }

  // The exercise's name as its sticker on the topic page has it: Hebrew
  // only on the Hebrew site.
  function exName(ex) {
    if (!ex) return "";
    if (lang() === "en") return loc(ex, ex.cardTitleEn ? "cardTitle" : "title");
    const name = ex.cardTitle || ex.title || "";
    return window.ExerciseStickers ? window.ExerciseStickers.name(name, ex.type) : name;
  }

  function exIcon(ex) {
    return (ex && window.ExerciseStickers?.icon(ex.type)) || "";
  }

  function available(topicOrId) {
    const topic = typeof topicOrId === "string" ? findTopic(topicOrId) : topicOrId;
    return duelExercises(topic).length > 0;
  }

  // The picked exercise (null: none picked for this topic yet) and the game
  // set to one it can be played as.
  function fitGame(topic) {
    const ex = findExercise(topic, setup.exId);
    if (!ex) {
      setup.exId = "";
      return { ex: null, games: [] };
    }
    const games = gamesForEx(ex);
    if (!games.includes(setup.game)) setup.game = games[0];
    return { ex, games };
  }

  // QUICK: the duel's settings, no one picks them. One of the topic's
  // question exercises (a race), or its "build the sentence" one.
  function quickSettings(topic) {
    const list = duelExercises(topic);
    const races = list.filter((ex) => gamesForEx(ex).includes("race"));
    const pool = races.length ? races : list;
    const ex = pool[Math.floor(Math.random() * pool.length)] || null;
    setup.exId = ex?.id || "";
    setup.game = ex ? gamesForEx(ex)[0] : "race";
    setup.rule = "first";
    setup.count = DEFAULT_COUNT;
  }

  // The board's invite has no topic: the newest topic on the student's
  // route they practiced on this device, else the route's first one.
  function quickTopicId() {
    const path = window.englishShownPath ? window.englishShownPath(window.ENGLISH_PATH || []) : window.ENGLISH_PATH || [];
    const list = path.flatMap((stage) => stage.topics || []).filter((id) => available(id));
    let seen = {};
    try {
      seen = { ...JSON.parse(localStorage.getItem("pleyi-english-started") || "{}"), ...JSON.parse(localStorage.getItem("pleyi-english-best") || "{}") };
    } catch {
      /* ignore */
    }
    const done = new Set(Object.keys(seen).map((id) => id.split("/")[0]));
    return [...list].reverse().find((id) => done.has(id)) || list[0] || topics().find((topic) => available(topic))?.id || "";
  }

  /* ── State ── */

  const saved = readSaved();
  const setup = {
    names: Array.isArray(saved.names) ? saved.names.slice(0, 2).map((n) => String(n || "").slice(0, NAME_MAX)) : ["", ""],
    rule: RULES.includes(saved.rule) ? saved.rule : "first",
    count: COUNTS.includes(saved.count) ? saved.count : 10,
    flip: saved.flip !== false,
    mode: !ONE_SCREEN ? "online" : MODES.includes(saved.mode) ? saved.mode : "one",
    me: String(saved.me || "").slice(0, NAME_MAX),
    game: GAMES.includes(saved.game) ? saved.game : "race",
    topicId: "",
    // The picked exercise of the topic (empty: pick one first). Not kept:
    // every new duel asks which exercise first.
    exId: "",
  };
  while (setup.names.length < 2) setup.names.push("");

  let root = null;
  let back = "";
  let game = null;
  let onDone = null;
  // What shows: setup, picker, join, lobby, game, closed.
  let screen = "";
  // Two phones: { code, token, me (0 opened the room, 1 joined), room (the server's view) }.
  let net = null;
  // The classmate this setup invites (the class board): { ref, name }; the
  // room carries it once it's open.
  let inviteTo = null;
  const timers = new Set();

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function stopTimers() {
    timers.forEach(clearTimeout);
    timers.clear();
    if (game?.tick) clearInterval(game.tick);
  }

  const $ = (sel, el = root) => el?.querySelector(sel) || null;
  const $$ = (sel, el = root) => (el ? [...el.querySelectorAll(sel)] : []);

  /* ── Open / close ── */

  // back: where closing goes (a hash) — or `done`, a function, instead.
  // join: a room's code, from a link (#duel/code/<code>); auto: join it at
  // once (an accepted invite). invite: { ref, name } — a classmate to invite.
  function open({ topicId = "", back: backHash = "#", done = null, join = "", auto = false, invite = null } = {}) {
    const code = String(join || "").replace(/\D/g, "").slice(0, 4);
    const ref = String(invite?.ref || "").slice(0, 40);
    const sameInvite = !!ref && (inviteTo?.ref === ref || net?.inviteRef === ref);
    // Already on (the page's route ran again): the game or the room goes on.
    if (root && (net || (game && !game.over) || sameInvite) && (!code || code === net?.code) && (!ref || sameInvite)) {
      back = backHash;
      onDone = done;
      return;
    }
    if (QUICK && root && !code && (screen === "busy" || screen === "mates") && (ref ? lastMate?.ref === ref : screen === "mates" || !lastMate)) {
      // The route ran again while it loads or asks who: it goes on.
      back = backHash;
      onDone = done;
      return;
    }
    stopTimers();
    game = null;
    back = backHash;
    onDone = done;
    if (topicId && available(topicId)) setup.topicId = topicId;
    else if (!available(setup.topicId)) setup.topicId = "";
    // A new duel: which exercise is the first question.
    setup.exId = "";
    if (!root) {
      root = document.createElement("div");
      root.className = "duel";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "true");
      root.setAttribute("aria-label", t("title"));
      document.body.appendChild(root);
      root.addEventListener("pointerdown", onPointer);
      root.addEventListener("click", onClick);
      document.addEventListener("keydown", onKey, true);
    }
    root.dir = lang() === "he" ? "rtl" : "ltr";
    document.documentElement.classList.add("duel-open");
    if (code) {
      setup.mode = "online";
      inviteTo = null;
      // A reload on the link: back into that room, if this tab was in it.
      const session = !net && readSession();
      if (session?.code === code) {
        renderJoin(code);
        resume(session);
        return;
      }
      leaveNet();
      renderJoin(code);
      if (auto) {
        fillMyName().then(() => {
          if (!root || screen !== "join" || !setup.me.trim()) return;
          const input = $(".duel-name-input");
          if (input) input.value = setup.me;
          joinRoom();
        });
      }
      return;
    }
    if (QUICK) {
      setup.mode = "online";
      inviteTo = null;
      if (!setup.topicId) setup.topicId = quickTopicId();
      const mate = ref ? { ref, name: String(invite.name || "").trim().slice(0, 40) } : null;
      // Back after a reload, into the room this tab was in (the same
      // classmate's, from the board); else the invite goes out at once.
      const session = !net && readSession();
      const fresh = () => (mate ? quickCreate(mate) : startQuick());
      if (session && (!mate || session.ref === mate.ref)) {
        renderBusy(t("openingRoom"));
        resume(session).then((ok) => {
          if (!ok && root && screen === "busy") fresh();
        });
        return;
      }
      leaveNet();
      fresh();
      return;
    }
    if (ref) {
      // A room for this classmate; after a reload, back into it.
      setup.mode = "online";
      leaveNet();
      inviteTo = { ref, name: String(invite.name || "").trim().slice(0, 40) };
      fillMyName().then(() => {
        const input = $(".duel-name-input[data-me]");
        if (input && !input.value) input.value = setup.me;
      });
      if (setup.topicId) renderSetup();
      else renderPicker();
      const session = readSession();
      if (session) resume(session);
      return;
    }
    inviteTo = null;
    if (setup.topicId) renderSetup();
    else renderPicker();
    // Back after a reload, into the room this tab was in.
    const session = !net && readSession();
    if (session) resume(session);
  }

  // quiet: the page's own route closed it (the hash already changed).
  function close(quiet = false) {
    if (!root) return;
    quickRun++;
    leaveNet();
    stopTimers();
    game = null;
    document.removeEventListener("keydown", onKey, true);
    root.remove();
    root = null;
    screen = "";
    document.documentElement.classList.remove("duel-open");
    if (quiet) return;
    if (onDone) onDone();
    else if (back != null && location.hash !== back) location.hash = back;
  }

  function isOpen() {
    return !!root;
  }

  // On a student's own link, the name is theirs: their first name, when
  // none was written here yet.
  async function fillMyName() {
    if (setup.me.trim() || !window.StudentProgress?.key?.()) return;
    const student = await window.StudentProgress.profile?.().catch(() => null);
    const first = String(student?.name || "").trim().split(/\s+/)[0] || "";
    if (first && !setup.me.trim()) {
      setup.me = first.slice(0, NAME_MAX);
      save();
    }
  }

  /* ── Setup ── */

  function chips(list, current, attr, label) {
    return list
      .map((value) => `<button type="button" class="duel-chip${value === current ? " is-on" : ""}" data-${attr}="${esc(value)}" aria-pressed="${value === current}">${esc(label(value))}</button>`)
      .join("");
  }

  function renderSetup() {
    const topic = findTopic(setup.topicId);
    if (!topic) return renderPicker();
    const { ex, games } = fitGame(topic);
    if (!ex) return renderExPicker();
    screen = "setup";
    const size = poolSize(topic, ex);
    const counts = COUNTS.filter((n, i) => n <= size || i === 0 || COUNTS[i - 1] < size);
    if (!counts.includes(setup.count)) setup.count = counts[counts.length - 1];
    const online = setup.mode === "online";
    const inviting = online && !!inviteTo && !net;
    root.className = "duel duel--setup";
    root.innerHTML = `
      <div class="duel-setup">
        <button type="button" class="duel-x" data-act="close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">${ICONS.close}</button>
        <h2 class="duel-setup-title"><span class="duel-key">${esc(t("title"))}</span></h2>
        ${
          net || inviting || MODES.length < 2
            ? ""
            : `<div class="duel-modes" role="group">${MODES.map(
                (m) =>
                  `<button type="button" class="duel-mode${m === setup.mode ? " is-on" : ""}" data-mode="${m}" aria-pressed="${m === setup.mode}">${ICONS[m === "one" ? "screen" : "phones"]}<span>${esc(t(m === "one" ? "modeOne" : "modeOnline"))}</span></button>`
              ).join("")}</div>`
        }
        <div class="duel-setup-players">
          ${inviting ? `${meNameHtml("a")}<span class="duel-vs-stk" aria-hidden="true">VS</span>${rivalHtml(inviteTo.name)}` : online ? meNameHtml("a") : [0, 1]
            .map(
              (i) => `
                <label class="duel-name-stk duel-name-stk--${i ? "b" : "a"}">
                  <span class="duel-name-num">${esc(t("player", i + 1))}</span>
                  <input class="duel-name-input" type="text" maxlength="${NAME_MAX}" autocomplete="off" spellcheck="false" data-name="${i}" value="${esc(setup.names[i])}" placeholder="${esc(t("namePlaceholder"))}" aria-label="${esc(t("nameLabel", i + 1))}" />
                </label>
                ${i ? "" : `<span class="duel-vs-stk" aria-hidden="true">VS</span>`}`
            )
            .join("")}
        </div>
        <div class="duel-setup-row">
          <span class="duel-setup-label">${esc(t("exercise"))}</span>
          <button type="button" class="duel-topic-btn duel-ex-btn" data-act="pick-ex">
            ${exIcon(ex) ? `<span class="duel-ex-icon">${exIcon(ex)}</span>` : ""}
            <span class="duel-ex-names">
              <span class="duel-topic-name">${esc(exName(ex))}</span>
              <span class="duel-ex-topic">${esc(loc(topic, "title"))}</span>
            </span>
            <span class="duel-topic-change">${ICONS.swap}<span>${esc(t("change"))}</span></span>
          </button>
        </div>
        <div class="duel-setup-row">
          <span class="duel-setup-label">${esc(t("game"))}</span>
          <div class="duel-games">${games
            .map(
              (g) =>
                `<button type="button" class="duel-game${g === setup.game ? " is-on" : ""}" data-game="${g}" aria-pressed="${g === setup.game}">${GAME_ICONS[g]}<span>${esc(t(`game_${g}`))}</span></button>`
            )
            .join("")}</div>
          <p class="duel-setup-note">${esc(t(`note_${setup.game}`))}${setup.game === "tug" ? ` · ${esc(t("ropeTime"))}` : ""}</p>
        </div>
        ${
          RULE_GAMES.includes(setup.game)
            ? `<div class="duel-setup-row">
          <span class="duel-setup-label">${esc(t("rule"))}</span>
          <div class="duel-chips">${chips(RULES, setup.rule, "rule", (r) => t(r === "first" ? "ruleFirst" : "ruleFewest"))}</div>
          <p class="duel-setup-note">${esc(t(setup.rule === "first" ? "ruleFirstNote" : "ruleFewestNote"))}</p>
        </div>`
            : ""
        }
        ${
          COUNT_GAMES.includes(setup.game)
            ? `<div class="duel-setup-row">
          <span class="duel-setup-label">${esc(t(countLabel(setup.game)))}</span>
          <div class="duel-chips">${chips(counts, setup.count, "count", (n) => String(Math.min(n, size)))}</div>
        </div>`
            : ""
        }
        <button type="button" class="duel-start" data-act="${online ? "create" : "start"}">${esc(inviting ? t("sendInvite") : online ? t(net?.me === 0 ? "backToRoom" : "openRoom") : t("start"))}</button>
        ${online ? `<p class="duel-err" role="alert"></p>` : ""}
        ${online && !net && !inviting ? `<button type="button" class="duel-join-btn" data-act="join-open"><span>${esc(t("haveCode"))}</span><b>${esc(t("join"))}</b></button>` : ""}
      </div>`;
    bindNames();
    $(".duel-start")?.focus({ preventScroll: true });
  }

  function countLabel(g) {
    return g === "pairs" ? "countPairs" : g === "order" ? "countOrder" : "countQ";
  }

  // The lobby's summary: how long the round is.
  function countText(g, n) {
    if (g === "tug") return t("ropeTime");
    return t(g === "pairs" ? "pairsN" : g === "order" ? "sentencesN" : "questionsN", n);
  }

  // The classmate being invited: his name as the board shows it.
  function rivalHtml(name) {
    return `
      <div class="duel-name-stk duel-name-stk--b duel-lobby-stk">
        <span class="duel-name-num">${esc(t("rival"))}</span>
        <span class="duel-lobby-name"><bdi>${esc(name)}</bdi></span>
      </div>`;
  }

  // On two phones each one writes only their own name.
  function meNameHtml(side) {
    return `
      <label class="duel-name-stk duel-name-stk--${side} duel-name-stk--me">
        <span class="duel-name-num">${esc(t("myName"))}</span>
        <input class="duel-name-input" type="text" maxlength="${NAME_MAX}" autocomplete="off" spellcheck="false" data-me="1" value="${esc(setup.me)}" placeholder="${esc(t("namePlaceholder"))}" aria-label="${esc(t("myName"))}" />
      </label>`;
  }

  function bindNames() {
    $$(".duel-name-input").forEach((input) =>
      input.addEventListener("input", () => {
        if (input.dataset.me) setup.me = input.value.slice(0, NAME_MAX);
        else setup.names[+input.dataset.name] = input.value.slice(0, NAME_MAX);
        save();
      })
    );
  }

  function showError(text) {
    const el = $(".duel-err");
    if (el) el.innerHTML = text ? `${ICONS.cross}<span>${esc(text)}</span>` : "";
  }

  function setBusy(on) {
    const btn = $(".duel-start");
    if (!btn) return;
    btn.disabled = on;
    btn.classList.toggle("is-busy", on);
  }

  /* ── The topic picker: the path's stages, each with its topics ── */

  function renderPicker() {
    screen = "picker";
    root.className = "duel duel--setup";
    const path = window.ENGLISH_PATH || [];
    const listed = new Set();
    const stages = path
      .map((stage) => {
        const list = stage.topics.map(findTopic).filter((topic) => topic && !listed.has(topic.id) && available(topic));
        list.forEach((topic) => listed.add(topic.id));
        return { title: loc(stage, "title"), list };
      })
      .filter((stage) => stage.list.length);
    const rest = topics().filter((topic) => !listed.has(topic.id) && available(topic));
    if (rest.length) stages.push({ title: "", list: rest });
    root.innerHTML = `
      <div class="duel-setup duel-picker">
        <div class="duel-picker-head">
          ${setup.topicId ? `<button type="button" class="duel-x duel-x--back" data-act="setup" aria-label="${esc(t("back"))}" title="${esc(t("back"))}">${ICONS.back}</button>` : ""}
          <h2 class="duel-setup-title"><span class="duel-key">${esc(t("pickTopic"))}</span></h2>
          <button type="button" class="duel-x" data-act="close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">${ICONS.close}</button>
        </div>
        <div class="duel-picker-list">
          ${stages
            .map(
              (stage) => `
                <section class="duel-picker-stage">
                  ${stage.title ? `<h3 class="duel-picker-stage-title"><span class="duel-key">${esc(stage.title)}</span></h3>` : ""}
                  <div class="duel-picker-topics">
                    ${stage.list
                      .map(
                        (topic) =>
                          `<button type="button" class="duel-picker-topic${topic.id === setup.topicId ? " is-on" : ""}" data-topic="${esc(topic.id)}"><span>${esc(loc(topic, "title"))}</span></button>`
                      )
                      .join("")}
                  </div>
                </section>`
            )
            .join("")}
        </div>
      </div>`;
    ($(".duel-picker-topic.is-on") || $(".duel-picker-topic"))?.focus({ preventScroll: true });
    $(".duel-picker-topic.is-on")?.scrollIntoView({ block: "center" });
  }

  /* ── The exercise picker: the topic's exercises, as on its page ── */

  function renderExPicker() {
    const topic = findTopic(setup.topicId);
    if (!topic) return renderPicker();
    screen = "expicker";
    root.className = "duel duel--setup";
    const list = duelExercises(topic);
    const picked = !!findExercise(topic, setup.exId);
    root.innerHTML = `
      <div class="duel-setup duel-picker duel-expicker">
        <div class="duel-picker-head">
          <button type="button" class="duel-x duel-x--back" data-act="${picked ? "setup" : "pick"}" aria-label="${esc(t("back"))}" title="${esc(t("back"))}">${ICONS.back}</button>
          <h2 class="duel-setup-title"><span class="duel-key">${esc(t("pickExercise"))}</span></h2>
          <button type="button" class="duel-x" data-act="close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">${ICONS.close}</button>
        </div>
        <button type="button" class="duel-expicker-topic" data-act="pick">
          <span class="duel-topic-name">${esc(loc(topic, "title"))}</span>
          <span class="duel-topic-change">${ICONS.swap}<span>${esc(t("changeTopic"))}</span></span>
        </button>
        <div class="duel-picker-list">
          <div class="duel-picker-topics duel-ex-list">
            ${list
              .map(
                (ex) =>
                  `<button type="button" class="duel-picker-topic duel-ex-pick${ex.id === setup.exId ? " is-on" : ""}" data-ex="${esc(ex.id)}">${exIcon(ex) ? `<span class="duel-ex-icon">${exIcon(ex)}</span>` : ""}<span>${esc(exName(ex))}</span></button>`
              )
              .join("")}
          </div>
        </div>
      </div>`;
    ($(".duel-ex-pick.is-on") || $(".duel-ex-pick"))?.focus({ preventScroll: true });
  }

  /* ── Two phones: joining, the room, the line to the server ── */

  function renderJoin(code = "", error = "") {
    screen = "join";
    stopTimers();
    game = null;
    root.className = "duel duel--setup";
    root.innerHTML = `
      <div class="duel-setup duel-join">
        ${QUICK ? "" : `<button type="button" class="duel-x duel-x--back" data-act="setup" aria-label="${esc(t("back"))}" title="${esc(t("back"))}">${ICONS.back}</button>`}
        <button type="button" class="duel-x" data-act="close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">${ICONS.close}</button>
        <h2 class="duel-setup-title"><span class="duel-key">${esc(t("title"))}</span></h2>
        <label class="duel-code-stk duel-code-stk--input">
          <span class="duel-code-label">${esc(t("code"))}</span>
          <input class="duel-code-input" type="text" inputmode="numeric" autocomplete="off" maxlength="4" dir="ltr" value="${esc(code)}" placeholder="0000" aria-label="${esc(t("code"))}" />
        </label>
        <div class="duel-setup-players">${meNameHtml("b")}</div>
        <p class="duel-err" role="alert"></p>
        <button type="button" class="duel-start" data-act="join">${esc(t("join"))}</button>
      </div>`;
    bindNames();
    const codeInput = $(".duel-code-input");
    codeInput.addEventListener("input", () => {
      codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 4);
    });
    if (error) showError(error);
    const nameInput = $(".duel-name-input");
    (code.length < 4 ? codeInput : nameInput.value ? $(".duel-start") : nameInput)?.focus({ preventScroll: true });
  }

  function renderLobby() {
    if (!net?.room) return;
    screen = "lobby";
    stopTimers();
    game = null;
    const view = net.room;
    const s = view.settings;
    const topic = findTopic(s.topicId);
    const hosting = net.me === 0;
    const peer = view.players[1 - net.me];
    const g = GAMES.includes(s.game) ? s.game : "race";
    const ex = roomExercise(topic, s);
    const count = Math.min(s.count, poolSize(topic, ex) || s.count);
    // The classmate the room was opened for, while his place is empty.
    const inv = hosting && !peer ? view.invite : null;
    const note = inv
      ? t(inv.state === "declined" ? "inviteDeclined" : inv.online ? "inviteSent" : "inviteAway", inv.name)
      : hosting && !peer
        ? t("sendCode")
        : "";
    root.className = "duel duel--setup";
    root.innerHTML = `
      <div class="duel-setup duel-lobby">
        <button type="button" class="duel-x" data-act="close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">${ICONS.close}</button>
        <h2 class="duel-setup-title"><span class="duel-key">${esc(t("title"))}</span></h2>
        ${
          QUICK && view.invite
            ? ""
            : `<div class="duel-code-row">
          <div class="duel-code-stk">
            <span class="duel-code-label">${esc(t("roomCode"))}</span>
            <span class="duel-code-num" dir="ltr">${esc(view.code)}</span>
          </div>
          ${hosting ? `<button type="button" class="duel-share" data-act="share">${ICONS.share}<span class="duel-share-text">${esc(t("shareLink"))}</span></button>` : ""}
        </div>`
        }
        ${note ? `<p class="duel-setup-note${inv ? ` duel-invite-note is-${esc(inv.state)}` : ""}">${esc(note)}</p>` : ""}
        ${QUICK && inv?.state === "declined" && (mates ? mates.length > 1 : !!window.StudentProgress?.key?.()) ? `<button type="button" class="duel-join-btn" data-act="other-mate"><b>${esc(t("otherMate"))}</b></button>` : ""}
        <div class="duel-setup-players">
          ${lobbyPlayerHtml(0)}
          <span class="duel-vs-stk" aria-hidden="true">VS</span>
          ${lobbyPlayerHtml(1)}
        </div>
        <div class="duel-lobby-sum">
          <span class="duel-sum duel-sum--topic">${esc(loc(topic, "title") || s.topicId)}</span>
          ${ex ? `<span class="duel-sum duel-sum--ex">${exIcon(ex) ? `<span class="duel-ex-icon">${exIcon(ex)}</span>` : ""}<span>${esc(exName(ex))}</span></span>` : ""}
          ${
            QUICK
              ? ""
              : `<span class="duel-sum duel-sum--game">${GAME_ICONS[g]}<span>${esc(t(`game_${g}`))}</span></span>
          ${RULE_GAMES.includes(g) ? `<span class="duel-sum">${esc(t(s.rule === "first" ? "ruleFirst" : "ruleFewest"))}</span>` : ""}
          <span class="duel-sum">${esc(countText(g, count))}</span>
          ${hosting ? `<button type="button" class="duel-sum-edit" data-act="edit">${ICONS.swap}<span>${esc(t("edit"))}</span></button>` : ""}`
          }
        </div>
        ${QUICK ? quickLobbyFoot(view, hosting, peer) : hosting
            ? `<button type="button" class="duel-start" data-act="go"${peer?.connected ? "" : " disabled"}>${esc(peer ? t("start") : t("waitFriend"))}</button>`
            : `<p class="duel-lobby-wait"><bdi>${esc(t("waitHost", view.players[0]?.name || ""))}</bdi><span class="duel-dots" aria-hidden="true"><i></i><i></i><i></i></span></p>`
        }
        <p class="duel-err" role="alert"></p>
      </div>`;
    $(".duel-start:not(:disabled), .duel-share")?.focus({ preventScroll: true });
    if (QUICK && hosting && peer?.connected && view.phase === "lobby") autoStart();
  }

  // QUICK: no start button — both in, the round starts by itself ("מתחילים!"
  // only after a failed start). A room with a code, still empty: "קיבלתם
  // קוד מחבר?" for the one who should join instead.
  function quickLobbyFoot(view, hosting, peer) {
    if (peer) {
      if (hosting && net.startFailed) return `<button type="button" class="duel-start" data-act="go"${peer.connected ? "" : " disabled"}>${esc(t("start"))}</button>`;
      return `<p class="duel-lobby-wait">${esc(t("startingSoon"))}<span class="duel-dots" aria-hidden="true"><i></i><i></i><i></i></span></p>`;
    }
    if (hosting && !view.invite) return `<button type="button" class="duel-join-btn" data-act="join-open"><span>${esc(t("haveCode"))}</span><b>${esc(t("join"))}</b></button>`;
    return "";
  }

  function lobbyPlayerHtml(i) {
    const p = net.room.players[i];
    const cls = `duel-name-stk duel-name-stk--${i ? "b" : "a"} duel-lobby-stk`;
    if (!p) {
      const inv = net.room.invite;
      return `
        <div class="${cls} is-empty">
          <span class="duel-name-num">${esc(t(inv ? "rival" : "friend"))}</span>
          <span class="duel-lobby-name duel-lobby-name--wait"><bdi>${esc(inv ? t("waiting", inv.name) : t("waitFriend"))}</bdi><span class="duel-dots" aria-hidden="true"><i></i><i></i><i></i></span></span>
        </div>`;
    }
    return `
      <div class="${cls}${p.connected ? "" : " is-away"}">
        <span class="duel-name-num">${esc(i === net.me ? t("me") : t("friend"))}</span>
        <span class="duel-lobby-name"><bdi>${esc(p.name)}</bdi></span>
        ${p.connected ? "" : `<span class="duel-lobby-away">${esc(t("away"))}</span>`}
      </div>`;
  }

  function renderClosed() {
    screen = "closed";
    stopTimers();
    game = null;
    root.className = "duel duel--setup";
    root.innerHTML = `
      <div class="duel-setup duel-closed">
        <button type="button" class="duel-x" data-act="close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">${ICONS.close}</button>
        <h2 class="duel-setup-title"><span class="duel-key">${esc(t("closedTitle"))}</span></h2>
        <p class="duel-setup-note">${esc(t("closedText"))}</p>
        <button type="button" class="duel-start" data-act="${QUICK ? "close" : "setup"}">${esc(t(QUICK ? "exit" : "back"))}</button>
      </div>`;
    $(".duel-start")?.focus({ preventScroll: true });
  }

  // socket.io's page script loads only when two phones play.
  let sock = null;
  let sockLoading = null;
  let everConnected = false;

  function connect() {
    if (sock) return Promise.resolve(sock);
    if (!sockLoading) {
      sockLoading = new Promise((resolve, reject) => {
        const ready = () => {
          sock = window.io();
          sock.on("connect", onConnect);
          sock.on("disconnect", () => {
            if (net) showNetBanner(true);
          });
          sock.on("duel:room", onRoom);
          sock.on("duel:round", onRound);
          sock.on("duel:peer", onPeer);
          sock.on("duel:buzz", onBuzz);
          sock.on("duel:closed", onClosed);
          resolve(sock);
        };
        if (typeof window.io === "function") return ready();
        const script = document.createElement("script");
        script.src = "/socket.io/socket.io.js";
        script.onload = ready;
        script.onerror = () => {
          sockLoading = null;
          script.remove();
          reject(new Error("socket.io"));
        };
        document.head.appendChild(script);
      });
    }
    return sockLoading;
  }

  // An event with an answer; null when the server doesn't answer in time.
  function call(event, payload, ms = 8000) {
    return connect().then(
      (s) =>
        new Promise((resolve) => {
          let over = false;
          const timer = setTimeout(() => {
            over = true;
            resolve(null);
          }, ms);
          s.emit(event, payload, (res) => {
            if (over) return;
            clearTimeout(timer);
            resolve(res);
          });
        }),
      () => null
    );
  }

  function readSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(NET_KEY));
      return s && /^\d{4}$/.test(s.code) && typeof s.token === "string" ? s : null;
    } catch {
      return null;
    }
  }

  function storeSession() {
    try {
      sessionStorage.setItem(NET_KEY, JSON.stringify({ code: net.code, token: net.token, ref: net.inviteRef || "" }));
    } catch {
      /* ignore */
    }
  }

  function forgetSession() {
    try {
      sessionStorage.removeItem(NET_KEY);
    } catch {
      /* ignore */
    }
  }

  function leaveNet() {
    if (!net) return;
    if (sock?.connected) sock.emit("duel:leave");
    net = null;
    forgetSession();
  }

  // In the room (a create, a join or a rejoin went well). ref: the
  // classmate the room was opened for (the board's invite).
  function welcomed(res, ref = net?.inviteRef || "") {
    net = { code: res.code, token: res.token, me: res.me, room: res.room, inviteRef: ref };
    storeSession();
    if (res.round) beginOnline(res.round, { mine: res.mine, peer: res.peer });
    else renderLobby();
  }

  // true: back in the room.
  async function resume(session) {
    const was = { code: session.code, token: session.token, me: -1, room: null, inviteRef: session.ref || "" };
    net = was;
    const res = await call("duel:rejoin", { code: session.code, token: session.token }, 6000);
    if (net !== was) return false;
    if (!res?.ok || !root) {
      net = null;
      forgetSession();
      return false;
    }
    welcomed(res);
    return true;
  }

  function onConnect() {
    const again = everConnected;
    everConnected = true;
    if (again && net?.room) rejoin();
  }

  // The line came back: into the room again, and on with the game.
  async function rejoin() {
    const was = net;
    const res = await call("duel:rejoin", { code: was.code, token: was.token });
    if (net !== was) return;
    showNetBanner(false);
    if (!res?.ok) return onClosed();
    net.room = res.room;
    if (res.round) {
      if (screen === "game" && game?.online?.round === res.round.id) {
        if (game.kind === "buzz") {
          if (res.round.buzz) onBuzz(res.round.buzz);
        } else sendMove();
        if (res.peer) onPeer({ round: res.round.id, ...res.peer });
        updateAway();
      } else beginOnline(res.round, { mine: res.mine, peer: res.peer });
      return;
    }
    if (screen === "lobby" || screen === "game") onRoom(res.room);
  }

  function showNetBanner(on) {
    if (!root) return;
    let el = root.querySelector(".duel-net");
    if (!on) {
      el?.remove();
      return;
    }
    if (el) return;
    el = document.createElement("div");
    el.className = "duel-net";
    el.setAttribute("role", "status");
    el.innerHTML = `<span>${esc(t("reconnecting"))}</span><span class="duel-dots" aria-hidden="true"><i></i><i></i><i></i></span>`;
    root.appendChild(el);
  }

  async function createRoom() {
    const settings = { topicId: setup.topicId, exId: setup.exId, rule: setup.rule, count: setup.count, game: setup.game };
    save();
    setBusy(true);
    showError("");
    if (net?.me === 0) {
      const res = await call("duel:settings", { settings });
      if (!root || screen !== "setup") return;
      if (res?.ok) {
        net.room = { ...net.room, settings };
        return renderLobby();
      }
      // The room is gone: a new one.
      net = null;
      forgetSession();
    }
    const invite = inviteTo
      ? { key: window.StudentProgress?.key?.() || "", ref: inviteTo.ref, topic: loc(findTopic(setup.topicId), "title") }
      : undefined;
    const res = await call("duel:create", { name: cleanName(setup.me, 1), settings, invite });
    if (!root || screen !== "setup") return;
    if (!res?.ok) {
      setBusy(false);
      return showError(t(res?.error === "invite" ? "errInvite" : "errNet"));
    }
    const ref = inviteTo?.ref || "";
    inviteTo = null;
    welcomed(res);
    if (net && ref) net.inviteRef = ref;
  }

  /* ── QUICK: who to invite, and the room opens at once ── */

  // The class board's rows (StudentProgress.leaderboard), the student's own
  // row out: { ref, name }.
  let mates = null;
  let quickRun = 0;
  // The last try, for "נסו שוב".
  let lastMate = null;

  // A screen with only a line (and dots, or an error and "נסו שוב").
  function renderBusy(text, error = "") {
    screen = "busy";
    stopTimers();
    game = null;
    root.className = "duel duel--setup";
    root.innerHTML = `
      <div class="duel-setup duel-busy">
        <button type="button" class="duel-x" data-act="close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">${ICONS.close}</button>
        <h2 class="duel-setup-title"><span class="duel-key">${esc(t("title"))}</span></h2>
        ${error ? `<p class="duel-err" role="alert">${ICONS.cross}<span>${esc(error)}</span></p><button type="button" class="duel-start" data-act="retry">${esc(t("retry"))}</button>` : `<p class="duel-lobby-wait">${esc(text)}<span class="duel-dots" aria-hidden="true"><i></i><i></i><i></i></span></p>`}
      </div>`;
    $(".duel-start")?.focus({ preventScroll: true });
  }

  // The topic's "דו-קרב": a student picks a classmate; without a student's
  // link (or a class), a room with a code to send.
  async function startQuick() {
    const run = ++quickRun;
    if (!window.StudentProgress?.key?.()) return quickCreate(null);
    if (!mates) {
      renderBusy(t("loadingMates"));
      const data = await Promise.resolve(window.StudentProgress.leaderboard?.()).catch(() => null);
      if (run !== quickRun || !root) return;
      mates = (data?.rows || []).filter((row) => !row.isMe && row.ref && row.name).map((row) => ({ ref: row.ref, name: String(row.name).slice(0, 40) }));
    }
    if (!mates.length) return quickCreate(null);
    renderMates();
  }

  function renderMates() {
    quickRun++;
    screen = "mates";
    stopTimers();
    game = null;
    root.className = "duel duel--setup";
    root.innerHTML = `
      <div class="duel-setup duel-picker duel-mates">
        <div class="duel-picker-head">
          <h2 class="duel-setup-title"><span class="duel-key">${esc(t("pickMate"))}</span></h2>
          <button type="button" class="duel-x" data-act="close" aria-label="${esc(t("close"))}" title="${esc(t("close"))}">${ICONS.close}</button>
        </div>
        <div class="duel-picker-list">
          <div class="duel-picker-topics duel-mate-list">
            ${mates.map((m, i) => `<button type="button" class="duel-picker-topic duel-mate" data-mate="${i}"><span class="duel-mate-vs" aria-hidden="true">VS</span><bdi>${esc(m.name)}</bdi></button>`).join("")}
          </div>
        </div>
      </div>`;
    $(".duel-mate")?.focus({ preventScroll: true });
  }

  // A room with the quick settings; mate: the classmate it invites.
  async function quickCreate(mate) {
    const run = ++quickRun;
    lastMate = mate;
    const topic = findTopic(setup.topicId);
    if (!topic) return renderBusy("", t("errStart"));
    quickSettings(topic);
    renderBusy(mate ? t("sendingInvite", mate.name) : t("openingRoom"));
    await fillMyName();
    if (run !== quickRun || !root) return;
    leaveNet();
    const settings = { topicId: setup.topicId, exId: setup.exId, rule: setup.rule, count: setup.count, game: setup.game };
    const invite = mate ? { key: window.StudentProgress?.key?.() || "", ref: mate.ref, topic: loc(topic, "title") } : undefined;
    const res = await call("duel:create", { name: cleanName(setup.me, 1), settings, invite });
    if (run !== quickRun || !root) {
      // Closed meanwhile: the new room goes too. (A newer try's create
      // already moved this phone out of it, on the server.)
      if (res?.ok && !root && sock?.connected) sock.emit("duel:leave");
      return;
    }
    if (!res?.ok) return renderBusy("", t(res?.error === "invite" ? "errInvite" : "errNet"));
    welcomed(res, mate?.ref || "");
  }

  // The round starts by itself once the friend is in (the opener's phone
  // sends it); a failed start shows "מתחילים!".
  function autoStart() {
    if (!net || net.me !== 0 || net.starting || net.startFailed) return;
    const was = net;
    was.starting = true;
    startOnlineRound().then((ok) => {
      was.starting = false;
      if (ok || net !== was || !root || screen !== "lobby") return;
      was.startFailed = true;
      renderLobby();
      showError(t("errStart"));
    });
  }

  async function joinRoom() {
    const code = ($(".duel-code-input")?.value || "").replace(/\D/g, "");
    save();
    if (!/^\d{4}$/.test(code)) return renderJoin(code, t("errCode"));
    setBusy(true);
    showError("");
    leaveNet();
    const res = await call("duel:join", { code, name: cleanName(setup.me, 2) });
    if (!root || screen !== "join") return;
    if (!res?.ok) return renderJoin(code, t(res?.error === "full" ? "errFull" : res?.error === "no-room" ? "errNoRoom" : "errNet"));
    welcomed(res);
  }

  async function shareLink(btn) {
    if (!net) return;
    const url = `${location.origin}${location.pathname}#duel/code/${net.code}`;
    const text = t("shareText", net.code);
    if (navigator.share && window.matchMedia?.("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: t("title"), text, url });
      } catch {
        /* closed */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
    } catch {
      return;
    }
    const label = $(".duel-share-text", btn);
    if (!label) return;
    label.textContent = t("linkCopied");
    later(() => {
      if (label.isConnected) label.textContent = t("shareLink");
    }, 2000);
  }

  // A question as the other phone gets it: no markup, nothing in the
  // sender's language that this phone says in its own.
  function wireQuestion(q) {
    return q.options ? { ...q, options: q.options.map(({ icon, ...opt }) => opt) } : { ...q };
  }

  function localQuestion(q) {
    if (q.kind !== "tf") return wireQuestion(q);
    return {
      ...q,
      optDir: lang() === "he" ? "rtl" : "ltr",
      options: [
        { key: "t", label: t("yes"), icon: ICONS.check },
        { key: "f", label: t("no"), icon: ICONS.cross },
      ],
    };
  }

  // true: the round is on its way (or the room went back to the lobby).
  async function startOnlineRound() {
    if (!net?.room) return false;
    const s = net.room.settings;
    const topic = findTopic(s.topicId);
    const questions = topic ? roundItems(roomExercise(topic, s), GAMES.includes(s.game) ? s.game : "race", s.count) : [];
    if (questions.length < MIN_ITEMS) {
      showError(t("errStart"));
      return false;
    }
    const btn = $(`[data-act="go"]`) || $(".duel-res-btn--main");
    if (btn) btn.disabled = true;
    showError("");
    const res = await call("duel:start", { questions: questions.map(wireQuestion), order: shuffle(questions.map((_, i) => i)) });
    if (!root || !net) return false;
    // The round itself comes as duel:round, to both phones at once.
    if (res?.ok || res?.error === "playing") return true;
    if (res?.error === "no-peer" && net.me === 0) {
      renderLobby();
      return true;
    }
    if (btn?.isConnected) btn.disabled = false;
    showError(t("errStart"));
    return false;
  }

  function onRound(round) {
    if (!net || !root || !round) return;
    beginOnline(round);
  }

  function beginOnline(round, resume = null) {
    const questions = (round.questions || []).map(localQuestion);
    if (questions.length < 2) return;
    const names = [0, 1].map((i) => cleanName(net.room?.players?.[i]?.name, i + 1));
    beginGame({
      questions,
      names,
      rule: round.rule,
      kind: GAMES.includes(round.game) ? round.game : "race",
      topic: findTopic(round.topicId),
      online: { me: net.me, round: round.id },
      order: round.order,
      resume,
      buzz: round.buzz || resume?.buzz || null,
      startIn: round.startIn,
      elapsed: round.elapsed,
    });
  }

  function onRoom(view) {
    if (!net || !view || view.code !== net.code) return;
    net.room = view;
    if (!root) return;
    if (view.phase === "lobby") {
      if (screen === "lobby" || screen === "game") renderLobby();
      return;
    }
    if (screen === "lobby") return renderLobby();
    if (screen !== "game" || !game?.online) return;
    updateAway();
    if (view.phase === "result" && view.result?.round === game.online.round && !game.over) applyResult(view.result);
    else if (game.over) refreshResultActions();
  }

  // The opener left: the room is gone.
  function onClosed() {
    if (!net) return;
    net = null;
    forgetSession();
    showNetBanner(false);
    if (!root) return;
    if (screen === "game" && game?.online) {
      if (!game.over) endGame({ winner: game.online.me, why: "whyLeft" });
      else refreshResultActions();
      return;
    }
    renderClosed();
  }

  // My place in the round, to the server and on to the other phone. (The
  // buzz game's taps go as duel:buzz: the server keeps that one's score.)
  function sendMove(extra = {}) {
    if (!game?.online || game.kind === "buzz" || !net || !sock?.connected) return;
    const p = game.players[game.online.me];
    // Pairs: the matched ones (back on the board after a reload).
    const opts = game.kind === "pairs" ? [...p.matched] : game.kind === "order" ? [] : p.options.map((o) => o.key);
    sock.emit("duel:move", {
      round: game.online.round,
      i: p.done ? game.questions.length : p.index,
      m: p.mistakes,
      opts,
      done: p.done,
      time: p.done ? p.time : 0,
      ...extra,
    });
  }

  // The other phone's place: how far, how many mistakes (its lane on top).
  function onPeer(s) {
    if (!game?.online || game.over || game.kind === "buzz" || !s || s.round !== game.online.round) return;
    const p = game.players[1 - game.online.me];
    if (p.done) return;
    const n = game.questions.length;
    setMisses(p, Math.max(p.mistakes, Math.floor(Number(s.m)) || 0));
    if (game.kind === "tug") {
      // The tug's questions come round again: how many it got right.
      p.index = Math.max(p.index, Math.floor(Number(s.i)) || 0);
      p.right = p.index;
      updateRope();
      return;
    }
    if (s.done) {
      p.done = true;
      p.index = n;
      p.time = Number(s.time) || 0;
    } else p.index = Math.max(0, Math.min(n - 1, Math.floor(Number(s.i)) || 0));
    updateBar(p);
  }

  function updateAway() {
    if (!game?.online || !net?.room) return;
    const peer = game.players[1 - game.online.me];
    $(".duel-top")?.classList.toggle("is-away", !net.room.players[peer.n]?.connected && !game.over);
  }

  // The server's word on the round (it saw both phones).
  function applyResult(r) {
    const n = game.questions.length;
    (r.players || []).forEach((s, i) => {
      const p = game.players[i];
      if (!p || !s) return;
      // The buzz game's score is the server's, both players'.
      if (game.kind === "buzz") {
        p.points = Number(s.points) || 0;
        setMisses(p, Number(s.mistakes) || 0);
        return;
      }
      if (!p.remote) return;
      setMisses(p, s.mistakes);
      p.done = !!s.done;
      p.time = Number(s.time) || 0;
      if (game.kind === "tug") {
        p.index = p.right = Math.max(0, Number(s.at) || 0);
        return;
      }
      p.index = Math.min(n, Number(s.at) || 0);
      updateBar(p);
    });
    if (game.kind === "tug") updateRope();
    if (game.kind === "buzz") updateScores();
    $(".duel-top")?.classList.remove("is-away");
    endGame({ winner: r.winner, why: r.why });
  }

  /* ── The game ── */

  // The round's items, all from the one exercise: the tug's come round
  // again, so it takes a full set.
  function roundItems(ex, g, count) {
    return buildRound(ex, g === "tug" ? TUG_POOL : count);
  }

  // The room's exercise. A room opened before exercises were picked (no
  // exId) plays the topic's first one that fits its game — still one.
  function roomExercise(topic, s) {
    const g = GAMES.includes(s?.game) ? s.game : "race";
    return findExercise(topic, s?.exId) || duelExercises(topic).find((ex) => gamesForEx(ex).includes(g)) || null;
  }

  function startGame() {
    const topic = findTopic(setup.topicId);
    if (!topic) return renderPicker();
    const { ex } = fitGame(topic);
    if (!ex) return renderExPicker();
    const questions = roundItems(ex, setup.game, setup.count);
    if (questions.length < MIN_ITEMS) return renderPicker();
    beginGame({ questions, names: [0, 1].map((i) => cleanName(setup.names[i], i + 1)), rule: setup.rule, kind: setup.game, topic });
  }

  function freshBuzz() {
    return { q: 0, scores: [0, 0], out: [false, false], miss: [0, 0], state: "ask", by: -1 };
  }

  // online: { me, round } on two phones — my questions to play, and on top
  // the two of us: lanes racing to the finish, the rope, or the score.
  // resume: { mine, peer } after a reload; buzz: the buzz game's state.
  function beginGame({ questions, names, rule, kind = "race", topic, online = null, order = null, resume = null, buzz = null, startIn = 0, elapsed = 0 }) {
    stopTimers();
    screen = "game";
    const rtl = lang() === "he";
    const n = questions.length;
    // The buzz game: one question for both, so one order.
    const shared = order && order.length === n ? order.slice() : shuffle(questions.map((_, k) => k));
    game = {
      kind,
      topic,
      // The tug: a wrong answer stops the player for a moment.
      rule: RULE_GAMES.includes(kind) ? rule : "first",
      questions,
      online,
      startedAt: 0,
      over: false,
      tick: 0,
      buzz: kind === "buzz" ? freshBuzz() : null,
      players: [0, 1].map((i) => ({
        n: i,
        name: names[i],
        // One screen: the same questions in another order, so a glance across
        // helps less. Two phones: the order the round came with.
        order: online || kind === "buzz" ? shared.slice() : shuffle(questions.map((_, k) => k)),
        index: 0,
        mistakes: 0,
        right: 0,
        points: 0,
        busy: true,
        done: false,
        time: 0,
        options: [],
        // Pairs: the matched ones' keys, and the card picked first.
        matched: new Set(),
        sel: null,
        board: [],
        // Build the sentence: its words, and how many are in place.
        tokens: [],
        placed: 0,
        lastTap: "",
        // The other phone (two phones): only its lane on top.
        remote: !!online && i !== online.me,
        // One screen: player 1 is on the right in Hebrew, on the left in English.
        keys: online ? (i === online.me ? KEYS_LEFT : []) : (i === 0) === rtl ? KEYS_RIGHT : KEYS_LEFT,
      })),
    };
    const countBox = `<div class="duel-count" aria-live="assertive"></div>`;
    if (online) {
      const me = game.players[online.me];
      const peer = game.players[1 - online.me];
      if (resume?.mine) {
        me.index = Math.max(0, Math.floor(Number(resume.mine.i)) || 0);
        if (kind !== "tug") me.index = Math.min(n, me.index);
        me.right = kind === "tug" ? me.index : 0;
        me.mistakes = Math.max(0, Math.floor(Number(resume.mine.m)) || 0);
        me.done = !!resume.mine.done;
        me.time = Number(resume.mine.time) || 0;
        if (kind === "pairs") {
          const keys = new Set(questions.map((q) => q.key));
          me.matched = new Set((resume.mine.opts || []).filter((k) => keys.has(k)));
          me.index = me.done ? n : me.matched.size;
        }
      }
      const top = kind === "tug" ? tugTopHtml(me, peer) : kind === "buzz" ? scoreTopHtml(me, peer) : raceHtml(me, peer);
      root.className = `duel duel--play duel--online duel--${kind}`;
      root.innerHTML = `<div class="duel-arena">${sideHtml(me, top)}${countBox}</div>`;
    } else {
      root.className = `duel duel--play duel--${kind}${setup.flip ? " is-flip" : ""}`;
      root.innerHTML = `<div class="duel-arena">${sideHtml(game.players[0])}${midHtml(true)}${sideHtml(game.players[1])}${countBox}</div>`;
    }
    if (kind === "buzz" && buzz) {
      game.buzz = { ...freshBuzz(), ...buzz };
      game.players.forEach((p, i) => {
        p.points = game.buzz.scores[i] || 0;
        p.mistakes = game.buzz.miss?.[i] || 0;
      });
    }
    game.players.forEach((p) => {
      if (!p.done && !p.remote) renderQuestion(p);
    });
    if (kind === "tug") updateRope();
    if (kind === "buzz") {
      updateScores();
      // Back after a reload, mid-question: what this phone already did.
      if (online && game.buzz.out[online.me]) markBuzzOut(game.players[online.me]);
    }
    if (!online) {
      intro(INTRO_MS);
      later(() => countdown(3), INTRO_MS);
      return;
    }
    const me = game.players[online.me];
    if (me.done) {
      updateBar(me);
      showWaiting(me, game.rule === "first" ? null : game.players[1 - online.me]);
    }
    if (resume?.peer) onPeer({ round: online.round, ...resume.peer });
    updateAway();
    const countMs = 3 * COUNT_STEP_MS;
    if (startIn >= countMs + INTRO_MIN_MS) {
      intro(startIn - countMs);
      later(() => countdown(3), startIn - countMs);
    } else if (startIn >= 400) countdown(Math.max(1, Math.min(3, Math.round(startIn / COUNT_STEP_MS))));
    else go(elapsed);
  }

  /* The opening (2026-12-20, the user's ask: "אנימציה יפה שיראו שחקן VS
     שחקן"): the screen splits on a slant, blue from one side and orange from
     the other; each player's name sticker flies onto their colour, and a big
     VS on a lightning bolt slams down between them. Two phones: me on top in
     blue, as on the road, the friend below in orange. Then the 3-2-1. */
  function intro(ms) {
    const arena = $(".duel-arena");
    if (!arena || !game) return;
    const online = game.online;
    const a = online ? game.players[online.me] : game.players[0];
    const b = online ? game.players[1 - online.me] : game.players[1];
    const label = (p) => (online ? t(p === a ? "me" : "friend") : t("player", p.n + 1));
    // Over the rays: the name stickers have their own layer.
    const stk = (p, side) => `
      <div class="duel-intro-slot duel-intro-slot--${side}">
        <div class="duel-intro-stk duel-intro-stk--${side}">
          <span class="duel-intro-who">${esc(label(p))}</span>
          <bdi class="duel-intro-name">${esc(p.name)}</bdi>
        </div>
      </div>`;
    $(".duel-intro", arena)?.remove();
    const el = document.createElement("div");
    el.className = "duel-intro";
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", `${a.name} VS ${b.name}`);
    el.innerHTML = `
      <div class="duel-intro-stage">
        <div class="duel-intro-half duel-intro-half--a"></div>
        <div class="duel-intro-half duel-intro-half--b"></div>
        <span class="duel-intro-rays" aria-hidden="true"></span>
        <span class="duel-intro-ring" aria-hidden="true"></span>
        ${stk(a, "a")}
        ${stk(b, "b")}
        <div class="duel-intro-vs" aria-hidden="true">${INTRO_BOLT}<span class="duel-intro-vs-text">VS</span></div>
      </div>`;
    arena.appendChild(el);
    later(() => el.classList.add("is-out"), Math.max(0, ms - INTRO_OUT_MS));
    later(() => el.remove(), ms);
  }

  function midHtml(rotate) {
    return `
        <div class="duel-mid">
          <button type="button" class="duel-mid-btn" data-act="exit" aria-label="${esc(t("exit"))}" title="${esc(t("exit"))}">${ICONS.close}</button>
          <span class="duel-vs" aria-hidden="true">${ICONS.bolt}<span>VS</span></span>
          <span class="duel-clock" aria-hidden="true">0:00</span>
          ${rotate ? `<button type="button" class="duel-mid-btn duel-mid-btn--rotate" data-act="flip" aria-label="${esc(t("rotate"))}" title="${esc(t("rotate"))}" aria-pressed="${setup.flip}">${ICONS.rotate}</button>` : ""}
        </div>`;
  }

  // Two phones: the other phone's screen isn't shown (the user's ask,
  // 2026-12-16: it confused). On top of my half instead: a road to a
  // checkered finish, and two name stickers driving on it — me above it,
  // the friend below. No way-out button, clock or mistakes there (the
  // user's pick): the phone's back button leaves (route() closes the duel).
  function raceHtml(me, peer) {
    const total = game.questions.length;
    const runner = (p) =>
      `<span class="duel-runner duel-runner--${p.n ? "b" : "a"}" data-lane="${p.n}" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="0" aria-label="${esc(p.name)}"><bdi>${esc(p.remote ? p.name : t("me"))}</bdi></span>`;
    return `
        <div class="duel-race duel-top">
          <div class="duel-road" aria-hidden="true"><i class="duel-road-start"></i><i class="duel-road-finish"></i></div>
          ${runner(me)}${runner(peer)}
          <span class="duel-road-away">${esc(t("away"))}</span>
        </div>`;
  }

  // The rope, seen from p's side: p's colour from p's end up to the knot,
  // the rival's beyond it; --t (0–1) is p's share, 0.5 at the start.
  function ropeHtml(p) {
    return `
        <div class="duel-tug" data-tug="${p.n}" role="meter" aria-valuemin="${-ROPE_WIN}" aria-valuemax="${ROPE_WIN}" aria-valuenow="0" aria-label="${esc(t("game_tug"))}">
          <i class="duel-tug-mine"></i>
          <i class="duel-tug-line"></i>
          <i class="duel-tug-mid"></i>
          <i class="duel-tug-knot"></i>
        </div>`;
  }

  // Two phones, the tug: me at my end of the rope, the friend at the other.
  function tugTopHtml(me, peer) {
    return `
        <div class="duel-tugtop duel-top">
          <span class="duel-tug-who duel-tug-who--${me.n ? "b" : "a"}"><bdi>${esc(t("me"))}</bdi></span>
          ${ropeHtml(me)}
          <span class="duel-tug-who duel-tug-who--${peer.n ? "b" : "a"}"><bdi>${esc(peer.name)}</bdi></span>
          <span class="duel-road-away">${esc(t("away"))}</span>
        </div>`;
  }

  // Two phones, "who's first": the two scores.
  function scoreTopHtml(me, peer) {
    const stk = (p) =>
      `<span class="duel-score-stk duel-score-stk--${p.n ? "b" : "a"}" data-score="${p.n}"><bdi>${esc(p.remote ? p.name : t("me"))}</bdi><b class="duel-score-n">0</b></span>`;
    return `
        <div class="duel-score duel-top">
          ${stk(me)}<span class="duel-score-vs" aria-hidden="true">${ICONS.star}</span>${stk(peer)}
          <span class="duel-road-away">${esc(t("away"))}</span>
        </div>`;
  }

  // top: the two phones' strip (above my questions).
  function sideHtml(p, top = "") {
    const kind = game.kind;
    const n = game.questions.length;
    const chip =
      kind === "buzz"
        ? `<span class="duel-miss duel-pts" title="${esc(t("points", p.points))}">${ICONS.star}<span class="duel-pts-n">${p.points}</span></span>`
        : `<span class="duel-miss" title="${esc(t("mistakesShort"))}">${ICONS.cross}<span class="duel-miss-n">${p.mistakes}</span></span>`;
    const bar =
      kind === "tug"
        ? ropeHtml(p)
        : `<div class="duel-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="0">
          <i class="duel-bar-fill"></i>
          <span class="duel-bar-text" dir="ltr">0/${n}</span>
        </div>`;
    return `
      <section class="duel-side duel-side--${p.n ? "b" : "a"}" data-side="${p.n}" aria-label="${esc(p.name)}">
        <header class="duel-head">
          <span class="duel-name"><bdi>${esc(p.name)}</bdi></span>
          ${chip}
        </header>
        ${bar}
        ${top}
        <div class="duel-ex-head"></div>
        <div class="duel-body"></div>
        <div class="duel-flash" aria-live="polite"></div>
        <div class="duel-freeze" aria-hidden="true"><span class="duel-freeze-text">${esc(t("tryAgain"))}</span><i class="duel-freeze-bar"></i></div>
      </section>`;
  }

  function sideEl(p) {
    return $(`.duel-side[data-side="${p.n}"]`);
  }

  // My or the friend's sticker on the road (two phones).
  function laneEl(p) {
    return $(`.duel-runner[data-lane="${p.n}"]`);
  }

  function countdown(n) {
    const box = $(".duel-count");
    if (!box) return;
    box.innerHTML = `<span class="duel-count-num">${esc(n > 0 ? String(n) : t("go"))}</span>`;
    box.classList.add("is-on");
    if (n > 0) {
      later(() => countdown(n - 1), COUNT_STEP_MS);
      return;
    }
    later(() => box.classList.remove("is-on"), 550);
    go(0);
  }

  // The round is on (elapsed: how long already, back after a reload).
  function go(elapsed) {
    game.startedAt = Date.now() - elapsed;
    game.players.forEach((p) => {
      // The buzz game: not on a question this one already missed.
      if (!p.remote && !p.done) p.busy = game.kind === "buzz" ? game.buzz.state !== "ask" || !!game.buzz.out[p.n] : false;
    });
    clearInterval(game.tick);
    game.tick = setInterval(updateClock, 250);
    updateClock();
  }

  // The tug counts down; the others count up.
  function updateClock() {
    if (!game?.startedAt) return;
    const spent = Date.now() - game.startedAt;
    const el = $(".duel-clock");
    if (game.kind !== "tug") {
      if (el) el.textContent = clockText(spent);
      return;
    }
    const left = Math.max(0, TUG_MS - spent);
    if (el) el.textContent = clockText(left + 999);
    // Two phones: the server ends it.
    if (!left && !game.over && !game.online) endGame(decideRope(true));
  }

  /* ── The tug ── */

  // How far the rope is to player 0's side (negative: to player 1's).
  function ropeLead() {
    const [a, b] = game.players;
    return a.right - b.right;
  }

  function decideRope(timeUp = false) {
    const lead = ropeLead();
    if (!lead) return { winner: -1, why: "whyTimeTie" };
    return { winner: lead > 0 ? 0 : 1, why: timeUp ? "whyTime" : "whyRope" };
  }

  function updateRope() {
    if (game?.kind !== "tug") return;
    const lead = ropeLead();
    $$(".duel-tug").forEach((el) => {
      const mine = +el.dataset.tug === 0 ? lead : -lead;
      const share = Math.max(0, Math.min(1, (ROPE_WIN + mine) / (2 * ROPE_WIN)));
      el.style.setProperty("--t", share.toFixed(3));
      el.setAttribute("aria-valuenow", String(Math.max(-ROPE_WIN, Math.min(ROPE_WIN, mine))));
    });
  }

  /* ── "Who's first": one question for both ── */

  function updateScores() {
    if (game?.kind !== "buzz") return;
    game.players.forEach((p) => {
      const chip = $(".duel-pts-n", sideEl(p));
      if (chip && chip.textContent !== String(p.points)) {
        chip.textContent = String(p.points);
        popEl(chip.parentElement);
      }
      const stk = $(`.duel-score-stk[data-score="${p.n}"] .duel-score-n`);
      if (stk && stk.textContent !== String(p.points)) {
        stk.textContent = String(p.points);
        popEl(stk.parentElement);
      }
    });
    game.players.forEach((p) => updateBar(p));
  }

  function popEl(el) {
    if (!el) return;
    el.classList.remove("is-pop");
    void el.offsetWidth;
    el.classList.add("is-pop");
  }

  // A line over p's half: who took the point, or to wait for the next one.
  function flash(p, text, win = false) {
    const el = $(".duel-flash", sideEl(p));
    if (!el) return;
    el.innerHTML = text ? `<span class="duel-flash-text">${win ? ICONS.star : ""}<bdi>${esc(text)}</bdi></span>` : "";
    el.classList.toggle("is-on", !!text);
    el.classList.toggle("is-win", !!win);
  }

  function buzzTap(p, key) {
    const b = game.buzz;
    if (b.state !== "ask" || b.out[p.n]) return;
    p.lastTap = key;
    const side = sideEl(p);
    if (game.online) {
      // The server says who was first; till then this phone waits.
      p.busy = true;
      $$(".duel-opt", side).forEach((btn) => {
        btn.disabled = true;
        if (btn.dataset.key === key) btn.classList.add("is-picked");
      });
      const q = b.q;
      call("duel:buzz", { round: game.online.round, q, tap: key }, 6000).then((res) => {
        if (res?.ok || !game?.buzz || game.buzz.q !== q || game.buzz.state !== "ask" || game.buzz.out[p.n]) return;
        // Not taken (too late, or the line): the question is still open.
        p.busy = false;
        $$(".duel-opt", side).forEach((btn) => {
          btn.disabled = false;
          btn.classList.remove("is-picked");
        });
      });
      return;
    }
    const q = currentQ(p);
    const view = { ...b, scores: [...b.scores], out: [...b.out], miss: [...b.miss] };
    if (key === q.answer) {
      view.scores[p.n]++;
      view.state = "won";
      view.by = p.n;
    } else {
      view.out[p.n] = true;
      view.miss[p.n]++;
      if (view.out.every(Boolean)) view.state = "none";
    }
    showBuzz(view);
    if (view.state !== "ask") later(buzzNext, view.state === "won" ? BUZZ_NEXT_MS : BUZZ_NONE_MS);
  }

  // One screen: the next question, or the end (when no one can catch up).
  function buzzNext() {
    if (!game || game.over) return;
    const b = game.buzz;
    const n = game.questions.length;
    const q = b.q + 1;
    if (q >= n || Math.abs(b.scores[0] - b.scores[1]) > n - q) {
      game.players.forEach((p) => updateBar(p, true));
      return endGame(decidePoints());
    }
    showBuzz({ ...b, q, out: [false, false], state: "ask", by: -1 });
  }

  function decidePoints() {
    const [a, b] = game.players.map((p) => p.points);
    if (a === b) return { winner: -1, why: "whyTiePoints" };
    return { winner: a > b ? 0 : 1, why: "whyPoints" };
  }

  function markBuzzOut(p) {
    p.busy = true;
    const side = sideEl(p);
    $$(".duel-opt", side).forEach((btn) => {
      btn.disabled = true;
      btn.classList.remove("is-picked");
      if (p.lastTap && btn.dataset.key === p.lastTap) btn.classList.add("is-wrong");
    });
    flash(p, t("nextOne"));
  }

  // The state of the question (the server's on two phones, this page's on one).
  function showBuzz(view) {
    if (!game || game.over || game.kind !== "buzz") return;
    const prev = game.buzz;
    game.buzz = { ...freshBuzz(), ...view };
    game.players.forEach((p, i) => {
      p.points = game.buzz.scores[i] || 0;
      setMisses(p, game.buzz.miss?.[i] ?? p.mistakes);
    });
    updateScores();
    if (game.buzz.q !== prev.q) {
      game.players.forEach((p) => {
        if (p.remote) return;
        p.busy = !game.startedAt;
        p.lastTap = "";
        flash(p, "");
        renderQuestion(p);
      });
      return;
    }
    const v = game.buzz;
    game.players.forEach((p) => {
      if (p.remote) return;
      if (v.state === "ask") {
        if (v.out[p.n] && !prev.out[p.n]) markBuzzOut(p);
        return;
      }
      // The question is over: the right answer on every half.
      const q = currentQ(p);
      p.busy = true;
      $$(".duel-opt", sideEl(p)).forEach((btn) => {
        btn.disabled = true;
        btn.classList.remove("is-picked");
        if (btn.dataset.key === q?.answer) btn.classList.add("is-right");
        else if (p.lastTap && btn.dataset.key === p.lastTap) btn.classList.add("is-wrong");
      });
      if (v.state === "won" && v.by === p.n) flash(p, "+1", true);
      else if (v.state === "won") flash(p, t("faster", game.players[v.by]?.name || t("rival")));
      else flash(p, t("noneRight"));
    });
  }

  // Two phones: the server's word on the buzz question.
  function onBuzz(view) {
    if (!game?.online || game.kind !== "buzz" || !view || view.round !== game.online.round) return;
    showBuzz(view);
  }

  function blankHtml(q) {
    const parts = esc(q.text).split("___");
    const blank = `<span class="duel-blank${q.letters ? " is-letter" : ""}"></span>`;
    const hint = q.hint ? ` <span class="duel-hint">(${esc(q.hint)})</span>` : "";
    if (parts.length < 2) return `${parts[0]} ${blank}${hint}`;
    return `${parts[0]}${blank}${hint}${parts.slice(1).join("___")}`;
  }

  function promptHtml(q) {
    const sizeCls = (text) => (String(text || "").length > 42 ? " is-long" : String(text || "").length > 24 ? " is-mid" : "");
    switch (q.kind) {
      case "sentence":
        return `
          ${q.pic ? `<img class="duel-q-img duel-q-img--small" src="${esc(q.pic.img)}" alt="" draggable="false" />` : ""}
          <p class="duel-q-text${sizeCls(q.text)}" dir="ltr" lang="en">${blankHtml(q)}</p>
          ${q.context ? `<p class="duel-q-context" dir="rtl" lang="he">${esc(q.context)}</p>` : ""}`;
      case "sentences":
        return q.he || q.context
          ? `<p class="duel-q-he${sizeCls(q.he)}" dir="auto">${esc(q.he || q.context)}</p>`
          : "";
      case "tf":
        return q.img
          ? `<img class="duel-q-img duel-q-img--small" src="${esc(q.img)}" alt="" draggable="false" /><p class="duel-q-word" dir="ltr" lang="en">${esc(q.text)}</p>`
          : `<p class="duel-q-text${sizeCls(q.text)}" dir="ltr" lang="en">${esc(q.text)}</p>`;
      case "picture":
        return `<img class="duel-q-img${q.say ? " duel-q-img--small" : ""}" src="${esc(q.img)}" alt="" draggable="false" />${q.say ? `<p class="duel-q-word is-he" dir="rtl" lang="he">${esc(q.say)}</p>` : ""}`;
      case "word":
        return `<p class="duel-q-word${q.textDir === "rtl" ? " is-he" : ""}" dir="${q.textDir}" lang="${q.textDir === "rtl" ? "he" : "en"}">${esc(q.text)}</p>`;
      default:
        return "";
    }
  }

  function optionHtml(opt, key, q) {
    const keyChip = key ? `<span class="duel-opt-key" aria-hidden="true">${key}</span>` : "";
    const body = opt.img
      ? `<img class="duel-opt-img" src="${esc(opt.img)}" alt="" draggable="false" />`
      : `${opt.icon || ""}<span class="duel-opt-label${String(opt.label).length > 16 ? " is-long" : ""}"${q.tf ? "" : ` lang="${q.optDir === "rtl" ? "he" : "en"}"`}>${esc(opt.label)}</span>`;
    return `<button type="button" class="duel-opt${q.tf ? ` duel-opt--tf duel-opt--${opt.key}` : ""}" data-key="${esc(opt.key)}">${keyChip}${body}</button>`;
  }

  // The question p is on (the tug's come round again; the buzz game's is shared).
  function currentQ(p) {
    const n = game.questions.length;
    if (game.kind === "buzz") return game.questions[p.order[Math.min(game.buzz.q, n - 1)]];
    if (game.kind === "tug") return game.questions[p.order[p.index % n]];
    return game.questions[p.order[p.index]];
  }

  // Over the frame, as on the practice screen: the exercise's title and its
  // instructions (two phones; one screen kept the title over the question).
  function setHead(p, q) {
    const head = $(".duel-ex-head", sideEl(p));
    if (!head) return;
    head.innerHTML = q
      ? `${q.title ? `<h2 class="duel-ex-title">${esc(q.title)}</h2>` : ""}${q.instr ? `<p class="duel-ex-instr">${esc(q.instr)}</p>` : ""}`
      : "";
  }

  function renderQuestion(p) {
    if (game.kind === "pairs") return renderBoard(p);
    if (game.kind === "order") return renderSentence(p);
    const q = currentQ(p);
    const side = sideEl(p);
    if (!q || !side) return;
    p.options = q.tf ? q.options : shuffle(q.options);
    const n = p.options.length;
    const layout = q.long ? " duel-opts--long" : q.pics ? " duel-opts--pics" : n === 3 && !p.options.some((o) => String(o.label || "").length > 9) ? " duel-opts--three" : "";
    if (game.online) setHead(p, q);
    $(".duel-body", side).innerHTML = `
      <div class="duel-q duel-q--${q.kind}">
        ${q.title && !game.online ? `<p class="duel-q-kicker"><span>${esc(q.title)}</span></p>` : ""}
        <div class="duel-q-prompt">${promptHtml(q)}</div>
      </div>
      <div class="duel-opts duel-opts--n${n}${layout}" dir="${q.optDir}">
        ${p.options.map((opt, i) => optionHtml(opt, p.keys[i], q)).join("")}
      </div>`;
    updateBar(p);
    if (game.online) sendMove();
  }

  /* ── Pairs: a board of cards, words on one side and their pairs on the other ── */

  // The board p is on: the first with a pair still to find. A round of n
  // pairs is cut into boards of up to BOARD_MAX, as even as can be.
  function boardOf(p) {
    const n = game.questions.length;
    const size = Math.ceil(n / Math.ceil(n / BOARD_MAX));
    for (let start = 0; start < n; start += size) {
      const list = game.questions.slice(start, start + size);
      if (list.some((q) => !p.matched.has(q.key))) return list;
    }
    return [];
  }

  function cardHtml(q, col, gone) {
    const s = q[col];
    const body = s.img
      ? `<img class="duel-card-img" src="${esc(s.img)}" alt="" draggable="false" />`
      : `<span class="duel-card-label${String(s.label).length > 12 ? " is-long" : ""}" dir="${s.dir}" lang="${s.dir === "rtl" ? "he" : "en"}">${esc(s.label)}</span>`;
    return `<button type="button" class="duel-card duel-card--${col}${s.img ? " duel-card--pic" : ""}${gone ? " is-gone" : ""}" data-pair="${esc(q.key)}" data-col="${col}"${gone ? " disabled" : ""}>${body}</button>`;
  }

  function renderBoard(p) {
    const side = sideEl(p);
    if (!side) return;
    const list = boardOf(p);
    p.board = list;
    p.sel = null;
    // Short words: each side's cards in two columns (bigger pictures); long
    // phrases: one column. A tall phone (two phones: the whole screen is
    // mine): one column each — words on one side, their pairs on the other.
    const wordy = list.some((q) => String(q.a.label || "").length > 12 || String(q.b.label || "").length > 12);
    const tall = !!game.online && side.clientHeight > side.clientWidth * 1.2;
    const cols = wordy || tall || list.length <= 3 ? 1 : 2;
    $(".duel-body", side).innerHTML = `
      <p class="duel-q-kicker duel-board-tip"><span>${esc(t("pickPair"))}</span></p>
      <div class="duel-board duel-board--c${cols}">
        <div class="duel-col duel-col--a">${shuffle(list).map((q) => cardHtml(q, "a", p.matched.has(q.key))).join("")}</div>
        <div class="duel-col duel-col--b">${shuffle(list).map((q) => cardHtml(q, "b", p.matched.has(q.key))).join("")}</div>
      </div>`;
    updateBar(p);
    if (game.online) sendMove();
  }

  function pairTap(p, card) {
    if (!game || game.over || p.done || p.busy || p.remote || card.disabled) return;
    const side = sideEl(p);
    if (!p.sel || p.sel.dataset.col === card.dataset.col) {
      // The first card (or another on the same side instead).
      const again = p.sel === card;
      p.sel?.classList.remove("is-sel");
      p.sel = again ? null : card;
      if (!again) card.classList.add("is-sel");
      return;
    }
    const first = p.sel;
    p.sel = null;
    first.classList.remove("is-sel");
    const both = [first, card];
    if (first.dataset.pair === card.dataset.pair) {
      p.matched.add(card.dataset.pair);
      p.index = p.matched.size;
      p.right++;
      both.forEach((c) => {
        c.classList.add("is-right");
        c.disabled = true;
      });
      later(() => both.forEach((c) => c.classList.add("is-gone")), 380);
      updateBar(p);
      if (p.board.every((q) => p.matched.has(q.key))) {
        p.busy = true;
        later(() => {
          if (!game || game.over) return;
          if (p.index >= game.questions.length) return finishPlayer(p);
          p.busy = false;
          renderBoard(p);
        }, 560);
      } else sendMove();
      return;
    }
    setMisses(p, p.mistakes + 1);
    sendMove();
    both.forEach((c) => c.classList.add("is-wrong"));
    later(() => both.forEach((c) => c.classList.remove("is-wrong")), 450);
    if (game.rule === "first") freeze(p, PAIR_PENALTY_MS);
  }

  /* ── Build the sentence: its words, tapped in order ── */

  function renderSentence(p) {
    const side = sideEl(p);
    const q = currentQ(p);
    if (!side || !q) return;
    const tokens = q.answer.split(" ");
    let bank = shuffle(tokens.map((_, i) => i));
    for (let tries = 0; tries < 6 && tokens.length > 1 && bank.every((v, i) => tokens[v] === tokens[i]); tries++) bank = shuffle(bank);
    p.tokens = tokens;
    p.placed = 0;
    const he = q.he || "";
    if (game.online) setHead(p, q);
    // Two phones: like the practice screen, a dashed box the tapped words
    // go into (the empty places don't show), its note till the first one.
    $(".duel-body", side).innerHTML = `
      <div class="duel-q duel-q--order">
        ${he ? `<p class="duel-q-he${he.length > 30 ? " is-long" : he.length > 18 ? " is-mid" : ""}" dir="auto">${esc(he)}</p>` : ""}
        <div class="duel-line" dir="ltr" lang="en">${game.online ? `<span class="duel-line-ph" dir="auto" lang="${lang()}">${esc(t("orderTap"))}</span>` : ""}${tokens.map((_, i) => `<span class="duel-slot" data-slot="${i}"></span>`).join("")}</div>
      </div>
      <div class="duel-bank${tokens.length > 6 ? " is-many" : ""}" dir="ltr" lang="en">${bank.map((i) => `<button type="button" class="duel-tile" data-tile="${i}">${esc(tokens[i])}</button>`).join("")}</div>`;
    updateBar(p);
    if (game.online) sendMove();
  }

  function tileTap(p, tile) {
    if (!game || game.over || p.done || p.busy || p.remote || tile.disabled) return;
    const side = sideEl(p);
    const word = p.tokens[+tile.dataset.tile];
    // The same word twice in a sentence: either tile is right.
    if (word === p.tokens[p.placed]) {
      tile.disabled = true;
      tile.classList.add("is-used");
      const slot = $(`.duel-slot[data-slot="${p.placed}"]`, side);
      if (slot) {
        slot.textContent = word;
        slot.classList.add("is-filled");
      }
      p.placed++;
      if (p.placed >= p.tokens.length) {
        p.right++;
        p.busy = true;
        $(".duel-line", side)?.classList.add("is-right");
        later(() => next(p), RIGHT_NEXT_MS + 250);
      }
      return;
    }
    setMisses(p, p.mistakes + 1);
    sendMove();
    tile.classList.remove("is-wrong");
    void tile.offsetWidth;
    tile.classList.add("is-wrong");
    later(() => tile.classList.remove("is-wrong"), 450);
    if (game.rule === "first") freeze(p, PENALTY_MS);
  }

  // A wrong answer stops the player this long (the "try again" tint).
  function freeze(p, ms) {
    const side = sideEl(p);
    if (!side) return;
    p.busy = true;
    side.style.setProperty("--penalty", `${ms}ms`);
    side.classList.add("is-frozen");
    later(() => {
      side.classList.remove("is-frozen");
      if (!p.done) p.busy = false;
    }, ms);
  }

  function setMisses(p, m) {
    if (m === p.mistakes) return;
    p.mistakes = m;
    // The buzz game's chip shows the points instead.
    const num = $(".duel-miss-n", sideEl(p));
    const miss = num?.closest(".duel-miss");
    if (!miss) return;
    num.textContent = String(m);
    miss.classList.remove("is-pop");
    void miss.offsetWidth;
    miss.classList.add("is-pop");
  }

  // final: the buzz game's last question is over.
  function updateBar(p, final = false) {
    const total = game.questions.length;
    const doneCount = game.kind === "buzz" ? (final ? total : Math.min(game.buzz.q, total)) : p.done ? total : Math.min(p.index, total);
    const side = sideEl(p);
    const bar = side && $(".duel-bar", side);
    if (bar) {
      $(".duel-bar-fill", bar).style.width = `${(doneCount / total) * 100}%`;
      $(".duel-bar-text", bar).textContent = `${doneCount}/${total}`;
      bar.setAttribute("aria-valuenow", String(doneCount));
      bar.setAttribute("aria-label", t("progress", Math.min(doneCount + 1, total), total));
    }
    const runner = laneEl(p);
    if (runner) {
      runner.style.setProperty("--p", String(doneCount / total));
      runner.setAttribute("aria-valuenow", String(doneCount));
      runner.classList.toggle("is-done", !!p.done);
    }
  }

  function answer(p, key) {
    if (!game || game.over || p.done || p.busy || p.remote || !QUESTION_GAMES.includes(game.kind)) return;
    const q = currentQ(p);
    const side = sideEl(p);
    const btn = $$(".duel-opt", side).find((b) => b.dataset.key === key);
    if (!q || !btn || btn.disabled) return;
    if (game.kind === "buzz") return buzzTap(p, key);
    if (key === q.answer) {
      p.right++;
      p.busy = true;
      btn.classList.add("is-right");
      $$(".duel-opt", side).forEach((b) => {
        b.disabled = true;
      });
      sendMove({ tap: key });
      later(() => next(p), RIGHT_NEXT_MS);
      return;
    }
    setMisses(p, p.mistakes + 1);
    sendMove({ tap: key });
    btn.classList.add("is-wrong");
    p.busy = true;
    if (game.rule === "first") {
      // Stopped for a moment, then the same question again without that option.
      btn.disabled = true;
      freeze(p, PENALTY_MS);
      return;
    }
    $$(".duel-opt", side).forEach((b) => {
      b.disabled = true;
      if (b.dataset.key === q.answer) b.classList.add("is-right");
    });
    later(() => next(p), WRONG_NEXT_MS);
  }

  function next(p) {
    if (!game || game.over) return;
    p.index++;
    if (game.kind === "tug") {
      // The rope moves a step; the questions come round again.
      p.right = p.index;
      updateRope();
      if (!game.online && Math.abs(ropeLead()) >= ROPE_WIN) return endGame(decideRope());
      p.busy = false;
      renderQuestion(p);
      return;
    }
    if (p.index < game.questions.length) {
      p.busy = false;
      renderQuestion(p);
      return;
    }
    finishPlayer(p);
  }

  // p got through the whole round.
  function finishPlayer(p) {
    if (!game || game.over) return;
    p.done = true;
    p.time = Date.now() - game.startedAt;
    updateBar(p);
    const other = game.players[1 - p.n];
    // Two phones: the server decides (it saw both); the done card meanwhile.
    if (game.online) {
      sendMove();
      showWaiting(p, game.rule === "first" || other.done ? null : other);
      return;
    }
    if (game.rule === "first") return endGame({ winner: p.n, why: "whyFirst" });
    if (other.done) return endGame(decideFewest());
    showWaiting(p, other);
  }

  // other: who they wait for (none: the result is a moment away).
  function showWaiting(p, other, title = t("done")) {
    const side = sideEl(p);
    if (!side) return;
    side.classList.add("is-done");
    setHead(p, null);
    $(".duel-body", side).innerHTML = `
      <div class="duel-wait">
        <span class="duel-wait-icon">${ICONS.check}</span>
        <p class="duel-wait-title">${esc(title)}</p>
        <p class="duel-wait-line"><span class="duel-wait-stat">${ICONS.cross}${esc(t("mistakes", p.mistakes))}</span><span class="duel-wait-stat">${ICONS.clock}<span dir="ltr">${clockText(p.time)}</span></span></p>
        ${other ? `<p class="duel-wait-line duel-wait-line--muted"><bdi>${esc(t("waiting", other.name))}</bdi><span class="duel-dots" aria-hidden="true"><i></i><i></i><i></i></span></p>` : ""}
      </div>`;
  }

  function decideFewest() {
    const [a, b] = game.players;
    if (a.mistakes !== b.mistakes) return { winner: a.mistakes < b.mistakes ? 0 : 1, why: "whyFewest" };
    const dt = a.time - b.time;
    if (Math.abs(dt) < TIE_MS) return { winner: -1, why: "whyTie" };
    return { winner: dt < 0 ? 0 : 1, why: "whyFaster" };
  }

  function statHtml(p) {
    const total = game.questions.length;
    const miss = `<span class="duel-res-stat">${ICONS.cross}${esc(t("mistakes", p.mistakes))}</span>`;
    let lines;
    if (game.kind === "buzz") lines = `<span class="duel-res-stat">${ICONS.star}${esc(t("points", p.points))}</span>${miss}`;
    else if (game.kind === "tug") lines = `<span class="duel-res-stat">${ICONS.check}${esc(t("rights", p.right))}</span>${miss}`;
    else {
      const time = p.done
        ? `<span class="duel-res-stat">${ICONS.clock}<span dir="ltr">${clockText(p.time)}</span></span>`
        : `<span class="duel-res-stat">${esc(t("stoppedAt", Math.min(p.index, total), total))}</span>`;
      lines = miss + time;
    }
    return `
      <div class="duel-res-player duel-res-player--${p.n ? "b" : "a"}${game.result.winner === p.n ? " is-winner" : ""}">
        <span class="duel-res-name"><bdi>${esc(p.name)}</bdi></span>
        ${lines}
      </div>`;
  }

  function endGame(result) {
    game.over = true;
    game.result = result;
    clearInterval(game.tick);
    updateClock();
    const winner = game.players[result.winner];
    const arena = $(".duel-arena");
    if (winner) [sideEl(winner), laneEl(winner)].forEach((el) => el?.classList.add("is-winner"));
    const res = document.createElement("div");
    res.className = "duel-result";
    res.innerHTML = `
      <div class="duel-res-card" role="alertdialog" aria-labelledby="duelResTitle">
        ${TROPHY}
        <h2 class="duel-res-title" id="duelResTitle">${winner ? `<span class="duel-key duel-key--${winner.n ? "b" : "a"}"><bdi>${esc(t("wins", winner.name))}</bdi></span>` : `<span class="duel-key">${esc(t("tie"))}</span>`}</h2>
        <p class="duel-res-why">${esc(t(result.why))}</p>
        <div class="duel-res-players">${game.players.map(statHtml).join("")}</div>
        <div class="duel-res-actions">${resultActionsHtml()}</div>
        ${game.online ? `<p class="duel-err" role="alert"></p>` : ""}
      </div>`;
    // A moment to see the last answer before the card covers it.
    later(() => {
      if (!arena?.isConnected) return;
      arena.appendChild(res);
      confetti((winner && sideEl(winner)) || arena);
      $(".duel-res-btn--main", res)?.focus({ preventScroll: true });
    }, 500);
  }

  // Two phones: either one starts another round; only the opener changes
  // the topic. The room gone: only the way out.
  function resultActionsHtml() {
    const btn = (act, label, main = false) => `<button type="button" class="duel-res-btn${main ? " duel-res-btn--main" : ""}" data-act="${act}">${esc(label)}</button>`;
    if (!game.online) return btn("again", t("again"), true) + btn("setup", t("otherTopic")) + btn("close", t("exit"));
    if (!net) return btn("close", t("exit"), true);
    return btn("again", t("again"), true) + (net.me === 0 && !QUICK ? btn("setup", t("otherTopic")) : "") + btn("close", t("exit"));
  }

  function refreshResultActions() {
    const box = $(".duel-res-actions");
    if (box) box.innerHTML = resultActionsHtml();
  }

  function confetti(over) {
    if (!over || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#ff3b5c", "#ffd23f", "#00e5cc", "#4da6ff", "#7ee08c", "#ff9f43"];
    const layer = document.createElement("div");
    layer.className = "duel-confetti";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = Array.from({ length: 46 }, (_, i) => {
      const left = Math.random() * 100;
      const delay = Math.random() * 0.6;
      const dur = 1.6 + Math.random() * 1.2;
      const spin = Math.round(Math.random() * 720 - 360);
      return `<i style="left:${left.toFixed(1)}%;background:${colors[i % colors.length]};animation-delay:${delay.toFixed(2)}s;animation-duration:${dur.toFixed(2)}s;--spin:${spin}deg"></i>`;
    }).join("");
    over.appendChild(layer);
    later(() => layer.remove(), 3400);
  }

  /* ── Input ── */

  // An answer button, a pair's card or a sentence's word, for its player.
  function tap(btn) {
    if (!btn || btn.disabled || !game) return;
    const p = game.players[+btn.closest(".duel-side")?.dataset.side];
    if (!p) return;
    if (btn.classList.contains("duel-card")) pairTap(p, btn);
    else if (btn.classList.contains("duel-tile")) tileTap(p, btn);
    else answer(p, btn.dataset.key);
  }

  const TAPPABLE = ".duel-opt, .duel-card, .duel-tile";

  function onPointer(e) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    tap(e.target.closest(TAPPABLE));
  }

  function onClick(e) {
    // An answer on pointerdown; a click without a pointer (Enter or Space on
    // a focused button) answers here.
    const btn = e.target.closest(TAPPABLE);
    if (btn) {
      if (e.detail === 0) tap(btn);
      return;
    }
    const gameChip = e.target.closest("[data-game]");
    if (gameChip) {
      setup.game = gameChip.dataset.game;
      save();
      renderSetup();
      $(`[data-game="${setup.game}"]`)?.focus({ preventScroll: true });
      return;
    }
    const rule = e.target.closest("[data-rule]");
    if (rule) {
      setup.rule = rule.dataset.rule;
      save();
      renderSetup();
      return;
    }
    const count = e.target.closest("[data-count]");
    if (count) {
      setup.count = +count.dataset.count;
      save();
      renderSetup();
      return;
    }
    const topic = e.target.closest("[data-topic]");
    if (topic) {
      // A new topic: its exercise is picked next.
      if (topic.dataset.topic !== setup.topicId) setup.exId = "";
      setup.topicId = topic.dataset.topic;
      renderSetup();
      return;
    }
    const exChip = e.target.closest("[data-ex]");
    if (exChip) {
      setup.exId = exChip.dataset.ex;
      save();
      renderSetup();
      return;
    }
    const mate = e.target.closest("[data-mate]");
    if (mate && mates?.[+mate.dataset.mate]) {
      quickCreate(mates[+mate.dataset.mate]);
      return;
    }
    const mode = e.target.closest("[data-mode]");
    if (mode && MODES.includes(mode.dataset.mode)) {
      setup.mode = mode.dataset.mode;
      save();
      renderSetup();
      return;
    }
    const actEl = e.target.closest("[data-act]");
    const act = actEl?.dataset.act;
    if (!act || actEl.disabled) return;
    if (act === "close") close();
    else if (QUICK && (act === "setup" || act === "exit")) close();
    else if (act === "retry") quickCreate(lastMate);
    else if (act === "other-mate") {
      leaveNet();
      startQuick();
    } else if (act === "pick") renderPicker();
    else if (act === "pick-ex") renderExPicker();
    else if (act === "setup") {
      // Two phones, after a round: the opener goes to pick again, the other
      // phone waits in the room.
      if (net?.me === 0 && net.room?.phase === "result" && sock?.connected) sock.emit("duel:lobby");
      stopTimers();
      game = null;
      if (setup.topicId) renderSetup();
      else renderPicker();
    } else if (act === "start") {
      if (!ONE_SCREEN) return;
      save();
      startGame();
    } else if (act === "again") {
      if (game?.online) startOnlineRound();
      else if (ONE_SCREEN) startGame();
    } else if (act === "exit") {
      // Two phones: leaving the round leaves the room (the other one wins).
      leaveNet();
      stopTimers();
      game = null;
      renderSetup();
    } else if (act === "create") createRoom();
    else if (act === "join-open") {
      if (QUICK) leaveNet();
      renderJoin();
    } else if (act === "join") joinRoom();
    else if (act === "go") {
      if (net) net.startFailed = false;
      startOnlineRound();
    }
    else if (act === "share") shareLink(actEl);
    else if (act === "edit") {
      if (net?.room?.settings) {
        const s = net.room.settings;
        if (available(s.topicId)) {
          setup.topicId = s.topicId;
          setup.exId = roomExercise(findTopic(s.topicId), s)?.id || "";
        }
        setup.rule = s.rule;
        setup.count = s.count;
        if (GAMES.includes(s.game)) setup.game = s.game;
      }
      renderSetup();
    } else if (act === "flip") {
      setup.flip = !setup.flip;
      save();
      root.classList.toggle("is-flip", setup.flip);
      e.target.closest("[data-act]").setAttribute("aria-pressed", String(setup.flip));
    }
  }

  function onKey(e) {
    if (!root) return;
    // Enter in a name or a code: the screen's main button.
    if (e.key === "Enter" && e.target.matches?.("input")) {
      const main = $(".duel-start");
      if (main && !main.disabled) {
        e.preventDefault();
        main.click();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      // Two phones: Escape doesn't leave a round (that would lose it).
      if (game?.online && !game.over) return;
      // In a game, Escape goes back to the setup; there, it closes.
      if (game && !game.over) {
        stopTimers();
        game = null;
        renderSetup();
      } else close();
      return;
    }
    // Number keys answer the question games only (cards and words are tapped).
    if (!game || game.over || !QUESTION_GAMES.includes(game.kind) || e.target.matches?.("input, textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    const digit = /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1];
    if (digit == null) return;
    for (const p of game.players) {
      const i = p.keys.indexOf(digit);
      if (i < 0) continue;
      e.preventDefault();
      const opt = p.options[i];
      if (opt) answer(p, opt.key);
    }
  }

  window.EnglishDuel = { open, close, isOpen, available };
})();
