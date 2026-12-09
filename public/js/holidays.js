/* Holidays (/services/holidays) — a unit for every holiday of the year:
   its words with pictures, two games (memory and a quiz) and a worksheet to
   print.

   On the Hebrew site the student learns the words in English. On the
   English site (the "EN" button) the same unit teaches the Hebrew words, with
   how each one sounds in English letters. So the texts here come in pairs —
   L("עברית", "English") — rather than through the site's dictionary
   (lib/site-i18n.js keeps this file and holiday-words.js as they are).

   Addresses: # the holidays, #<id> a holiday's words, #<id>/game the two
   games, #<id>/memory, #<id>/quiz, #<id>/sheet the worksheet.

   The dates come from the browser's Hebrew calendar (Intl, "hebrew"): the
   holiday happening now, or the next one, sits on top. */

(function () {
  const root = document.getElementById("holApp");
  if (!root) return;

  const EN = (window.PLEYI_LANG || "he") !== "he"; // Spanish too: the English side
  const L = (he, en) => (EN ? en : he);
  const DATA = window.HOLIDAY_WORDS || {};

  /* ── The holidays, in the order of the Jewish year ──
     month/day: the first day, as the browser's Hebrew calendar names the
     month ("Adar" is Adar II in a leap year); days: how long it lasts. */
  const HOLIDAYS = [
    {
      id: "rosh-hashanah",
      title: L("ראש השנה", "Rosh Hashanah"),
      color: "red",
      cover: "hol-honey",
      month: "Tishri",
      day: 1,
      days: 2,
      about: L(
        ["ראש השנה הוא תחילת השנה החדשה.", "אוכלים תפוח בדבש, כדי שתהיה שנה מתוקה.", "שומעים את השופר בבית הכנסת."],
        ["Rosh Hashanah is the start of the new year.", "We eat an apple with honey for a sweet year.", "We hear the shofar in the synagogue."]
      ),
    },
    {
      id: "yom-kippur",
      title: L("יום כיפור", "Yom Kippur"),
      color: "blue",
      cover: "hol-machzor",
      month: "Tishri",
      day: 10,
      days: 1,
      about: L(
        ["יום כיפור הוא היום הכי קדוש בשנה.", "לא אוכלים ולא שותים, ומתפללים בבית הכנסת.", "מבקשים סליחה זה מזה."],
        ["Yom Kippur is the holiest day of the year.", "We do not eat or drink, and we pray in the synagogue.", "We say sorry to each other."]
      ),
    },
    {
      id: "sukkot",
      title: L("סוכות ושמחת תורה", "Sukkot and Simchat Torah"),
      color: "green",
      cover: "hol-sukkah",
      month: "Tishri",
      day: 15,
      days: 8,
      about: L(
        ["בסוכות יושבים ואוכלים בסוכה.", "מברכים על לולב ואתרוג.", "בשמחת תורה רוקדים עם ספר התורה."],
        ["On Sukkot we sit and eat in the sukkah.", "We say a blessing on the lulav and the etrog.", "On Simchat Torah we dance with the Torah."]
      ),
    },
    {
      id: "hanukkah",
      title: L("חנוכה", "Hanukkah"),
      color: "yellow",
      cover: "hol-menorah",
      month: "Kislev",
      day: 25,
      days: 8,
      about: L(
        ["חנוכה הוא חג האורים.", "מדליקים נרות בחנוכייה שמונה ערבים.", "אוכלים סופגניות ומשחקים בסביבון."],
        ["Hanukkah is the holiday of lights.", "We light candles in the menorah for eight nights.", "We eat doughnuts and play with a dreidel."]
      ),
    },
    {
      id: "tu-bishvat",
      title: L("ט״ו בשבט", "Tu BiShvat"),
      color: "green",
      cover: "tree",
      month: "Shevat",
      day: 15,
      days: 1,
      about: L(["ט״ו בשבט הוא ראש השנה לעצים.", "שותלים עצים ואוכלים פירות."], ["Tu BiShvat is the new year of the trees.", "We plant trees and eat fruit."]),
    },
    {
      id: "purim",
      title: L("פורים", "Purim"),
      color: "purple",
      cover: "hol-mask",
      month: "Adar",
      day: 14,
      days: 1,
      about: L(
        ["בפורים מתחפשים ושמחים.", "קוראים את המגילה ומרעישים ברעשן.", "נותנים משלוח מנות לחברים."],
        ["On Purim we dress up and we are happy.", "We read the Megillah and shake the noisemaker.", "We give gift baskets to our friends."]
      ),
    },
    {
      id: "passover",
      title: L("פסח", "Passover"),
      color: "orange",
      cover: "hol-matzah",
      month: "Nisan",
      day: 15,
      days: 7,
      about: L(
        ["פסח הוא חג החירות.", "בליל הסדר קוראים את ההגדה.", "שבעה ימים אוכלים מצה, ולא לחם."],
        ["Passover is the holiday of freedom.", "At the Seder we read the Haggadah.", "For seven days we eat matzah, not bread."]
      ),
    },
    {
      id: "independence-day",
      title: L("יום העצמאות", "Israel Independence Day"),
      color: "blue",
      cover: "hol-flag",
      month: "Iyar",
      day: 5,
      days: 1,
      about: L(["ביום העצמאות חוגגים את מדינת ישראל.", "תולים דגלים, רואים זיקוקים ועושים מנגל."], ["On Independence Day we celebrate the State of Israel.", "We hang flags, watch fireworks and have a barbecue."]),
    },
    {
      id: "lag-baomer",
      title: L("ל״ג בעומר", "Lag BaOmer"),
      color: "orange",
      cover: "hol-bonfire",
      month: "Iyar",
      day: 18,
      days: 1,
      about: L(["בל״ג בעומר עושים מדורות.", "אוספים עצים, שרים ואוכלים תפוחי אדמה."], ["On Lag BaOmer we make bonfires.", "We collect wood, sing and eat potatoes."]),
    },
    {
      id: "shavuot",
      title: L("שבועות", "Shavuot"),
      color: "teal",
      cover: "hol-wheat",
      month: "Sivan",
      day: 6,
      days: 1,
      about: L(
        ["בשבועות קיבלנו את התורה.", "אוכלים מאכלי חלב, כמו עוגת גבינה.", "מביאים פירות בסלים."],
        ["On Shavuot we got the Torah.", "We eat milk foods, like cheese cake.", "We bring fruit in baskets."]
      ),
    },
  ].filter((h) => DATA[h.id]);

  const byId = new Map(HOLIDAYS.map((h) => [h.id, h]));

  /* ── Small helpers ── */

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pic = (img) => `/images/english/vocab/${img}.svg`;

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // The same order every time for the same holiday (the worksheet: every
  // printed copy is the same).
  function seededShuffle(list, seedText) {
    let seed = [...seedText].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
    const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // The word the student learns, its meaning, and (English site) how it sounds.
  const target = (w) => (EN ? w.he : w.en);
  const meaning = (w) => (EN ? w.en : w.he);
  const targetDir = EN ? "rtl" : "ltr";
  const meaningDir = EN ? "ltr" : "rtl";

  function targetHtml(w, cls = "hol-target") {
    return `<span class="${cls}" dir="${targetDir}" lang="${EN ? "he" : "en"}">${esc(target(w))}</span>${EN ? `<span class="hol-tr" dir="ltr">${esc(w.tr)}</span>` : ""}`;
  }

  function say(text) {
    window.PleyiSpeech?.say(text, 0.9);
  }

  const ICONS = {
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${EN ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}"/></svg>`,
    sound: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>`,
    words: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="8" height="8" rx="2"/><rect x="13" y="4" width="8" height="8" rx="2"/><path d="M4 17h16M4 21h10"/></svg>`,
    game: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><path d="M16 11.5h.01M18 13.5h.01"/></svg>`,
    sheet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>`,
    print: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>`,
  };

  /* ── Dates (the Hebrew calendar) ── */

  const DAY_MS = 86400000;
  let hebFmt = null;
  try {
    hebFmt = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", timeZone: "UTC" });
  } catch {
    hebFmt = null;
  }

  function hebrewDate(date) {
    const parts = Object.fromEntries(hebFmt.formatToParts(date).map((p) => [p.type, p.value]));
    return { day: +parts.day, month: parts.month };
  }

  // Midday UTC of the local calendar day, so the day never slips.
  function dayOf(date) {
    return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12));
  }

  // Yom HaAtzmaut moves off Friday and Shabbat (to Thursday) and off Monday
  // (to Tuesday).
  function independenceShift(date) {
    const wd = date.getUTCDay();
    if (wd === 5) return -1;
    if (wd === 6) return -2;
    if (wd === 1) return 1;
    return 0;
  }

  // id → { start, end } for each holiday, now or next (UTC midday dates).
  function holidayDates() {
    const out = new Map();
    if (!hebFmt) return out;
    const today = dayOf(new Date());
    for (let i = -10; i < 400 && out.size < HOLIDAYS.length; i++) {
      const d = new Date(today.getTime() + i * DAY_MS);
      let heb;
      try {
        heb = hebrewDate(d);
      } catch {
        return out;
      }
      HOLIDAYS.forEach((h) => {
        if (out.has(h.id) || heb.day !== h.day) return;
        const month = heb.month === "Adar II" ? "Adar" : heb.month;
        if (month !== h.month) return;
        const start = new Date(d.getTime() + (h.id === "independence-day" ? independenceShift(d) * DAY_MS : 0));
        const end = new Date(start.getTime() + (h.days - 1) * DAY_MS);
        if (end < today) return;
        out.set(h.id, { start, end });
      });
    }
    return out;
  }

  const DATES = holidayDates();
  // This file isn't translated, so the English site's dates are set here.
  const LOCALE = EN ? "en-US" : "he-IL";
  const dateFmt = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", timeZone: "UTC" });
  const yearFmt = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  function dateText(id) {
    const d = DATES.get(id);
    if (!d) return "";
    if (d.start.getTime() === d.end.getTime()) return yearFmt.format(d.start);
    return `${dateFmt.format(d.start)} – ${yearFmt.format(d.end)}`;
  }

  // The holiday happening today, or else the next one.
  function nowOrNext() {
    const today = dayOf(new Date()).getTime();
    let best = null;
    DATES.forEach((d, id) => {
      if (d.start.getTime() <= today && today <= d.end.getTime()) best = { id, now: true, d };
      else if (!best?.now && (!best || d.start < best.d.start)) best = { id, now: false, d };
    });
    if (!best) return null;
    const days = Math.round((best.d.start.getTime() - today) / DAY_MS);
    return { ...best, days };
  }

  function soonText(next) {
    if (next.now) return L("החג עכשיו!", "The holiday is now!");
    if (next.days === 1) return L("החג מתחיל מחר", "It starts tomorrow");
    return L(`החג מתחיל בעוד ${next.days} ימים`, `It starts in ${next.days} days`);
  }

  /* ── Routing ── */

  function route() {
    const [id, tab] = decodeURIComponent(location.hash.replace(/^#/, "")).split("/");
    stopGame();
    const h = byId.get(id);
    if (!h) renderList();
    else renderUnit(h, ["game", "memory", "quiz", "sheet"].includes(tab) ? tab : "words");
    document.title = h ? `${h.title} — ${L("חגים באנגלית", "Holidays in Hebrew")} — Pleyi` : `${L("חגים באנגלית", "Holidays in Hebrew")} — Pleyi`;
  }

  /* ── The list ── */

  function renderList() {
    const next = nowOrNext();
    const featured = next ? byId.get(next.id) : null;
    root.innerHTML = `
      ${
        featured
          ? `<a class="hol-now hol-c-${featured.color}" href="#${featured.id}">
               <span class="hol-now-badge">${esc(next.now ? L("עכשיו", "Now") : L("החג הבא", "Next holiday"))}</span>
               <img class="hol-now-img" src="${pic(featured.cover)}" alt="" />
               <span class="hol-now-text">
                 <span class="hol-now-title font-cartoon">${esc(featured.title)}</span>
                 <span class="hol-now-line">${esc(soonText(next))}</span>
                 <span class="hol-now-line">${esc(dateText(featured.id))}</span>
               </span>
               <span class="btn btn-primary btn-candy hol-now-go">${esc(L("להיכנס לחג", "Open it"))}</span>
             </a>`
          : ""
      }
      <div class="hol-grid">
        ${HOLIDAYS.map(
          (h) => `
          <a class="hol-tile hol-c-${h.color}${featured?.id === h.id ? " is-soon" : ""}" href="#${h.id}">
            <img class="hol-tile-img" src="${pic(h.cover)}" alt="" loading="lazy" />
            <span class="hol-tile-title">${esc(h.title)}</span>
            ${DATES.get(h.id) ? `<span class="hol-tile-date">${esc(dateFmt.format(DATES.get(h.id).start))}</span>` : ""}
          </a>`
        ).join("")}
      </div>`;
  }

  /* ── A holiday ── */

  const TABS = [
    ["words", () => L("מילים", "Words"), "words"],
    ["game", () => L("משחקים", "Games"), "game"],
    ["sheet", () => L("דף עבודה", "Worksheet"), "sheet"],
  ];

  function renderUnit(h, tab) {
    const shownTab = tab === "memory" || tab === "quiz" ? "game" : tab;
    root.innerHTML = `
      <div class="hol-unit hol-c-${h.color}">
        <div class="hol-head">
          <a class="hol-back" href="${tab === "memory" || tab === "quiz" ? `#${h.id}/game` : "#"}" aria-label="${esc(L("חזרה", "Back"))}">${ICONS.back}</a>
          <img class="hol-head-img" src="${pic(h.cover)}" alt="" />
          <div class="hol-head-text">
            <h2 class="hol-title font-cartoon">${esc(h.title)}</h2>
            ${dateText(h.id) ? `<p class="hol-date">${esc(dateText(h.id))}</p>` : ""}
          </div>
        </div>
        ${tab === "words" ? `<div class="hol-about">${h.about.map((line) => `<p>${esc(line)}</p>`).join("")}</div>` : ""}
        <nav class="hol-tabs" aria-label="${esc(h.title)}">
          ${TABS.map(([key, label, icon]) => `<a class="hol-tab${shownTab === key ? " is-on" : ""}" href="#${h.id}${key === "words" ? "" : `/${key}`}"${shownTab === key ? ' aria-current="page"' : ""}>${ICONS[icon]}<span>${esc(label())}</span></a>`).join("")}
        </nav>
        <div class="hol-body" id="holBody"></div>
      </div>`;
    const body = document.getElementById("holBody");
    if (tab === "words") renderWords(h, body);
    else if (tab === "game") renderGamePicker(h, body);
    else if (tab === "memory") startMemory(h, body);
    else if (tab === "quiz") startQuiz(h, body);
    else renderSheet(h, body);
  }

  /* ── Words ── */

  function renderWords(h, body) {
    const { words, sentences } = DATA[h.id];
    body.innerHTML = `
      <p class="hol-lead">${esc(L("לוחצים על מילה ושומעים איך אומרים אותה.", "Tap a word to hear it in English."))}</p>
      <div class="hol-words">
        ${words
          .map(
            (w, i) => `
          <button type="button" class="hol-word" data-say="${i}">
            <img src="${pic(w.img)}" alt="" loading="lazy" />
            ${targetHtml(w)}
            <span class="hol-meaning" dir="${meaningDir}">${esc(meaning(w))}</span>
            <span class="hol-word-sound">${ICONS.sound}</span>
          </button>`
          )
          .join("")}
      </div>
      <h3 class="hol-sub"><span class="hol-key">${esc(L("משפטים", "Sentences"))}</span></h3>
      <ul class="hol-sentences">
        ${sentences
          .map(
            (s, i) => `
          <li>
            <button type="button" class="hol-sentence" data-sentence="${i}">
              <span class="hol-sentence-sound">${ICONS.sound}</span>
              <span class="hol-sentence-text">
                <span class="hol-sentence-target" dir="${targetDir}">${esc(EN ? s.he : s.en)}</span>
                <span class="hol-sentence-meaning" dir="${meaningDir}">${esc(EN ? s.en : s.he)}</span>
              </span>
            </button>
          </li>`
          )
          .join("")}
      </ul>
      <div class="hol-next">
        <a class="btn btn-primary btn-candy" href="#${h.id}/game">${esc(L("למשחקים", "To the games"))}</a>
      </div>`;
    body.addEventListener("click", (e) => {
      const word = e.target.closest("[data-say]");
      const sentence = e.target.closest("[data-sentence]");
      if (word) {
        say(words[+word.dataset.say].en);
        word.classList.remove("is-pop");
        void word.offsetWidth;
        word.classList.add("is-pop");
      } else if (sentence) say(sentences[+sentence.dataset.sentence].en);
    });
    window.PleyiSpeech?.preload?.(words.map((w) => w.en));
  }

  /* ── Games ── */

  function renderGamePicker(h, body) {
    body.innerHTML = `
      <div class="hol-games">
        <a class="hol-game" href="#${h.id}/memory">
          <span class="hol-game-icon hol-game-icon--memory" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <span class="hol-game-title font-cartoon">${esc(L("משחק זיכרון", "Memory game"))}</span>
          <span class="hol-game-line">${esc(L("מוצאים זוגות: ציור ומילה.", "Find the pairs: a picture and its word."))}</span>
        </a>
        <a class="hol-game" href="#${h.id}/quiz">
          <span class="hol-game-icon hol-game-icon--quiz" aria-hidden="true">?</span>
          <span class="hol-game-title font-cartoon">${esc(L("חידון", "Quiz"))}</span>
          <span class="hol-game-line">${esc(L("רואים ציור ובוחרים את המילה.", "See a picture and pick the word."))}</span>
        </a>
      </div>`;
  }

  let gameTimer = 0;
  function stopGame() {
    clearTimeout(gameTimer);
  }

  function starsFor(ratio) {
    return ratio >= 1 ? 3 : ratio >= 0.75 ? 2 : ratio >= 0.5 ? 1 : 0;
  }

  function resultHtml(h, stars, line, again) {
    return `
      <div class="hol-result">
        <div class="hol-stars" aria-label="${esc(L(`${stars} כוכבים`, `${stars} stars`))}">
          ${[1, 2, 3].map((n) => `<span class="hol-star${n <= stars ? " is-on" : ""}">${ICONS.star}</span>`).join("")}
        </div>
        <p class="hol-result-big font-cartoon">${esc(stars === 3 ? L("מושלם!", "Perfect!") : stars ? L("כל הכבוד!", "Well done!") : L("כמעט! עוד פעם?", "Almost! Again?"))}</p>
        <p class="hol-result-line">${esc(line)}</p>
        <div class="hol-result-actions">
          <a class="btn btn-primary btn-candy" href="${again}" data-again>${esc(L("עוד פעם", "Play again"))}</a>
          <a class="btn btn-candy hol-btn-soft" href="#${h.id}/game">${esc(L("משחק אחר", "Another game"))}</a>
          <a class="btn btn-candy hol-btn-soft" href="#${h.id}/sheet">${esc(L("לדף העבודה", "To the worksheet"))}</a>
        </div>
      </div>`;
  }

  // Saved to a linked student's file like any game (points, the teacher's
  // page), and it counts as practice for the daily reminder.
  function recordGame(h, kind, correct, stars) {
    // 3 stars: "כל הכבוד!!! <name>" with confetti (celebrate.js).
    if (stars === 3) {
      window.PleyiCelebrate?.show(
        [{ icon: "trophy", lead: L("3 כוכבים במשחק", "3 stars in the game"), title: `${h.title} · ${kind === "quiz" ? L("חידון", "Quiz") : L("משחק זיכרון", "Memory game")}` }],
        { now: true }
      );
    }
    window.StudentProgress?.record({
      kind: "game",
      gameId: `holiday-${h.id}-${kind}`,
      gameTitle: `${h.title} · ${kind === "quiz" ? L("חידון", "Quiz") : L("משחק זיכרון", "Memory game")}`,
      score: correct,
      correct,
      stars,
    });
  }

  // The same address again ("עוד פעם") doesn't fire hashchange.
  function bindAgain(body, start) {
    body.querySelector("[data-again]")?.addEventListener("click", (e) => {
      e.preventDefault();
      start();
    });
  }

  /* Memory: 6 pairs face down; a picture card matches its word card. */

  const MEMORY_PAIRS = 6;

  function startMemory(h, body) {
    const words = shuffle(DATA[h.id].words).slice(0, MEMORY_PAIRS);
    const cards = shuffle(words.flatMap((w) => [{ w, side: "pic" }, { w, side: "word" }]));
    let open = [];
    let moves = 0;
    let found = 0;
    let locked = false;
    body.innerHTML = `
      <div class="hol-play">
        <div class="hol-play-top">
          <span class="hol-play-count">${esc(L("מהלכים:", "Moves:"))} <b id="holMoves">0</b></span>
          <span class="hol-play-count">${esc(L("זוגות:", "Pairs:"))} <span dir="ltr"><b id="holFound">0</b>/${MEMORY_PAIRS}</span></span>
        </div>
        <div class="hol-memory">
          ${cards
            .map(
              (c, i) => `
            <button type="button" class="hol-card" data-card="${i}" aria-label="${esc(L("קלף", "Card"))} ${i + 1}">
              <span class="hol-card-back" aria-hidden="true"></span>
              <span class="hol-card-face">${c.side === "pic" ? `<img src="${pic(c.w.img)}" alt="${esc(meaning(c.w))}" />` : targetHtml(c.w, "hol-card-word")}</span>
            </button>`
            )
            .join("")}
        </div>
      </div>`;
    const grid = body.querySelector(".hol-memory");
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-card]");
      if (!btn || locked || btn.classList.contains("is-open")) return;
      const i = +btn.dataset.card;
      btn.classList.add("is-open");
      open.push(i);
      if (cards[i].side === "word" || open.length === 2) say(cards[i].w.en);
      if (open.length < 2) return;
      moves++;
      body.querySelector("#holMoves").textContent = moves;
      const [a, b] = open;
      open = [];
      if (cards[a].w.id === cards[b].w.id && cards[a].side !== cards[b].side) {
        [a, b].forEach((n) => grid.querySelector(`[data-card="${n}"]`).classList.add("is-match"));
        found++;
        body.querySelector("#holFound").textContent = found;
        if (found === MEMORY_PAIRS) {
          // Every pair takes one move at best; each extra move costs.
          const stars = moves <= MEMORY_PAIRS + 3 ? 3 : moves <= MEMORY_PAIRS + 7 ? 2 : 1;
          recordGame(h, "memory", MEMORY_PAIRS, stars);
          gameTimer = setTimeout(() => {
            body.innerHTML = resultHtml(h, stars, L(`מצאת את כל הזוגות ב-${moves} מהלכים.`, `You found all the pairs in ${moves} moves.`), `#${h.id}/memory`);
            bindAgain(body, () => startMemory(h, body));
          }, 700);
        }
        return;
      }
      locked = true;
      gameTimer = setTimeout(() => {
        [a, b].forEach((n) => grid.querySelector(`[data-card="${n}"]`)?.classList.remove("is-open"));
        locked = false;
      }, 1000);
    });
  }

  /* Quiz: every word once — its picture and meaning, three words to pick from. */

  function startQuiz(h, body) {
    const all = DATA[h.id].words;
    const questions = shuffle(all).map((w) => ({ w, options: shuffle([w, ...shuffle(all.filter((o) => o.id !== w.id && target(o) !== target(w))).slice(0, 2)]) }));
    let index = 0;
    let correct = 0;

    function show() {
      const q = questions[index];
      body.innerHTML = `
        <div class="hol-play hol-quiz">
          <div class="hol-play-top">
            <span class="hol-play-count">${esc(L(`שאלה ${index + 1} מתוך ${questions.length}`, `Question ${index + 1} of ${questions.length}`))}</span>
            <span class="hol-play-count">${ICONS.check} <b>${correct}</b></span>
          </div>
          <div class="hol-quiz-card">
            <img class="hol-quiz-img" src="${pic(q.w.img)}" alt="" />
            <p class="hol-quiz-ask">${esc(L("איך אומרים באנגלית?", "How do you say it in Hebrew?"))}</p>
            <p class="hol-quiz-meaning" dir="${meaningDir}">${esc(meaning(q.w))}</p>
          </div>
          <div class="hol-options">
            ${q.options.map((o, i) => `<button type="button" class="hol-option" data-opt="${i}">${targetHtml(o, "hol-option-word")}</button>`).join("")}
          </div>
        </div>`;
      body.querySelector(".hol-options").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-opt]");
        if (!btn || body.querySelector(".hol-options.is-done")) return;
        body.querySelector(".hol-options").classList.add("is-done");
        const picked = q.options[+btn.dataset.opt];
        const right = picked.id === q.w.id;
        if (right) correct++;
        btn.classList.add(right ? "is-right" : "is-wrong");
        body.querySelectorAll("[data-opt]").forEach((b) => {
          if (q.options[+b.dataset.opt].id === q.w.id) b.classList.add("is-right");
        });
        say(q.w.en);
        gameTimer = setTimeout(() => {
          index++;
          if (index < questions.length) show();
          else finish();
        }, right ? 1000 : 1800);
      });
    }

    function finish() {
      const stars = starsFor(correct / questions.length);
      recordGame(h, "quiz", correct, stars);
      body.innerHTML = resultHtml(h, stars, L(`ענית נכון על ${correct} מתוך ${questions.length}.`, `You got ${correct} out of ${questions.length} right.`), `#${h.id}/quiz`);
      bindAgain(body, () => startQuiz(h, body));
    }

    show();
  }

  /* ── The worksheet: one A4 page ──
     1. a line from each picture to its word; 2. the word under each picture
     (with a word bank); 3. on the Hebrew site, the missing word in a
     sentence; on the English site, the meaning of each Hebrew word. */

  function renderSheet(h, body) {
    const { words, sentences } = DATA[h.id];
    const order = seededShuffle(words, h.id);
    const match = order.slice(0, 6);
    const matchWords = seededShuffle(match, `${h.id}-words`);
    const write = order.slice(4, 8);
    const bank = seededShuffle(write, `${h.id}-bank`);
    const meaningWords = seededShuffle(words, `${h.id}-meaning`).slice(0, 4);
    const blank = (s) => esc(s.en).replace(new RegExp(`\\b${s.word}\\b`, "i"), '<span class="hol-ws-blank"></span>');
    const third = EN
      ? `<div class="hol-ws-part">
           <h4 class="hol-ws-h">3. Write the meaning in English.</h4>
           <ol class="hol-ws-meanings">
             ${meaningWords.map((w) => `<li><span class="hol-ws-he" dir="rtl" lang="he">${esc(w.he)}</span><span class="hol-ws-line"></span></li>`).join("")}
           </ol>
         </div>`
      : `<div class="hol-ws-part">
           <h4 class="hol-ws-h">3. השלימו את המשפט במילה מהמחסן.</h4>
           <p class="hol-ws-bank" dir="ltr">${seededShuffle(sentences, `${h.id}-s`).map((s) => `<span>${esc(s.word)}</span>`).join("")}</p>
           <ol class="hol-ws-sentences">
             ${sentences.map((s) => `<li><span class="hol-ws-en" dir="ltr">${blank(s)}</span><span class="hol-ws-he-small">${esc(s.he)}</span></li>`).join("")}
           </ol>
         </div>`;
    body.innerHTML = `
      <div class="hol-ws-tools">
        <button type="button" class="btn btn-primary btn-candy hol-print-btn" id="holPrint">${ICONS.print}<span>${esc(L("הדפסה", "Print"))}</span></button>
        <p class="hol-lead">${esc(L("אפשר להדפיס, או לשמור כקובץ PDF מחלון ההדפסה.", "Print it, or save it as a PDF from the print window."))}</p>
      </div>
      <article class="hol-ws" id="holSheet" dir="${EN ? "ltr" : "rtl"}">
        <header class="hol-ws-head">
          <h3 class="hol-ws-title">${esc(L(`${h.title} באנגלית`, `${h.title} in Hebrew`))}</h3>
          <p class="hol-ws-name">${esc(L("שם:", "Name:"))} <span class="hol-ws-line"></span></p>
        </header>
        <div class="hol-ws-part">
          <h4 class="hol-ws-h">${esc(L("1. מתחו קו מהציור למילה באנגלית.", "1. Draw a line from each picture to its Hebrew word."))}</h4>
          <div class="hol-ws-match">
            <ul class="hol-ws-col">${match.map((w) => `<li><img src="${pic(w.img)}" alt="" /><span class="hol-ws-dot"></span></li>`).join("")}</ul>
            <ul class="hol-ws-col hol-ws-col--words">${matchWords.map((w) => `<li><span class="hol-ws-dot"></span><span class="hol-ws-word" dir="${targetDir}">${esc(target(w))}</span></li>`).join("")}</ul>
          </div>
        </div>
        <div class="hol-ws-part">
          <h4 class="hol-ws-h">${esc(L("2. כתבו את המילה באנגלית מתחת לציור.", "2. Write the Hebrew word under each picture."))}</h4>
          <p class="hol-ws-bank" dir="${targetDir}">${bank.map((w) => `<span>${esc(target(w))}</span>`).join("")}</p>
          <ul class="hol-ws-write">${write.map((w) => `<li><img src="${pic(w.img)}" alt="" /><span class="hol-ws-line"></span></li>`).join("")}</ul>
        </div>
        ${third}
        <footer class="hol-ws-foot">pleyschool.com</footer>
      </article>`;
    body.querySelector("#holPrint").addEventListener("click", () => printSheet(body.querySelector("#holSheet")));
  }

  // Only the sheet goes to the printer: a copy of it as the page's last
  // child, and the CSS (holidays.css, @media print) hides everything else.
  function printSheet(sheet) {
    document.querySelector(".hol-print")?.remove();
    const holder = document.createElement("div");
    holder.className = "hol-print";
    holder.appendChild(sheet.cloneNode(true));
    document.body.appendChild(holder);
    const done = () => {
      holder.remove();
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    // The pictures must be loaded before the print window takes the page.
    const imgs = [...holder.querySelectorAll("img")];
    Promise.all(imgs.map((img) => (img.complete ? null : new Promise((r) => img.addEventListener("load", r, { once: true }))))).then(() => window.print());
  }

  /* ── The page's hero (written here, so it reads right on both sites) ── */

  const hero = document.getElementById("holHero");
  if (hero) {
    hero.innerHTML = `
      <h1 class="hero-title font-cartoon">
        <span class="line">${esc(L("חגים", "Holidays"))}</span>
        <span class="line accent">${esc(L("באנגלית!", "in Hebrew!"))}</span>
      </h1>`;
  }

  window.addEventListener("hashchange", () => {
    route();
    root.scrollIntoView?.({ block: "start" });
  });
  route();
})();
