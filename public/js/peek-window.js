/* "תצוגה מקדימה": a lesson or an exercise just as the student will see it,
   in a small window in the middle of the screen — not the whole screen (the
   user's ask, 2026-12-09). The window holds the real page in a frame, with
   ?peek=1 so nothing done there is saved (student-progress.js,
   english-learning.js). Over its bottom, "בחירה" picks the thing being
   looked at. No bars: the page's own X closes the window.

   Used by the diary on /my-room (my-room-diary.js) and the library of the
   student's file on /admin/students (admin-students.js):

     PleyiPeek.open({ url, title, chosen, pickLabel, onToggle, onClose })

   `onToggle()` is called on "בחירה" and returns whether it is chosen now;
   without it the window has no "בחירה". The window is a <dialog> of its
   own, so it stays on top of the page's dialogs (the diary's is modal). */

(function () {
  const PATHS = {
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
  };

  const svg = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // The page's address with ?peek=1 (before its #).
  function peekUrl(url) {
    const u = new URL(url, location.origin);
    u.searchParams.set("peek", "1");
    return u.pathname + u.search + u.hash;
  }

  function open({ url, title = "", chosen = false, pickLabel = "בחירה", onToggle, onClose } = {}) {
    if (!url) return null;
    const opener = document.activeElement;
    const canPick = typeof onToggle === "function";
    let on = !!chosen;
    const pickHtml = () => (on ? `${svg("check")}<span>נבחר</span>` : `${svg("plus")}<span>${esc(pickLabel)}</span>`);

    const dlg = document.createElement("dialog");
    dlg.className = "pk";
    dlg.setAttribute("aria-label", `תצוגה מקדימה: ${title}`);
    // No bars (user, 2026-12-09): the page's own X closes the window (the
    // exercise's in place of its settings, the lesson's — english-learning.js,
    // ready-lessons.js), and "בחירה" floats over the bottom of the page.
    dlg.innerHTML = `
      <div class="pk-stage">
        <p class="pk-loading">טוענים…</p>
        <iframe class="pk-frame" src="${esc(peekUrl(url))}" title="${esc(title)}"></iframe>
      </div>
      ${canPick ? `<div class="pk-foot"><button type="button" class="pk-pick${on ? " is-on" : ""}" data-pk-pick aria-pressed="${on}">${pickHtml()}</button></div>` : ""}`;
    document.body.appendChild(dlg);

    const frame = dlg.querySelector(".pk-frame");
    frame.addEventListener("load", () => dlg.classList.add("is-loaded"), { once: true });

    const pick = dlg.querySelector("[data-pk-pick]");
    pick?.addEventListener("click", () => {
      on = !!onToggle();
      pick.classList.toggle("is-on", on);
      pick.setAttribute("aria-pressed", String(on));
      pick.innerHTML = pickHtml();
    });
    // A tap outside the window (on the dimmed page) closes it.
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
    // The page's own keys (a dialog under this one closing on Escape, its
    // Tab trap) stay out of it; Escape closes this window only.
    dlg.addEventListener("keydown", (e) => e.stopPropagation());
    dlg.addEventListener("close", () => {
      dlg.remove();
      onClose?.(on);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    });
    dlg.showModal();
    (pick || frame).focus({ preventScroll: true });
    return dlg;
  }

  window.PleyiPeek = { open };
})();
