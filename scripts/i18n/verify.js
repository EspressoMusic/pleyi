/* Checks the translations in i18n/en.json with Gemini: it gets Hebrew /
   English pairs and names the pairs whose English belongs to another text
   (or misses the meaning). Those are taken out of en.json, so
   scripts/i18n/translate.js does them again.
   Run: node scripts/i18n/verify.js [--chars 60000] [--from N] */

require("dotenv").config({ quiet: true });
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const DICT = path.join(ROOT, "i18n", "en.json");
const DONE = path.join(ROOT, "i18n", "verified.json");
const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : def;
};
const MAX_CHARS = +arg("--chars", 60000);
const KEY = process.env.GEMINI_API_KEY;
const MODELS = (arg("--models", "") || "gemini-2.5-flash,gemini-3.1-flash-lite,gemini-4-hydrogen,gemini-3.8-flash,gemini-3.7-flash,gemini-3.6-flash,gemini-3.5-flash,gemini-3-flash-preview,gemini-flash-latest")
  .split(",")
  .map((name) => ({ name, dead: false }));

const SYSTEM = `You check translations of a Hebrew website into English.
You get a JSON object: id → [Hebrew, English]. Find every pair where the English is NOT a translation of its own Hebrew: it translates a different text, is only a part of it (for example the Hebrew is a definition and the English is just the term), or adds a meaning that isn't there.
Ignore style, word choice and small differences. A Hebrew word kept on purpose is fine.
Many texts are true/false quiz statements that are false ON PURPOSE ("The Dead Sea rises every year"). Never judge whether a text is true — only whether the English says what its own Hebrew says.
Return {"bad": [ids]} — an empty list when all are fine.`;

let dict = JSON.parse(fs.readFileSync(DICT, "utf8"));
let verified = {};
try {
  verified = JSON.parse(fs.readFileSync(DONE, "utf8"));
} catch {
  /* none yet */
}

async function call(model, items) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model.name}:generateContent?key=${encodeURIComponent(KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(600000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: JSON.stringify(items) }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json", ...(/gemini-4/.test(model.name) ? {} : { thinkingConfig: { thinkingBudget: 0 } }) },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error?.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.daily = (data?.error?.details || []).some((d) => (d.violations || []).some((v) => /PerDay/i.test(v.quotaId || "")));
    throw err;
  }
  const text = (data?.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
  return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
}

(async () => {
  const keys = Object.keys(dict).filter((k) => !verified[k] && dict[k] !== k);
  console.log(`${keys.length} pairs to check`);
  let removed = 0;
  let i = 0;
  while (i < keys.length) {
    const batch = [];
    let chars = 0;
    while (i < keys.length && (chars === 0 || chars + keys[i].length * 2 <= MAX_CHARS)) {
      batch.push(keys[i]);
      chars += keys[i].length + String(dict[keys[i]]).length;
      i++;
    }
    const items = {};
    batch.forEach((k, n) => (items[n + 1] = [k, dict[k]]));
    let out = null;
    for (const model of MODELS) {
      if (model.dead) continue;
      try {
        out = await call(model, items);
        console.log(`  ${model.name}: ${batch.length} pairs`);
        break;
      } catch (err) {
        if (err.status === 429 && err.daily) model.dead = true;
        if (err.status === 404 || err.status === 400) model.dead = true;
        console.log(`  ${model.name}: ${err.message.slice(0, 90)}`);
      }
    }
    if (!out) {
      console.log("no model answered; stopping");
      break;
    }
    const bad = new Set((out.bad || []).map(Number));
    // Re-read: translate.js may have added entries meanwhile.
    dict = JSON.parse(fs.readFileSync(DICT, "utf8"));
    batch.forEach((k, n) => {
      if (bad.has(n + 1)) {
        console.log(`    ✗ ${k.slice(0, 70)} => ${String(dict[k]).slice(0, 70)}`);
        delete dict[k];
        removed++;
      } else verified[k] = 1;
    });
    fs.writeFileSync(DICT, JSON.stringify(dict));
    fs.writeFileSync(DONE, JSON.stringify(verified));
    console.log(`${i}/${keys.length} checked · ${removed} removed`);
  }
})();
