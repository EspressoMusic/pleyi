/* The site's language: a "שפה" link at the end of the footer's links opens
   a small window with three choices — עברית, English, Español.

   The other languages are made by the server (lib/site-i18n.js): with the
   pleyi_lang=en / es cookie every page and script comes translated, and the
   page has window.PLEYI_LANG = "en" / "es". Picking a language only sets the
   cookie and reloads. Never in the top bar, the avatar menu
   (#authUserDropdown) or the phone menu (#mobileNav). */
(function () {
  "use strict";

  var current = window.PLEYI_LANG || "he";
  // The Hebrew words are built from char codes, so the server's translation
  // leaves them as they are (each language shows its own label).
  var he = function () {
    return String.fromCharCode.apply(null, arguments);
  };
  var LANGS = [
    { code: "he", name: he(0x05e2, 0x05d1, 0x05e8, 0x05d9, 0x05ea), dir: "rtl", color: "#ffe135" },
    { code: "en", name: "English", dir: "ltr", color: "#9fdcff" },
    { code: "es", name: "Español", dir: "ltr", color: "#ff9ecb" },
  ];
  var WORDS = {
    he: { lang: he(0x05e9, 0x05e4, 0x05d4), close: he(0x05e1, 0x05d2, 0x05d9, 0x05e8, 0x05d4) },
    en: { lang: "Language", close: "Close" },
    es: { lang: "Idioma", close: "Cerrar" },
  };
  var words = WORDS[current] || WORDS.he;

  function setLang(lang) {
    document.cookie = "pleyi_lang=" + lang + "; path=/; max-age=31536000; samesite=lax";
    try {
      localStorage.setItem("pleyi-lang", lang);
    } catch (e) {
      /* private mode */
    }
    var url = new URL(location.href);
    url.searchParams.delete("lang");
    location.replace(url.toString());
  }

  /* ── The window ── */

  var dialog = null;
  var opener = null;

  function onKey(e) {
    if (e.key === "Escape") close();
  }

  function close() {
    if (!dialog) return;
    dialog.remove();
    dialog = null;
    document.removeEventListener("keydown", onKey);
    if (opener && opener.focus) opener.focus();
  }

  function open(from) {
    style();
    if (dialog) return;
    opener = from || document.activeElement;
    dialog = document.createElement("div");
    dialog.className = "site-lang-overlay";
    dialog.innerHTML =
      '<div class="site-lang-panel" role="dialog" aria-modal="true" aria-labelledby="siteLangTitle" dir="' +
      (current === "he" ? "rtl" : "ltr") +
      '">' +
      '<button type="button" class="site-lang-close" aria-label="' + words.close + '"></button>' +
      '<h2 class="site-lang-title" id="siteLangTitle">' + words.lang + "</h2>" +
      '<div class="site-lang-list"></div>' +
      "</div>";
    var list = dialog.querySelector(".site-lang-list");
    LANGS.forEach(function (l, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "site-lang-choice";
      b.lang = l.code;
      b.dir = l.dir;
      b.style.setProperty("--lang-c", l.color);
      b.style.setProperty("--lang-r", (i % 2 ? 1 : -1) + "deg");
      b.textContent = l.name;
      if (l.code === current) b.setAttribute("aria-current", "true");
      b.addEventListener("click", function () {
        if (l.code === current) close();
        else setLang(l.code);
      });
      list.appendChild(b);
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) close();
    });
    dialog.querySelector(".site-lang-close").addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(dialog);
    var first = dialog.querySelector('[aria-current="true"]') || dialog.querySelector(".site-lang-choice");
    if (first) first.focus();
  }

  window.PleyiLang = {
    lang: current,
    set: setLang,
    open: open,
    // Older callers (i18n.js): open the window.
    toggle: function () {
      open();
    },
  };

  /* ── Look ── */

  function style() {
    if (document.getElementById("siteLangStyle")) return;
    var s = document.createElement("style");
    s.id = "siteLangStyle";
    s.textContent =
      // Footer button (a page with no row of footer links)
      ".site-lang-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:10px;padding:10px 14px;" +
      "border-radius:999px;font-family:inherit;font-size:16px;font-weight:900;line-height:1;color:var(--ink,#111);background:#9fdcff;" +
      "border:3px solid var(--ink,#111);box-shadow:3px 3px 0 var(--ink,#111);cursor:pointer;transition:scale .12s ease}" +
      ".site-lang-btn:hover{scale:1.04}" +
      ".site-lang-globe{flex:none;width:18px;height:18px}" +
      // The window (fixed with !important: every <body> child is moved by the background)
      ".site-lang-overlay{position:fixed!important;inset:0;z-index:2147483000!important;display:grid;place-items:center;padding:20px;" +
      "background:rgba(0,0,0,.45)}" +
      ".site-lang-panel{position:relative;width:min(360px,100%);box-sizing:border-box;padding:26px 22px 24px;background:#eaf5ff;" +
      "border:3px solid #000;border-radius:22px;box-shadow:6px 7px 0 #000;font-family:inherit;color:#000}" +
      ".site-lang-title{margin:0 0 18px;font-size:28px;font-weight:900;line-height:1.2;text-align:center;color:#000;" +
      "-webkit-text-stroke:0;text-shadow:none;paint-order:normal;background:none}" +
      ".site-lang-list{display:flex;flex-direction:column;gap:14px}" +
      ".site-lang-choice{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:14px 18px;" +
      "font-family:inherit;font-size:24px;font-weight:900;line-height:1.1;color:#000;background:var(--lang-c);" +
      "border:3px solid #000;border-radius:16px;box-shadow:4px 5px 0 #000;rotate:var(--lang-r);cursor:pointer;transition:scale .12s ease}" +
      ".site-lang-choice:hover{scale:1.04}" +
      ".site-lang-choice:focus-visible,.site-lang-close:focus-visible{outline:3px solid #000;outline-offset:3px}" +
      // The current one: a check mark (CSS, not a glyph)
      '.site-lang-choice[aria-current="true"]::after{content:"";flex:none;width:12px;height:22px;margin-top:-6px;' +
      "border:solid #000;border-width:0 5px 5px 0;rotate:45deg}" +
      ".site-lang-close{position:absolute;top:10px;inset-inline-end:10px;width:40px;height:40px;padding:0;border:3px solid #000;" +
      "border-radius:12px;background:#ffe135;box-shadow:2px 3px 0 #000;cursor:pointer;transition:scale .12s ease}" +
      ".site-lang-close:hover{scale:1.06}" +
      '.site-lang-close::before,.site-lang-close::after{content:"";position:absolute;top:50%;left:50%;width:20px;height:4px;' +
      "margin:-2px 0 0 -10px;border-radius:2px;background:#000;rotate:45deg}" +
      ".site-lang-close::after{rotate:-45deg}" +
      // Footer: a plain button when the page has no row of footer links
      ".site-footer .site-lang-btn{width:auto;margin:14px auto 0}";
    document.head.appendChild(s);
  }

  var GLOBE =
    '<svg class="site-lang-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.8 3.9 6 3.9 9.5S14.6 18.7 12 21.5M12 2.5C9.4 5.3 8.1 8.5 8.1 12s1.3 6.7 3.9 9.5"/></svg>';

  function button() {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "site-lang-btn";
    b.innerHTML = GLOBE + "<span></span>";
    b.querySelector("span").textContent = words.lang;
    b.setAttribute("aria-haspopup", "dialog");
    b.addEventListener("click", function (e) {
      e.preventDefault();
      open(b);
    });
    return b;
  }

  function link() {
    var a = document.createElement("a");
    a.href = "#language";
    a.className = "site-lang-link";
    a.textContent = words.lang;
    a.setAttribute("role", "button");
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", function (e) {
      e.preventDefault();
      open(a);
    });
    return a;
  }

  function mount() {
    style();
    var footer = document.querySelector(".site-footer");
    if (footer && !footer.querySelector(".site-lang-link, .site-lang-btn")) {
      var row = footer.querySelector(".site-legal-nav");
      if (row) row.appendChild(link());
      else (footer.querySelector(".footer-inner") || footer).appendChild(button());
    }
    if (location.hash === "#language") open();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
