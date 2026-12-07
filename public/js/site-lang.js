/* The language button — "EN" on the Hebrew site, "עברית" on the English one.

   The English site is made by the server (lib/site-i18n.js): with the
   pleyi_lang=en cookie every page and script comes translated, and the page
   has window.PLEYI_LANG = "en". This button only sets the cookie and reloads.
   It goes at the bottom of the avatar menu (#authUserDropdown), the phone
   menu (#mobileNav) and the footer — never in the top bar itself. */
(function () {
  "use strict";

  var en = window.PLEYI_LANG === "en";
  // Built from char codes so the English site's translation leaves it as is.
  var HEBREW = String.fromCharCode(0x05e2, 0x05d1, 0x05e8, 0x05d9, 0x05ea);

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

  window.PleyiLang = {
    lang: en ? "en" : "he",
    set: setLang,
    toggle: function () {
      setLang(en ? "he" : "en");
    },
  };

  function button(extra) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "site-lang-btn" + (extra ? " " + extra : "");
    b.textContent = en ? HEBREW : "EN";
    b.lang = en ? "he" : "en";
    b.setAttribute("aria-label", en ? HEBREW : "English");
    b.title = en ? HEBREW : "English";
    b.addEventListener("click", function (e) {
      e.preventDefault();
      window.PleyiLang.toggle();
    });
    return b;
  }

  function style() {
    if (document.getElementById("siteLangStyle")) return;
    var s = document.createElement("style");
    s.id = "siteLangStyle";
    s.textContent =
      ".site-lang-btn{display:inline-flex;align-items:center;justify-content:center;min-width:52px;padding:8px 14px;" +
      "border-radius:999px;font-family:inherit;font-size:16px;font-weight:900;line-height:1;color:var(--ink,#111);background:#eaf5ff;" +
      "border:3px solid var(--ink,#111);box-shadow:3px 3px 0 var(--ink,#111);cursor:pointer;transition:scale .12s ease}" +
      ".site-lang-btn:hover{scale:1.06}" +
      ".nav-user-dropdown .site-lang-btn{display:flex;width:100%;margin-top:10px;padding:10px 14px}" +
      "#mobileNav .site-lang-btn{align-self:center;margin-top:12px;font-size:18px;padding:10px 22px}" +
      ".site-footer .site-lang-btn{margin:14px auto 0}" +
      // Signed in: the button is in the avatar menu, so the footer one goes away.
      "body:has(#authUserMenu:not(.hidden)) .site-footer .site-lang-btn{display:none}" +
      ".site-lang-btn--float{position:fixed!important;bottom:14px;inset-inline-start:14px;z-index:9000;opacity:.9}";
    document.head.appendChild(s);
  }

  // Not in the top bar: at the bottom of the avatar menu, at the end of the
  // phone menu, and in the footer (for visitors who are not signed in).
  function mount() {
    style();
    var dropdown = document.getElementById("authUserDropdown");
    var mobile = document.getElementById("mobileNav");
    var footer = document.querySelector(".site-footer");
    if (dropdown && !dropdown.querySelector(".site-lang-btn")) dropdown.appendChild(button());
    if (mobile && !mobile.querySelector(".site-lang-btn")) mobile.appendChild(button());
    if (footer && !footer.querySelector(".site-lang-btn")) {
      var b = button();
      (footer.querySelector(".footer-inner") || footer).appendChild(b);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
