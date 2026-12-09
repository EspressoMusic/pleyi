/* "תזכורת יומית" — the card that turns the daily reminder on (the student's
   page, the daily challenge, the download page).

   PleyiReminder.mount(el, { home }) draws the card in `el`. `home`: the page
   a tap on the notification opens (the student's own page by default).
   Turning it on asks the browser for permission, makes a push address with
   the server's key (/api/reminder/key) and sends it with the hour picked
   (lib/daily-reminder.js keeps it). On iPhones a site can only send
   notifications from the installed app, so there the card sends to /download.

   This device's reminder is remembered in localStorage "pleyi-reminder"
   ({ endpoint, hour }) — student-progress.js reads it to tell the server
   about a finished round. */

(function () {
  const ENABLED = false; // "תזכורת יומית" hidden for now (2026-12-09)
  const STORE = "pleyi-reminder";
  const EN = (window.PLEYI_LANG || "he") !== "he"; // Spanish too: English notes, the home page
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  const HOURS = [16, 17, 18, 19];
  const DEFAULT_HOUR = 17;

  const BELL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>`;

  const STYLE = `
.dl-reminder,.stu-reminder,.eng-daily-reminder{width:100%;max-width:560px;margin-inline:auto}
.rmd-card{position:relative;display:grid;grid-template-columns:auto 1fr;gap:10px 14px;align-items:start;margin:18px auto 0;padding:16px 18px;max-width:560px;border:3px solid #000;border-radius:18px;background:#eaf5ff;box-shadow:5px 5px 0 #000;color:#000;text-align:start}
.rmd-bell{display:grid;place-items:center;width:52px;height:52px;border:3px solid #000;border-radius:14px;background:#ffd84d;box-shadow:3px 3px 0 #000}
.rmd-bell svg{width:30px;height:30px}
.rmd-card.is-on .rmd-bell{background:#00c9b7}
.rmd-title{margin:0 0 4px;font-size:1.25rem;font-weight:900;line-height:1.2}
.rmd-key{padding:0 .18em;border-radius:6px;background:color-mix(in srgb,#00c9b7 45%,#fff);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.rmd-line{margin:0;font-size:1rem;font-weight:700;line-height:1.45}
.rmd-actions{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.rmd-actions .btn{padding:9px 20px;font-size:1rem}
.rmd-hour{display:inline-flex;align-items:center;gap:6px;font-weight:800}
.rmd-hour select{min-height:40px;padding:4px 10px;border:3px solid #000;border-radius:12px;background:#fff3c4;color:#000;font:inherit;font-weight:800;box-shadow:2px 2px 0 #000;cursor:pointer}
.rmd-status{margin:0;font-weight:900}
.rmd-link{font-weight:900;color:#000;text-decoration:underline;text-underline-offset:3px}
.rmd-ghost{background:#fff3c4!important}
.rmd-note{grid-column:1/-1;margin:0;font-size:.95rem;font-weight:800;color:#b3261e}
.rmd-note:empty{display:none}
html[data-theme="dark"] .rmd-card{background:#1d2a3a;color:#fff;border-color:#000}
html[data-theme="dark"] .rmd-link{color:#fff}
@media (max-width:420px){.rmd-card{padding:14px;gap:8px 10px}.rmd-bell{width:44px;height:44px}.rmd-title{font-size:1.1rem}}
`;

  function addStyle() {
    if (document.getElementById("rmdStyle")) return;
    const style = document.createElement("style");
    style.id = "rmdStyle";
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function saved() {
    try {
      return JSON.parse(localStorage.getItem(STORE) || "null");
    } catch {
      return null;
    }
  }

  function save(value) {
    try {
      if (value) localStorage.setItem(STORE, JSON.stringify(value));
      else localStorage.removeItem(STORE);
    } catch {
      /* ignore */
    }
  }

  const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

  async function registration() {
    const existing = await navigator.serviceWorker.getRegistration("/");
    if (!existing) await navigator.serviceWorker.register("/sw.js");
    return navigator.serviceWorker.ready;
  }

  async function currentSub() {
    if (!supported()) return null;
    try {
      const reg = await navigator.serviceWorker.getRegistration("/");
      return reg ? await reg.pushManager.getSubscription() : null;
    } catch {
      return null;
    }
  }

  function keyBytes(base64) {
    const pad = "=".repeat((4 - (base64.length % 4)) % 4);
    const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, (c) => c.charCodeAt(0));
  }

  async function post(url, body) {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "משהו השתבש. נסו שוב.");
    return data;
  }

  // "off" | "on" | "blocked" | "ios" (install the app first) | "none" (the
  // browser can't).
  async function state() {
    if (ios && !standalone) return "ios";
    if (!supported()) return "none";
    if (Notification.permission === "denied") return "blocked";
    const sub = await currentSub();
    const mine = saved();
    if (sub && mine?.endpoint === sub.endpoint) return "on";
    if (sub && mine && mine.endpoint !== sub.endpoint) {
      // The browser renewed the address (sw.js told the server already).
      save({ ...mine, endpoint: sub.endpoint });
      return "on";
    }
    return "off";
  }

  async function turnOn(hour, home) {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") throw new Error(permission === "denied" ? "ההתראות חסומות. אפשר להתיר אותן בהגדרות של הדפדפן." : "צריך לאשר התראות כדי לקבל תזכורת.");
    const reg = await registration();
    const res = await fetch("/api/reminder/key");
    const data = await res.json().catch(() => ({}));
    if (!data.ok || !data.publicKey) throw new Error("התזכורת לא זמינה כרגע. נסו שוב מאוחר יותר.");
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(data.publicKey) });
    await post("/api/reminder/subscribe", {
      subscription: sub.toJSON(),
      hour,
      home,
      lang: EN ? "en" : "he",
      // The hour is the device's own (lib/daily-reminder.js).
      tz: (() => {
        try {
          return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        } catch {
          return "";
        }
      })(),
      key: window.StudentProgress?.key?.() || "",
    });
    save({ endpoint: sub.endpoint, hour, home });
  }

  async function turnOff() {
    const sub = await currentSub();
    const endpoint = sub?.endpoint || saved()?.endpoint;
    if (sub) await sub.unsubscribe().catch(() => {});
    if (endpoint) await post("/api/reminder/unsubscribe", { endpoint }).catch(() => {});
    save(null);
  }

  function hourText(h) {
    return `${h}:00`;
  }

  function hourSelect(selected) {
    return `<label class="rmd-hour"><span>בשעה</span>
      <select data-rmd-hour aria-label="שעת התזכורת">${HOURS.map((h) => `<option value="${h}"${h === selected ? " selected" : ""}>${hourText(h)}</option>`).join("")}</select>
    </label>`;
  }

  function actionsHtml(st, hour) {
    if (st === "on") {
      return `<p class="rmd-status">התזכורת פועלת.</p>
        ${hourSelect(hour)}
        <button type="button" class="btn btn-candy rmd-ghost" data-rmd-test>תזכורת לדוגמה</button>
        <button type="button" class="btn btn-candy rmd-ghost" data-rmd-off>לכבות</button>`;
    }
    if (st === "ios") {
      return `<p class="rmd-line">באייפון התזכורת עובדת רק מהאפליקציה.</p>
        <a class="btn btn-primary btn-candy" href="/download">להתקנת האפליקציה</a>`;
    }
    if (st === "blocked") return `<p class="rmd-line">ההתראות חסומות בדפדפן. אפשר להתיר אותן בהגדרות של האתר.</p>`;
    if (st === "none") return `<p class="rmd-line">הדפדפן הזה לא יכול לשלוח תזכורות.</p>`;
    return `${hourSelect(hour)}
      <button type="button" class="btn btn-primary btn-candy" data-rmd-on>להפעיל</button>`;
  }

  async function render(el, opts) {
    const st = await state();
    const hour = saved()?.hour || DEFAULT_HOUR;
    el.innerHTML = `
      <div class="rmd-card${st === "on" ? " is-on" : ""}" aria-live="polite">
        <span class="rmd-bell">${BELL}</span>
        <div class="rmd-text">
          <h3 class="rmd-title"><span class="rmd-key">תזכורת יומית</span></h3>
          <p class="rmd-line">ביום שעוד לא תרגלת, הטלפון יזכיר לך.</p>
          <p class="rmd-line">מראשון עד חמישי. לא בשישי, בשבת ובחגים.</p>
        </div>
        <div class="rmd-actions">${actionsHtml(st, hour)}</div>
        <p class="rmd-note" data-rmd-note></p>
      </div>`;
    const note = el.querySelector("[data-rmd-note]");
    const busy = async (btn, fn) => {
      if (btn) btn.disabled = true;
      note.textContent = "";
      try {
        await fn();
      } catch (err) {
        note.textContent = err.message || "משהו השתבש. נסו שוב.";
        if (btn) btn.disabled = false;
        return false;
      }
      return true;
    };
    const home = () => opts.home || window.StudentProgress?.homeUrl?.() || (EN ? "/" : "/services/english#daily");
    el.querySelector("[data-rmd-on]")?.addEventListener("click", async (e) => {
      const h = +el.querySelector("[data-rmd-hour]").value || DEFAULT_HOUR;
      if (await busy(e.currentTarget, () => turnOn(h, home()))) render(el, opts);
    });
    el.querySelector("[data-rmd-off]")?.addEventListener("click", async (e) => {
      if (await busy(e.currentTarget, turnOff)) render(el, opts);
    });
    el.querySelector("[data-rmd-test]")?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      if (await busy(btn, () => post("/api/reminder/test", { endpoint: saved()?.endpoint }))) {
        note.textContent = "";
        btn.textContent = "נשלחה!";
        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = "תזכורת לדוגמה";
        }, 4000);
      }
    });
    // A new hour while it is on: the same address, sent again.
    el.querySelector(".is-on [data-rmd-hour]")?.addEventListener("change", async (e) => {
      const h = +e.currentTarget.value || DEFAULT_HOUR;
      const sel = e.currentTarget;
      await busy(sel, () => turnOn(h, saved()?.home || home()));
      sel.disabled = false;
    });
  }

  function mount(el, opts = {}) {
    // Hidden for now (2026-12-09): the card isn't drawn anywhere (student
    // tasks, daily challenge, /download). Set ENABLED to true to bring it back.
    if (!ENABLED) return;
    if (!el) return;
    addStyle();
    render(el, opts).catch(() => {});
  }

  window.PleyiReminder = { mount };
})();
