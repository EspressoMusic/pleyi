/* Collects every Hebrew text the English site needs (lib/site-i18n.js cuts
   pages and scripts into the same units when it serves them) and writes:
     i18n/units.json — { key: [files] } in translation order
     prints how many are still missing from i18n/en.json.
   Run: node scripts/i18n/extract.js */

const fs = require("fs");
const path = require("path");
const i18n = require("../../lib/site-i18n");

const ROOT = path.join(__dirname, "..", "..");
const PUB = path.join(ROOT, "public");

// Pages English speakers never see (lib/site-i18n.js HIDDEN_PAGES).
const SKIP_HTML = new Set(["learn-english.html", "services/english.html", "services/english-worksheet.html", "phone-preview.html"]);

function listFiles(dir, ext, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      if (["vendor", "audio", "images", "fonts", "icons", "assets"].includes(name)) continue;
      listFiles(full, ext, out);
    } else if (name.endsWith(ext)) out.push(full);
  }
  return out;
}

const rel = (f) => path.relative(ROOT, f).replace(/\\/g, "/");

// Translation order: what every visitor sees first, the big lesson data last.
const LATE = ["ready-lessons.js", "subject-practice.js", "subject-lessons.js", "road-theory-data.js"];
const rank = (f) => {
  const base = path.basename(f);
  const i = LATE.indexOf(base);
  if (i >= 0) return 10 + i;
  if (f.endsWith(".html")) return f.includes("/legal/") || f.includes("/blog/") ? 3 : 0;
  if (f.includes("/lib/") || f.endsWith("server.js")) return 2;
  return 1;
};

const units = new Map();
const add = (key, file) => {
  if (!units.has(key)) units.set(key, new Set());
  units.get(key).add(file);
};

const files = [];
for (const f of listFiles(PUB, ".html")) {
  const r = path.relative(PUB, f).replace(/\\/g, "/");
  if (!SKIP_HTML.has(r)) files.push(f);
}
for (const f of listFiles(path.join(PUB, "js"), ".js")) {
  if (!i18n.KEEP_HEBREW_JS.has(path.basename(f))) files.push(f);
}
files.push(path.join(ROOT, "server.js"));
for (const f of listFiles(path.join(ROOT, "lib"), ".js")) {
  if (!/site-i18n|english-practice|english-map|fox-chat/.test(f)) files.push(f);
}
files.sort((a, b) => rank(rel(a)) - rank(rel(b)));

let failed = [];
for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  if (!/[֐-׿]/.test(src)) continue;
  const file = rel(f);
  const server = file.startsWith("lib/") || file === "server.js";
  const ctx = {
    skipHiddenSubjects: true,
    // Server files: only short texts (messages); the long ones are AI prompts.
    collect: (key) => {
      if (server && key.length > 220) return;
      add(key, file);
    },
  };
  const result = f.endsWith(".html") ? i18n.processHtml(src, ctx) : i18n.processJs(src, ctx);
  if (result === null) failed.push(file);
}

fs.mkdirSync(path.join(ROOT, "i18n"), { recursive: true });
const obj = {};
for (const [k, set] of units) obj[k] = [...set];
fs.writeFileSync(path.join(ROOT, "i18n", "units.json"), JSON.stringify(obj, null, 0));

let dict = {};
try {
  dict = JSON.parse(fs.readFileSync(i18n.DICT_PATH, "utf8"));
} catch {
  /* none yet */
}
const keys = [...units.keys()];
const missing = keys.filter((k) => dict[k] === undefined);
const chars = (list) => list.reduce((n, k) => n + k.length, 0);
console.log(`units: ${keys.length} (${chars(keys)} chars) · translated: ${keys.length - missing.length} · missing: ${missing.length} (${chars(missing)} chars)`);
if (failed.length) console.log("could not parse:", failed.join(", "));
const byFile = {};
for (const k of missing) for (const f of units.get(k)) byFile[f] = (byFile[f] || 0) + 1;
if (process.argv.includes("--files")) Object.entries(byFile).sort((a, b) => b[1] - a[1]).forEach(([f, n]) => console.log(String(n).padStart(6), f));
