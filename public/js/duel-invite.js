/* Duel invites (the user's ask, 2026-12-16): a classmate taps this
   student's row on the class board and invites him to a duel
   (student-portal.js → english-duel.js → lib/duel-online.js). Every page of
   the student's own link (this tab came through it: StudentProgress.
   fromLink) says hello to the server with the link's key and hears the
   invite: a small centered window — who, which topic — "בואו נשחק!" joins
   the room at once (#duel/code/<code>/go on the English page), "לא עכשיו"
   tells the inviter.

   socket.io's page script loads a moment after the page, never in a
   preview (?peek=1). A <dialog> in the top layer, so the ambient
   background's rule for body's children doesn't move it. */

(function () {
  "use strict";

  const SP = window.StudentProgress;
  if (!SP?.key?.() || !SP.fromLink?.() || new URLSearchParams(location.search).has("peek")) return;

  const STR = {
    he: {
      title: "הזמנה לדו-קרב!",
      text: (name) => `${name} מזמין אותך לדו-קרב באנגלית`,
      topic: "נושא",
      yes: "בואו נשחק!",
      no: "לא עכשיו",
    },
    en: {
      title: "A duel invite!",
      text: (name) => `${name} invites you to an English duel`,
      topic: "Topic",
      yes: "Let's play!",
      no: "Not now",
    },
  };

  function t(key, ...args) {
    const val = STR[window.I18n?.lang === "en" ? "en" : "he"][key];
    return typeof val === "function" ? val(...args) : val;
  }

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  }

  let sock = null;
  let dialog = null;
  // The invite on the screen: { code, from, topic }.
  let shown = null;

  function hide() {
    shown = null;
    if (dialog?.open) dialog.close();
  }

  function accept() {
    const code = shown?.code;
    hide();
    if (!/^\d{4}$/.test(code || "")) return;
    const hash = `#duel/code/${code}/go`;
    // The English page (or the mini site) runs the duel itself.
    if (window.EnglishDuel) location.hash = hash;
    else location.assign(`/services/english?s=${encodeURIComponent(SP.key())}${hash}`);
  }

  function decline() {
    if (shown && sock?.connected) sock.emit("duel:decline", { code: shown.code });
    hide();
  }

  function build() {
    dialog = document.createElement("dialog");
    dialog.className = "dinv";
    dialog.setAttribute("aria-labelledby", "dinvTitle");
    document.body.appendChild(dialog);
    dialog.addEventListener("click", (e) => {
      if (e.target.closest("[data-dinv-yes]")) accept();
      else if (e.target === dialog || e.target.closest("[data-dinv-no]")) decline();
    });
    // Escape: "לא עכשיו".
    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      decline();
    });
  }

  function show(inv) {
    if (!inv || !/^\d{4}$/.test(String(inv.code || ""))) return;
    if (!dialog) build();
    shown = inv;
    dialog.innerHTML = `
      <div class="dinv-body">
        <span class="dinv-vs" aria-hidden="true">VS</span>
        <h2 class="dinv-title" id="dinvTitle"><span class="dinv-key">${esc(t("title"))}</span></h2>
        <p class="dinv-text">${esc(t("text", "\u0000")).replace("\u0000", `<bdi>${esc(inv.from)}</bdi>`)}</p>
        ${inv.topic ? `<p class="dinv-topic">${esc(t("topic"))}: <bdi>${esc(inv.topic)}</bdi></p>` : ""}
        <div class="dinv-btns">
          <button type="button" class="dinv-yes" data-dinv-yes>${esc(t("yes"))}</button>
          <button type="button" class="dinv-no" data-dinv-no>${esc(t("no"))}</button>
        </div>
      </div>`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector(".dinv-yes")?.focus({ preventScroll: true });
  }

  function start() {
    sock = window.io();
    const hello = () => sock.emit("duel:hello", { key: SP.key() });
    sock.on("connect", hello);
    if (sock.connected) hello();
    sock.on("duel:invite", show);
    sock.on("duel:invite-gone", ({ code } = {}) => {
      if (shown?.code === code) hide();
    });
  }

  // socket.io's page script, once — the student page may be loading it too.
  function load() {
    if (typeof window.io === "function") return start();
    const src = "/socket.io/socket.io.js";
    let script = document.querySelector(`script[src="${src}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = src;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => {
      if (!sock && typeof window.io === "function") start();
    });
  }

  setTimeout(load, 1200);
})();
