/* Printable activities (/services/printables) — the cards grid, the filters
   and the print screen: a preview of the A4 pages (one at a time, fitted to
   the screen), the item's options, "דף חדש" and the print button. The pages
   themselves come from printables-sheets.js. */

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const grid = $("#printablesGrid");
  const data = window.PrintSheets;
  if (!grid || !data) return;
  const { ITEMS, TYPES, AGES } = data;

  const ICONS = {
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke-width="1.6"/><path d="M12 11v8.5"/></svg>`,
    turnBack: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 3.5V9h5.5"/></svg>`,
    printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>`,
    next: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>`,
  };

  function escapeHtml(str) {
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Seeded random, so the preview and the print are the same pages.
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // --- The cards grid ---
  grid.innerHTML = ITEMS.map((it) => `
    <article class="cg-card fg-card pr-card" data-item="${it.id}" data-type="${it.type}">
      <button type="button" class="cg-card-info fg-card-info" aria-pressed="false" aria-label="${escapeHtml(`בקצרה על ${it.title}`)}" title="בקצרה">${ICONS.info}</button>
      <span class="cg-card-title">${escapeHtml(it.title)}</span>
      <span class="fg-card-back" aria-hidden="true">
        <span class="fg-card-back-text">${it.back.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}</span>
      </span>
      <button type="button" class="btn btn-primary btn-candy font-cartoon cg-card-play">להדפסה</button>
    </article>`).join("");

  function fitBack(card) {
    const box = $(".fg-card-back", card);
    const text = $(".fg-card-back-text", card);
    text.style.fontSize = "";
    let size = parseFloat(getComputedStyle(text).fontSize);
    while (text.offsetHeight > box.clientHeight && size > 13) {
      size -= 1;
      text.style.fontSize = `${size}px`;
    }
  }

  // The "i" turns the card over (half a turn, swap faces, half back).
  function flipCard(btn) {
    const card = btn.closest(".pr-card");
    if (!card || card.dataset.flipping) return;
    const flipped = !card.classList.contains("is-flipped");
    const title = $(".cg-card-title", card).textContent;
    const swap = () => {
      card.classList.toggle("is-flipped", flipped);
      $(".fg-card-back", card).setAttribute("aria-hidden", flipped ? "false" : "true");
      btn.setAttribute("aria-pressed", flipped ? "true" : "false");
      btn.setAttribute("aria-label", flipped ? `חזרה לכרטיס ${title}` : `בקצרה על ${title}`);
      btn.title = flipped ? "חזרה" : "בקצרה";
      btn.innerHTML = flipped ? ICONS.turnBack : ICONS.info;
      if (flipped) fitBack(card);
    };
    if (!card.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
    card.dataset.flipping = "1";
    const turn = (from, to, easing) => card.animate(
      [{ transform: `perspective(900px) rotateY(${from}deg)` }, { transform: `perspective(900px) rotateY(${to}deg)` }],
      { duration: 180, easing, fill: "forwards" },
    );
    const firstHalf = turn(0, 90, "ease-in");
    firstHalf.finished
      .then(() => {
        swap();
        const secondHalf = turn(-90, 0, "ease-out");
        firstHalf.cancel();
        return secondHalf.finished.then(() => secondHalf.cancel());
      })
      .catch(() => swap())
      .finally(() => delete card.dataset.flipping);
  }

  // --- Filters: type and age ---
  const filterBar = $("#prFilters");
  const emptyNote = $("#prEmpty");
  const filters = { type: "all", age: "all" };
  let openFilter = null;

  function closeFilter() {
    if (!openFilter) return;
    openFilter.classList.remove("is-open");
    $(".svc-filter-menu", openFilter).classList.add("hidden");
    $(".svc-filter-trigger", openFilter).setAttribute("aria-expanded", "false");
    openFilter = null;
  }

  function applyFilters() {
    let shown = 0;
    grid.querySelectorAll(".pr-card").forEach((card) => {
      const it = ITEMS.find((x) => x.id === card.dataset.item);
      const show = (filters.type === "all" || it.type === filters.type) && (filters.age === "all" || it.ages.includes(filters.age));
      card.classList.toggle("hidden", !show);
      if (show) shown += 1;
    });
    emptyNote.classList.toggle("hidden", shown > 0);
  }

  [["type", TYPES], ["age", AGES]].forEach(([key, names]) => {
    const wrap = $(`[data-filter-key="${key}"]`, filterBar);
    const trigger = $(".svc-filter-trigger", wrap);
    const menu = $(".svc-filter-menu", wrap);
    menu.innerHTML = Object.entries({ all: "הכל", ...names }).map(([value, label]) =>
      `<li><button type="button" data-value="${value}"${value === "all" ? ' class="active"' : ""}>${label}</button></li>`).join("");

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = openFilter === wrap;
      closeFilter();
      if (wasOpen) return;
      wrap.classList.add("is-open");
      menu.classList.remove("hidden");
      trigger.setAttribute("aria-expanded", "true");
      openFilter = wrap;
    });

    menu.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      e.stopPropagation();
      filters[key] = btn.dataset.value;
      menu.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      $(".svc-filter-trigger-value", wrap).textContent = btn.textContent;
      closeFilter();
      applyFilters();
    });
  });

  document.addEventListener("click", closeFilter);

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".pr-card");
    if (!card) return;
    const info = e.target.closest(".fg-card-info");
    if (info) return flipCard(info);
    openItem(ITEMS.find((it) => it.id === card.dataset.item));
  });

  // --- The print screen ---
  const runner = document.createElement("div");
  runner.className = "cg-runner pr-runner hidden";
  runner.setAttribute("role", "dialog");
  runner.setAttribute("aria-modal", "true");
  runner.setAttribute("aria-labelledby", "prRunnerTitle");
  runner.innerHTML = `
    <header class="cg-bar">
      <button type="button" class="cg-round-btn" data-act="close" aria-label="סגירה">×</button>
      <h2 class="cg-title font-cartoon"><span class="cg-key" id="prRunnerTitle"></span></h2>
      <div class="cg-bar-end"><span class="cg-count pr-count"></span></div>
    </header>
    <p class="cg-instr pr-how"></p>
    <div class="pr-opts"></div>
    <div class="cg-stage pr-stage">
      <button type="button" class="pr-nav pr-nav--prev" data-act="prev" aria-label="העמוד הקודם">${ICONS.next}</button>
      <div class="pr-paper-box"><div class="pr-paper-scale"></div></div>
      <button type="button" class="pr-nav pr-nav--next" data-act="next" aria-label="העמוד הבא">${ICONS.next}</button>
    </div>
    <div class="cg-controls pr-controls"></div>`;
  document.body.appendChild(runner);

  let item = null;
  let opts = {};
  let seed = 1;
  let pages = [];
  let pageAt = 0;
  const kept = {}; // the options chosen for each item, while the page is open

  function buildPages() {
    pages = item.pages(opts, seeded(seed));
    pageAt = Math.min(pageAt, pages.length - 1);
  }

  function renderOpts() {
    const box = $(".pr-opts", runner);
    const list = item.opts || [];
    box.hidden = !list.length;
    box.innerHTML = list.map((o) => `
      <div class="pr-opt" role="group" aria-label="${escapeHtml(o.label)}">
        <span class="pr-opt-label">${escapeHtml(o.label)}</span>
        <span class="pr-opt-choices">${Object.entries(o.choices).map(([v, label]) =>
          `<button type="button" class="pr-chip${opts[o.key] === v ? " is-on" : ""}" data-act="opt" data-key="${o.key}" data-value="${v}" aria-pressed="${opts[o.key] === v}">${escapeHtml(label)}</button>`).join("")}</span>
      </div>`).join("");
  }

  function renderControls() {
    $(".pr-controls", runner).innerHTML = `
      ${item.fresh ? `<button type="button" class="btn btn-candy font-cartoon cg-btn cg-btn-alt" data-act="fresh">דף חדש</button>` : ""}
      <button type="button" class="btn btn-primary btn-candy font-cartoon cg-btn pr-print-btn" data-act="print">${ICONS.printer}<span>הדפסה</span></button>`;
  }

  function renderPage() {
    const scale = $(".pr-paper-scale", runner);
    scale.innerHTML = pages[pageAt] || "";
    const many = pages.length > 1;
    $(".pr-count", runner).textContent = many ? `${pageAt + 1}/${pages.length}` : "";
    runner.querySelectorAll(".pr-nav").forEach((b) => { b.hidden = !many; });
    $(".pr-nav--prev", runner).disabled = pageAt === 0;
    $(".pr-nav--next", runner).disabled = pageAt >= pages.length - 1;
    fitPaper();
  }

  // The A4 page (794x1123) shrinks to fit the stage.
  function fitPaper() {
    const box = $(".pr-paper-box", runner);
    const scale = $(".pr-paper-scale", runner);
    const stage = $(".pr-stage", runner);
    const navs = pages.length > 1 && innerWidth > 600 ? 2 * ($(".pr-nav", runner).offsetWidth + 10) : 0;
    const w = stage.clientWidth - navs;
    const h = stage.clientHeight;
    const s = Math.max(0.1, Math.min(w / 794, h / 1123));
    box.style.width = `${794 * s}px`;
    box.style.height = `${1123 * s}px`;
    scale.style.transform = `scale(${s})`;
  }

  function openItem(target) {
    item = target;
    opts = kept[item.id] || Object.fromEntries((item.opts || []).map((o) => [o.key, o.def]));
    seed = Math.floor(Math.random() * 1e9);
    pageAt = 0;
    window.PleyiStats?.hit?.("print", `print-${item.id}`, item.title);
    $("#prRunnerTitle").textContent = item.title;
    $(".pr-how", runner).textContent = item.how || "";
    runner.dataset.item = item.id;
    runner.classList.remove("hidden");
    document.documentElement.classList.add("cg-open");
    buildPages();
    renderOpts();
    renderControls();
    renderPage();
    $("[data-act='close']", runner).focus();
  }

  function closeItem() {
    runner.classList.add("hidden");
    document.documentElement.classList.remove("cg-open");
    item = null;
  }

  // Print: all the pages go into a print-only box, then the browser prints
  // (or saves a PDF). Pictures must load before the dialog opens.
  async function printAll() {
    document.getElementById("prPrintRoot")?.remove();
    const root = document.createElement("div");
    root.id = "prPrintRoot";
    root.innerHTML = pages.join("");
    document.body.appendChild(root);
    document.documentElement.classList.add("pr-printing");
    const imgs = [...root.querySelectorAll("img")];
    await Promise.all(imgs.map((img) => (img.complete ? Promise.resolve() : new Promise((done) => {
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
      setTimeout(done, 6000);
    }))));
    window.PleyiStats?.hit?.("print", `printed-${item?.id || ""}`, item?.title || "");
    window.print();
  }

  window.addEventListener("afterprint", () => {
    document.documentElement.classList.remove("pr-printing");
    document.getElementById("prPrintRoot")?.remove();
  });

  runner.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || !item || el.disabled) return;
    const act = el.dataset.act;
    if (act === "close") closeItem();
    else if (act === "prev" && pageAt > 0) { pageAt -= 1; renderPage(); }
    else if (act === "next" && pageAt < pages.length - 1) { pageAt += 1; renderPage(); }
    else if (act === "opt") {
      opts = { ...opts, [el.dataset.key]: el.dataset.value };
      kept[item.id] = opts;
      pageAt = 0;
      buildPages();
      renderOpts();
      renderPage();
    } else if (act === "fresh") {
      seed += 1;
      buildPages();
      renderPage();
    } else if (act === "print") printAll();
  });

  // Swipe between pages on a phone.
  let touchX = null;
  runner.addEventListener("touchstart", (e) => { touchX = e.target.closest(".pr-stage") ? e.touches[0].clientX : null; }, { passive: true });
  runner.addEventListener("touchend", (e) => {
    if (touchX === null || !item) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) < 50) return;
    const rtl = getComputedStyle(runner).direction === "rtl";
    const forward = rtl ? dx > 0 : dx < 0;
    if (forward && pageAt < pages.length - 1) pageAt += 1;
    else if (!forward && pageAt > 0) pageAt -= 1;
    else return;
    renderPage();
  });

  window.addEventListener("resize", () => { if (item) fitPaper(); });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (openFilter) closeFilter();
      else if (item) closeItem();
    }
  });
})();
