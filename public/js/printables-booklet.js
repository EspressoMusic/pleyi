/* The reading booklet (/services/printables): "לקרוא באנגלית — מהבסיס", for
   teenagers (16–17) who read English weakly. From the letters and their
   sounds, through the spelling patterns and the common words, to reading a
   sentence and a text — without the tenses topics. 12 units, a cover with
   the contents and the answers at the end.

   Rule for every exercise: it can be solved from the page alone (the rule
   table, a translation or a word list is always given) — never "complete a
   word you may not know". Reading is checked with Hebrew sound spellings
   ("איך קוראים?"), writing with a choice of spellings ("איך כותבים?").

   Hebrew site only. Loads after printables-sheets.js and adds its item to
   window.PrintSheets; the pages use .pr-sheet (printables.css) and
   printables-booklet.css. */

(function () {
  const data = window.PrintSheets;
  if (!data || (window.PLEYI_LANG || "he") !== "he") return;

  // --- Helpers ---
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const enHtml = (h) => `<bdi class="bk-en" dir="ltr">${h}</bdi>`;
  const en = (s) => enHtml(esc(s));
  const mark = (w) => enHtml(esc(w).replace(/\[([^\]]+)\]/g, '<b class="bk-hl">$1</b>'));
  const he = (s) => `<bdi class="bk-he" dir="rtl">${esc(s)}</bdi>`;
  const gapWord = (w) => enHtml(esc(w).replace(/_+/g, (m) => `<span class="bk-gap" style="width:${(0.5 + 0.55 * m.length).toFixed(2)}em"></span>`));

  const grid = (cols, items, cls = "") => `<div class="bk-grid ${cls}" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${items.join("")}</div>`;
  const lgrid = (cols, items, cls = "") => `<div class="bk-grid ${cls}" dir="ltr" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${items.join("")}</div>`;
  const box = (html, cls = "") => `<div class="bk-box ${cls}">${html}</div>`;
  const lines = (list) => list.map((l) => `<p>${l}</p>`).join("");
  const bank = (words, label = "מחסן מילים") => `<div class="bk-bank"><span class="bk-bank-l">${label}:</span><span class="bk-bank-ws" dir="ltr">${words.map((w) => `<span class="bk-en">${esc(w)}</span>`).join("")}</span></div>`;
  const opts = (list) => `<span class="bk-opts" dir="ltr">${list.map((o) => `<span class="bk-opt bk-en">${esc(o)}</span>`).join("")}</span>`;
  const optsHe = (list) => `<span class="bk-opts bk-opts--he">${list.map((o) => `<span class="bk-opt bk-he">${esc(o)}</span>`).join("")}</span>`;
  const writeLine = () => '<span class="bk-line"></span>';
  const num = (i) => `<span class="bk-num">${i + 1}.</span>`;
  const table = (head, rows, cls = "") => `<table class="bk-table ${cls}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  // An example: English word, how it is read, and what it means.
  const xw = (w, say, mean) => `<span class="bk-xw">${mark(w)}${say ? `<span class="bk-xw-say">${he(say)}</span>` : ""}${mean ? `<small>${esc(mean)}</small>` : ""}</span>`;

  // Exercise rows.
  const readItem = (w, o) => `<div class="bk-item"><span class="bk-item-w bk-en">${esc(w)}</span>${optsHe(o)}</div>`;
  const spellItem = (say, o) => `<div class="bk-item"><span class="bk-item-w bk-item-w--he">${he(say)}</span>${opts(o)}</div>`;
  const writeItem = (w) => `<div class="bk-item"><span class="bk-item-w bk-en">${esc(w)}</span>${writeLine()}</div>`;

  // Answers: an English list (left to right), numbered items, or loose items.
  const aEn = (list) => en(list.join(", "));
  const aNum = (list, isHe = false) => list.map((x, i) => `<span class="bk-a" dir="${isHe ? "rtl" : "ltr"}">${i + 1}. ${isHe ? esc(x) : `<span class="bk-en">${esc(x)}</span>`}</span>`).join("");
  const aItems = (list, dir = "rtl") => list.map((x) => `<span class="bk-a" dir="${dir}">${x}</span>`).join("");
  const pairAns = (items, answers) => aItems(items.map((w, i) => `${en(w)} = ${he(answers[i])}`));

  // --- Pages, exercises and answers ---
  const UNITS = [
    { t: "האלף־בית", e: "A a  B b  C c" },
    { t: "הצלילים של העיצורים", e: "b = ב   s = ס" },
    { t: "תנועות קצרות", e: "cat  bed  sit" },
    { t: "שתי אותיות — צליל אחד", e: "sh  ch  th" },
    { t: "עיצורים צמודים", e: "stop  black  hand" },
    { t: `${en("e")} בסוף המילה`, e: "cake  time  home" },
    { t: "צירופי תנועות", e: "ee  ai  oa  ar" },
    { t: "המילים הנפוצות", e: "the  and  because" },
    { t: "בונים משפט", e: "a / an   is / are" },
    { t: "מילות שאלה", e: "What? Where? Why?" },
    { t: "קוראים ומתרגמים משפט", e: "My brother has a car." },
    { t: "קוראים טקסט", e: "3 texts" },
  ];

  let pageNo = 1; // the cover is page 1
  let unitNo = 0;
  let exNo = 0;
  const starts = [];
  const answers = [];

  function unit(n) {
    unitNo = n;
    exNo = 0;
  }

  function page(title, sub, body, { cls = "" } = {}) {
    pageNo += 1;
    const u = UNITS[unitNo - 1];
    if (u && !starts[unitNo - 1]) starts[unitNo - 1] = pageNo;
    const tag = u ? `<span class="bk-tag">יחידה ${unitNo} · ${u.t}</span>` : "";
    return `<div class="pr-sheet bk-sheet ${cls}">
      <div class="pr-sh-head bk-head"><div class="pr-sh-titles">${tag}<div class="pr-sh-title">${title}</div>${sub ? `<div class="pr-sh-sub">${sub}</div>` : ""}</div></div>
      <div class="pr-sh-body bk-body">${body}</div>
      <div class="pr-sh-foot bk-foot">${pageNo} · pleyschool.com</div></div>`;
  }

  function ex(instr, inner, answer, label = "") {
    exNo += 1;
    if (answer) answers.push({ unit: unitNo, n: exNo, a: answer, label });
    return `<div class="bk-ex"><div class="bk-ex-head"><span class="bk-ex-n">תרגיל ${exNo}</span><span class="bk-ex-i">${instr}</span></div>${inner}</div>`;
  }

  const learn = (label, inner) => `<div class="bk-ex">${label ? `<div class="bk-ex-head"><span class="bk-ex-n bk-ex-n--learn">${label}</span></div>` : ""}${inner}</div>`;

  // ===== Unit 1: the alphabet =====
  const NAMES = [["A", "אֵיי"], ["B", "בִּי"], ["C", "סִי"], ["D", "דִי"], ["E", "אִי"], ["F", "אֶף"], ["G", "גִ'י"], ["H", "אֵייץ'"], ["I", "אַיי"],
    ["J", "גֵ'יי"], ["K", "קֵיי"], ["L", "אֶל"], ["M", "אֶם"], ["N", "אֶן"], ["O", "אוֹ"], ["P", "פִּי"], ["Q", "קְיוּ"], ["R", "אָר"],
    ["S", "אֶס"], ["T", "טִי"], ["U", "יוּ"], ["V", "וִי"], ["W", "דַאבֶּל־יוּ"], ["X", "אֶקְס"], ["Y", "וַואי"], ["Z", "זֶד"]];
  const nameOf = Object.fromEntries(NAMES);

  function unit1() {
    unit(1);
    const cells = NAMES.map(([L, n]) => `<div class="bk-abc"><span class="bk-abc-l bk-en">${L} ${L.toLowerCase()}</span>${he(n)}</div>`);
    const p1 = page("האלף־בית האנגלי", "26 אותיות. לכל אות יש אות גדולה, אות קטנה ושם. את השם צריך כדי לאיית.",
      `<div class="bk-abc-grid" dir="ltr">${cells.join("")}</div>`
      + grid(2, [
        box(`<div class="bk-box-h">מתי כותבים אות גדולה?</div>${lines(["בתחילת משפט.", `בשמות של אנשים ומקומות: ${en("Daniel, Israel")}.`, `במילה ${en("I")} (אני) — תמיד.`])}`),
        box(`<div class="bk-box-h">אותיות שקל להתבלבל ביניהן</div>${lines([`${en("b – d – p – q")}`, `${en("m – n")} · ${en("u – v – w")}`, `${en("i – l – j")}`])}`),
      ])
      + box(lines(["כותבים משמאל לימין.", `תנועות: האותיות ${en("A E I O U")}. כל השאר — עיצורים.`]), "bk-box--center"));

    const lower = ["BOOK", "PHONE", "SCHOOL", "MUSIC", "TABLE", "YES"];
    const abc = [["dog", "apple", "music", "car", "bag"], ["table", "phone", "red", "school", "fish"]];
    const spell = ["dog", "bus", "map", "yes"];
    const alike = ["b", "d", "p", "q", "m", "n", "u", "w"];
    const p2 = page("תרגול: האלף־בית", "",
      ex("כתבו את המילה באותיות קטנות.", grid(3, lower.map((w) => writeItem(w))), aEn(lower.map((w) => w.toLowerCase())))
      + ex("סדרו את המילים לפי סדר ה־ABC (כמו במילון).", abc.map((g) => `<div class="bk-item" dir="ltr"><span class="bk-row-words">${g.map((w) => `<span class="bk-en">${w}</span>`).join("")}</span>${writeLine()}</div>`).join(""),
        aItems(abc.map((g) => en([...g].sort().join(", "))), "ltr"))
      + ex("איך מאייתים? כתבו בעברית את שמות האותיות.", grid(2, spell.map((w) => `<div class="bk-item"><span class="bk-item-w bk-en">${w}</span><span class="bk-eq">=</span>${writeLine()}</div>`)),
        aItems(spell.map((w) => `${en(w)} = ${he(w.toUpperCase().split("").map((L) => nameOf[L]).join("־"))}`)))
      + ex("אותיות דומות: כתבו את שם האות בעברית.", grid(4, alike.map((L) => `<div class="bk-item"><span class="bk-item-w bk-en">${L}</span>${writeLine()}</div>`)),
        pairAns(alike, alike.map((L) => nameOf[L.toUpperCase()]))));
    return [p1, p2];
  }

  // ===== Unit 2: consonant sounds =====
  const CONS = [
    ["B", "ב", "bus", "אוטובוס"], ["C", "ק / ס", "cat · city", "חתול · עיר"], ["D", "ד", "dog", "כלב"], ["F", "פ (f)", "fish", "דג"],
    ["G", "ג / ג'", "game · gym", "משחק · חדר כושר"], ["H", "ה", "hot", "חם"], ["J", "ג'", "job", "עבודה"], ["K", "ק", "kid", "ילד"],
    ["L", "ל", "lamp", "מנורה"], ["M", "מ", "map", "מפה"], ["N", "נ", "net", "רשת"], ["P", "פּ", "pen", "עט"],
    ["Q", "קוו (qu)", "quick", "מהיר"], ["R", "ר", "red", "אדום"], ["S", "ס", "sun", "שמש"], ["T", "ט", "ten", "עשר"],
    ["V", "ו", "van", "טנדר"], ["W", "וו", "win", "לנצח"], ["X", "קס", "box", "קופסה"], ["Y", "י", "yes", "כן"], ["Z", "ז", "zoo", "גן חיות"],
  ];

  function unit2() {
    unit(2);
    const row = ([L, s, w, m]) => [`<span class="bk-big bk-en">${L} ${L.toLowerCase()}</span>`, `<b class="bk-he">${esc(s)}</b>`, en(w), esc(m)];
    const head = ["אות", "צליל", "דוגמה", "פירוש"];
    const p1 = page("הצלילים של העיצורים", "כל עיצור אומר צליל. בטבלה: הצליל בעברית, ומילה לדוגמה.",
      grid(2, [table(head, CONS.slice(0, 11).map(row), "bk-table--cons"), table(head, CONS.slice(11).map(row), "bk-table--cons")], "bk-grid--top")
      + box(`<div class="bk-box-h">כללים חשובים</div>${lines([
        `${en("C")} לפני ${en("e, i, y")} נשמעת <b>ס</b>: ${en("city, nice")}. בכל מקום אחר — <b>ק</b>: ${en("cat, cup")}.`,
        `${en("G")} לפני ${en("e, i, y")} נשמעת לפעמים <b>ג'</b>: ${en("gym, page")}. בכל מקום אחר — <b>ג</b>: ${en("game, big")}.`,
        `${en("F")} היא פ רכה (כמו ף). ${en("P")} היא פּ חזקה.`,
        `${en("A E I O U")} הן תנועות — ביחידה הבאה.`,
      ])}`));

    const first = ["map", "sun", "dog", "red", "fun", "lip", "ten", "win", "yes", "van", "job", "kid"];
    const firstAns = ["מ", "ס", "ד", "ר", "פ", "ל", "ט", "וו", "י", "ו", "ג'", "ק"];
    const cWords = ["cat", "city", "cup", "nice", "cent", "cold", "face", "cut"];
    const cAns = ["ק", "ס", "ק", "ס", "ס", "ק", "ס", "ק"];
    const sWords = ["sun", "city", "cat", "six", "cent", "zoo", "cup", "sit"];
    const p2 = page("תרגול: הצלילים של העיצורים", "לא צריך להכיר את המילים — רק את הצלילים מהטבלה.",
      ex("באיזה צליל מתחילה המילה? כתבו את האות בעברית.", grid(6, first.map((w) => `<div class="bk-item bk-item--col"><span class="bk-item-w bk-en">${w}</span><span class="bk-box-in"></span></div>`)), pairAns(first, firstAns))
      + ex(`איך נשמעת ה־${en("C")}? הקיפו ק או ס.`, grid(4, cWords.map((w) => `<div class="bk-item"><span class="bk-item-w bk-en">${w}</span>${optsHe(["ק", "ס"])}</div>`)), pairAns(cWords, cAns))
      + ex("הקיפו את כל המילים שמתחילות בצליל ס.", `<div class="bk-row-words bk-row-words--big" dir="ltr">${sWords.map((w) => `<span class="bk-en">${w}</span>`).join("")}</div>`, aEn(["sun", "city", "six", "cent", "sit"])));
    return [p1, p2];
  }

  // ===== Unit 3: short vowels =====
  function unit3() {
    unit(3);
    const VOW = [
      ["a", "אֶ", [["c[a]t", "קֶט", "חתול"], ["m[a]p", "מֶפּ", "מפה"], ["b[a]g", "בֶּג", "תיק"]]],
      ["e", "אֶ", [["b[e]d", "בֶּד", "מיטה"], ["t[e]n", "טֶן", "עשר"], ["r[e]d", "רֶד", "אדום"]]],
      ["i", "אִ", [["s[i]t", "סִט", "לשבת"], ["b[i]g", "בִּג", "גדול"], ["s[i]x", "סִקְס", "שש"]]],
      ["o", "אוֹ", [["h[o]t", "הוֹט", "חם"], ["j[o]b", "ג'וֹבּ", "עבודה"], ["b[o]x", "בּוֹקְס", "קופסה"]]],
      ["u", "אַ", [["s[u]n", "סַן", "שמש"], ["b[u]s", "בַּס", "אוטובוס"], ["c[u]p", "קַפּ", "כוס"]]],
    ];
    const tiles = (list, isEn) => `<span class="bk-tiles" dir="${isEn ? "ltr" : "rtl"}">${list.map((t) => `<span class="bk-tile ${isEn ? "bk-en" : "bk-he"}">${esc(t)}</span>`).join('<span class="bk-plus">+</span>')}</span>`;
    const p1 = page(`תנועות קצרות: ${en("a e i o u")}`, "במילה קצרה עם תנועה אחת בין עיצורים — התנועה קצרה.",
      table(["תנועה", "צליל", "דוגמאות"], VOW.map(([v, s, list]) => [`<span class="bk-big bk-en bk-hl">${v}</span>`, `<b class="bk-he bk-say">${s}</b>`, list.map(([w, say, m]) => xw(w, say, m)).join("")]), "bk-table--vow")
      + box(lines([`${en("a")} ו־${en("e")} נשמעות כמעט אותו דבר (אֶ). ב־${en("a")} פותחים את הפה יותר.`]))
      + learn("איך קוראים מילה חדשה? מפרקים לצלילים, ומחברים:", `<div class="bk-blend">${tiles(["s", "i", "t"], true)}<span class="bk-plus">=</span><span class="bk-big bk-en">sit</span><span class="bk-blend-arrow">&larr;</span>${tiles(["ס", "אִ", "ט"], false)}<span class="bk-plus">=</span><b class="bk-he bk-big">סִט</b></div>`));

    const read = [["hat", ["הֶט", "הוֹט", "הִט"]], ["pen", ["פִּן", "פֶּן", "פַּן"]], ["big", ["בּוֹג", "בִּג", "בַּג"]], ["top", ["טִפּ", "טַפּ", "טוֹפּ"]],
      ["cup", ["קַפּ", "קִפּ", "קוֹפּ"]], ["red", ["רִד", "רוֹד", "רֶד"]], ["fun", ["פִן", "פַן", "פוֹן"]], ["lip", ["לִפּ", "לַפּ", "לוֹפּ"]]];
    const readAns = ["הֶט", "פֶּן", "בִּג", "טוֹפּ", "קַפּ", "רֶד", "פַן", "לִפּ"];
    const write = ["bad", "ten", "mix", "hop", "but", "hand"];
    const writeAns = ["בֶּד", "טֶן", "מִקְס", "הוֹפּ", "בַּט", "הֶנְד"];
    const spell = [["הוֹט", ["hit", "hot", "hut"], "hot"], ["סִט", ["sit", "sat", "sun"], "sit"], ["קַפּ", ["cap", "cop", "cup"], "cup"], ["רֶד", ["red", "rid", "rod"], "red"], ["לוֹג", ["leg", "log", "lag"], "log"], ["בַּס", ["bus", "bit", "box"], "bus"]];
    const p2 = page("תרגול: תנועות קצרות", "",
      ex("איך קוראים? הקיפו את הצליל הנכון.", grid(2, read.map(([w, o]) => readItem(w, o))), pairAns(read.map(([w]) => w), readAns))
      + ex("כתבו בעברית איך קוראים את המילה.", grid(3, write.map(writeItem)), pairAns(write, writeAns))
      + ex("איך כותבים? הקיפו את המילה שנשמעת כך.", grid(2, spell.map(([s, o]) => spellItem(s, o))), aItems(spell.map(([s, , a]) => `${he(s)} = ${en(a)}`))));
    return [p1, p2];
  }

  // ===== Unit 4: two letters, one sound =====
  function unit4() {
    unit(4);
    const DIG = [
      ["sh", "ש", [["[sh]ip", "שִׁפּ", "ספינה"], ["[sh]op", "שׁוֹפּ", "חנות"], ["fi[sh]", "פִישׁ", "דג"]]],
      ["ch", "צ'", [["[ch]ip", "צִ'פּ", "שבב"], ["mu[ch]", "מַצ'", "הרבה"], ["lun[ch]", "לַנְצ'", "ארוחת צהריים"]]],
      ["th", "ת'", [["[th]is", "תִ'ס", "זה"], ["[th]in", "תִ'ן", "רזה"], ["wi[th]", "וִות'", "עם"]]],
      ["wh", "וו", [["[wh]at", "ווֹט", "מה"], ["[wh]en", "וֶן", "מתי"], ["[wh]ich", "וִיץ'", "איזה"]]],
      ["ck", "ק", [["ba[ck]", "בֶּק", "גב, אחורה"], ["du[ck]", "דַק", "ברווז"], ["si[ck]", "סִק", "חולה"]]],
      ["ng", "נג", [["si[ng]", "סִינְג", "לשיר"], ["lo[ng]", "לוֹנְג", "ארוך"], ["ki[ng]", "קִינְג", "מלך"]]],
      ["ph", "פ", [["[ph]one", "פוֹן", "טלפון"], ["[ph]oto", "פוֹטוֹ", "תמונה"], ["gra[ph]", "גְרֶף", "גרף"]]],
    ];
    const p1 = page("שתי אותיות — צליל אחד", "כשהאותיות האלה באות יחד, קוראים אותן כמו אות אחת.",
      table(["אותיות", "צליל", "דוגמאות"], DIG.map(([d, s, list]) => [`<span class="bk-big bk-en bk-hl">${d}</span>`, `<b class="bk-he bk-say">${s}</b>`, list.map(([w, say, m]) => xw(w, say, m)).join("")]), "bk-table--vow")
      + box(lines([`${en("th")}: שמים את קצה הלשון בין השיניים ונושפים. בעברית אין צליל כזה, לכן כותבים ת'.`, `${en("ck")} בא רק באמצע או בסוף מילה — אף פעם לא בהתחלה.`])));

    const find = [["fish", "sh", "ש"], ["chat", "ch", "צ'"], ["math", "th", "ת'"], ["back", "ck", "ק"], ["ring", "ng", "נג"], ["when", "wh", "וו"], ["shop", "sh", "ש"], ["phone", "ph", "פ"]];
    const read = [["ship", ["סִפּ", "שִׁפּ", "צִ'פּ"]], ["chin", ["שִׁן", "קִן", "צִ'ן"]], ["thin", ["טִן", "תִ'ן", "סִן"]], ["duck", ["דַק", "דַצ'", "דַשׁ"]], ["sing", ["סִין", "סִיג", "סִינְג"]], ["much", ["מַק", "מַצ'", "מַשׁ"]]];
    const readAns = ["שִׁפּ", "צִ'ן", "תִ'ן", "דַק", "סִינְג", "מַצ'"];
    const sortWords = ["shop", "chin", "thin", "fish", "much", "bath", "ship", "chip", "math"];
    const col = (h) => `<div class="bk-sort-col"><div class="bk-sort-h bk-en">${h}</div>${writeLine()}${writeLine()}${writeLine()}</div>`;
    const p2 = page("תרגול: שתי אותיות — צליל אחד", "",
      ex("מצאו בכל מילה את שתי האותיות. כתבו אותן ואת הצליל בעברית.", grid(4, find.map(([w]) => `<div class="bk-item bk-item--col"><span class="bk-item-w bk-en">${w}</span><span class="bk-fill2"><span>אותיות:</span>${writeLine()}</span><span class="bk-fill2"><span>צליל:</span>${writeLine()}</span></div>`)),
        aItems(find.map(([w, d, s]) => `${en(w)}: ${en(d)} = ${he(s)}`)))
      + ex("איך קוראים? הקיפו את הצליל הנכון.", grid(2, read.map(([w, o]) => readItem(w, o))), pairAns(read.map(([w]) => w), readAns))
      + ex("כתבו כל מילה בעמודה הנכונה.", `<div class="bk-row-words" dir="ltr">${sortWords.map((w) => `<span class="bk-en">${w}</span>`).join("")}</div><div class="bk-sort" dir="ltr">${col("sh")}${col("ch")}${col("th")}</div>`,
        aItems(["sh: shop, fish, ship", "ch: chin, much, chip", "th: thin, bath, math"].map((x) => en(x)), "ltr")));
    return [p1, p2];
  }

  // ===== Unit 5: consonant blends =====
  function unit5() {
    unit(5);
    const GROUPS = [
      ["בתחילת המילה, עם s", [["st", "[st]op", "סְטוֹפּ", "לעצור"], ["sp", "[sp]ot", "סְפּוֹט", "נקודה"], ["sw", "[sw]im", "סְוִם", "לשחות"], ["sn", "[sn]ack", "סְנֶק", "חטיף"], ["sk", "[sk]ip", "סְקִפּ", "לדלג"], ["sm", "[sm]ell", "סְמֶל", "ריח"]]],
      ["בתחילת המילה, עם l", [["bl", "[bl]ack", "בְּלֶק", "שחור"], ["cl", "[cl]ass", "קְלֶס", "כיתה"], ["fl", "[fl]ag", "פְלֶג", "דגל"], ["pl", "[pl]an", "פְּלֶן", "תוכנית"], ["sl", "[sl]im", "סְלִם", "רזה"], ["gl", "[gl]ass", "גְלֶס", "כוס זכוכית"]]],
      ["בתחילת המילה, עם r", [["br", "[br]ing", "בְּרִינְג", "להביא"], ["cr", "[cr]ash", "קְרֶשׁ", "התרסקות"], ["dr", "[dr]ink", "דְרִינְק", "לשתות"], ["fr", "[fr]om", "פְרוֹם", "מ־"], ["gr", "[gr]ass", "גְרֶס", "דשא"], ["tr", "[tr]ip", "טְרִפּ", "טיול"]]],
      ["בסוף המילה", [["nd", "ha[nd]", "הֶנְד", "יד"], ["nt", "te[nt]", "טֶנְט", "אוהל"], ["mp", "ju[mp]", "ג'ַמְפּ", "לקפוץ"], ["st", "fa[st]", "פֶסְט", "מהר"], ["nk", "pi[nk]", "פִּינְק", "ורוד"], ["lt", "be[lt]", "בֶּלְט", "חגורה"]]],
    ];
    const p1 = page("עיצורים צמודים", "שני עיצורים צמודים — שומעים את שניהם, מהר, אחד אחרי השני.",
      box(`<div class="bk-blend"><span class="bk-big bk-en">s + t = <b class="bk-hl">st</b></span><span class="bk-blend-arrow">&larr;</span><span class="bk-big bk-en">stop</span><b class="bk-he bk-big">סְטוֹפּ</b><small>(לא "סוֹפּ" ולא "טוֹפּ")</small></div>`, "bk-box--center")
      + GROUPS.map(([label, items]) => learn(label, lgrid(6, items.map(([b, w, say, m]) => `<div class="bk-card"><span class="bk-card-tag bk-en">${b}</span><span class="bk-card-w">${mark(w)}</span>${he(say)}<small>${esc(m)}</small></div>`)))).join(""));

    const under = ["stop", "flag", "grass", "swim", "hand", "fast", "plan", "belt", "trip", "jump"];
    const underAns = ["st", "fl", "gr", "sw", "nd", "st", "pl", "lt", "tr", "mp"];
    const read = [["stop", ["סוֹפּ", "סְטוֹפּ", "טוֹפּ"]], ["black", ["בֶּק", "לֶק", "בְּלֶק"]], ["frog", ["פְרוֹג", "פוֹג", "רוֹג"]], ["trip", ["טִפּ", "טְרִפּ", "רִפּ"]], ["hand", ["הֶד", "הֶן", "הֶנְד"]], ["fast", ["פֶסְט", "פֶס", "פֶט"]]];
    const readAns = ["סְטוֹפּ", "בְּלֶק", "פְרוֹג", "טְרִפּ", "הֶנְד", "פֶסְט"];
    const write = ["plan", "drum", "spin", "list", "snack", "lamp"];
    const writeAns = ["פְּלֶן", "דְרַם", "סְפִּן", "לִסְט", "סְנֶק", "לֶמְפּ"];
    const p2 = page("תרגול: עיצורים צמודים", "",
      ex("סמנו בקו את שני העיצורים הצמודים בכל מילה.", `<div class="bk-row-words bk-row-words--big" dir="ltr">${under.map((w) => `<span class="bk-en">${w}</span>`).join("")}</div>`, aItems(under.map((w, i) => `${en(w)}: ${en(underAns[i])}`)))
      + ex("איך קוראים? הקיפו את הצליל הנכון.", grid(2, read.map(([w, o]) => readItem(w, o))), pairAns(read.map(([w]) => w), readAns))
      + ex("כתבו בעברית איך קוראים את המילה.", grid(3, write.map(writeItem)), pairAns(write, writeAns)));
    return [p1, p2];
  }

  // ===== Unit 6: the silent e =====
  function unit6() {
    unit(6);
    const silent = (w) => enHtml(`${esc(w.slice(0, -1))}<span class="bk-silent">e</span>`);
    const LONG = [
      ["a_e", "אֵיי", [["cake", "קֵייק", "עוגה"], ["name", "נֵיים", "שם"], ["game", "גֵיים", "משחק"]]],
      ["i_e", "אַיי", [["bike", "בַּייק", "אופניים"], ["time", "טַיים", "זמן"], ["like", "לַייק", "לאהוב"]]],
      ["o_e", "אוֹ", [["home", "הוֹם", "בית"], ["phone", "פוֹן", "טלפון"], ["note", "נוֹט", "פתק"]]],
      ["u_e", "יוּ", [["cute", "קְיוּט", "חמוד"], ["use", "יוּז", "להשתמש"], ["huge", "הְיוּג'", "ענק"]]],
    ];
    const PAIRS = [["cap", "קֶפּ", "cape", "קֵייפּ"], ["pin", "פִּן", "pine", "פַּיין"], ["kit", "קִט", "kite", "קַייט"], ["plan", "פְּלֶן", "plane", "פְּלֵיין"], ["cut", "קַט", "cute", "קְיוּט"], ["us", "אַס", "use", "יוּז"]];
    const p1 = page(`${en("e")} בסוף המילה`, `${en("e")} בסוף המילה לא נשמעת — אבל היא משנה את התנועה שלפניה.`,
      box(`<div class="bk-box-h">הכלל</div>${lines([`תנועה + עיצור + ${en("e")} בסוף ← התנועה ארוכה, ואומרת את השם שלה (כמו באלף־בית).`, `ה־${en("e")} עצמה שקטה — לא קוראים אותה.`])}`)
      + table(["תבנית", "צליל", "דוגמאות"], LONG.map(([p, s, list]) => [`<span class="bk-big bk-en bk-hl">${p}</span>`, `<b class="bk-he bk-say">${s}</b>`, list.map(([w, say, m]) => `<span class="bk-xw">${silent(w)}<span class="bk-xw-say">${he(say)}</span><small>${esc(m)}</small></span>`).join("")]), "bk-table--vow")
      + learn(`בלי ${en("e")} — קצרה. עם ${en("e")} — ארוכה:`, lgrid(3, PAIRS.map(([a, sa, b, sb]) => `<div class="bk-pairw" dir="ltr"><span class="bk-pw"><span class="bk-en">${a}</span>${he(sa)}</span><span class="bk-arrow">&rarr;</span><span class="bk-pw">${silent(b)}${he(sb)}</span></div>`))));

    const sl = ["cap", "cape", "bit", "bite", "plan", "plane", "cut", "cute", "hop", "hope", "tap", "tape"];
    const read = [["bike", ["בִּק", "בַּייק", "בֶּק"]], ["game", ["גֶם", "גַם", "גֵיים"]], ["time", ["טַיים", "טִם", "טֶם"]], ["cute", ["קַט", "קְיוּט", "קִט"]], ["name", ["נֵיים", "נֶם", "נַם"]], ["ride", ["רִד", "רֵד", "רַייד"]]];
    const readAns = ["בַּייק", "גֵיים", "טַיים", "קְיוּט", "נֵיים", "רַייד"];
    const spell = [["לַייק", ["lik", "like", "lake"], "like"], ["נֵיים", ["nam", "nime", "name"], "name"], ["יוּז", ["use", "us", "ose"], "use"], ["פַייב", ["five", "fiv", "fave"], "five"], ["גֵייט", ["get", "gate", "gite"], "gate"], ["נַיין", ["nin", "none", "nine"], "nine"]];
    const p2 = page(`תרגול: ${en("e")} בסוף המילה`, "",
      ex("התנועה קצרה או ארוכה? הקיפו.", grid(3, sl.map((w) => `<div class="bk-item"><span class="bk-item-w bk-en">${w}</span>${optsHe(["קצרה", "ארוכה"])}</div>`)),
        aItems(sl.map((w) => `${en(w)} – ${w.endsWith("e") ? "ארוכה" : "קצרה"}`)))
      + ex("איך קוראים? הקיפו את הצליל הנכון.", grid(2, read.map(([w, o]) => readItem(w, o))), pairAns(read.map(([w]) => w), readAns))
      + ex("איך כותבים? הקיפו את המילה שנשמעת כך.", grid(2, spell.map(([s, o]) => spellItem(s, o))), aItems(spell.map(([s, , a]) => `${he(s)} = ${en(a)}`))));
    return [p1, p2];
  }

  // ===== Unit 7: vowel teams and r =====
  function unit7() {
    unit(7);
    const TEAMS = [
      ["ee", "אִי", [["s[ee]", "סִי", "לראות"], ["tr[ee]", "טְרִי", "עץ"], ["gr[ee]n", "גְרִין", "ירוק"]]],
      ["ea", "אִי", [["[ea]t", "אִיט", "לאכול"], ["s[ea]", "סִי", "ים"], ["t[ea]m", "טִים", "קבוצה"]]],
      ["ai / ay", "אֵיי", [["r[ai]n", "רֵיין", "גשם"], ["w[ai]t", "וֵייט", "לחכות"], ["d[ay]", "דֵיי", "יום"], ["pl[ay]", "פְּלֵיי", "לשחק"]]],
      ["oa / ow", "אוֹ", [["b[oa]t", "בּוֹט", "סירה"], ["r[oa]d", "רוֹד", "כביש"], ["sl[ow]", "סְלוֹ", "לאט"], ["sh[ow]", "שׁוֹ", "מופע"]]],
      ["oo", "אוּ", [["f[oo]d", "פוּד", "אוכל"], ["r[oo]m", "רוּם", "חדר"], ["b[oo]k", "בּוּק", "ספר"], ["l[oo]k", "לוּק", "להסתכל"]]],
      ["ou / ow", "אָאוּ", [["[ou]t", "אָאוּט", "בחוץ"], ["h[ou]se", "הָאוּס", "בית"], ["n[ow]", "נָאוּ", "עכשיו"], ["t[ow]n", "טָאוּן", "עיירה"]]],
      ["ar", "אָר", [["c[ar]", "קָאר", "מכונית"], ["p[ar]k", "פָּארְק", "פארק"], ["h[ar]d", "הָארְד", "קשה"]]],
      ["or", "אוֹר", [["f[or]", "פוֹר", "בשביל"], ["sh[or]t", "שׁוֹרְט", "קצר"], ["sp[or]t", "סְפּוֹרְט", "ספורט"]]],
      ["er / ir / ur", "אֶר", [["f[ir]st", "פֶרְסְט", "ראשון"], ["t[ur]n", "טֶרְן", "תור, לפנות"], ["bett[er]", "בֶּטֶר", "טוב יותר"]]],
      ["y", "אַיי / אִי", [["m[y]", "מַיי", "שלי"], ["wh[y]", "וַואי", "למה"], ["happ[y]", "הֶפִּי", "שמח"], ["ver[y]", "וֶרִי", "מאוד"]]],
    ];
    const p1 = page("צירופי תנועות", "שתי תנועות ביחד, או תנועה עם r — צליל חדש. בדרך כלל הראשונה אומרת את השם שלה.",
      table(["צירוף", "צליל", "דוגמאות"], TEAMS.map(([t, s, list]) => [`<span class="bk-big bk-en bk-hl">${t}</span>${t === "y" ? "<small>בסוף מילה</small>" : ""}`, `<b class="bk-he bk-say">${s}</b>`, list.map(([w, say, m]) => xw(w, say, m)).join("")]), "bk-table--vow bk-table--dense")
      + box(lines([`${en("ow")} — שני צלילים: ${en("slow")} (אוֹ), ${en("now")} (אָאוּ). ${en("oo")} — ארוכה (${en("food")}) או קצרה (${en("book")}).`, `${en("y")} בסוף מילה קצרה = אַיי (${en("my")}). בסוף מילה ארוכה = אִי (${en("happy")}). לא בטוחים? בודקים במילון.`])));

    const read = [["rain", ["רַן", "רֵיין", "רִין"]], ["team", ["טִים", "טֶם", "טֵיים"]], ["road", ["רֶד", "רוּד", "רוֹד"]], ["room", ["רוֹם", "רוּם", "רַם"]],
      ["park", ["פֶּק", "פּוֹרְק", "פָּארְק"]], ["short", ["שׁוֹרְט", "שׁוֹט", "שֶׁרְט"]], ["house", ["הוֹס", "הָאוּס", "הוּס"]], ["day", ["דוֹ", "דִי", "דֵיי"]]];
    const readAns = ["רֵיין", "טִים", "רוֹד", "רוּם", "פָּארְק", "שׁוֹרְט", "הָאוּס", "דֵיי"];
    const sortWords = ["see", "day", "road", "team", "wait", "slow", "green", "play", "coat"];
    const col = (h, s) => `<div class="bk-sort-col"><div class="bk-sort-h">${he(s)} <small class="bk-en">${h}</small></div>${writeLine()}${writeLine()}${writeLine()}</div>`;
    const spell = [["בּוֹט", ["bat", "boat", "beat"], "boat"], ["גְרִין", ["green", "grain", "grown"], "green"], ["קָאר", ["cat", "cow", "car"], "car"], ["טְרֵיין", ["train", "turn", "tray"], "train"], ["פֶרְסְט", ["fast", "first", "fist"], "first"], ["מוּן", ["man", "moon", "main"], "moon"]];
    const p2 = page("תרגול: צירופי תנועות", "",
      ex("איך קוראים? הקיפו את הצליל הנכון.", grid(2, read.map(([w, o]) => readItem(w, o))), pairAns(read.map(([w]) => w), readAns))
      + ex("כתבו כל מילה בעמודה של הצליל שלה.", `<div class="bk-row-words" dir="ltr">${sortWords.map((w) => `<span class="bk-en">${w}</span>`).join("")}</div><div class="bk-sort">${col("ee / ea", "אִי")}${col("ai / ay", "אֵיי")}${col("oa / ow", "אוֹ")}</div>`,
        aItems([`אִי: ${en("see, team, green")}`, `אֵיי: ${en("day, wait, play")}`, `אוֹ: ${en("road, slow, coat")}`]))
      + ex("איך כותבים? הקיפו את המילה שנשמעת כך.", grid(2, spell.map(([s, o]) => spellItem(s, o))), aItems(spell.map(([s, , a]) => `${he(s)} = ${en(a)}`))));
    return [p1, p2];
  }

  // ===== Unit 8: the common words =====
  const COMMON = [
    ["the", "ה' הידיעה"], ["a", "(אחד, לא מיודע)"], ["an", "(כמו a, לפני תנועה)"], ["I", "אני"], ["you", "אתה, את, אתם"], ["he", "הוא"],
    ["she", "היא"], ["it", "זה (חפץ, חיה)"], ["we", "אנחנו"], ["they", "הם, הן"], ["my", "שלי"], ["your", "שלך, שלכם"],
    ["his", "שלו"], ["our", "שלנו"], ["their", "שלהם"], ["this", "זה, זאת"], ["that", "ההוא, ש־"], ["these", "אלה"],
    ["here", "כאן"], ["there", "שם"], ["and", "וְ־, וגם"], ["but", "אבל"], ["or", "או"], ["because", "כי, בגלל ש־"],
    ["so", "אז, לכן"], ["in", "בתוך, ב־"], ["on", "על"], ["at", "ב־ (מקום, שעה)"], ["to", "אל, ל־"], ["from", "מ־"],
    ["with", "עם"], ["for", "בשביל"], ["of", "של"], ["about", "על (נושא)"], ["not", "לא"], ["no", "לא, אין"],
    ["yes", "כן"], ["very", "מאוד"], ["all", "כל, כולם"], ["some", "כמה, קצת"], ["many", "הרבה"], ["more", "יותר"],
    ["is / are / am", "(מילת חיבור — יחידה 9)"], ["can", "יכול"], ["have", "יש ל־"], ["has", "יש לו, יש לה"], ["want", "רוצה"], ["need", "צריך"],
    ["like", "אוהב, כמו"], ["go", "הולך, נוסע"], ["get", "מקבל"], ["make", "עושה, מכין"], ["know", "יודע"], ["think", "חושב"],
  ];
  const commonOf = Object.fromEntries(COMMON);

  function unit8() {
    unit(8);
    const p1 = page("המילים הנפוצות", "המילים האלה מופיעות כמעט בכל משפט. מי שמכיר אותן — מבין חצי טקסט.",
      `<div class="bk-sight" dir="ltr">${COMMON.map(([w, m]) => `<div class="bk-sight-c"><span class="bk-sight-w bk-en">${esc(w)}</span><span class="bk-sight-he" dir="rtl">${esc(m)}</span></div>`).join("")}</div>`
      + box(lines(["כדאי לחזור על הרשימה כמה פעמים, עד שמזהים כל מילה מיד.", "בתרגול — מותר (וצריך) לחזור לעמוד הזה ולחפש."]), "bk-box--center"));

    const look = ["because", "from", "their", "need", "these", "about", "but", "know", "some", "with"];
    const fill = [["אני צריך את הטלפון שלי.", "I _____ my phone.", "need"], ["הוא מחיפה.", "He is _____ Haifa.", "from"], ["אנחנו הולכים עם דני.", "We go _____ Danny.", "with"], ["זה לא קשה.", "It is _____ hard.", "not"],
      ["אני אוהב פיצה, אבל לא סלט.", "I like pizza, _____ not salad.", "but"], ["הספר על השולחן.", "The book is _____ the table.", "on"], ["יש לו מכונית חדשה.", "He _____ a new car.", "has"], ["אני נשאר בבית כי אני חולה.", "I stay home _____ I am sick.", "because"]];
    const pick = [["הוא", ["he", "she", "we"], "he"], ["שלהם", ["they", "their", "there"], "their"], ["שם", ["their", "these", "there"], "there"], ["אלה", ["this", "these", "that"], "these"], ["שלנו", ["our", "your", "are"], "our"], ["יודע", ["can", "need", "know"], "know"]];
    const p2 = page("תרגול: המילים הנפוצות", "חפשו את המילים ברשימה בעמוד הקודם.",
      ex("כתבו את הפירוש בעברית.", grid(5, look.map((w) => `<div class="bk-item bk-item--col"><span class="bk-item-w bk-en">${w}</span>${writeLine()}</div>`)), pairAns(look, look.map((w) => commonOf[w])))
      + ex("השלימו לפי התרגום. בחרו מהמחסן.", bank(["need", "from", "with", "not", "but", "on", "has", "because"]) + grid(2, fill.map(([h, e], i) => `<div class="bk-fill"><div class="bk-fill-he">${num(i)}${esc(h)}</div><div class="bk-fill-en">${gapWord(e)}</div></div>`)),
        aNum(fill.map(([, , a]) => a)))
      + ex("הקיפו את המילה באנגלית.", grid(2, pick.map(([h, o]) => `<div class="bk-item"><span class="bk-item-w bk-item-w--he">${esc(h)}</span>${opts(o)}</div>`)), aItems(pick.map(([h, , a]) => `${esc(h)} = ${en(a)}`))));
    return [p1, p2];
  }

  // ===== Unit 9: building a sentence =====
  function unit9() {
    unit(9);
    const mini = (title, body) => `<div class="bk-mini"><div class="bk-mini-h">${title}</div>${body}</div>`;
    const ex2 = (e, h) => `<div class="bk-ex2"><span class="bk-en" dir="ltr">${esc(e)}</span><span class="bk-ex2-he">${h}</span></div>`;
    const rule = (rows) => `<div class="bk-rule" dir="ltr">${rows.map(([a, b]) => `<span><span class="bk-en">${a}</span> &rarr; <b class="bk-en">${b}</b></span>`).join("")}</div>`;
    const p1 = page("בונים משפט", "המילים הקטנות שמחזיקות את המשפט — והבדלים חשובים מהעברית.",
      grid(2, [
        mini(`${en("am / is / are")} — אין בעברית, חובה באנגלית`, ex2("I am 16.", "אני בן 16.") + ex2("He is tired.", "הוא עייף.") + ex2("They are at school.", "הם בבית הספר.")
          + rule([["I", "am"], ["he / she / it", "is"], ["we / you / they", "are"]]) + `<div class="bk-mini-note">אדם אחד (${en("Daniel")}) ← ${en("is")} · רבים (${en("the phones")}) ← ${en("are")}</div>`),
        mini(`${en("a / an")} — אחד, לא מיודע`, ex2("a car, a phone", `לפני עיצור ← ${en("a")}`) + ex2("an apple, an idea", `לפני תנועה (${en("a e i o u")}) ← ${en("an")}`) + `<div class="bk-mini-note">${en("the")} = ה' הידיעה (${en("the car")} = המכונית)</div>`),
        mini(`רבים: מוסיפים ${en("s")}`, ex2("one car → two cars", "מכונית אחת, שתי מכוניות") + ex2("one bus → two buses", `אחרי ${en("s, x, sh, ch")} מוסיפים ${en("es")}`)),
        mini("התואר לפני השם", ex2("a red car", "מכונית אדומה") + ex2("my new phone", "הטלפון החדש שלי") + `<div class="bk-mini-note">בעברית — הפוך: קודם השם, אחר כך התואר.</div>`),
        mini(`יש = ${en("there is / there are")}`, ex2("There is a park near my house.", "יש פארק ליד הבית שלי.") + ex2("There are two shops.", "יש שתי חנויות.")),
        mini(`לא = ${en("not")}`, ex2("He is not here.", "הוא לא כאן.") + ex2("I can't swim.", "אני לא יכול לשחות.") + `<div class="bk-mini-note">קיצורים: ${en("isn't = is not")} · ${en("can't = can not")}</div>`),
      ], "bk-grid--mini"));

    const aan = [["car", "a"], ["apple", "an"], ["egg", "an"], ["phone", "a"], ["idea", "an"], ["book", "a"], ["orange", "an"], ["job", "a"]];
    const be = [["I ___ 17.", "am"], ["My brother ___ in the army.", "is"], ["We ___ friends.", "are"], ["The phones ___ new.", "are"], ["Daniel ___ tired.", "is"], ["You ___ late.", "are"], ["It ___ cold today.", "is"], ["They ___ at home.", "are"]];
    const plural = [["car", "two", "cars"], ["bus", "three", "buses"], ["box", "two", "boxes"], ["friend", "five", "friends"], ["class", "two", "classes"], ["game", "four", "games"]];
    const order = [["בית גדול", "big · house", "a big house"], ["טלפון חדש", "new · phone", "a new phone"], ["מכונית אדומה", "red · car", "a red car"], ["חבר טוב", "good · friend", "a good friend"]];
    const p2 = page("תרגול: בונים משפט", "",
      ex(`כתבו ${en("a")} או ${en("an")}.`, lgrid(4, aan.map(([w]) => `<div class="bk-item">${gapWord(`__ ${w}`)}</div>`)), aEn(aan.map(([w, a]) => `${a} ${w}`)))
      + ex(`השלימו ${en("am")}, ${en("is")} או ${en("are")}.`, lgrid(2, be.map(([s], i) => `<div class="bk-item">${num(i)}${gapWord(s.replace("___", "_____"))}</div>`)), aNum(be.map(([, a]) => a)))
      + ex("כתבו ברבים.", lgrid(2, plural.map(([w, n]) => `<div class="bk-item"><span class="bk-en">one ${w} → ${n}</span>${writeLine()}</div>`)), aEn(plural.map(([, , a]) => a)))
      + ex("תרגמו לאנגלית. התואר בא לפני השם!", grid(2, order.map(([h, words]) => `<div class="bk-item"><span class="bk-item-w bk-item-w--he">${esc(h)}</span><small class="bk-en">(${esc(words)})</small>${writeLine()}</div>`)), aItems(order.map(([h, , a]) => `${esc(h)} = ${en(a)}`))));
    return [p1, p2];
  }

  // ===== Unit 10: question words =====
  function unit10() {
    unit(10);
    const QW = [["What", "מה", "דבר"], ["Who", "מי", "אדם"], ["Where", "איפה", "מקום"], ["When", "מתי", "זמן"], ["Why", "למה", "סיבה (because)"], ["How", "איך", "דרך"],
      ["How many", "כמה (ספירה)", "מספר"], ["How much", "כמה (כסף, כמות)", "מחיר, כמות"], ["How old", "בן כמה", "גיל"], ["Which", "איזה", "בחירה"], ["What time", "באיזו שעה", "שעה"], ["Is / Can / Do...?", "האם...?", "Yes / No"]];
    const fill = [["___ is your name?", "My name is Omer.", "What"], ["___ do you live?", "In Haifa.", "Where"], ["___ old are you?", "I am 16.", "How"], ["___ is the test?", "On Sunday.", "When"],
      ["___ is he?", "He is my brother.", "Who"], ["___ are you tired?", "Because I work at night.", "Why"], ["___ many friends do you have?", "Five.", "How"], ["___ time is the bus?", "At 7:30.", "What"]];
    const types = [["Where is the party?", "מקום"], ["When is the game?", "זמן"], ["Who is your teacher?", "אדם"], ["How many players?", "מספר"], ["Why is he late?", "סיבה"], ["How much is the ticket?", "מחיר"]];
    const p1 = page("מילות שאלה", "מילת השאלה אומרת מה לחפש בטקסט. זה המפתח לשאלות הבנה.",
      table(["מילת שאלה", "פירוש", "התשובה תהיה..."], QW.map(([q, m, a]) => [`<span class="bk-mid bk-en">${esc(q)}</span>`, `<b>${esc(m)}</b>`, esc(a)]), "bk-table--q")
      + grid(2, [
        box(`<div class="bk-box-h">שאלה עם מילת שאלה</div><div class="bk-en bk-qex" dir="ltr"><b class="bk-hl">Where</b> is Omer?</div>התשובה — מקום: ${en("at the beach")}`),
        box(`<div class="bk-box-h">שאלת כן / לא</div><div class="bk-en bk-qex" dir="ltr"><b class="bk-hl">Is</b> Omer at home?</div>התשובה: ${en("Yes")} או ${en("No")}`),
      ]));
    const body = ex("איזו מילת שאלה חסרה? הסתכלו על התשובה.", bank(["What", "Where", "When", "Who", "Why", "How"]) + lgrid(1, fill.map(([q, a], i) => `<div class="bk-qa">${num(i)}<span>${gapWord(q.replace("___", "_____"))}<small class="bk-en"> — ${esc(a)}</small></span></div>`)),
        aNum(fill.map(([, , a]) => a)))
      + ex("מה צריך לחפש בתשובה? כתבו: מקום, זמן, אדם, מספר, סיבה או מחיר.", grid(2, types.map(([q], i) => `<div class="bk-item"><span class="bk-en" dir="ltr">${num(i)}${esc(q)}</span>${writeLine()}</div>`)),
        aNum(types.map(([, t]) => t), true));
    return [p1, page("תרגול: מילות שאלה", "היעזרו בטבלה בעמוד הקודם.", body)];
  }

  // ===== Unit 11: reading and translating a sentence =====
  function unit11() {
    unit(11);
    const steps = ["מוצאים מי עושה (הנושא).", `מוצאים מה הוא עושה (הפועל, או ${en("is / are")}).`, "מתרגמים מילה אחרי מילה, בעזרת רשימת מילים.", "מסדרים לעברית טובה — הסדר באנגלית שונה!"];
    const words = ["My", "big", "brother", "has", "a", "new", "car."];
    const meanings = ["שלי", "גדול", "אח", "יש לו", "(אחת)", "חדשה", "מכונית"];
    const demo = `<div class="bk-wbw" dir="ltr">${words.map((w, i) => `<span class="bk-wbw-c"><span class="bk-en">${w}</span><small dir="rtl">${meanings[i]}</small></span>`).join("")}</div><p class="bk-say">לאח הגדול שלי יש מכונית חדשה.</p>`;
    const p1 = page("קוראים ומתרגמים משפט", "משפט באנגלית מתחיל באות גדולה ונגמר בנקודה. כך מבינים אותו:",
      box(`<ol class="bk-steps">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`)
      + learn("דוגמה: מילה אחרי מילה, ואז עברית טובה", box(demo, "bk-box--center"))
      + learn("שלושה הבדלים שחשוב לזכור", grid(3, [
        box(`<div class="bk-box-h">התואר קודם</div>${en("a new car")}<br>מכונית חדשה`, "bk-box--center"),
        box(`<div class="bk-box-h">"שלי" קודם</div>${en("my brother")}<br>האח שלי`, "bk-box--center"),
        box(`<div class="bk-box-h">תמיד יש פועל</div>${en("He is tired.")}<br>הוא עייף.`, "bk-box--center"),
      ], "bk-grid--top")));

    const gloss = [["brother", "אח"], ["new", "חדש"], ["car", "מכונית"], ["work", "עובד"], ["shop", "חנות"], ["near", "ליד"], ["school", "בית ספר"], ["tired", "עייף"], ["today", "היום"], ["phone", "טלפון"], ["old", "ישן"], ["play", "משחקים"], ["football", "כדורגל"], ["every", "כל"], ["Friday", "יום שישי"], ["friends", "חברים"], ["park", "פארק"]];
    const sents = [["My brother has a new car.", "לאח שלי יש מכונית חדשה."], ["I work in a shop near the school.", "אני עובד בחנות ליד בית הספר."], ["He is very tired today.", "הוא מאוד עייף היום."], ["My phone is old.", "הטלפון שלי ישן."], ["We play football every Friday.", "אנחנו משחקים כדורגל כל יום שישי."], ["Daniel and his friends are at the park.", "דניאל והחברים שלו בפארק."]];
    const order = [["is · My · big · brother", "אחי גדול.", "My brother is big."], ["a · have · I · phone · new", "יש לי טלפון חדש.", "I have a new phone."], ["at · is · He · school", "הוא בבית הספר.", "He is at school."], ["play · We · football · can", "אנחנו יכולים לשחק כדורגל.", "We can play football."]];
    const p2 = page("תרגול: קוראים ומתרגמים משפט", "",
      learn("רשימת מילים", `<div class="bk-words">${gloss.map(([e, h]) => `<span class="bk-chip"><b class="bk-en">${e}</b> ${h}</span>`).join("")}</div>`)
      + ex(`תרגמו לעברית. (מילים כמו ${en("has, a, is, very, his, at")} — ביחידה 8.)`, `<div class="bk-trans">${sents.map(([s], i) => `<div class="bk-trans-i"><span class="bk-en" dir="ltr">${num(i)}${esc(s)}</span>${writeLine()}</div>`).join("")}</div>`,
        aNum(sents.map(([, h]) => h), true))
      + ex("סדרו את המילים למשפט באנגלית. התרגום עוזר.", `<div class="bk-trans">${order.map(([w, h], i) => `<div class="bk-trans-i"><span class="bk-order-src">${num(i)}<span class="bk-en" dir="ltr">${esc(w)}</span><small>(${esc(h)})</small></span>${writeLine()}</div>`).join("")}</div>`,
        aNum(order.map(([, , a]) => a))));
    return [p1, p2];
  }

  // ===== Unit 12: reading a text =====
  const TEXTS = [
    {
      title: "My Phone",
      words: [["lives", "גר"], ["family", "משפחה"], ["fast", "מהיר"], ["uses", "משתמש"], ["maps", "מפות"], ["morning", "בוקר"], ["takes the bus", "נוסע באוטובוס"], ["listens to", "מקשיב ל־"], ["bag", "תיק"], ["class", "שיעור"], ["after", "אחרי"]],
      text: ["Daniel is 16. He lives in Haifa with his family.", "Daniel has a new phone. It is black and very fast. He uses his phone for music, games and maps.", "Every morning, Daniel takes the bus to school. On the bus, he listens to music.", "At school, the phone is in his bag, because the teacher says: “No phones in class!”", "After school, Daniel plays games with his friends."],
      mc: [["How old is Daniel?", ["15", "16", "17"], 1], ["Where does Daniel live?", ["in Haifa", "in a park", "at school"], 0], ["What color is the phone?", ["white", "red", "black"], 2], ["Where is the phone in class?", ["on the table", "in his bag", "at home"], 1]],
      tf: [["Daniel's phone is slow.", false], ["Daniel goes to school by bus.", true], ["Daniel listens to music on the bus.", true]],
      he: ["למה הטלפון בתיק בזמן השיעור?", "כי המורה אומר: אין טלפונים בשיעור."],
    },
    {
      title: "A Summer Job",
      words: [["summer", "קיץ"], ["works", "עובד"], ["beach", "חוף"], ["week", "שבוע"], ["evening", "ערב"], ["makes", "מכין"], ["cleans", "מנקה"], ["hard", "קשה"], ["nice", "נחמדים"], ["gets", "מקבל"], ["an hour", "לשעה"], ["buy", "לקנות"], ["cheap", "זול"], ["a lot of", "הרבה"], ["money", "כסף"]],
      text: ["Omer is 17. In the summer, he works in a pizza shop near the beach.", "He works five days a week, from 4 to 10 in the evening. Omer makes pizza and cleans the tables.", "The work is hard, but the people are nice. Omer gets 40 shekels an hour.", "Why does he work? Omer wants to buy a car.", "“A car is not cheap,” he says, “so I need a lot of money!”"],
      mc: [["Where is the pizza shop?", ["near the school", "near the beach", "in the park"], 1], ["How many days a week does Omer work?", ["four", "five", "seven"], 1], ["What does Omer want to buy?", ["a phone", "a pizza", "a car"], 2], ["How much does Omer get an hour?", ["40 shekels", "10 shekels", "17 shekels"], 0]],
      tf: [["Omer works in the morning.", false], ["The people at work are nice.", true], ["A car is cheap.", false]],
      he: ["למה עומר עובד בקיץ?", "כי הוא רוצה לקנות מכונית, והוא צריך הרבה כסף."],
    },
    {
      title: "The Big Game",
      words: [["player", "שחקן"], ["strong", "חזק"], ["score a goal", "להבקיע שער"], ["normal", "רגיל"], ["against", "נגד"], ["team", "קבוצה"], ["scared", "מפוחדים"], ["half time", "מחצית"], ["the score", "התוצאה"], ["second half", "המחצית השנייה"], ["wins", "מנצחת"], ["together", "ביחד"]],
      text: ["Every Friday, Yoni and his friends play football in the park near their school.", "Yoni is a good player. He is fast and strong, and he likes to score goals.", "Today is not a normal Friday. There is a big game against a team from Tel Aviv. The other team is very good, and Yoni's team is a little scared.", "At half time, the score is 1–2. In the second half, Yoni scores two goals!", "At the end, Yoni's team wins 3–2. The boys are very happy, and they go to eat pizza together."],
      mc: [["When do Yoni and his friends play?", ["every Friday", "every Sunday", "every day"], 0], ["Where is the other team from?", ["Haifa", "Tel Aviv", "Eilat"], 1], ["How many goals does Yoni score?", ["one", "two", "three"], 1], ["What is the score at the end?", ["1–2", "2–2", "3–2"], 2]],
      tf: [["Yoni is slow.", false], ["The other team is very good.", true], ["At half time, the score is 2–1.", false]],
      he: ["מה הנערים עושים אחרי המשחק?", "הולכים לאכול פיצה ביחד."],
    },
  ];

  function unit12() {
    unit(12);
    const steps = ["קוראים את הכותרת: על מה הטקסט?", "קוראים את השאלות לפני הטקסט — יודעים מה לחפש.", "קוראים את כל הטקסט פעם אחת, גם בלי להבין כל מילה.", "מילה לא מוכרת? בודקים ברשימת המילים או במילון. לא כל מילה חשובה!", "בכל שאלה מוצאים מילת שאלה ומילת מפתח, ומחפשים את מילת המפתח בטקסט.", "עונים לפי מה שכתוב בטקסט — לא לפי מה שאנחנו חושבים."];
    const demoText = `<div class="bk-story bk-story--demo" dir="ltr"><p>Omer works in a <mark>shop</mark>. The <mark>shop</mark> is <u>near the beach</u>. He works on Friday.</p></div>`;
    const demoQ = `<div class="bk-demo-q"><span class="bk-en bk-demo-qq" dir="ltr"><mark class="bk-mark-q">Where</mark> is the <mark>shop</mark>?</span><span>מילת שאלה: ${en("Where")} ← מחפשים <b>מקום</b>.</span><span>מילת מפתח: ${en("shop")} ← מוצאים אותה בטקסט.</span><span>התשובה: ${en("near the beach")} (ליד החוף).</span></div>`;
    const intro = page("איך קוראים טקסט ועונים על שאלות", "שש פעולות — בכל טקסט, באותו סדר.",
      box(`<ol class="bk-steps">${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`)
      + learn("דוגמה", demoText + demoQ));
    const textPages = TEXTS.map((t, ti) => {
      exNo = 0;
      const label = `טקסט ${ti + 1} · `;
      const words = `<div class="bk-words"><span class="bk-words-l">מילים:</span>${t.words.map(([e, h]) => `<span class="bk-chip"><b class="bk-en">${esc(e)}</b> ${h}</span>`).join("")}</div>`;
      const story = `<div class="bk-story" dir="ltr">${t.text.map((p) => `<p>${esc(p)}</p>`).join("")}</div>`;
      const mc = ex("הקיפו את התשובה הנכונה.", `<div class="bk-qs" dir="ltr">${t.mc.map(([q, o], i) => `<div class="bk-q"><span class="bk-q-t bk-en">${num(i)}${esc(q)}</span>${opts(o)}</div>`).join("")}</div>`, aNum(t.mc.map(([, o, k]) => o[k])), label);
      const tf = ex("נכון או לא נכון? הקיפו.", `<div class="bk-qs" dir="ltr">${t.tf.map(([s], i) => `<div class="bk-q"><span class="bk-q-t bk-en">${num(i)}${esc(s)}</span><span class="bk-tf-o"><span>נכון</span><span>לא נכון</span></span></div>`).join("")}</div>`,
        aNum(t.tf.map(([, ok]) => (ok ? "נכון" : "לא נכון")), true), label);
      const heQ = ex(`ענו בעברית: ${esc(t.he[0])}`, `<div class="bk-write">${writeLine()}</div>`, esc(t.he[1]), label);
      return page(`טקסט ${ti + 1}: ${en(t.title)}`, "", words + story + mc + tf + heQ, { cls: "bk-sheet--story" });
    });
    return [intro, ...textPages];
  }

  // ===== The answers =====
  function answerPages() {
    unitNo = 0;
    const byUnit = UNITS.map((u, i) => {
      const list = answers.filter((a) => a.unit === i + 1);
      if (!list.length) return "";
      const rows = list.map((a) => `<li><b>${a.label}תרגיל ${a.n}:</b> ${a.a}</li>`).join("");
      return `<div class="bk-ans-st"><div class="bk-ans-h">יחידה ${i + 1} · ${u.t}</div><ul>${rows}</ul></div>`;
    });
    const half = 7;
    return [
      page("תשובות", "בודקים, ומתקנים בצבע אחר — כדי לראות מה עוד צריך לחזק.", `<div class="bk-ans">${byUnit.slice(0, half).join("")}</div>`, { cls: "bk-sheet--ans" }),
      page("תשובות — המשך", "", `<div class="bk-ans">${byUnit.slice(half).join("")}</div>`, { cls: "bk-sheet--ans" }),
    ];
  }

  // ===== The cover (built last, so it knows where each unit starts) =====
  function cover() {
    const toc = UNITS.map((u, i) => `<li><span class="bk-toc-n">${i + 1}</span><span class="bk-toc-t">${u.t}</span><span class="bk-toc-e bk-en">${esc(u.e)}</span><span class="bk-toc-p">עמוד ${starts[i]}</span><span class="bk-check"></span></li>`).join("");
    const letters = "Aa Bb Cc Dd Ee Ff Gg".split(" ");
    return `<div class="pr-sheet bk-sheet bk-cover">
      <div class="bk-cover-top">
        <div class="bk-cover-kicker">חוברת עבודה · אנגלית</div>
        <div class="bk-cover-title">לקרוא באנגלית — מהבסיס</div>
        <div class="bk-cover-sub">מהאותיות והצלילים, דרך מילים ומשפטים — ועד קריאת טקסט ומענה על שאלות.</div>
      </div>
      <div class="bk-cover-letters" dir="ltr">${letters.map((l) => `<span class="bk-en">${l}</span>`).join("")}</div>
      <div class="bk-cover-name"><span>שם: <i></i></span><span>כיתה: <i></i></span></div>
      <div class="bk-toc"><div class="bk-toc-h"><span>מה בחוברת</span><small>סמנו כל יחידה שסיימתם</small></div><ol>${toc}</ol></div>
      ${box(lines(["כל יחידה: עמוד הסבר, ואחריו תרגול.", "כל מה שצריך כדי לפתור תרגיל — נמצא בעמוד ההסבר.", `התשובות בסוף החוברת (עמוד ${pageNo - 1}).`]), "bk-box--how")}
      <div class="pr-sh-foot bk-foot">1 · pleyschool.com</div></div>`;
  }

  function buildBooklet() {
    pageNo = 1;
    unitNo = 0;
    starts.length = 0;
    answers.length = 0;
    const inner = [unit1, unit2, unit3, unit4, unit5, unit6, unit7, unit8, unit9, unit10, unit11, unit12].flatMap((f) => f());
    const ans = answerPages();
    return [cover(), ...inner, ...ans];
  }

  data.TYPES = { booklet: "חוברות", ...data.TYPES };
  data.ITEMS.unshift({
    id: "read-booklet",
    type: "booklet",
    ages: ["big"],
    title: "חוברת: לקרוא באנגלית מהבסיס",
    back: ["לבני נוער (16–17)", "מהאותיות ועד טקסט"],
    how: "12 יחידות: עמוד הסבר ואחריו תרגול. כל תרגיל נפתר מתוך עמוד ההסבר. התשובות בסוף.",
    pages: () => buildBooklet(),
  });
})();
