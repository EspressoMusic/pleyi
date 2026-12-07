/* קורסים (/services/courses) — short online courses, like the big course
   sites: a catalog with filters, a page for each course (what you'll learn,
   the lessons in order, progress), the lessons in the site's lesson player
   (ready-lessons.js), practice and trivia after each lesson, interactive
   tools (typing trainer, password checker, robot puzzles), a final test and
   a certificate (certificate.js). The content is in course-data.js, the
   drawings in course-figures.js. Progress stays in this browser. */

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const grid = $("#crsGrid");
  if (!grid) return;

  const COURSES = window.PLEYI_COURSES || [];
  const EN = window.PLEYI_LANG === "en";

  // Single words the machine translation misreads ("מחשבים" = "calculate").
  const CATS = { computers: EN ? "Computers" : "מחשבים", internet: "אינטרנט ובטיחות", office: "תוכנות משרד", code: "תכנות", life: "חיים וכסף" };
  const LEVELS = { 1: EN ? "Beginners" : "מתחילים", 2: EN ? "Intermediate" : "ממשיכים" };
  const PASS = 0.8; // the final test: 80% to pass
  const EXAM_SIZE = 10;

  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  // **key** → the teal marker; "$…$" (a formula) reads left to right.
  const rich = (str) =>
    esc(str)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\$([^$]+)\$/g, '<bdi dir="ltr">$1</bdi>');

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.add("hidden"), 3200);
  }

  /* ── Icons (line drawings, no emoji) ── */
  const svgIcon = (body, w = 2.4) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const COURSE_ICONS = {
    pc: svgIcon('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
    keyboard: svgIcon('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'),
    shield: svgIcon('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
    doc: svgIcon('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
    sheet: svgIcon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>'),
    deck: svgIcon('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4"/>'),
    code: svgIcon('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
    mail: svgIcon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    coin: svgIcon('<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.3c-.6-.8-1.5-1.3-2.5-1.3-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.1 0-2-.5-2.6-1.3M12 6.5v11"/>'),
    ai: svgIcon('<rect x="5" y="7" width="14" height="12" rx="3"/><path d="M12 7V4M9.5 12h.01M14.5 12h.01M9.5 15.5h5M3 12v3M21 12v3"/>'),
  };
  const UI = {
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke-width="1.6"/><path d="M12 11v8.5"/></svg>`,
    turnBack: svgIcon('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 3.5V9h5.5"/>', 3),
    check: svgIcon('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 3.2),
    play: svgIcon('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', 2),
    back: svgIcon('<path d="M5 12h14M13 6l6 6-6 6"/>', 3),
    close: svgIcon('<path d="M18 6 6 18M6 6l12 12"/>', 3),
    cert: svgIcon('<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/>'),
    test: svgIcon('<path d="M9 4h6v3H9z"/><path d="M7 5.5H5.5V21h13V5.5H17"/><path d="m8.5 13 2 2 4.5-4.5"/>'),
    tool: svgIcon('<path d="M14 7a4 4 0 0 0 5 5l-7.5 7.5a2.1 2.1 0 0 1-3-3z"/><path d="M14 7 17 4l3 3-3 3"/>'),
    download: svgIcon('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>', 2.6),
    print: svgIcon('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>', 2.2),
    lesson: svgIcon('<rect x="3" y="5" width="18" height="13" rx="2"/><path d="m10 9 5 2.5-5 2.5z" fill="currentColor"/>', 2.2),
  };

  /* ── Progress (this browser) ── */
  const STORE_KEY = "pleyi-courses";
  function readStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch {
      return {};
    }
  }
  function writeStore(update) {
    const data = { ...readStore(), ...update };
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {
      /* a private window: progress just isn't kept */
    }
    return data;
  }
  const learned = () => new Set(window.ReadyLessons?.learned?.() || []);
  function progressOf(course) {
    const done = learned();
    const count = course.lessons.filter((l) => done.has(l.id)).length;
    const exams = readStore().exams || {};
    const passed = !!exams[course.id]?.passed;
    const next = course.lessons.find((l) => !done.has(l.id)) || null;
    return { count, total: course.lessons.length, passed, best: exams[course.id]?.best || 0, next, started: count > 0 || !!exams[course.id] };
  }

  /* ── The lessons, in the site's lesson player ── */
  // The quiz's right answer is written first; it moves to a different place
  // in each question (as in ready-lessons.js).
  const QUIZ_SLOTS = [1, 0, 2, 1, 2, 0];
  function placeAnswer(options, answer, i) {
    const n = options.length;
    const target = QUIZ_SLOTS[i % QUIZ_SLOTS.length] % n;
    const shift = (target - answer + n) % n;
    return { options: options.map((_, j) => options[(j - shift + n) % n]), answer: target };
  }

  const LESSON_OF = new Map(); // lesson id → { course, lesson, num }
  function lessonEntry(course, lesson, num) {
    return {
      id: lesson.id,
      name: `${course.title} – ${lesson.name}`,
      nameMain: course.title,
      namePart: `שיעור ${num} – ${lesson.name}`,
      partTitle: lesson.name,
      subject: "courses",
      grades: ["ag", "dv", "zh"],
      topic: course.id,
      gradeLabel: "",
      duration: "",
      summary: lesson.summary,
      schoolGrades: [],
      vocab: (lesson.vocab || []).map(([en, he]) => ({ en, he })),
      slides: [
        ...lesson.slides.map(({ examples, compare, ...slide }) => ({
          type: "content",
          ...slide,
          ...(examples && { examples: examples.map(([en, he]) => ({ en, he })) }),
          ...(compare && { compare: { wrong: compare[0], right: compare[1] } }),
        })),
        {
          type: "quiz",
          title: "בואו **נבדוק**",
          subtitle: "שאלות",
          questions: lesson.quiz.map(([q, math, options, answer, why], i) => ({
            q,
            ...(math && { math }),
            ...placeAnswer(options, answer, i),
            why,
          })),
        },
        ...(lesson.task?.length
          ? [{ type: "content", title: "**נסו** בעצמכם", lines: ["משימה קטנה – על מחשב או טלפון אמיתי"], points: lesson.task }]
          : []),
        { type: "content", title: "סוף השיעור", subtitle: "כל הכבוד!", body: "השיעור הושלם!" },
      ],
    };
  }

  function registerLessons() {
    const catalog = window.ReadyLessons?.catalog;
    COURSES.forEach((course) =>
      course.lessons.forEach((lesson, i) => {
        LESSON_OF.set(lesson.id, { course, lesson, num: i + 1 });
        if (catalog) catalog[lesson.id] = lessonEntry(course, lesson, i + 1);
      })
    );
  }
  registerLessons();

  // The player's last slide offers "תרגול" and "טריוויה" for a lesson of a
  // learning area that is on this page (ready-lessons.js lessonArea): they
  // come back here as #<course>/set-<lesson> and #<course>/game-trivia.
  window.LearnArea = window.LearnArea || {
    topicOfLesson: (id) => LESSON_OF.get(id)?.course.id || null,
  };

  let playingLesson = null;
  function openLesson(id) {
    if (!window.ReadyLessons?.openLesson) return toast("השיעור עוד נטען, נסו שוב");
    playingLesson = id;
    window.ReadyLessons.openLesson(id);
    window.PleyiStats?.hit?.("lesson", id, LESSON_OF.get(id)?.lesson.name || id);
  }

  // The player closed: the course page shows the new progress.
  document.addEventListener("lessonplayer:change", (e) => {
    if (e.detail || !playingLesson) return;
    const id = playingLesson;
    playingLesson = null;
    const info = LESSON_OF.get(id);
    if (!info) return;
    renderCatalogProgress();
    if (view.course === info.course.id) renderCourse(info.course);
    if (learned().has(id) && !info.justDone) {
      info.justDone = true;
      const p = progressOf(info.course);
      toast(p.count === p.total ? "סיימתם את כל השיעורים! עכשיו – המבחן המסכם" : `שיעור ${info.num} הושלם!`);
    }
  });

  /* ── The catalog ── */
  const filters = { cat: "all", level: "all" };

  function cardHtml(course) {
    const p = progressOf(course);
    const pct = Math.round((p.count / p.total) * 100);
    return `
      <li class="crs-card" data-course="${course.id}" data-cat="${course.cat}">
        <button type="button" class="crs-card-info" aria-pressed="false" aria-label="${esc(`בקצרה על הקורס ${course.title}`)}" title="בקצרה">${UI.info}</button>
        <a class="crs-card-face" href="#course/${course.id}">
          <span class="crs-card-icon">${COURSE_ICONS[course.icon] || COURSE_ICONS.pc}</span>
          <span class="crs-card-title">${esc(course.title)}</span>
          ${
            p.passed
              ? `<span class="crs-card-done">${UI.cert}<span>יש תעודה!</span></span>`
              : p.started
                ? `<span class="crs-bar" aria-label="${pct}% מהקורס"><span style="width:${Math.max(pct, 4)}%"></span></span>`
                : ""
          }
        </a>
        <span class="crs-card-back" aria-hidden="true">
          <span class="crs-card-back-text">${course.short.map((line) => `<span>${esc(line)}</span>`).join("")}</span>
        </span>
      </li>`;
  }

  function renderGrid() {
    grid.innerHTML = COURSES.map(cardHtml).join("");
    applyFilters();
  }

  function applyFilters() {
    let shown = 0;
    $$(".crs-card", grid).forEach((card) => {
      const course = COURSES.find((c) => c.id === card.dataset.course);
      const show = (filters.cat === "all" || course.cat === filters.cat) && (filters.level === "all" || String(course.level) === filters.level);
      card.classList.toggle("hidden", !show);
      if (show) shown += 1;
    });
    $("#crsEmpty")?.classList.toggle("hidden", shown > 0);
  }

  // "ממשיכים ללמוד": the courses already started, at the next lesson.
  function renderContinue() {
    const box = $("#crsContinue");
    if (!box) return;
    const started = COURSES.map((c) => ({ c, p: progressOf(c) })).filter(({ p }) => p.started && !p.passed);
    box.classList.toggle("hidden", !started.length);
    box.innerHTML = started.length
      ? `<h2 class="crs-h2"><span class="crs-key">ממשיכים ללמוד</span></h2>
         <ul class="crs-continue-list">${started
           .map(({ c, p }) => {
             const pct = Math.round((p.count / p.total) * 100);
             const next = p.next ? `שיעור ${c.lessons.indexOf(p.next) + 1} – ${p.next.name}` : "המבחן המסכם";
             return `<li><a class="crs-continue-item" href="#course/${c.id}">
                <span class="crs-continue-icon">${COURSE_ICONS[c.icon] || COURSE_ICONS.pc}</span>
                <span class="crs-continue-text"><b>${esc(c.title)}</b><span>${esc(next)}</span>
                  <span class="crs-bar"><span style="width:${Math.max(pct, 4)}%"></span></span></span>
              </a></li>`;
           })
           .join("")}</ul>`
      : "";
  }

  function renderCatalogProgress() {
    renderGrid();
    renderContinue();
  }

  // The "i" turns a card over to its two short lines (like the games' cards).
  function flipCard(btn) {
    const card = btn.closest(".crs-card");
    if (!card || card.dataset.flipping) return;
    const flipped = !card.classList.contains("is-flipped");
    const title = $(".crs-card-title", card).textContent;
    const swap = () => {
      card.classList.toggle("is-flipped", flipped);
      $(".crs-card-back", card).setAttribute("aria-hidden", flipped ? "false" : "true");
      btn.setAttribute("aria-pressed", flipped ? "true" : "false");
      btn.setAttribute("aria-label", flipped ? `חזרה לכרטיס ${title}` : `בקצרה על הקורס ${title}`);
      btn.title = flipped ? "חזרה" : "בקצרה";
      btn.innerHTML = flipped ? UI.turnBack : UI.info;
    };
    if (!card.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
    card.dataset.flipping = "1";
    const turn = (from, to, easing) =>
      card.animate([{ transform: `perspective(900px) rotateY(${from}deg)` }, { transform: `perspective(900px) rotateY(${to}deg)` }], {
        duration: 180,
        easing,
        fill: "forwards",
      });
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

  grid.addEventListener("click", (e) => {
    const info = e.target.closest(".crs-card-info");
    if (info) {
      e.preventDefault();
      return flipCard(info);
    }
    const back = e.target.closest(".crs-card.is-flipped .crs-card-back");
    if (back) location.hash = `course/${back.closest(".crs-card").dataset.course}`;
  });

  // Filters: subject and level (the games pages' sticker dropdowns).
  const filterBar = $("#crsFilters");
  let openFilter = null;
  function closeFilter() {
    if (!openFilter) return;
    openFilter.classList.remove("is-open");
    $(".svc-filter-menu", openFilter).classList.add("hidden");
    $(".svc-filter-trigger", openFilter).setAttribute("aria-expanded", "false");
    openFilter = null;
  }
  [
    ["cat", CATS],
    ["level", LEVELS],
  ].forEach(([key, names]) => {
    const wrap = $(`[data-filter-key="${key}"]`, filterBar);
    if (!wrap) return;
    const trigger = $(".svc-filter-trigger", wrap);
    const menu = $(".svc-filter-menu", wrap);
    menu.innerHTML = Object.entries({ all: "הכל", ...names })
      .map(([value, label]) => `<li><button type="button" data-value="${value}"${value === "all" ? ' class="active"' : ""}>${label}</button></li>`)
      .join("");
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
      $$("button", menu).forEach((b) => b.classList.toggle("active", b === btn));
      $(".svc-filter-trigger-value", wrap).textContent = btn.textContent;
      closeFilter();
      applyFilters();
    });
  });
  document.addEventListener("click", closeFilter);

  /* ── A course's page ── */
  const view = { course: null };
  const coursePage = $("#crsCourse");

  function mainButton(course, p) {
    if (p.passed) return { act: "cert", label: "התעודה שלי", icon: UI.cert };
    if (p.next) {
      const n = course.lessons.indexOf(p.next) + 1;
      return { act: "lesson", id: p.next.id, label: p.count ? `ממשיכים – שיעור ${n}` : "מתחילים את הקורס", icon: UI.play };
    }
    return { act: "exam", label: "למבחן המסכם", icon: UI.test };
  }

  function renderCourse(course) {
    const p = progressOf(course);
    const done = learned();
    const pct = Math.round((p.count / p.total) * 100);
    const btn = mainButton(course, p);
    const tool = course.tool && TOOLS[course.tool];
    coursePage.innerHTML = `
      <div class="container crs-page">
        <a class="crs-back" href="#">${UI.back}<span>כל הקורסים</span></a>
        <header class="crs-head">
          <span class="crs-head-icon">${COURSE_ICONS[course.icon] || COURSE_ICONS.pc}</span>
          <div class="crs-head-text">
            <p class="crs-kicker"><span class="crs-key">${esc(CATS[course.cat])}</span><span class="crs-kicker-level">${LEVELS[course.level]}</span></p>
            <h1 class="crs-title" id="crsCourseTitle">${esc(course.title)}</h1>
            <p class="crs-about">${rich(course.about)}</p>
            <ul class="crs-meta">
              <li>${UI.lesson}<span>${course.lessons.length} שיעורים</span></li>
              ${tool ? `<li>${UI.tool}<span>${esc(tool.title)}</span></li>` : ""}
              <li>${UI.test}<span>מבחן מסכם</span></li>
              <li>${UI.cert}<span>תעודת סיום</span></li>
            </ul>
          </div>
        </header>

        <div class="crs-layout">
          <aside class="crs-side">
            <div class="crs-progress-card">
              <h2 class="crs-h3">ההתקדמות שלי</h2>
              <p class="crs-progress-num"><b>${p.count}</b> מתוך ${p.total} שיעורים</p>
              <span class="crs-bar crs-bar--big"><span style="width:${Math.max(pct, p.count ? 4 : 0)}%"></span></span>
              <p class="crs-progress-exam">${p.passed ? `${UI.check}<span>עברתם את המבחן – ${Math.round(p.best * 100)}%</span>` : p.best ? `<span>הציון הכי טוב במבחן: ${Math.round(p.best * 100)}%</span>` : "<span>בסוף – מבחן ותעודה</span>"}</p>
              <button type="button" class="btn btn-primary btn-candy font-cartoon crs-main-btn" data-act="${btn.act}"${btn.id ? ` data-id="${btn.id}"` : ""}>${btn.icon}<span>${esc(btn.label)}</span></button>
            </div>
          </aside>

          <div class="crs-main">
            <div class="crs-part">
              <h2 class="crs-h2"><span class="crs-key">מה תלמדו</span></h2>
              <ul class="crs-learn">${course.learn.map((line) => `<li>${UI.check}<span>${rich(line)}</span></li>`).join("")}</ul>
            </div>

            <div class="crs-part">
              <h2 class="crs-h2"><span class="crs-key">תוכנית הקורס</span></h2>
              <ol class="crs-syllabus">${course.lessons
                .map((lesson, i) => {
                  const isDone = done.has(lesson.id);
                  const isNext = !isDone && p.next === lesson;
                  return `<li>
                    <button type="button" class="crs-lesson${isDone ? " is-done" : ""}${isNext ? " is-next" : ""}" data-act="lesson" data-id="${lesson.id}">
                      <span class="crs-lesson-num">${i + 1}</span>
                      <span class="crs-lesson-text"><b>${esc(lesson.name)}</b><span>${esc(lesson.summary)}</span></span>
                      <span class="crs-lesson-state">${isDone ? `${UI.check}<span>הושלם</span>` : isNext ? `${UI.play}<span>הבא</span>` : UI.play}</span>
                    </button>
                  </li>`;
                })
                .join("")}</ol>
            </div>

            ${
              tool
                ? `<div class="crs-part">
                    <h2 class="crs-h2"><span class="crs-key">תרגול אינטראקטיבי</span></h2>
                    <button type="button" class="crs-row crs-row--tool" data-act="tool">
                      <span class="crs-row-icon">${UI.tool}</span>
                      <span class="crs-row-text"><b>${esc(tool.title)}</b><span>${esc(tool.line)}</span></span>
                      <span class="crs-row-go">${UI.play}</span>
                    </button>
                  </div>`
                : ""
            }

            <div class="crs-part">
              <h2 class="crs-h2"><span class="crs-key">מבחן ותעודה</span></h2>
              <button type="button" class="crs-row" data-act="exam">
                <span class="crs-row-icon">${UI.test}</span>
                <span class="crs-row-text"><b>המבחן המסכם</b><span>${EXAM_SIZE} שאלות מכל הקורס · עוברים ב־${Math.round(PASS * 100)}%</span></span>
                <span class="crs-row-go">${p.passed ? UI.check : UI.play}</span>
              </button>
              <button type="button" class="crs-row${p.passed ? "" : " is-locked"}" data-act="cert">
                <span class="crs-row-icon">${UI.cert}</span>
                <span class="crs-row-text"><b>תעודת סיום</b><span>${p.passed ? "מוכנה! מורידים או מדפיסים" : "נפתחת אחרי שעוברים את המבחן"}</span></span>
                <span class="crs-row-go">${p.passed ? UI.play : ""}</span>
              </button>
            </div>
          </div>
        </div>
      </div>`;
  }

  coursePage.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const course = COURSES.find((c) => c.id === view.course);
    if (!course) return;
    const act = el.dataset.act;
    if (act === "lesson") openLesson(el.dataset.id);
    else if (act === "exam") startQuiz("exam", course);
    else if (act === "tool") TOOLS[course.tool]?.open(course);
    else if (act === "cert") {
      if (progressOf(course).passed) openCertificate(course);
      else toast("קודם עוברים את המבחן המסכם");
    }
  });

  /* ── Pages: the catalog, or a course (#course/<id>) ── */
  function showCatalog() {
    view.course = null;
    document.body.classList.remove("crs-on-course");
    coursePage.classList.add("hidden");
    coursePage.innerHTML = "";
    renderCatalogProgress();
  }

  function showCourse(course) {
    const changed = view.course !== course.id;
    view.course = course.id;
    document.body.classList.add("crs-on-course");
    coursePage.classList.remove("hidden");
    renderCourse(course);
    document.title = `${course.title} – קורסים — Pleyi`;
    if (changed) window.scrollTo({ top: 0, behavior: "auto" });
    if (changed) window.PleyiStats?.hit?.("course", course.id, course.title);
  }

  const BASE_TITLE = document.title;
  function route() {
    const hash = decodeURIComponent(location.hash.slice(1));
    let m = /^course\/([\w-]+)$/.exec(hash);
    if (m) {
      const course = COURSES.find((c) => c.id === m[1]);
      if (course) return showCourse(course);
    }
    // From the lesson player's last slide: practice / trivia of a lesson.
    m = /^([\w-]+)\/(set-([\w-]+)|game-trivia)$/.exec(hash);
    if (m) {
      const course = COURSES.find((c) => c.id === m[1]);
      if (course) {
        let lessonId = m[3];
        let returnTo = null;
        if (!lessonId) {
          try {
            const back = JSON.parse(sessionStorage.getItem("gameclass-lesson-return") || "null");
            sessionStorage.removeItem("gameclass-lesson-return");
            if (back?.lessonId) {
              lessonId = back.lessonId;
              returnTo = { lessonId: back.lessonId, slideIndex: back.slideIndex };
            }
          } catch {
            /* no return key: the course's trivia */
          }
        }
        history.replaceState(null, "", `#course/${course.id}`);
        showCourse(course);
        const info = LESSON_OF.get(lessonId);
        startQuiz(m[3] ? "practice" : "trivia", course, info?.lesson || null, returnTo);
        return;
      }
    }
    document.title = BASE_TITLE;
    showCatalog();
  }
  window.addEventListener("hashchange", route);

  /* ── The question screen: practice, trivia and the final test ── */
  const runner = document.createElement("div");
  runner.className = "crs-runner hidden";
  runner.setAttribute("role", "dialog");
  runner.setAttribute("aria-modal", "true");
  runner.setAttribute("aria-labelledby", "crsRunnerTitle");
  runner.innerHTML = `
    <header class="crs-runner-bar">
      <button type="button" class="crs-round-btn" data-run="close" aria-label="חזרה">${UI.back}</button>
      <h2 class="crs-runner-title" id="crsRunnerTitle"></h2>
      <span class="crs-runner-count"></span>
    </header>
    <div class="crs-runner-dots" aria-hidden="true"></div>
    <div class="crs-runner-body"></div>`;
  document.body.appendChild(runner);
  const runBody = $(".crs-runner-body", runner);

  let run = null; // the open quiz or tool
  let pushedState = false;

  function openRunner(title) {
    $("#crsRunnerTitle").textContent = title;
    runner.classList.remove("hidden");
    document.documentElement.classList.add("crs-runner-open");
    // The phone's back button closes the screen, not the page.
    if (!pushedState) {
      history.pushState({ crsRunner: true }, "", location.href);
      pushedState = true;
    }
    $("[data-run='close']", runner).focus();
  }

  function closeRunner({ fromHistory = false } = {}) {
    if (!run && runner.classList.contains("hidden")) return;
    run?.stop?.();
    const after = run?.after;
    run = null;
    runner.classList.add("hidden");
    runner.dataset.mode = "";
    runBody.innerHTML = "";
    document.documentElement.classList.remove("crs-runner-open");
    if (pushedState && !fromHistory) {
      pushedState = false;
      history.back();
    } else pushedState = false;
    const course = COURSES.find((c) => c.id === view.course);
    if (course) renderCourse(course);
    after?.();
  }
  window.addEventListener("popstate", () => {
    if (pushedState && !runner.classList.contains("hidden")) closeRunner({ fromHistory: true });
  });

  // A lesson's questions: its quiz, and a question for each of its words.
  function lessonQuestions(lesson) {
    const out = lesson.quiz.map(([q, , options, answer, why]) => ({ q, options: shuffle(options), answer: options[answer], why }));
    const words = lesson.vocab || [];
    words.forEach(([term, meaning]) => {
      const others = shuffle(words.filter(([t]) => t !== term).map(([t]) => t)).slice(0, 2);
      if (others.length < 2) return;
      out.push({ ask: "איזו מילה מתאימה?", q: meaning, options: shuffle([term, ...others]), answer: term });
    });
    return out;
  }

  function startQuiz(mode, course, lesson = null, returnTo = null) {
    let questions;
    if (mode === "exam") {
      const all = course.lessons.flatMap((l) => l.quiz.map(([q, , options, answer, why]) => ({ q, options: shuffle(options), answer: options[answer], why })));
      questions = shuffle(all).slice(0, EXAM_SIZE);
    } else {
      const lessons = lesson ? [lesson] : course.lessons;
      questions = shuffle(lessons.flatMap(lessonQuestions)).slice(0, mode === "trivia" ? 10 : 8);
    }
    if (!questions.length) return;
    const titles = { exam: `מבחן מסכם – ${course.title}`, practice: lesson ? `תרגול – ${lesson.name}` : `תרגול – ${course.title}`, trivia: lesson ? `טריוויה – ${lesson.name}` : `טריוויה – ${course.title}` };
    run = {
      mode,
      course,
      lesson,
      questions,
      i: 0,
      right: 0,
      points: 0,
      answered: false,
      timer: null,
      stop() {
        clearInterval(this.timer);
      },
      // Trivia from a lesson's last slide goes back to that slide.
      after: returnTo
        ? () => {
            playingLesson = returnTo.lessonId;
            window.ReadyLessons?.resumeLesson?.(returnTo.lessonId, returnTo.slideIndex);
          }
        : null,
    };
    runner.dataset.mode = mode;
    openRunner(titles[mode]);
    renderQuestion();
  }

  const TRIVIA_SECONDS = 15;

  function renderDots() {
    $(".crs-runner-dots", runner).innerHTML = run.questions
      .map((q, i) => `<span class="${i < run.i ? (q.ok ? "is-right" : "is-wrong") : i === run.i ? "is-now" : ""}"></span>`)
      .join("");
  }

  function renderQuestion() {
    const q = run.questions[run.i];
    run.answered = false;
    $(".crs-runner-count", runner).textContent = run.mode === "trivia" ? `${run.points} נק׳` : `${run.i + 1} / ${run.questions.length}`;
    renderDots();
    runBody.innerHTML = `
      <div class="crs-q">
        ${run.mode === "trivia" ? `<span class="crs-q-time"><span></span></span>` : ""}
        ${q.ask ? `<p class="crs-q-ask">${esc(q.ask)}</p>` : ""}
        <p class="crs-q-text">${rich(q.q)}</p>
        <div class="crs-q-options">${q.options
          .map((o, k) => `<button type="button" class="crs-opt" data-opt="${k}"><span>${rich(o)}</span></button>`)
          .join("")}</div>
        <p class="crs-q-feedback" aria-live="polite"></p>
        <div class="crs-q-next"></div>
      </div>`;
    if (run.mode === "trivia") {
      const started = Date.now();
      const bar = $(".crs-q-time span", runBody);
      clearInterval(run.timer);
      run.timer = setInterval(() => {
        const left = Math.max(0, TRIVIA_SECONDS - (Date.now() - started) / 1000);
        if (bar) bar.style.width = `${(left / TRIVIA_SECONDS) * 100}%`;
        run.left = left;
        if (left <= 0) {
          clearInterval(run.timer);
          answer(-1);
        }
      }, 100);
    }
  }

  function answer(k) {
    if (!run || run.answered) return;
    run.answered = true;
    clearInterval(run.timer);
    const q = run.questions[run.i];
    const picked = k >= 0 ? q.options[k] : null;
    const ok = picked === q.answer;
    q.ok = ok;
    if (ok) {
      run.right += 1;
      if (run.mode === "trivia") run.points += 50 + Math.round((run.left || 0) * 10);
    }
    $$(".crs-opt", runBody).forEach((btn, j) => {
      btn.disabled = true;
      if (q.options[j] === q.answer) btn.classList.add("is-right");
      else if (j === k) btn.classList.add("is-wrong");
    });
    const fb = $(".crs-q-feedback", runBody);
    fb.className = `crs-q-feedback ${ok ? "is-right" : "is-wrong"}`;
    fb.innerHTML = ok
      ? `${UI.check}<span>נכון!${q.why ? ` ${rich(q.why)}` : ""}</span>`
      : `<span>${k < 0 ? "נגמר הזמן." : "לא נכון."} התשובה: <b>${rich(q.answer)}</b>${q.why ? ` – ${rich(q.why)}` : ""}</span>`;
    const last = run.i === run.questions.length - 1;
    $(".crs-q-next", runBody).innerHTML = `<button type="button" class="btn btn-primary btn-candy font-cartoon crs-next-btn" data-run="next">${last ? "לתוצאה" : "הבא"}</button>`;
    $(".crs-runner-count", runner).textContent = run.mode === "trivia" ? `${run.points} נק׳` : `${run.i + 1} / ${run.questions.length}`;
    renderDots();
    $("[data-run='next']", runBody).focus();
  }

  function finishQuiz() {
    const { mode, course, right, questions } = run;
    const score = right / questions.length;
    $(".crs-runner-count", runner).textContent = "";
    run.i = questions.length;
    renderDots();
    let title;
    let lines;
    let buttons;
    if (mode === "exam") {
      const store = readStore();
      const exams = store.exams || {};
      const was = exams[course.id] || {};
      const passed = score >= PASS;
      exams[course.id] = {
        best: Math.max(was.best || 0, score),
        passed: !!was.passed || passed,
        at: was.passed ? was.at : passed ? new Date().toISOString() : was.at || null,
      };
      writeStore({ exams });
      title = passed ? "עברתם את המבחן!" : score >= 0.5 ? "כמעט!" : "עוד קצת תרגול";
      lines = passed ? [`ענית נכון על ${right} מתוך ${questions.length}`, "התעודה שלכם מוכנה"] : [`ענית נכון על ${right} מתוך ${questions.length}`, `צריך ${Math.ceil(PASS * questions.length)} כדי לעבור – חזרו על השיעורים ונסו שוב`];
      buttons = passed
        ? `<button type="button" class="btn btn-primary btn-candy font-cartoon" data-run="cert">${UI.cert}<span>לתעודה</span></button>`
        : `<button type="button" class="btn btn-primary btn-candy font-cartoon" data-run="again">שוב</button>`;
      if (passed) window.PleyiStats?.hit?.("course-pass", course.id, course.title);
    } else if (mode === "trivia") {
      title = `${run.points} נקודות!`;
      lines = [`ענית נכון על ${right} מתוך ${questions.length}`, "תשובה מהירה – יותר נקודות"];
      buttons = `<button type="button" class="btn btn-primary btn-candy font-cartoon" data-run="again">שוב</button>`;
    } else {
      title = score >= 0.8 ? "מצוין!" : score >= 0.5 ? "יפה מאוד!" : "ממשיכים להתאמן";
      lines = [`ענית נכון על ${right} מתוך ${questions.length}`];
      buttons = `<button type="button" class="btn btn-primary btn-candy font-cartoon" data-run="again">עוד תרגול</button>`;
    }
    runBody.innerHTML = `
      <div class="crs-end">
        <span class="crs-end-score">${Math.round(score * 100)}%</span>
        <h3 class="crs-end-title">${esc(title)}</h3>
        ${lines.map((l) => `<p>${esc(l)}</p>`).join("")}
        <div class="crs-end-actions">${buttons}
          <button type="button" class="btn btn-candy crs-btn-soft" data-run="close">חזרה לקורס</button>
        </div>
      </div>`;
  }

  runner.addEventListener("click", (e) => {
    const opt = e.target.closest(".crs-opt");
    if (opt && run?.questions) return answer(+opt.dataset.opt);
    const el = e.target.closest("[data-run]");
    if (!el) {
      // A tap anywhere on the typing screen brings its keyboard back.
      if (run?.tool === "typing") $(".crs-type-input", runBody)?.focus({ preventScroll: true });
      return;
    }
    const act = el.dataset.run;
    if (act === "close") return closeRunner();
    if (!run) return;
    if (act === "next") {
      if (run.i >= run.questions.length - 1) return finishQuiz();
      run.i += 1;
      return renderQuestion();
    }
    if (act === "again") {
      const { mode, course, lesson } = run;
      run.after = null;
      run.stop?.();
      return startQuiz(mode, course, lesson);
    }
    if (act === "cert") {
      const course = run.course;
      closeRunner();
      return openCertificate(course);
    }
    run.act?.(e, act, el);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if ($("#crsCertModal") && !$("#crsCertModal").classList.contains("hidden")) return closeCertificate();
      if (!runner.classList.contains("hidden")) return closeRunner();
      if (openFilter) closeFilter();
      return;
    }
    // 1-4 answer a question on a keyboard.
    if (run?.questions && !run.answered && /^[1-4]$/.test(e.key) && !e.target.closest?.("input, textarea")) {
      const k = +e.key - 1;
      if (k < run.questions[run.i].options.length) answer(k);
    }
  });

  /* ── The certificate ── */
  const NAME_KEY = "name";
  function openCertificate(course) {
    let modal = $("#crsCertModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal-overlay crs-cert-modal hidden";
      modal.id = "crsCertModal";
      modal.innerHTML = `
        <div class="modal crs-cert" role="dialog" aria-modal="true" aria-labelledby="crsCertTitle">
          <button class="modal-close" type="button" data-cert="close" aria-label="סגירה">×</button>
          <h2 id="crsCertTitle"><span class="crs-key">תעודת סיום</span></h2>
          <label class="crs-cert-name"><span>השם על התעודה</span><input type="text" maxlength="40" autocomplete="name" /></label>
          <div class="crs-cert-pic"></div>
          <div class="crs-cert-actions">
            <button type="button" class="btn btn-primary btn-candy" data-cert="save">${UI.download}<span>הורדה</span></button>
            <button type="button" class="btn btn-candy crs-btn-soft" data-cert="print">${UI.print}<span>הדפסה</span></button>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal || e.target.closest("[data-cert='close']")) return closeCertificate();
        const act = e.target.closest("[data-cert]")?.dataset.cert;
        if (act === "save") saveCertificate();
        if (act === "print") printCertificate();
      });
      let typing = null;
      $("input", modal).addEventListener("input", (e) => {
        writeStore({ [NAME_KEY]: e.target.value.trim() });
        clearTimeout(typing);
        typing = setTimeout(() => drawCertificate(), 400);
      });
    }
    modal.dataset.course = course.id;
    const user = window.GameAuth?.getUser?.();
    const name = readStore()[NAME_KEY] || user?.name || user?.displayName || "";
    $("input", modal).value = name;
    modal.classList.remove("hidden");
    drawCertificate();
  }
  function closeCertificate() {
    $("#crsCertModal")?.classList.add("hidden");
  }

  let certCanvas = null;
  async function drawCertificate() {
    const modal = $("#crsCertModal");
    const course = COURSES.find((c) => c.id === modal?.dataset.course);
    if (!course || !window.PleyiCertificate) return;
    const at = readStore().exams?.[course.id]?.at;
    const name = $("input", modal).value.trim() || "התלמיד המצטיין";
    const date = new Date(at || Date.now()).toLocaleDateString(EN ? "en-US" : "he-IL", { day: "numeric", month: "long", year: "numeric" });
    const canvas = await window.PleyiCertificate.draw({
      name,
      line: "על סיום הקורס",
      stage: course.title,
      date,
      kicker: "תעודת סיום",
      sign: "Pleyi קורסים",
    });
    certCanvas = canvas;
    $(".crs-cert-pic", modal).innerHTML = `<img src="${canvas.toDataURL("image/png")}" alt="${esc(`תעודת סיום של ${name}: ${course.title}`)}" />`;
  }
  function saveCertificate() {
    if (!certCanvas) return;
    const a = document.createElement("a");
    a.href = certCanvas.toDataURL("image/png");
    a.download = `pleyi-course-${$("#crsCertModal").dataset.course}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function printCertificate() {
    if (!certCanvas) return;
    const w = window.open("", "_blank");
    if (!w) return toast("הדפדפן חסם חלון חדש");
    w.document.write(`<!doctype html><title>תעודת סיום</title><style>@page{size:landscape;margin:0}body{margin:0}img{width:100%;display:block}</style><img src="${certCanvas.toDataURL("image/png")}" onload="setTimeout(()=>print(),200)">`);
    w.document.close();
  }

  /* ── Interactive tools ── */
  const FIG = () => window.LESSON_FIGURES || {};

  // מאמן ההקלדה: type the line shown; the next key glows on the keyboard.
  const TYPING_LEVELS = [
    { name: "שורת הבית", lang: "en", lines: ["asdf jkl; asdf jkl;", "dad sad fad lad", "ask a lad; all fall", "salad flask glass"] },
    { name: "כל השורות", lang: "en", lines: ["the quick fox", "type with ten fingers", "red sun over the sea", "we like to read books"] },
    { name: "משפטים", lang: "en", lines: ["I can type without looking.", "Keep your eyes on the screen.", "Slow and right is better than fast.", "Practice ten minutes a day."] },
    { name: "עברית – שורת הבית", lang: "he", lines: ["שדגכ חלךף שדגכ חלךף", "כדי גדי חלל", "גל כלב שלג", "דג גדול כחול"] },
    { name: "משפטים בעברית", lang: "he", lines: ["אני מקליד בלי להסתכל", "העיניים על המסך", "קודם נכון ואחר כך מהר", "מתאמנים קצת כל יום"] },
  ];
  // The key to light on the keyboard drawing (course-figures.js keyboard).
  const keyName = (ch, lang) => (ch === " " ? "Space" : lang === "he" ? ch : ch.toUpperCase());

  const TOOLS = {
    typing: {
      title: "מאמן ההקלדה",
      line: "מקלידים את השורה – והמקלדת מראה איזה מקש",
      open(course) {
        const best = readStore().typing || {};
        run = {
          tool: "typing",
          course,
          level: 0,
          stop() {},
          act(e, act, el) {
            if (act === "level") {
              this.level = +el.dataset.level;
              this.start();
            } else if (act === "again") this.start();
            else $(".crs-type-input", runBody)?.focus({ preventScroll: true });
          },
          // A level's screen is drawn once; each key updates only the line,
          // the numbers and the keyboard, so a phone's keyboard stays open.
          start() {
            const lv = TYPING_LEVELS[this.level];
            this.text = lv.lines.join(" ");
            this.pos = 0;
            this.errors = 0;
            this.wrongAt = -1;
            this.started = 0;
            this.hint = "";
            runBody.innerHTML = `
              <div class="crs-type">
                <div class="crs-type-levels">${TYPING_LEVELS.map((l, i) => `<button type="button" class="crs-chip${i === this.level ? " is-on" : ""}" data-run="level" data-level="${i}">${i + 1}. ${esc(l.name)}</button>`).join("")}</div>
                <div class="crs-type-play">
                  <button type="button" class="crs-type-text" data-run="focus" dir="${lv.lang === "he" ? "rtl" : "ltr"}" aria-label="השורה להקלדה"></button>
                  <p class="crs-type-stats"></p>
                  <div class="crs-type-kb"></div>
                  <input class="crs-type-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="הקלידו כאן" />
                </div>
              </div>`;
            const input = $(".crs-type-input", runBody);
            input.addEventListener("input", () => {
              const typed = input.value;
              input.value = "";
              [...typed].forEach((ch) => this.key(ch));
              this.update();
            });
            this.update();
            input.focus({ preventScroll: true });
          },
          numbers() {
            const secs = this.started ? (Date.now() - this.started) / 1000 : 0;
            return {
              wpm: secs > 1 ? Math.round(this.pos / 5 / (secs / 60)) : 0,
              acc: this.pos ? Math.round((this.pos / (this.pos + this.errors)) * 100) : 100,
            };
          },
          update() {
            const lv = TYPING_LEVELS[this.level];
            const { wpm, acc } = this.numbers();
            if (this.pos >= this.text.length) return this.finish(wpm, acc);
            $(".crs-type-text", runBody).innerHTML = [...this.text]
              .map((ch, i) => `<span class="${i < this.pos ? "is-done" : i === this.pos ? `is-now${this.wrongAt === i ? " is-wrong" : ""}` : ""}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`)
              .join("");
            $(".crs-type-stats", runBody).innerHTML = `<span>מילים לדקה: <b>${wpm}</b></span><span>דיוק: <b>${acc}%</b></span>${this.hint ? `<span class="crs-type-hint">${esc(this.hint)}</span>` : ""}`;
            const next = this.text[this.pos];
            const hl = [keyName(next, lv.lang), ...(/[A-Z]/.test(next) ? ["Shift"] : [])];
            $(".crs-type-kb", runBody).innerHTML = FIG().keyboard ? FIG().keyboard({ hl, lang: lv.lang, fingers: true }) : "";
          },
          finish(wpm, acc) {
            const all = readStore().typing || {};
            const rec = all[this.level] || 0;
            if (wpm > rec) writeStore({ typing: { ...all, [this.level]: wpm } });
            $(".crs-type-play", runBody).innerHTML = `
              <div class="crs-end">
                <span class="crs-end-score">${wpm}</span>
                <h3 class="crs-end-title">מילים לדקה</h3>
                <p>דיוק: ${acc}%${wpm > rec && rec ? " · שיא חדש!" : rec ? ` · השיא שלכם: ${rec}` : ""}</p>
                <div class="crs-end-actions"><button type="button" class="btn btn-primary btn-candy font-cartoon" data-run="again">שוב</button>${
                  this.level < TYPING_LEVELS.length - 1 ? `<button type="button" class="btn btn-candy crs-btn-soft" data-run="level" data-level="${this.level + 1}">לשלב הבא</button>` : ""
                }</div>
              </div>`;
          },
          key(ch) {
            if (this.pos >= this.text.length) return;
            if (!this.started) this.started = Date.now();
            const want = this.text[this.pos];
            const lv = TYPING_LEVELS[this.level];
            this.hint = "";
            if (ch === want) {
              this.pos += 1;
              this.wrongAt = -1;
            } else {
              this.errors += 1;
              this.wrongAt = this.pos;
              if (lv.lang === "he" && /[a-z]/i.test(ch)) this.hint = "המקלדת באנגלית – Alt ועוד Shift";
              if (lv.lang === "en" && /[א-ת]/.test(ch)) this.hint = "המקלדת בעברית – Alt ועוד Shift";
            }
          },
        };
        runner.dataset.mode = "tool";
        openRunner(this.title);
        run.level = Math.min(TYPING_LEVELS.length - 1, Object.keys(best).length);
        run.start();
      },
    },

    // בודק הסיסמאות: how hard a password is to guess. Nothing leaves the page.
    password: {
      title: "בודק הסיסמאות",
      line: "כותבים סיסמה דמיונית ורואים כמה היא חזקה",
      open(course) {
        run = {
          tool: "password",
          course,
          stop() {},
          act() {},
        };
        runner.dataset.mode = "tool";
        openRunner(this.title);
        runBody.innerHTML = `
          <div class="crs-pass">
            <p class="crs-pass-note">אל תכתבו כאן סיסמה אמיתית! הבדיקה נעשית רק במחשב שלכם – שום דבר לא נשלח.</p>
            <input class="crs-pass-input" type="text" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Pizza+Yam=Kef!7" aria-label="סיסמה לבדיקה" />
            <div class="crs-pass-meter"></div>
            <ul class="crs-pass-checks"></ul>
            <p class="crs-pass-time"></p>
          </div>`;
        const input = $(".crs-pass-input", runBody);
        const paint = () => {
          const r = passwordStrength(input.value);
          const shown = input.value.length > 20 ? `${input.value.slice(0, 19)}…` : input.value;
          $(".crs-pass-meter", runBody).innerHTML = input.value && FIG().meter ? FIG().meter({ pass: shown, level: r.level }) : "";
          $(".crs-pass-checks", runBody).innerHTML = r.checks
            .map(([ok, text]) => `<li class="${ok ? "is-ok" : ""}">${ok ? UI.check : UI.close}<span>${esc(text)}</span></li>`)
            .join("");
          $(".crs-pass-time", runBody).innerHTML = input.value ? `כמה זמן ייקח למחשב לנחש: <b>${esc(r.time)}</b>` : "";
        };
        input.addEventListener("input", paint);
        paint();
        input.focus();
      },
    },

    // הרובוט והכוכב: build a program of steps (each can repeat) and run it.
    robot: {
      title: "הרובוט והכוכב",
      line: "בונים תוכנית – והרובוט זז לפיה עד הכוכב",
      open(course) {
        const solved = readStore().robot || [];
        run = robotGame(course, Math.min(ROBOT_LEVELS.length - 1, solved.length));
        runner.dataset.mode = "tool";
        openRunner(this.title);
        run.paint();
      },
    },
  };

  const COMMON = ["123456", "123456789", "12345678", "password", "qwerty", "111111", "abc123", "123123", "000000", "iloveyou", "admin", "1234", "12345", "qwerty123", "password1"];
  function passwordStrength(pw) {
    const checks = [
      [pw.length >= 12, "לפחות 12 תווים"],
      [/[a-z]/.test(pw) && /[A-Z]/.test(pw), "אותיות קטנות וגדולות"],
      [/\d/.test(pw), "מספר"],
      [/[^A-Za-z0-9]/.test(pw), "סימן, כמו ! או #"],
      [!!pw && !COMMON.includes(pw.toLowerCase()) && !/^(.)\1+$/.test(pw) && !/^(0123|1234|2345|abcd|qwer)/i.test(pw), "לא סיסמה נפוצה או רצף"],
    ];
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/\d/.test(pw)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
    let bits = pw.length * Math.log2(pool || 1);
    if (!checks[4][0]) bits = Math.min(bits, 10);
    // A computer that tries ten billion passwords a second.
    const seconds = Math.pow(2, bits) / 1e10 / 2;
    const time =
      seconds < 1 ? "פחות משנייה" : seconds < 3600 ? "כמה דקות" : seconds < 86400 * 30 ? "כמה ימים" : seconds < 86400 * 365 * 100 ? "כמה שנים" : seconds < 86400 * 365 * 1e6 ? "אלפי שנים" : "מיליוני שנים";
    const level = bits < 36 ? 0 : bits < 56 ? 1 : bits < 76 ? 2 : 3;
    return { checks, level: pw ? level : 0, time };
  }

  // The robot's levels: a size × size board, the robot (at, facing face),
  // the star, walls; max: how many blocks the program may have.
  const ROBOT_LEVELS = [
    { size: 4, at: [0, 3], face: "U", star: [0, 0], walls: [], max: 3, tip: "צעד קדימה – 3 פעמים" },
    { size: 4, at: [0, 3], face: "U", star: [3, 3], walls: [], max: 3, tip: "קודם פונים – ואז הולכים" },
    { size: 4, at: [0, 3], face: "U", star: [3, 0], walls: [], max: 3, tip: "בלוק אחד יכול לחזור כמה פעמים – לוחצים עליו בתוכנית" },
    { size: 5, at: [0, 4], face: "U", star: [4, 4], walls: [[1, 4], [2, 4], [3, 4]], max: 5, tip: "הקיר חוסם – עולים, עוברים ויורדים" },
    { size: 5, at: [0, 4], face: "R", star: [4, 0], walls: [[1, 3], [2, 2], [3, 1]], max: 8, tip: "קירות במדרגות – עוקפים אותם מסביב" },
    { size: 5, at: [2, 4], face: "U", star: [2, 2], walls: [[2, 3], [1, 2], [3, 2]], max: 9, tip: "הכוכב מוקף קירות – מוצאים את הפתח" },
  ];
  const DIRS = ["U", "R", "D", "L"];
  const MOVE = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
  const CMD = { step: "צעד קדימה", right: "פנה ימינה", left: "פנה שמאלה" };

  function robotGame(course, start) {
    const g = {
      tool: "robot",
      course,
      level: start,
      prog: [], // [{ cmd, times }]
      pos: null,
      face: "U",
      running: false,
      result: "",
      hl: -1,
      anim: null,
      stop() {
        clearTimeout(this.anim);
      },
      reset() {
        clearTimeout(this.anim);
        const L = ROBOT_LEVELS[this.level];
        this.pos = L.at.slice();
        this.face = L.face;
        this.running = false;
        this.result = "";
        this.hl = -1;
        this.trail = "";
      },
      act(e, act, el) {
        const L = ROBOT_LEVELS[this.level];
        if (this.running && act !== "stop") return;
        if (act === "add") {
          if (this.prog.length >= L.max) return toast(`בשלב הזה – עד ${L.max} בלוקים`);
          this.prog.push({ cmd: el.dataset.cmd, times: 1 });
          this.reset();
        } else if (act === "times") {
          const b = this.prog[+el.dataset.i];
          b.times = b.times >= 4 ? 1 : b.times + 1;
          this.reset();
        } else if (act === "del") {
          this.prog.splice(+el.dataset.i, 1);
          this.reset();
        } else if (act === "clear") {
          this.prog = [];
          this.reset();
        } else if (act === "go") {
          if (!this.prog.length) return toast("קודם בונים תוכנית");
          this.reset();
          this.running = true;
          this.play();
        } else if (act === "stop") {
          this.reset();
        } else if (act === "level") {
          this.level = +el.dataset.level;
          this.prog = [];
          this.reset();
        }
        this.paint();
      },
      play() {
        const L = ROBOT_LEVELS[this.level];
        const steps = [];
        this.prog.forEach((b, i) => {
          for (let t = 0; t < b.times; t++) steps.push([b.cmd, i]);
        });
        let k = 0;
        const tick = () => {
          if (k >= steps.length) {
            this.running = false;
            this.result = this.pos[0] === L.star[0] && this.pos[1] === L.star[1] ? "win" : "short";
            if (this.result === "win") {
              const solved = new Set(readStore().robot || []);
              solved.add(this.level);
              writeStore({ robot: [...solved] });
            }
            this.hl = -1;
            return this.paint();
          }
          const [cmd, i] = steps[k++];
          this.hl = i;
          if (cmd === "right") this.face = DIRS[(DIRS.indexOf(this.face) + 1) % 4];
          else if (cmd === "left") this.face = DIRS[(DIRS.indexOf(this.face) + 3) % 4];
          else {
            const [dx, dy] = MOVE[this.face];
            const nx = this.pos[0] + dx;
            const ny = this.pos[1] + dy;
            const off = nx < 0 || ny < 0 || nx >= L.size || ny >= L.size;
            const wall = L.walls.some(([wx, wy]) => wx === nx && wy === ny);
            if (off || wall) {
              this.running = false;
              this.result = off ? "off" : "wall";
              return this.paint();
            }
            this.pos = [nx, ny];
            this.trail += this.face;
          }
          this.paint();
          if (this.pos[0] === L.star[0] && this.pos[1] === L.star[1] && k >= steps.length) return (this.anim = setTimeout(tick, 380));
          this.anim = setTimeout(tick, 420);
        };
        this.anim = setTimeout(tick, 250);
      },
      paint() {
        const L = ROBOT_LEVELS[this.level];
        if (!this.pos) this.reset();
        const solved = new Set(readStore().robot || []);
        const board = FIG().robot
          ? FIG().robot({ size: L.size, at: this.pos, star: L.star, walls: L.walls, face: this.face, path: "" })
          : "";
        const msg = {
          win: ["is-right", "כל הכבוד! הרובוט הגיע לכוכב"],
          wall: ["is-wrong", "אוי! הרובוט נתקע בקיר – זה באג. מתקנים ומנסים שוב"],
          off: ["is-wrong", "אוי! הרובוט יצא מהלוח – מתקנים ומנסים שוב"],
          short: ["is-wrong", "הרובוט עצר – אבל לא על הכוכב"],
        }[this.result];
        runBody.innerHTML = `
          <div class="crs-robot">
            <div class="crs-type-levels">${ROBOT_LEVELS.map((_, i) => `<button type="button" class="crs-chip${i === this.level ? " is-on" : ""}${solved.has(i) ? " is-solved" : ""}" data-run="level" data-level="${i}" aria-label="שלב ${i + 1}"><span class="crs-chip-word">שלב </span>${i + 1}</button>`).join("")}</div>
            <p class="crs-robot-tip">${esc(L.tip)} · עד ${L.max} בלוקים</p>
            <div class="crs-robot-grid">
              <div class="crs-robot-board">${board}</div>
              <div class="crs-robot-code">
                <div class="crs-robot-palette">${Object.entries(CMD)
                  .map(([cmd, label]) => `<button type="button" class="crs-block crs-block--${cmd}" data-run="add" data-cmd="${cmd}">${esc(label)}</button>`)
                  .join("")}</div>
                <ol class="crs-robot-prog" aria-label="התוכנית">${
                  this.prog.length
                    ? this.prog
                        .map(
                          (b, i) => `<li class="${i === this.hl ? "is-now" : ""}">
                            <button type="button" class="crs-block crs-block--${b.cmd}" data-run="times" data-i="${i}" title="לחיצה – כמה פעמים">${b.times > 1 ? `<b>חזור ${b.times}:</b> ` : ""}${esc(CMD[b.cmd])}</button>
                            <button type="button" class="crs-block-del" data-run="del" data-i="${i}" aria-label="מחיקת הבלוק">${UI.close}</button>
                          </li>`
                        )
                        .join("")
                    : `<li class="crs-robot-empty">לוחצים על בלוק – והוא נכנס לתוכנית</li>`
                }</ol>
                <div class="crs-robot-actions">
                  ${
                    this.running
                      ? `<button type="button" class="btn btn-candy crs-btn-soft" data-run="stop">עצירה</button>`
                      : `<button type="button" class="btn btn-primary btn-candy font-cartoon" data-run="go">${UI.play}<span>הרצה</span></button>
                         <button type="button" class="btn btn-candy crs-btn-soft" data-run="clear">ניקוי</button>`
                  }
                  ${this.result === "win" && this.level < ROBOT_LEVELS.length - 1 ? `<button type="button" class="btn btn-candy crs-btn-soft" data-run="level" data-level="${this.level + 1}">לשלב הבא</button>` : ""}
                </div>
                ${msg ? `<p class="crs-q-feedback ${msg[0]}">${msg[0] === "is-right" ? UI.check : ""}<span>${esc(msg[1])}</span></p>` : ""}
              </div>
            </div>
          </div>`;
      },
    };
    g.reset();
    return g;
  }

  /* ── Start ── */
  route();
})();
