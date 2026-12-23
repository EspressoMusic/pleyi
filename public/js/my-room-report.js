/* My room — "דוח הכיתה" (user's ask, 2026-12-10): a sticker beside
   "היומן שלי" opens the class report in the room's dialog — the class at a
   glance (who practiced, the average, the practice time, the topics), the
   topics hardest first (a tap shows each student), the questions the class
   still gets wrong and the placement test's stages. The same data as
   /admin/students#class (GET /api/admin/students/class), which stays the
   full report with its buttons. my-room.js opens it (BOX_BODIES.report)
   and lends the sign-in (window.MyRoom). */

(function () {
  const TOPICS_SHOWN = 12;
  const MISTAKES_SHOWN = 5;

  const SVG = {
    down: '<path d="m6 9 6 6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
  };

  function svg(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[name]}</svg>`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const room = () => window.MyRoom;
  let dialog = null;
  let data = null;
  let loading = null;

  const root = () => dialog?.querySelector("#roomReport");

  /* ── Attendance ("נוכחות", user's ask 2026-12-23): the teacher taps who
     isn't there; every tap is saved (PUT /api/my-attendance/days/:day,
     lib/attendance.js). A day with a record was taken — "כולם כאן" saves
     one with nobody absent. The arrows go back day by day, Saturdays
     skipped. ── */

  let att = null; // { days: { "YYYY-MM-DD": { absent: [ids] } }, today }
  let attLoading = null;
  let attDay = "";
  const attDirty = new Set();
  let attTimer = null;
  let attSaving = false;
  const attBox = () => dialog?.querySelector("#rrAtt");

  function israelToday() {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" });
  }

  const dateOf = (day) => new Date(`${day}T12:00:00`);
  const dayKey = (d) => d.toLocaleDateString("en-CA");

  function stepDay(day, by) {
    const d = dateOf(day);
    do d.setDate(d.getDate() + by);
    while (d.getDay() === 6);
    return dayKey(d);
  }

  function dayLabel(day, today) {
    const locale = { en: "en-US", es: "es" }[window.PLEYI_LANG] || "he-IL";
    const date = dateOf(day).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "numeric" });
    if (day === today) return `היום · ${date}`;
    if (day === stepDay(today, -1)) return `אתמול · ${date}`;
    return date;
  }

  async function loadAttendance() {
    if (room()?.preview?.()) return { days: {}, today: israelToday() };
    const token = await room()?.token();
    if (!token) throw new Error("יש להתחבר מחדש");
    const res = await fetch("/api/my-attendance", { headers: { Authorization: `Bearer ${token}` } });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.ok === false || !json.attendance) throw new Error(json.error || "לא הצלחנו לטעון את הנוכחות");
    return json.attendance;
  }

  async function saveAttendance() {
    attTimer = null;
    if (attSaving || !attDirty.size) return;
    if (room()?.preview?.()) {
      attDirty.clear();
      return;
    }
    attSaving = true;
    const days = [...attDirty];
    attDirty.clear();
    try {
      const token = await room()?.token();
      if (!token) throw new Error("יש להתחבר מחדש");
      for (const day of days) {
        const res = await fetch(`/api/my-attendance/days/${day}`, {
          method: "PUT",
          keepalive: true,
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ absent: att.days[day]?.absent || [] }),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.ok === false) throw new Error(json.error || "הנוכחות לא נשמרה");
      }
    } catch (err) {
      days.forEach((d) => attDirty.add(d));
      room()?.toast?.(err.message || "הנוכחות לא נשמרה");
    } finally {
      attSaving = false;
      if (attDirty.size && !attTimer) attTimer = setTimeout(saveAttendance, 2000);
    }
  }

  function markDay(day, absent) {
    att.days[day] = { absent, at: new Date().toISOString() };
    attDirty.add(day);
    clearTimeout(attTimer);
    attTimer = setTimeout(saveAttendance, 500);
  }

  function attendanceInner(c) {
    if (!att) return `<p class="rr-note">טוענים את הנוכחות…</p>`;
    const today = att.today || israelToday();
    if (!attDay || attDay > today) attDay = today;
    const people = [...c.students].sort(byName);
    const ids = new Set(people.map((s) => s.id));
    const rec = att.days[attDay];
    const absent = new Set((rec?.absent || []).filter((id) => ids.has(id)));
    const here = people.length - absent.size;
    const list = people
      .map((s) => {
        const out = absent.has(s.id);
        return `
          <button type="button" class="rr-att-stu${out ? " is-absent" : ""}" data-att-id="${esc(s.id)}" aria-pressed="${out}">
            ${room()?.sticker?.(s, { tag: "span" }) || `<bdi>${esc(s.name)}</bdi>`}
            ${out ? `<span class="rr-att-tag">חסר</span>` : ""}
          </button>`;
      })
      .join("");

    // The month of the day shown: who was absent and how many days.
    const month = attDay.slice(0, 7);
    const monthDays = Object.entries(att.days).filter(([d]) => d.startsWith(month));
    const counts = new Map();
    monthDays.forEach(([, r]) => (r.absent || []).forEach((id) => ids.has(id) && counts.set(id, (counts.get(id) || 0) + 1)));
    const byId = new Map(people.map((s) => [s.id, s]));
    const monthRows = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || byName(byId.get(a[0]), byId.get(b[0])))
      .map(
        ([id, n]) => `
          <li class="rr-who">
            ${sticker(byId.get(id))}
            <span class="rr-pill rr-pill--low">${n === 1 ? "יום אחד" : `${n} ימים`}</span>
          </li>`
      )
      .join("");
    const monthHtml = !monthDays.length
      ? ""
      : monthRows
        ? `<div class="rr-group"><p class="rr-note">חיסורים בחודש הזה:</p><ul class="rr-who-list rr-att-month">${monthRows}</ul></div>`
        : `<p class="rr-note">אין חיסורים בחודש הזה.</p>`;

    return `
      <div class="rr-att-day">
        <button type="button" class="rr-att-arrow" data-att-step="-1" aria-label="יום קודם">${svg("right")}</button>
        <span class="rr-att-date">${esc(dayLabel(attDay, today))}</span>
        <button type="button" class="rr-att-arrow" data-att-step="1" aria-label="יום הבא"${attDay >= today ? " disabled" : ""}>${svg("left")}</button>
      </div>
      <p class="rr-note rr-empty">${!rec && attDay !== today ? "לא נלקחה נוכחות ביום הזה." : "לוחצים על מי שחסר."}</p>
      <div class="rr-att-list">${list}</div>
      <div class="rr-att-foot">
        <span class="rr-att-count">נוכחים <strong dir="ltr">${here}/${people.length}</strong></span>
        ${rec ? `<span class="rr-att-saved">${svg("check")}נשמר</span>` : `<button type="button" class="rr-att-all">כולם כאן</button>`}
      </div>
      ${monthHtml}`;
  }

  function renderAttendance() {
    const box = attBox();
    if (box && data) box.innerHTML = attendanceInner(data);
  }

  function bindAttendance(el) {
    el.addEventListener("click", (e) => {
      if (!att || !data) return;
      const step = e.target.closest("[data-att-step]");
      if (step && !step.disabled) {
        attDay = stepDay(attDay, Number(step.dataset.attStep));
        renderAttendance();
        return;
      }
      if (e.target.closest(".rr-att-all")) {
        markDay(attDay, []);
        renderAttendance();
        return;
      }
      const stu = e.target.closest("[data-att-id]");
      if (!stu) return;
      const id = stu.dataset.attId;
      const absent = new Set(att.days[attDay]?.absent || []);
      if (absent.has(id)) absent.delete(id);
      else absent.add(id);
      markDay(attDay, [...absent]);
      renderAttendance();
      attBox()?.querySelector(`[data-att-id="${CSS.escape(id)}"]`)?.focus();
    });
  }

  /* ── Words and numbers (as in admin-students.js) ── */

  function level(percent) {
    if (percent >= 90) return { cls: "good", label: "מצוין" };
    if (percent >= 70) return { cls: "ok", label: "טוב" };
    return { cls: "low", label: "לחזור על זה" };
  }

  function fmtDuration(sec) {
    const minutes = Math.round((sec || 0) / 60);
    if (!sec) return "0 דק'";
    if (minutes < 1) return "פחות מדקה";
    if (minutes < 60) return `${minutes} דק'`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} ש' ${rest} דק'` : `${hours} ש'`;
  }

  function studentsText(n) {
    return n === 1 ? "תלמיד אחד" : `${n} תלמידים`;
  }

  function byName(a, b) {
    return String(a.name || "").localeCompare(String(b.name || ""), "he");
  }

  function scorePill(percent) {
    const lv = level(percent);
    return `<span class="rr-pill rr-pill--${lv.cls}">${percent}% · ${lv.label}</span>`;
  }

  /* ── Loading ── */

  async function loadReport() {
    if (room()?.preview?.()) return previewReport();
    const token = await room()?.token();
    if (!token) throw new Error("יש להתחבר מחדש");
    const res = await fetch("/api/admin/students/class", { headers: { Authorization: `Bearer ${token}` } });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.ok === false || !json.class) throw new Error(json.error || "לא הצלחנו לטעון את דוח הכיתה");
    return json.class;
  }

  // The dev preview: the room's sample students, with made-up results.
  function previewReport() {
    const list = (room()?.students() || []).slice(0, 6);
    const ids = list.map((s) => s.id);
    const students = list.map((s, i) => ({
      id: s.id,
      name: s.name,
      practiced: i < 2,
      average: i < 2 ? [88, 64][i] : null,
      practiceSec: i < 2 ? [2400, 1300][i] : 0,
      mistakes: i < 2 ? 3 : 0,
      placement: i === 0 ? { stageId: "preview" } : null,
      placementStage: i === 0 ? { num: 2, title: "מילים ראשונות" } : null,
    }));
    const two = ids.slice(0, 2);
    return {
      totals: {
        students: students.length,
        practiced: students.filter((s) => s.practiced).length,
        practiceSec: 3700,
        average: students.length ? 76 : null,
      },
      students,
      topics: two.length
        ? [
            { id: "present-simple", title: "Present Simple", average: 58, students: two.map((id, i) => ({ id, average: [72, 44][i], exercises: 3 })) },
            { id: "colors", title: "צבעים", average: 81, students: two.map((id, i) => ({ id, average: [90, 72][i], exercises: 2 })) },
            { id: "numbers", title: "מספרים", average: 95, students: [{ id: two[0], average: 95, exercises: 4 }] },
          ]
        : [],
      mistakes: two.length
        ? [
            { topicId: "present-simple", topicTitle: "Present Simple", exerciseTitle: "בחירה", prompt: "He ___ to school every day.", answer: "goes", students: two, times: 3 },
            { topicId: "colors", topicTitle: "צבעים", exerciseTitle: "התאמה", prompt: "אדום", answer: "red", students: [two[0]], times: 1 },
          ]
        : [],
    };
  }

  /* ── Drawing ── */

  function summaryHtml(t, topics) {
    const avg = t.average == null ? null : level(t.average);
    const tile = (label, value, note) => `
      <div class="rr-tile">
        <span class="rr-tile-label">${esc(label)}</span>
        <span class="rr-tile-value">${value}</span>
        ${note ? `<span class="rr-tile-note">${esc(note)}</span>` : ""}
      </div>`;
    return `
      <div class="rr-tiles">
        ${tile("תרגלו", `<span dir="ltr">${t.practiced}/${t.students}</span>`, "תלמידים")}
        ${tile("ציון ממוצע", t.average == null ? "—" : `${t.average}%`, avg ? avg.label : "")}
        ${tile("זמן תרגול", esc(fmtDuration(t.practiceSec)), "כל הכיתה")}
        ${tile("נושאים", String(topics), "שתורגלו")}
      </div>`;
  }

  function sectionHead(title) {
    return `<h3 class="rr-head"><span class="room-key">${esc(title)}</span></h3>`;
  }

  // A student as a sticker (my-room.js, css/student-sticker.css), as
  // everywhere the teacher sees one (user's ask, 2026-12-10).
  function sticker(s) {
    return room()?.sticker?.(s) || `<bdi>${esc(s?.name || "")}</bdi>`;
  }

  function stickersHtml(list) {
    return `<span class="stu-stickers">${[...list].sort(byName).map(sticker).join("")}</span>`;
  }

  // A topic: its name and the class's average; a tap opens who practiced it.
  function topicHtml(topic, people) {
    const done = new Set(topic.students.map((s) => s.id));
    const rows = [...topic.students]
      .filter((s) => people.has(s.id))
      .sort((a, b) => a.average - b.average || byName(people.get(a.id), people.get(b.id)))
      .map(
        (s) => `
          <li class="rr-who">
            ${sticker(people.get(s.id))}
            ${scorePill(s.average)}
          </li>`
      )
      .join("");
    const notYet = [...people.values()].filter((s) => !done.has(s.id));
    return `
      <details class="rr-topic">
        <summary class="rr-topic-head">
          <span class="rr-topic-title">${esc(topic.title || topic.id)}</span>
          ${scorePill(topic.average)}
          <span class="rr-topic-arrow">${svg("down")}</span>
        </summary>
        <ul class="rr-who-list">${rows}</ul>
        ${notYet.length ? `<div class="rr-group"><p class="rr-note">עוד לא תרגלו:</p>${stickersHtml(notYet)}</div>` : ""}
      </details>`;
  }

  function topicsHtml(c, people) {
    if (!c.topics.length) {
      return `<p class="rr-note">עוד לא תרגלו.</p><p class="rr-note">כשהתלמידים יפתרו תרגילים, הנושאים יופיעו כאן.</p>`;
    }
    return `
      <p class="rr-note">הנושא הכי קשה לכיתה — ראשון.</p>
      <p class="rr-note">לחיצה על נושא מראה כל תלמיד.</p>
      <div class="rr-topics">${c.topics.slice(0, TOPICS_SHOWN).map((t) => topicHtml(t, people)).join("")}</div>`;
  }

  function mistakesHtml(c, people) {
    const list = c.mistakes.slice(0, MISTAKES_SHOWN);
    if (!list.length) return `<p class="rr-note">אין כרגע שאלות שהתלמידים טועים בהן.</p>`;
    return `
      <p class="rr-note">שאלות שהתלמידים עדיין טועים בהן.</p>
      <ul class="rr-mistakes">${list
        .map((m) => {
          const who = m.students.map((id) => people.get(id)).filter(Boolean);
          return `
          <li class="rr-mistake">
            ${m.prompt ? `<span class="rr-mistake-prompt" dir="auto">${esc(m.prompt)}</span>` : ""}
            <span class="rr-mistake-answer">תשובה נכונה: <strong dir="auto">${esc(m.answer)}</strong></span>
            <span class="rr-mistake-from">${esc(`${m.topicTitle || m.topicId} · ${m.exerciseTitle || ""}`)}</span>
            <span class="rr-mistake-from">${esc(`טועים בה ${studentsText(m.students.length)}:`)}</span>
            ${stickersHtml(who)}
          </li>`;
        })
        .join("")}</ul>`;
  }

  // The students by the stage the placement test said they start in.
  function placementHtml(c) {
    const byStage = new Map();
    c.students.forEach((s) => {
      const stage = s.placementStage;
      if (!stage) return;
      const row = byStage.get(stage.num) || { ...stage, students: [] };
      row.students.push(s);
      byStage.set(stage.num, row);
    });
    const waiting = c.students.filter((s) => !s.placementStage);
    const rows = [...byStage.values()]
      .sort((a, b) => a.num - b.num)
      .map(
        (row) => `
          <li class="rr-stage">
            <span class="rr-stage-title">שלב ${row.num} · ${esc(row.title)}</span>
            ${stickersHtml(row.students)}
          </li>`
      )
      .join("");
    return `
      <p class="rr-note">המבחן מוצא את השלב שבו כל תלמיד מתחיל.</p>
      ${rows ? `<ul class="rr-stages">${rows}</ul>` : `<p class="rr-note">אף תלמיד עוד לא עשה את המבחן.</p>`}
      ${rows && waiting.length ? `<div class="rr-group"><p class="rr-note">עוד לא עשו:</p>${stickersHtml(waiting)}</div>` : ""}`;
  }

  function render() {
    const el = root();
    if (!el || !data) return;
    const c = data;
    if (!c.totals.students) {
      el.innerHTML = `<p class="rr-note rr-empty">עוד אין תלמידים.</p><p class="rr-note rr-empty">מוסיפים תלמידים, והדוח יתמלא כשיתרגלו.</p>`;
      return;
    }
    const people = new Map(c.students.map((s) => [s.id, s]));
    el.innerHTML = `
      <div class="rr-section rr-att">${sectionHead("נוכחות")}<div id="rrAtt">${attendanceInner(c)}</div></div>
      ${summaryHtml(c.totals, c.topics.length)}
      <div class="rr-section">${sectionHead("נושאים")}${topicsHtml(c, people)}</div>
      <div class="rr-section">${sectionHead("טעויות נפוצות")}${mistakesHtml(c, people)}</div>
      <div class="rr-section">${sectionHead("מבחן מיון")}${placementHtml(c)}</div>
      <a class="rr-full" href="/admin/students#class">לדוח המלא</a>`;
  }

  window.RoomReport = {
    html: () => `<div class="rr" id="roomReport"><p class="rr-note rr-empty">טוענים את דוח הכיתה…</p></div>`,
    // The dialog opened on the report: what we have at once, then fresh data.
    bind(dlg) {
      dialog = dlg;
      // The site's background with its effects, as in the diary.
      const body = dlg.querySelector(".room-dlg-body");
      if (body && window.PleyiAmbient && !body.querySelector(":scope > .ambient-bg")) {
        body.prepend(window.PleyiAmbient.build());
      }
      const el = root();
      if (el) bindAttendance(el);
      attDay = "";
      if (data) render();
      attLoading ||= loadAttendance().finally(() => {
        attLoading = null;
      });
      attLoading.then(
        (fresh) => {
          // Taps not saved yet stay as the teacher left them.
          att = { ...fresh, days: { ...fresh.days, ...Object.fromEntries([...attDirty].map((d) => [d, att?.days[d]]).filter(([, r]) => r)) } };
          if (dialog?.open && dialog.dataset.box === "report") renderAttendance();
        },
        (err) => {
          const box = attBox();
          if (box && !att) box.innerHTML = `<p class="rr-note">${esc(err.message || "לא הצלחנו לטעון את הנוכחות")}</p>`;
        }
      );
      loading ||= loadReport().finally(() => {
        loading = null;
      });
      loading.then(
        (fresh) => {
          data = fresh;
          if (dialog?.open && dialog.dataset.box === "report") render();
        },
        (err) => {
          const el = root();
          if (el && !data) el.innerHTML = `<p class="rr-note rr-empty">${esc(err.message || "לא הצלחנו לטעון את דוח הכיתה")}</p>`;
        }
      );
    },
  };
})();
