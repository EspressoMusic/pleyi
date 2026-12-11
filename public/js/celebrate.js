/* "כל הכבוד!!! <name>" — after every achievement (user request, 2026-12-09):
   a lot of confetti over the whole screen and a card with the student's
   first name and what they did. Achievements:
   - a grade of 90+ in an exercise, a test or an exam, the daily challenge,
     3 stars in a game (english-learning.js, holidays.js);
   - the end of a lesson (ready-lessons.js);
   - a topic finished and a certificate earned — the server says so after
     any saved activity (lib/certificates.js newAchievements, through
     student-progress.js).

   PleyiCelebrate.show(items, { now }) — items: [{ icon, lead, title }] or
   strings. While a card is up, more items join it. While a lesson is open,
   the server's achievements wait for its end (or for it to close), so the
   cheer doesn't cover the first slide; `now` shows at once.

   Plain DOM + its own styles (no stylesheet to load), appended to <body>:
   position: fixed needs !important there (ambient-bg.css). */

window.PleyiCelebrate = (() => {
  const COLORS = ["#ff3b5c", "#ffd23f", "#00e5cc", "#4da6ff", "#7ee08c", "#c792ff", "#ff9f43", "#ff7eb6"];
  const STAY_MS = 8000;
  const PEEK = new URLSearchParams(location.search).has("peek");

  const TEXT = {
    he: { cheer: "כל הכבוד!!!", more: "המשך", topic: "סיימת את הנושא", cert: "קיבלת תעודה חדשה" },
    en: { cheer: "Well done!!!", more: "Continue", topic: "You finished the topic", cert: "You got a new certificate" },
    es: { cheer: "¡¡¡Muy bien!!!", more: "Seguir", topic: "Terminaste el tema", cert: "Tienes un nuevo certificado" },
  };

  const ICONS = {
    star: '<path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4L2.8 9.3l6.4-.8z"/>',
    medal:
      '<path d="M7 2h4l2 6H9zM13 2h4l-2 6h-4z" class="pc-ic-ribbon"/><circle cx="12" cy="15" r="6.4"/><path d="M12 11.6l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" class="pc-ic-inner"/>',
    flag: '<path d="M5 21V3" class="pc-ic-line"/><path d="M5 4h11l-2.5 4L16 12H5z"/>',
    flame: '<path d="M12 2.5c1 3.5 5.5 5.6 5.5 10.6A5.5 5.5 0 0 1 6.5 13c0-2.6 1.4-4 2.6-5.3.3 1.7 1 2.7 2 3.2-.4-3 .1-5.9.9-8.4z"/>',
    book: '<path d="M3 5.5c3-1.2 6-1.2 9 .6v13.4c-3-1.8-6-1.8-9-.6zM21 5.5c-3-1.2-6-1.2-9 .6v13.4c3-1.8 6-1.8 9-.6z"/>',
    trophy:
      '<path d="M7 3h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10M17 5h3v1.5A3.5 3.5 0 0 1 16.5 10" class="pc-ic-line"/><path d="M10.5 13h3v3.5h-3zM8 17h8v3.5H8z"/>',
  };

  const TROPHY_SVG = `
    <svg class="pc-cheer-trophy" viewBox="0 0 120 120" aria-hidden="true">
      <path d="M33 24H16v10c0 14 10 22 22 22" class="pc-tr-handle"/>
      <path d="M87 24h17v10c0 14-10 22-22 22" class="pc-tr-handle"/>
      <path d="M32 14h56v28c0 18-12 32-28 32S32 60 32 42z" class="pc-tr-cup"/>
      <path d="M44 22v18c0 9 5 16 12 19" class="pc-tr-shine"/>
      <path d="M52 74h16v14H52z" class="pc-tr-cup"/>
      <path d="M38 88h44v16H38z" class="pc-tr-base"/>
      <path d="M60 30l3.5 7.4 8 1-5.9 5.5 1.5 8-7.1-3.9-7.1 3.9 1.5-8-5.9-5.5 8-1z" class="pc-tr-star"/>
    </svg>`;

  const CSS = `
.pc-cheer {
  position: fixed !important;
  inset: 0;
  z-index: 2147483000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(10, 20, 40, 0.42);
  animation: pc-fade 0.25s ease both;
  cursor: pointer;
}
.pc-cheer.is-out { animation: pc-fade-out 0.3s ease forwards; }
.pc-cheer-card {
  position: relative;
  width: min(94vw, 560px);
  max-height: calc(100dvh - 32px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(8px, 2vh, 16px);
  padding: clamp(18px, 4vh, 30px) clamp(16px, 5vw, 34px) clamp(18px, 3.5vh, 28px);
  border: 4px solid #000;
  border-radius: 26px;
  background: #d6ebff;
  box-shadow: 8px 8px 0 #000;
  color: #000;
  text-align: center;
  cursor: default;
  transform: rotate(-1.5deg);
  animation: pc-pop 0.6s cubic-bezier(0.2, 1.5, 0.4, 1) both;
}
.pc-cheer-trophy {
  width: clamp(76px, 22vw, 118px);
  height: auto;
  flex: none;
  overflow: visible;
  animation: pc-trophy 0.7s cubic-bezier(0.2, 1.6, 0.4, 1) 0.15s both, pc-bob 1.6s ease-in-out 0.9s infinite alternate;
}
.pc-tr-cup, .pc-tr-base, .pc-tr-handle { stroke: #000; stroke-width: 5; stroke-linejoin: round; }
.pc-tr-cup { fill: #ffd23f; }
.pc-tr-base { fill: #ff9f43; }
.pc-tr-handle { fill: none; stroke-linecap: round; }
.pc-tr-shine { fill: none; stroke: #fff7c2; stroke-width: 5; stroke-linecap: round; opacity: 0.9; }
.pc-tr-star { fill: #fff; stroke: #000; stroke-width: 3; stroke-linejoin: round; }
.pc-cheer-head {
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.1em 0.3em;
  font-family: var(--title-font, "Fredoka"), var(--font-sans, "Rubik"), system-ui, sans-serif;
  font-weight: 900;
  font-size: clamp(2.3rem, 10vw, 3.7rem);
  line-height: 1.1;
  letter-spacing: -0.01em;
  color: #000;
}
.pc-cheer-lead { display: inline-block; animation: pc-word 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) 0.2s both; }
.pc-cheer-name {
  display: inline-block;
  padding: 0 0.22em;
  border-radius: 12px;
  background: linear-gradient(#7ff2e5, #7ff2e5) no-repeat right / 0% 100%;
  animation: pc-marker 0.45s ease 0.45s forwards;
}
.pc-cheer-name span {
  display: inline-block;
  animation:
    pc-letter 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) calc(0.6s + var(--i) * 0.08s) both,
    pc-wave 1s ease-in-out calc(1.6s + var(--i) * 0.08s) 2;
}
.pc-cheer-list {
  list-style: none;
  margin: 0;
  padding: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  /* Never a scrollbar (an item sliding in, its shadow, would show one). */
  scrollbar-width: none;
  padding: 6px 10px 10px;
  box-sizing: border-box;
}
.pc-cheer-list::-webkit-scrollbar { display: none; }
/* Each line is a die-cut sticker (user's ask, 2026-12-11): a coloured
   sticker, a white frame, a soft shadow, a little tilt. */
.pc-cheer-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: 5px solid #fff;
  border-radius: 16px;
  background: #ffe58a;
  box-shadow: 0 0 0 1.5px rgba(0, 0, 0, 0.22), 2px 4px 8px rgba(0, 0, 0, 0.28);
  rotate: -1.2deg;
  text-align: start;
  font-size: clamp(1.1rem, 4.6vw, 1.45rem);
  font-weight: 800;
  line-height: 1.3;
  color: #000;
  animation: pc-item 0.45s cubic-bezier(0.2, 1.4, 0.4, 1) both;
  animation-delay: var(--d, 0.9s);
}
.pc-cheer-item:nth-child(3n + 2) { background: #b2f2bb; rotate: 1.2deg; }
.pc-cheer-item:nth-child(3n + 3) { background: #fcc2d7; rotate: -0.8deg; }
.pc-cheer-item b { font-weight: 900; }
.pc-cheer-item bdi { font-weight: 900; }
.pc-cheer-ic {
  flex: none;
  width: 1.7em;
  height: 1.7em;
  fill: #ffd23f;
  stroke: #000;
  stroke-width: 1.7;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.pc-cheer-ic .pc-ic-line { fill: none; }
.pc-cheer-ic .pc-ic-ribbon { fill: #ff3b5c; }
.pc-cheer-ic .pc-ic-inner { fill: #fff; stroke-width: 1.2; }
.pc-cheer-more {
  margin-top: 4px;
  min-width: 9em;
  padding: 10px 26px;
  border: 3px solid #000;
  border-radius: 999px;
  background: #ffe135;
  box-shadow: 4px 4px 0 #000;
  color: #000;
  font: inherit;
  font-size: clamp(1.15rem, 4.4vw, 1.4rem);
  font-weight: 900;
  cursor: pointer;
  transition: scale 0.15s ease;
}
.pc-cheer-more:hover { scale: 1.06; }
.pc-cheer-more:focus-visible { outline: 3px solid #4da6ff; outline-offset: 3px; }
.pc-confetti {
  position: fixed !important;
  inset: 0;
  z-index: 2147483001;
  overflow: hidden;
  pointer-events: none;
}
.pc-confetti i {
  position: absolute;
  top: -24px;
  left: var(--x, 50%);
  width: 10px;
  height: 16px;
  border-radius: 2px;
  opacity: 0;
  will-change: transform;
  animation: pc-fall var(--dur, 3.4s) var(--delay, 0s) cubic-bezier(0.25, 0.5, 0.55, 1) forwards;
}
.pc-confetti i.is-round { width: 11px; height: 11px; border-radius: 50%; }
.pc-confetti i.is-ribbon { width: 6px; height: 24px; border-radius: 3px; }
.pc-confetti i.is-burst {
  top: var(--y, 45%);
  animation-name: pc-burst;
  animation-timing-function: cubic-bezier(0.15, 0.7, 0.4, 1);
}
@keyframes pc-fall {
  0% { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); }
  25% { transform: translate3d(calc(var(--drift, 0px) * -0.4), 28vh, 0) rotate(calc(var(--rot, 540deg) * 0.3)); }
  60% { transform: translate3d(calc(var(--drift, 0px) * 0.6), 66vh, 0) rotate(calc(var(--rot, 540deg) * 0.65)); }
  92% { opacity: 1; }
  100% { opacity: 0; transform: translate3d(var(--drift, 0px), 112vh, 0) rotate(var(--rot, 540deg)); }
}
@keyframes pc-burst {
  0% { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg) scale(0.4); }
  28% { opacity: 1; transform: translate3d(var(--bx), var(--by), 0) rotate(calc(var(--rot) * 0.4)) scale(1); }
  100% { opacity: 0; transform: translate3d(calc(var(--bx) * 1.25), calc(var(--by) + 75vh), 0) rotate(var(--rot)) scale(1); }
}
@keyframes pc-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes pc-fade-out { to { opacity: 0; } }
@keyframes pc-pop {
  0% { opacity: 0; transform: rotate(-8deg) scale(0.4); }
  100% { opacity: 1; transform: rotate(-1.5deg) scale(1); }
}
@keyframes pc-trophy {
  0% { opacity: 0; transform: translateY(30px) scale(0.3) rotate(-20deg); }
  100% { opacity: 1; transform: none; }
}
@keyframes pc-bob { to { transform: translateY(-6px) rotate(4deg); } }
@keyframes pc-word {
  0% { opacity: 0; transform: scale(0.3); }
  100% { opacity: 1; transform: none; }
}
@keyframes pc-marker { to { background-size: 100% 100%; } }
@keyframes pc-letter {
  0% { opacity: 0; transform: translateY(-0.7em) scale(0.4); }
  100% { opacity: 1; transform: none; }
}
@keyframes pc-wave {
  0%, 100% { transform: none; }
  40% { transform: translateY(-0.22em) rotate(-6deg); }
}
@keyframes pc-item {
  0% { opacity: 0; transform: translateY(14px) scale(0.85); }
  100% { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .pc-cheer, .pc-cheer-card, .pc-cheer-trophy, .pc-cheer-lead, .pc-cheer-name span, .pc-cheer-item { animation: none !important; }
  .pc-cheer-name { animation: none; background-size: 100% 100%; }
}`;

  let open = null; // { root, list, timer, keys: Set, prevFocus }
  let opening = null; // items that came while the name loads
  let waiting = []; // the server's achievements, while a lesson is open

  const lang = () => {
    const value = window.PLEYI_LANG || document.documentElement.lang || "he";
    return TEXT[value] ? value : "he";
  };
  const tx = (key) => TEXT[lang()][key];

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  }

  function addStyles() {
    if (document.getElementById("pcCheerStyles")) return;
    const style = document.createElement("style");
    style.id = "pcCheerStyles";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  const reducedMotion = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // A lesson open on the page (ready-lessons.js's player).
  function lessonOpen() {
    const player = document.getElementById("lessonPlayer");
    return !!player && !player.classList.contains("hidden");
  }

  // The linked student's first name, or "" (a visitor, the teacher's
  // preview). Waits a little for the file, never long.
  function firstName() {
    if (PEEK || !window.StudentProgress?.isLinked?.()) return Promise.resolve("");
    const name = window.StudentProgress.profile()
      .then((student) => String(student?.name || "").trim().split(/\s+/)[0] || "")
      .catch(() => "");
    return Promise.race([name, new Promise((resolve) => setTimeout(() => resolve(""), 900))]);
  }

  // A name split into letters (a letter with its niqqud stays whole).
  function letters(text) {
    if (window.Intl?.Segmenter) return Array.from(new Intl.Segmenter().segment(text), (s) => s.segment);
    return Array.from(text);
  }

  /* ── Confetti: a thick rain from the top, a burst out of the card, and a
     second rain a moment later. ── */

  function confettiLayer() {
    let layer = document.querySelector(".pc-confetti");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "pc-confetti";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    return layer;
  }

  function piece(layer, i, extra = "") {
    const el = document.createElement("i");
    const shape = i % 5 === 0 ? "is-round" : i % 7 === 0 ? "is-ribbon" : "";
    el.className = `${shape} ${extra}`.trim();
    el.style.background = COLORS[(i * 3 + Math.floor(Math.random() * COLORS.length)) % COLORS.length];
    el.style.setProperty("--rot", `${(Math.random() > 0.5 ? 1 : -1) * (360 + Math.round(Math.random() * 720))}deg`);
    layer.appendChild(el);
    return el;
  }

  function rain(count, delayBase = 0) {
    const layer = confettiLayer();
    for (let i = 0; i < count; i++) {
      const el = piece(layer, i);
      el.style.setProperty("--x", `${Math.random() * 100}%`);
      el.style.setProperty("--delay", `${delayBase + Math.random() * 1.6}s`);
      el.style.setProperty("--dur", `${2.8 + Math.random() * 2.2}s`);
      el.style.setProperty("--drift", `${Math.round(Math.random() * 160 - 80)}px`);
    }
  }

  function burst(count, from) {
    const layer = confettiLayer();
    const box = from?.getBoundingClientRect?.();
    const x = box ? box.left + box.width / 2 : innerWidth / 2;
    const y = box ? box.top + Math.min(box.height / 3, 140) : innerHeight * 0.4;
    for (let i = 0; i < count; i++) {
      const el = piece(layer, i, "is-burst");
      const angle = Math.random() * Math.PI * 2;
      const far = 120 + Math.random() * Math.min(innerWidth, 700) * 0.55;
      el.style.left = `${x}px`;
      el.style.setProperty("--y", `${y}px`);
      el.style.setProperty("--bx", `${Math.round(Math.cos(angle) * far)}px`);
      el.style.setProperty("--by", `${Math.round(Math.sin(angle) * far * 0.75 - 60)}px`);
      el.style.setProperty("--delay", `${Math.random() * 0.12}s`);
      el.style.setProperty("--dur", `${2.2 + Math.random() * 1.4}s`);
    }
  }

  // The pieces are removed once the last one could have landed.
  let clearTimer = null;
  function confetti(big, from) {
    if (reducedMotion()) return;
    const phone = innerWidth < 520;
    if (big) {
      rain(phone ? 110 : 170);
      burst(phone ? 60 : 90, from);
      rain(phone ? 60 : 100, 1.4);
    } else {
      burst(phone ? 40 : 60, from);
      rain(phone ? 40 : 70);
    }
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => document.querySelector(".pc-confetti")?.remove(), 7600);
  }

  /* ── The card ── */

  function normalize(item) {
    if (typeof item === "string") return { icon: "star", lead: item, title: "" };
    return { icon: ICONS[item?.icon] ? item.icon : "star", lead: String(item?.lead || ""), title: String(item?.title || "") };
  }

  function itemHtml(item, delay) {
    const title = item.title ? `${item.lead ? ": " : ""}<bdi>${esc(item.title)}</bdi>` : "";
    return `
      <li class="pc-cheer-item" style="--d:${delay}s">
        <svg class="pc-cheer-ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[item.icon]}</svg>
        <span>${esc(item.lead)}${title}</span>
      </li>`;
  }

  function keyOf(item) {
    return `${item.icon}|${item.lead}|${item.title}`;
  }

  function stay() {
    clearTimeout(open.timer);
    open.timer = setTimeout(close, STAY_MS);
  }

  function close() {
    if (!open) return;
    const { root, prevFocus } = open;
    clearTimeout(open.timer);
    document.removeEventListener("keydown", onKey, true);
    open = null;
    root.classList.add("is-out");
    setTimeout(() => root.remove(), 320);
    if (prevFocus?.isConnected) prevFocus.focus?.({ preventScroll: true });
  }

  function onKey(e) {
    if (e.key === "Escape" || e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }

  async function openCard() {
    addStyles();
    const name = await firstName();
    const seen = new Set();
    const items = opening.filter((item) => !seen.has(keyOf(item)) && seen.add(keyOf(item)));
    opening = null;
    const nameHtml = name
      ? `<bdi class="pc-cheer-name" dir="auto" aria-label="${esc(name)}">${letters(name)
          .map((ch, i) => `<span style="--i:${i}">${esc(ch)}</span>`)
          .join("")}</bdi>`
      : "";
    const root = document.createElement("div");
    root.className = "pc-cheer";
    root.dir = lang() === "he" ? "rtl" : "ltr";
    root.innerHTML = `
      <div class="pc-cheer-card" role="alertdialog" aria-modal="false" aria-labelledby="pcCheerHead">
        ${TROPHY_SVG}
        <h2 class="pc-cheer-head" id="pcCheerHead"><span class="pc-cheer-lead">${esc(tx("cheer"))}</span>${nameHtml}</h2>
        <ul class="pc-cheer-list">${items.map((item, i) => itemHtml(item, (name ? 1.1 : 0.7) + i * 0.15)).join("")}</ul>
        <button type="button" class="pc-cheer-more">${esc(tx("more"))}</button>
      </div>`;
    document.body.appendChild(root);
    open = { root, list: root.querySelector(".pc-cheer-list"), timer: 0, keys: new Set(items.map(keyOf)), prevFocus: document.activeElement };
    root.addEventListener("click", (e) => {
      if (e.target.closest(".pc-cheer-more") || !e.target.closest(".pc-cheer-card")) close();
    });
    document.addEventListener("keydown", onKey, true);
    root.querySelector(".pc-cheer-more").focus({ preventScroll: true });
    confetti(true, root.querySelector(".pc-cheer-card"));
    stay();
  }

  function addItems(items) {
    const fresh = items.filter((item) => !open.keys.has(keyOf(item)));
    if (!fresh.length) return;
    fresh.forEach((item, i) => {
      open.keys.add(keyOf(item));
      open.list.insertAdjacentHTML("beforeend", itemHtml(item, 0.1 + i * 0.15));
    });
    confetti(false, open.root.querySelector(".pc-cheer-card"));
    stay();
  }

  function show(items, { now = false } = {}) {
    const list = (Array.isArray(items) ? items : [items]).filter(Boolean).map(normalize).filter((item) => item.lead || item.title);
    // Each one is a sticker under the student's leaderboard (student-
    // progress.js; kept even when the card waits for a lesson's end).
    if (list.length) window.StudentProgress?.recordCheers?.(list);
    if (!now && lessonOpen()) {
      waiting.push(...list);
      return;
    }
    const all = [...waiting, ...list];
    waiting = [];
    if (!all.length) return;
    if (open) addItems(all);
    else if (opening) opening.push(...all);
    else {
      opening = all;
      openCard();
    }
  }

  // The server's words for what an activity earned (lib/certificates.js).
  function achievements(list) {
    const en = lang() !== "he";
    show(
      (list || []).map((a) =>
        a.kind === "cert"
          ? { icon: "medal", lead: tx("cert"), title: (en && a.titleEn) || a.title }
          : { icon: "flag", lead: tx("topic"), title: a.title }
      )
    );
  }

  // A lesson closed before its end: what waited comes now.
  document.addEventListener("lessonplayer:change", () => {
    if (waiting.length && !lessonOpen()) setTimeout(() => show([]), 250);
  });

  return { show, achievements, close };
})();
