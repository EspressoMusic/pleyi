/* Fills i18n/en.json — the English of every Hebrew unit in i18n/units.json
   (made by scripts/i18n/extract.js) — with Gemini (GEMINI_API_KEY in .env).
   With --lang es it fills i18n/es.json (Spanish) the same way.

   It sends the units in batches, checks each answer (the same tags, [[n]]
   places, math bits and bold marks as the Hebrew) and saves after every
   batch, so it can stop and go on later. Units that fail the check are
   tried again one by one; what still fails stays in Hebrew.

   Run: node scripts/i18n/translate.js [--lang es] [--limit N] [--workers N] [--only file-part] */

require("dotenv").config({ quiet: true });
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : def;
};
const LANG = arg("--lang", "en");
if (!["en", "es"].includes(LANG)) throw new Error(`unknown --lang ${LANG}`);

const UNITS = path.join(ROOT, "i18n", "units.json");
const DICT = path.join(ROOT, "i18n", `${LANG}.json`);
const FAILS = path.join(ROOT, "i18n", LANG === "en" ? "failed.json" : `${LANG}-failed.json`);
const LIMIT = +arg("--limit", 1e9);
const WORKERS = +arg("--workers", 6);
const ONLY = arg("--only", "");
const MAX_CHARS = +arg("--chars", 4500);
const MAX_ITEMS = +arg("--items", 250);

const KEY = process.env.GEMINI_API_KEY;
if (!KEY) throw new Error("GEMINI_API_KEY is missing");

// The free tier allows about 20 calls a day per model, so the big models get
// big batches; gemma (many calls a day, a small per-minute limit) small ones.
const MODEL_LIST = arg("--models", "") ||
  "gemini-3.8-flash:30000,gemini-3.7-flash:30000,gemini-3.6-flash:30000,gemini-3.5-flash:30000,gemini-3-flash-preview:30000,gemini-2.5-flash:30000,gemini-flash-latest:30000,gemini-4-hydrogen:30000,gemini-3.1-flash-lite:30000,gemma-4-31b-it:5000";
const MODELS = MODEL_LIST.split(",").map((spec) => {
  const [name, chars] = spec.split(":");
  return { name, chars: +chars || MAX_CHARS, until: 0, dead: false, ok: 0, fail: 0, json: true, system: !/gemma/.test(name), think: !/pro|gemini-4|gemma/.test(name) };
});

const SYSTEM = `You translate the Hebrew website "Pleyschool" (פלייסקול; also "Pleyi") into natural American English.
The site has learning games, ready-made lessons (slides, quizzes, practice questions) and class tools for teachers and for kids in grades 1–9. The English site is for American teachers and kids.

You get a JSON object of numbered Hebrew texts from one file of the site, in the order they appear: buttons, labels, messages, lesson slides, quiz questions and answer options, explanations. Return ONE JSON object with exactly the same keys. Each value is a pair: [the FIRST Hebrew word of that text, copied exactly, then the English translation of the whole text]. Example: {"1": ["בחרו", "Pick the right answer."], "2": ["שלום", "Hello [[0]]!"]}. The copied word lets us check that every translation sits under its own key — never skip or merge texts.

Rules:
- Keep unchanged: HTML tags with their attributes (only translate Hebrew attribute values such as title, alt, aria-label, placeholder), HTML entities (&nbsp; &quot; …), emoji, numbers, URLs, e-mail addresses, code and English words already in the text.
- Placeholders [[0]], [[1]] … stand for values the code fills in (numbers, names, words, HTML). Each one must appear exactly once in your translation; move it if English word order needs it. Example: "לפני [[0]] ימים" → "[[0]] days ago".
- Bold: "**…**" marks the key words. Put the same number of ** pairs around the matching English words ("**שווים**" → "**equal**"). Never drop them.
- Math: keep every $…$ math bit (also a single letter like $x$ or $y$ stays "$x$") (translate only Hebrew words inside it), **bold** markers, {a|b} fractions, √{…}, ___ blanks, \\n line breaks, arrows and symbols. Keep metric units (ס"מ → cm, מ' → m, ק"ג → kg, ש"ח → NIS/₪).
- Many texts are fragments that code joins with numbers or names. Translate each so the joined result reads naturally; keep leading/trailing punctuation.
- Tone: short, simple, friendly, for kids and teachers. Hebrew plural imperatives ("בחרו", "לחצו") become plain English imperatives ("Pick", "Tap"/"Click"). Use sentence case for labels and buttons.
- Keep Israeli facts as they are (places, history, holidays, road rules) but use the standard English names (ירושלים → Jerusalem, הכנרת → the Sea of Galilee, תנ"ך → the Bible, צה"ל → the IDF). School grades: כיתה ג' → 3rd grade.
- The same Hebrew word or phrase must get the same English everywhere (quiz answers are matched by text).
- The Hebrew site reads right to left, so mirror arrows for English (outside $…$ math): "←" becomes "→" and "→" becomes "←" ("הבא ←" → "Next →", "→ חזרה" → "← Back"); the same for ⬅/➡, ◀/▶ and «/».
- Write "Pleyschool" for פלייסקול. Keep "Pleyi".
- If a text is not language (a list of letters, a code, an id), return it unchanged.
- Hebrew letters or words that are themselves the subject (e.g. "the letter א") may stay in Hebrew; otherwise no Hebrew may remain.
Return only the JSON object of pairs.`;

const SYSTEM_ES = `You translate the Hebrew website "Pleyschool" (פלייסקול; also "Pleyi") into natural, neutral Latin American Spanish.
The site has learning games, ready-made lessons (slides, quizzes, practice questions) and class tools for teachers and for kids in grades 1–9. The Spanish site is for Spanish-speaking teachers and kids.

You get a JSON object of numbered Hebrew texts from one file of the site, in the order they appear: buttons, labels, messages, lesson slides, quiz questions and answer options, explanations. Return ONE JSON object with exactly the same keys. Each value is a pair: [the FIRST Hebrew word of that text, copied exactly, then the Spanish translation of the whole text]. Example: {"1": ["בחרו", "Elige la respuesta correcta."], "2": ["שלום", "¡Hola, [[0]]!"]}. The copied word lets us check that every translation sits under its own key — never skip or merge texts.

Rules:
- Keep unchanged: HTML tags with their attributes (only translate Hebrew attribute values such as title, alt, aria-label, placeholder), HTML entities (&nbsp; &quot; …), emoji, numbers, URLs, e-mail addresses, code and English words already in the text.
- Placeholders [[0]], [[1]] … stand for values the code fills in (numbers, names, words, HTML). Each one must appear exactly once in your translation; move it if Spanish word order needs it. Example: "לפני [[0]] ימים" → "hace [[0]] días".
- Bold: "**…**" marks the key words. Put the same number of ** pairs around the matching Spanish words ("**שווים**" → "**iguales**"). Never drop them.
- Math: keep every $…$ math bit (also a single letter like $x$ or $y$ stays "$x$") (translate only Hebrew words inside it), **bold** markers, {a|b} fractions, √{…}, ___ blanks, \\n line breaks, arrows and symbols. Keep metric units (ס"מ → cm, מ' → m, ק"ג → kg, ש"ח → NIS/₪).
- Many texts are fragments that code joins with numbers or names. Translate each so the joined result reads naturally; keep leading/trailing punctuation, and use the Spanish opening marks ¿ ¡ inside a whole sentence.
- Tone: short, simple, friendly, for kids and teachers. Speak to the reader as "tú". Hebrew plural imperatives ("בחרו", "לחצו") become "tú" imperatives ("Elige", "Toca"/"Haz clic"). Use sentence case for labels and buttons.
- Keep Israeli facts as they are (places, history, holidays, road rules) but use the standard Spanish names (ירושלים → Jerusalén, הכנרת → el mar de Galilea, תנ"ך → la Biblia, צה"ל → las FDI). School grades: כיתה ג' → 3.er grado.
- The same Hebrew word or phrase must get the same Spanish everywhere (quiz answers are matched by text).
- The Hebrew site reads right to left, so mirror arrows for Spanish (outside $…$ math): "←" becomes "→" and "→" becomes "←" ("הבא ←" → "Siguiente →", "→ חזרה" → "← Atrás"); the same for ⬅/➡, ◀/▶ and «/».
- Write "Pleyschool" for פלייסקול. Keep "Pleyi".
- Lessons that teach English words: keep the English words in English; translate only the Hebrew around them.
- If a text is not language (a list of letters, a code, an id), return it unchanged.
- Hebrew letters or words that are themselves the subject (e.g. "the letter א") may stay in Hebrew; otherwise no Hebrew may remain.
Return only the JSON object of pairs.`;

const PROMPT = LANG === "es" ? SYSTEM_ES : SYSTEM;

const units = JSON.parse(fs.readFileSync(UNITS, "utf8"));
let dict = {};
try {
  dict = JSON.parse(fs.readFileSync(DICT, "utf8"));
} catch {
  /* start fresh */
}
let fails = {};
try {
  fails = JSON.parse(fs.readFileSync(FAILS, "utf8"));
} catch {
  /* none */
}

function save() {
  fs.writeFileSync(DICT + ".tmp", JSON.stringify(dict, null, 0));
  fs.renameSync(DICT + ".tmp", DICT);
  fs.writeFileSync(FAILS, JSON.stringify(fails, null, 1));
}

/* ── Checking an answer ── */

const HEB = /[א-ת]/;
const tagsOf = (s) =>
  (s.match(/<\/?[a-zA-Z][\w:-]*(?:[^<>"']|"[^"]*"|'[^']*')*>/g) || [])
    .map((t) => t.replace(/(["'])([^"']*[֐-׿][^"']*)\1/g, '""').replace(/\s+/g, " "))
    .sort()
    .join("|");
const count = (s, re) => (s.match(re) || []).length;

function check(he, en) {
  if (Array.isArray(en)) en = en[1];
  if (typeof en !== "string" || !en.trim()) return "empty";
  const phHe = (he.match(/\[\[\d+\]\]/g) || []).sort().join();
  const phEn = (en.match(/\[\[\d+\]\]/g) || []).sort().join();
  if (phHe !== phEn) return "placeholders";
  if (tagsOf(he) !== tagsOf(en)) return "tags";
  if (count(he, /\$/g) !== count(en, /\$/g)) return "math";
  if (count(he, /\*\*/g) !== count(en, /\*\*/g)) return "bold";
  if (count(he, /\{[^{}|]*\|[^{}|]*\}/g) !== count(en, /\{[^{}|]*\|[^{}|]*\}/g)) return "fraction";
  if (count(he, /\n/g) !== count(en, /\n/g) && count(he, /\n/g) > 0) return "lines";
  // An answer that belongs to another text (the model lost its place):
  // the numbers and the Latin words of the Hebrew must be there, and the
  // length must be about right.
  const nums = (x) => (x.replace(/[[d+]]/g, "").replace(/<[^>]*>/g, "").match(/d+(?:[.,]d+)*/g) || []).map((n) => n.replace(/,/g, ""));
  const enNums = nums(en);
  if (nums(he).some((n) => !enNums.includes(n))) return "numbers";
  const latin = (x) => (x.replace(/<[^>]*>/g, "").replace(/$[^$]*$/g, "").match(/[A-Za-z]{3,}/g) || []).map((w) => w.toLowerCase());
  const enLow = en.toLowerCase();
  if (latin(he).some((w) => !enLow.includes(w))) return "latin";
  const plain = (x) => x.replace(/<[^>]*>/g, "").replace(/[[d+]]/g, "").trim().length;
  if (plain(he) >= 25 && (plain(en) < plain(he) * 0.45 || plain(en) > plain(he) * 3.2)) return "length";
  if (HEB.test(en)) {
    // Some Hebrew may stay (a letter that is the subject); not most of it.
    const heb = count(en, /[א-ת]/g);
    if (heb > 6 && heb > count(en, /[A-Za-z]/g) / 4) return "hebrew";
  }
  return null;
}

/* ── Gemini ── */

// The first Hebrew word of a text, letters only — the model copies it back.
const letters = (w) => String(w || "").replace(/[^א-ת]/g, "");
const firstWord = (he) => letters((he.replace(/<[^>]*>/g, " ").match(/[א-ת][א-ת׳״"'־־-]*/) || [""])[0]);
function sameWord(he, echo) {
  const a = firstWord(he);
  const b = letters(echo);
  if (a && (a === b || (b.length >= 2 && (a.startsWith(b) || b.startsWith(a))))) return true;
  // A text that opens with math or English: the model may copy that instead,
  // or a later Hebrew word of the same text.
  const words = (he.replace(/<[^>]*>/g, " ").match(/[א-ת][א-ת׳״"'־-]*/g) || []).map(letters);
  if (b.length >= 2 && words.includes(b)) return !/^[s"'„“(]*[א-ת]/.test(he) || words.indexOf(b) <= 2;
  if (!b) return !/^[s"'„“(]*[א-ת]/.test(he.replace(/<[^>]*>/g, ""));
  return false;
}

module.exports = { check, sameWord };
if (require.main !== module) return;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callModel(model, files, items) {
  const prompt = `File: ${files.join(", ")}
${JSON.stringify(items, null, 1)}`;
  const body = {
    contents: [{ role: "user", parts: [{ text: model.system ? prompt : `${PROMPT}

${prompt}` }] }],
    generationConfig: { temperature: 0.2, maxOutputTokens: /gemma/.test(model.name) ? 32000 : 65000 },
  };
  if (model.system) body.systemInstruction = { parts: [{ text: PROMPT }] };
  if (model.json) body.generationConfig.responseMimeType = "application/json";
  if (model.think) body.generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model.name}:generateContent?key=${encodeURIComponent(KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(600000),
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.message || `HTTP ${res.status}`);
    err.status = res.status;
    const details = data?.error?.details || [];
    const delay = details.find((d) => d.retryDelay)?.retryDelay;
    if (delay) err.retryMs = Math.ceil(parseFloat(delay) * 1000);
    err.daily = details.some((d) => (d.violations || []).some((v) => /PerDay/i.test(v.quotaId || "")));
    throw err;
  }
  const cand = data?.candidates?.[0];
  const text = (cand?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
  if (!text) throw new Error(`no text (${cand?.finishReason || "?"})`);
  if (cand?.finishReason === "MAX_TOKENS") throw new Error("answer cut off (MAX_TOKENS)");
  const clean = text.replace(/^s*```(?:json)?/i, "").replace(/```s*$/, "");
  try {
    return JSON.parse(clean);
  } catch {
    const a = clean.indexOf("{");
    const b = clean.lastIndexOf("}");
    return JSON.parse(clean.slice(a, b + 1));
  }
}

async function pickModel() {
  for (;;) {
    const live = MODELS.filter((m) => !m.dead);
    if (!live.length) throw new Error("every model is out of quota for today");
    const now = Date.now();
    const ready = live.filter((m) => m.until <= now);
    if (ready.length) {
      ready.sort((a, b) => a.fail - b.fail);
      return ready[0];
    }
    await sleep(Math.min(...live.map((m) => m.until)) - now + 50);
  }
}

/* ── The queue ── */

let todo = Object.keys(units).filter((k) => dict[k] === undefined && !fails[k]);
if (process.argv.includes("--retry-failed")) todo = Object.keys(fails).filter((k) => units[k] && dict[k] === undefined);
if (ONLY) todo = todo.filter((k) => units[k].some((f) => f.includes(ONLY)));
todo = todo.slice(0, LIMIT);

const queue = [...todo];
const totalChars = todo.reduce((n, k) => n + k.length, 0);
console.log(`${todo.length} units (${totalChars} chars), ${WORKERS} workers`);

let doneChars = 0;
let doneUnits = 0;
let failed = 0;
const t0 = Date.now();
let stop = false;

function take(maxChars) {
  const keys = [];
  let chars = 0;
  while (queue.length && keys.length < MAX_ITEMS && (chars === 0 || chars + queue[0].length <= maxChars)) {
    const k = queue.shift();
    keys.push(k);
    chars += k.length;
  }
  return keys;
}

async function worker() {
  while (!stop && queue.length) {
    let model;
    try {
      model = await pickModel();
    } catch (err) {
      console.log("stopping:", err.message);
      stop = true;
      return;
    }
    const keys = take(model.chars);
    if (!keys.length) return;
    model.until = Date.now() + (/gemma/.test(model.name) ? 4000 : 2000);
    const items = {};
    keys.forEach((k, n) => (items[n + 1] = k));
    const files = [...new Set(keys.map((k) => units[k]?.[0]).filter(Boolean))].slice(0, 4);
    const chars = keys.reduce((n, k) => n + k.length, 0);
    let out;
    const t = Date.now();
    try {
      out = await callModel(model, files, items);
      model.ok++;
    } catch (err) {
      model.fail++;
      queue.unshift(...keys); // back to the front, for another model
      if (err.status === 429) {
        if (err.daily) {
          model.dead = true;
          console.log(`  ${model.name}: out of quota for today`);
        } else model.until = Date.now() + (err.retryMs || 30000);
      } else if (err.status === 404 || err.status === 400) {
        model.dead = true;
        console.log(`  ${model.name}: ${err.message.slice(0, 100)}`);
      } else {
        model.until = Date.now() + 20000;
        // A batch too big for this model: smaller ones from now on.
        if (/MAX_TOKENS|JSON|Unexpected|cut off/i.test(err.message)) model.chars = Math.max(3000, Math.round(model.chars / 2));
        console.log(`  ${model.name}: ${err.message.slice(0, 120)}`);
      }
      continue;
    }
    let bad = 0;
    keys.forEach((k, n) => {
      const pairOut = out[n + 1] ?? out[String(n + 1)];
      const en = Array.isArray(pairOut) ? pairOut[1] : undefined;
      const why = !Array.isArray(pairOut) ? "format" : !sameWord(k, pairOut[0]) ? "misplaced" : check(k, en);
      if (!why) {
        dict[k] = en;
        delete fails[k];
      } else {
        fails[k] = { why, en: typeof en === "string" ? en : null, echo: Array.isArray(pairOut) ? pairOut[0] : null };
        bad++;
      }
    });
    failed += bad;
    doneChars += chars;
    doneUnits += keys.length;
    save();
    const min = (Date.now() - t0) / 60000;
    console.log(`${doneUnits}/${todo.length} units · ${Math.round((100 * doneChars) / totalChars)}% · failed ${failed} · ${min.toFixed(1)} min · ${model.name} ${keys.length} units in ${((Date.now() - t) / 1000).toFixed(0)}s · ${files[0]}`);
  }
}

(async () => {
  await Promise.all(Array.from({ length: WORKERS }, worker));
  save();
  console.log(`left in queue: ${queue.length}`);
  console.log("models:", MODELS.map((m) => `${m.name} ok ${m.ok} fail ${m.fail}${m.dead ? " (out)" : ""}`).join(" · "));
})();
