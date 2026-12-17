/* The site in English — for English speakers (American teachers and kids).

   The site is written in Hebrew. When a visitor picks English (the "EN"
   button, which sets the pleyi_lang=en cookie), the server sends every page
   and script translated: each Hebrew text in the HTML and each Hebrew string
   in the JavaScript is looked up in i18n/en.json (Hebrew → English) and
   swapped. Nothing in the Hebrew files changes, and a text that has no
   translation yet simply stays in Hebrew.

   How a text is cut into dictionary keys ("units"):
   - A JS string or template literal, or an HTML text, is split on its block
     tags (<div>, <p>, <li> …). Inline tags (<b>, <mark>, <span>, <br> …)
     stay inside the unit, so a sentence with a bold word is one key.
   - In a template literal every ${…} becomes [[0]], [[1]] … (numbered from 0
     in each unit), and goes back in place after the translation.
   - Hebrew attribute values of block tags (title, placeholder, alt,
     aria-label …) are units of their own.
   scripts/i18n/extract.js collects the units with the same code, and
   scripts/i18n/translate.js fills i18n/en.json.

   English mode leaves out what English speakers don't need: the English
   lessons (they learn English already) and the Hebrew / לשון lessons —
   their pages send the visitor home, and links to them are hidden.

   Spanish works the same way (pleyi_lang=es, i18n/es.json, filled by
   scripts/i18n/translate.js --lang es) and leaves out the same things.
   Every language that isn't Hebrew gets the "lang-en" class on <html>
   (left to right, the hiding rules, public/css/lang-en.css) plus its own
   "lang-<code>"; window.PLEYI_LANG has the code. A language whose
   dictionary file is missing is not offered: the site stays in Hebrew. */

const fs = require("fs");
const path = require("path");
const acorn = require("acorn");
const walk = require("acorn-walk");

const ROOT = path.join(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const DICT_PATH = path.join(ROOT, "i18n", "en.json");

// The languages besides Hebrew. Hand fixes (overrides) win over the dictionary.
const LANGS = {
  en: { dict: DICT_PATH, overrides: path.join(ROOT, "i18n", "en-overrides.json"), locale: "en-US", og: "en_US" },
  es: { dict: path.join(ROOT, "i18n", "es.json"), overrides: path.join(ROOT, "i18n", "es-overrides.json"), locale: "es-ES", og: "es_ES" },
};
const hasLang = (lang) => Object.prototype.hasOwnProperty.call(LANGS, lang);

const HEB = /[֐-׿]/;
const PH = /\[\[(\d+)\]\]/g;
const INLINE = new Set(
  "a abbr b bdi bdo br cite code del dfn em i ins kbd mark q s samp small span strong sub sup u var wbr time font".split(" ")
);
const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
const TAG_RE = /<!--[\s\S]*?-->|<\/?[a-zA-Z][\w:-]*(?:[^<>"']|"[^"]*"|'[^']*')*>/g;
// Attributes that never hold words for people (code, addresses, styling).
const SKIP_ATTR = /^(class|id|style|href|src|srcset|name|for|type|rel|d|viewBox|xmlns.*|on\w+|data-i18n.*|data-id|data-key|data-kind)$/i;

/* Scripts that stay in Hebrew: the English-lessons content (hidden in English
   mode) and the Hebrew-language material. */
const KEEP_HEBREW_JS = new Set([
  "english-data.js",
  "english-lessons.js",
  "english-reading.js",
  "english-reading-sets.js",
  "english-lesson-reads.js",
  "english-lesson-minis.js",
  "english-dict.js",
  "english-printables.js",
  "english-vocab.js",
  "english-vocab-sheets.js",
  "english-exercise-sheets.js",
  "english-bingo.js",
  "english-worksheet.js",
  "english-tests.js",
  "english-exams.js",
  "english-chat.js",
  "english-more.js",
  "english-hunt-scenes.js",
  "english-site.js",
  "english-audio-clips.js",
  "lesson-sentences-he.js",
  "lashon-summary.js",
  "vocab-data.js",
  // The holidays: the word pairs are content, and holidays.js carries its
  // own English (L("…", "…")), since there the student learns Hebrew.
  "holiday-words.js",
  "holidays.js",
]);

// Subjects that English mode leaves out (in the lessons' { subject } field).
const HIDDEN_SUBJECTS = new Set(["hebrew", "lashon"]);

// Pages English speakers don't get: the English-learning area and the
// Hebrew-language subjects.
const HIDDEN_PAGES = [
  /^\/services\/english(-worksheet)?(\.html)?\/?$/,
  /^\/learn-english(\.html)?\/?$/,
  /^\/english(\/.*)?$/,
  /^\/services\/(hebrew|lashon)\/?$/,
];

/* ── The dictionaries ── */

// One state per language: the dictionary, its files' time, and the stamp
// put in every script address, so a browser never keeps an older translation.
const states = {};
function stateOf(lang = "en") {
  if (!states[lang]) states[lang] = { dict: new Map(), mtime: 0, stamp: "0", patterns: null, patternsFor: null };
  return states[lang];
}

function dictReady(lang) {
  return hasLang(lang) && fs.existsSync(LANGS[lang].dict);
}

function loadDict(lang = "en") {
  const st = stateOf(lang);
  const conf = LANGS[lang];
  if (!conf) return st.dict;
  try {
    const main = fs.statSync(conf.dict);
    let over = 0;
    try {
      over = fs.statSync(conf.overrides).mtimeMs;
    } catch {
      /* no fixes */
    }
    const mtime = main.mtimeMs + over;
    if (mtime === st.mtime) return st.dict;
    const raw = JSON.parse(fs.readFileSync(conf.dict, "utf8"));
    if (over) Object.assign(raw, JSON.parse(fs.readFileSync(conf.overrides, "utf8")));
    st.dict = new Map(Object.entries(raw));
    st.mtime = mtime;
    st.stamp = Math.round(mtime / 1000).toString(36);
    for (const key of cache.keys()) if (key.endsWith("|" + lang)) cache.delete(key);
  } catch (err) {
    if (err.code !== "ENOENT") console.warn(`[i18n] dictionary (${lang}):`, err.message);
  }
  return st.dict;
}

/* ── Cutting a text into units ── */

function tokenize(flat) {
  const out = [];
  let pos = 0;
  TAG_RE.lastIndex = 0;
  let m;
  while ((m = TAG_RE.exec(flat))) {
    if (m.index > pos) out.push({ t: "text", s: flat.slice(pos, m.index) });
    const s = m[0];
    if (s.startsWith("<!--")) out.push({ t: "comment", s });
    else {
      const name = /^<\/?([a-zA-Z][\w:-]*)/.exec(s)[1].toLowerCase();
      const close = s.startsWith("</");
      out.push({ t: "tag", s, name, close, inline: INLINE.has(name), void: VOID.has(name) || /\/>$/.test(s) });
    }
    pos = m.index + s.length;
  }
  if (pos < flat.length) out.push({ t: "text", s: flat.slice(pos) });
  return out;
}

const isBlank = (tok) => tok.t === "text" && !/\S/.test(tok.s);

// The run's core: without the empty tags and spaces at its two ends.
function coreBounds(run) {
  // Pair the tags inside the run (the rest are halves of elements around it).
  const pair = new Array(run.length).fill(-1);
  const stack = [];
  run.forEach((t, i) => {
    if (t.t !== "tag" || t.void) return;
    if (!t.close) stack.push(i);
    else {
      const top = stack.length ? stack[stack.length - 1] : -1;
      if (top >= 0 && run[top].name === t.name) {
        stack.pop();
        pair[top] = i;
        pair[i] = top;
      }
    }
  });
  const blankBetween = (x, y) => run.slice(x + 1, y).every((t) => isBlank(t) || (t.t === "tag" && t.void));
  let l = 0;
  let r = run.length - 1;
  for (let guard = 0; guard < 400 && l <= r; guard++) {
    const a = run[l];
    const z = run[r];
    if (isBlank(a) || (a.t === "tag" && (a.void || pair[l] < 0 || pair[l] > r))) l++;
    else if (isBlank(z) || (z.t === "tag" && (z.void || pair[r] < 0 || pair[r] < l))) r--;
    else if (a.t === "tag" && !a.close && blankBetween(l, pair[l])) l = pair[l] + 1;
    else if (z.t === "tag" && z.close && blankBetween(pair[r], r)) r = pair[r] - 1;
    else if (a.t === "tag" && !a.close && pair[l] === r) {
      l++;
      r--;
    } else break;
  }
  return [l, r];
}

const normalizeHtml = (s) => s.replace(/\s+/g, " ").trim();

// [[3]] [[5]] → [[0]] [[1]]; returns the key and the way back.
function renumber(text) {
  const order = [];
  const key = text.replace(PH, (_, n) => {
    let i = order.indexOf(n);
    if (i < 0) {
      order.push(n);
      i = order.length - 1;
    }
    return `[[${i}]]`;
  });
  return { key, order };
}

function restoreNumbers(text, order) {
  return text.replace(PH, (whole, i) => (order[+i] !== undefined ? `[[${order[+i]}]]` : whole));
}

// A Hebrew text worth translating: real words, not a list of letters.
function translatable(key) {
  if (!HEB.test(key)) return false;
  const words = key.match(/[א-ת׳״"']{2,}/g) || [];
  if (!words.some((w) => /[א-ת]{2}/.test(w))) return false;
  if (words.some((w) => w.length > 18 && !/['"]/.test(w))) return false;
  // A file name or address (a picture's Hebrew name) must stay as it is.
  if (/^[^\s]+\.(png|jpe?g|webp|svg|gif|mp3|wav|ogg|pdf|json|js|css|html?)$/i.test(key) || /^\/[^\s]*$/.test(key)) return false;
  return true;
}

// Looks a unit up (or collects it). Returns the English, or null.
function lookUp(core, ctx) {
  const html = ctx.html;
  const lead = core.match(/^\s*/)[0];
  const trail = core.slice(lead.length).match(/\s*$/)[0];
  const inner = core.slice(lead.length, core.length - trail.length);
  const norm = html ? normalizeHtml(inner) : inner;
  if (!translatable(norm)) return null;
  const { key, order } = renumber(norm);
  if (ctx.collect) {
    ctx.collect(key);
    return null;
  }
  const en = ctx.dict.get(key);
  if (en === undefined || en === null) return null;
  return lead + restoreNumbers(en, order) + trail;
}

function translateAttrs(tag, ctx) {
  if (!HEB.test(tag)) return tag;
  return tag.replace(/([\w:-]+)(\s*=\s*)("([^"]*)"|'([^']*)')/g, (whole, name, eq, quoted, dq, sq) => {
    const val = dq !== undefined ? dq : sq;
    if (SKIP_ATTR.test(name) || !HEB.test(val)) return whole;
    const en = lookUp(val, { ...ctx, html: true });
    if (en === null) return whole;
    const q = dq !== undefined ? '"' : "'";
    const safe = en.replace(new RegExp(q, "g"), q === '"' ? "&quot;" : "&#39;");
    return `${name}${eq}${q}${safe}${q}`;
  });
}

function translateRun(run, ctx) {
  const text = run.map((t) => t.s).join("");
  const hasHebText = run.some((t) => t.t === "text" && HEB.test(t.s));
  if (!hasHebText) return run.map((t) => (t.t === "tag" ? translateAttrs(t.s, ctx) : t.s)).join("");
  const [l, r] = coreBounds(run);
  const before = run.slice(0, l).map((t) => (t.t === "tag" ? translateAttrs(t.s, ctx) : t.s)).join("");
  const after = run.slice(r + 1).map((t) => (t.t === "tag" ? translateAttrs(t.s, ctx) : t.s)).join("");
  const core = run.slice(l, r + 1);
  const coreText = core.map((t) => t.s).join("");
  const en = lookUp(coreText, ctx);
  if (en !== null) return before + en + after;
  if (ctx.collect) return text;
  // Not in the dictionary as one piece: try each text piece on its own.
  return (
    before +
    core
      .map((t) => {
        if (t.t === "tag") return translateAttrs(t.s, ctx);
        if (!HEB.test(t.s)) return t.s;
        const part = lookUp(t.s, ctx);
        return part === null ? t.s : part;
      })
      .join("") +
    after
  );
}

// Translates (or collects) one flat text: a string, a template literal with
// [[n]] in place of its ${…}, or a piece of an HTML page.
function translateFlat(flat, ctx) {
  if (!HEB.test(flat)) return flat;
  const tokens = tokenize(flat);
  let out = "";
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok.t === "comment") {
      out += tok.s;
      i++;
      continue;
    }
    if (tok.t === "tag" && !tok.inline) {
      out += translateAttrs(tok.s, ctx);
      i++;
      continue;
    }
    // A run of text and inline tags. It also ends between two same-named
    // inline elements that stand side by side (a list of links, two spans).
    let j = i;
    let depth = 0;
    while (j < tokens.length && (tokens[j].t === "text" || (tokens[j].t === "tag" && tokens[j].inline))) {
      const t = tokens[j];
      j++;
      if (t.t !== "tag" || t.void) continue;
      depth += t.close ? -1 : 1;
      if (t.close && depth <= 0) {
        depth = 0;
        let k = j;
        if (k < tokens.length && isBlank(tokens[k])) k++;
        const nx = tokens[k];
        if (nx && nx.t === "tag" && !nx.close && nx.name === t.name) break;
      }
    }
    out += translateRun(tokens.slice(i, j), ctx);
    i = j;
  }
  return out;
}

/* ── JavaScript ── */

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const SCRIPT_PATH = /^(\.{0,2}\/)?(js\/[\w./-]+\.js)(\?[^"'`\s]*)?$/;

function withLangParam(src, lang = "en") {
  if (/[?&]lang=/.test(src)) return src;
  return src + (src.includes("?") ? "&" : "?") + "lang=" + lang + "&t=" + stateOf(lang).stamp;
}

function parseJs(src) {
  const opts = { ecmaVersion: "latest", allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true };
  try {
    return acorn.parse(src, { ...opts, sourceType: "script" });
  } catch {
    try {
      return acorn.parse(src, { ...opts, sourceType: "module" });
    } catch {
      return null;
    }
  }
}

const escTemplate = (s) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");

function quoteLike(raw, value) {
  const json = JSON.stringify(value).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  if (raw.startsWith("'")) return "'" + json.slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'") + "'";
  return json;
}

// Rewrites (or collects) the Hebrew strings of a script. Returns null when
// the script can't be read.
function processJs(src, ctx) {
  const ast = parseJs(src);
  if (!ast) return null;
  const nodes = [];
  const skip = [];
  walk.fullAncestor(ast, (node, _state, ancestors) => {
    const parent = ancestors[ancestors.length - 2];
    if (node.type === "ObjectExpression" && ctx.skipHiddenSubjects) {
      const subj = node.properties.find(
        (p) => p.type === "Property" && !p.computed && ((p.key.type === "Identifier" && p.key.name === "subject") || p.key.value === "subject")
      );
      if (subj && subj.value.type === "Literal" && HIDDEN_SUBJECTS.has(subj.value.value)) skip.push([node.start, node.end]);
    }
    if (node.type === "Literal" && typeof node.value === "string") {
      if (parent && (parent.type === "ImportDeclaration" || parent.type === "ExportAllDeclaration" || parent.type === "ExportNamedDeclaration")) return;
      if (parent && parent.type === "ExpressionStatement" && parent.directive) return;
      nodes.push(node);
    } else if (node.type === "TemplateLiteral") {
      if (parent && parent.type === "TaggedTemplateExpression") return;
      nodes.push(node);
    }
  });
  nodes.sort((a, b) => a.start - b.start || b.end - a.end);

  // Single Hebrew letters stand for days, grades or answer keys: a list of
  // them (["א", "ב", … "ש"]) becomes days (S M T W T F S / Sun … Sat), grades
  // (1–9) or keys (A B C D); a lone "א׳"–"ז׳" is a day (a graph's labels).
  const letterSwap = new Map();
  if (!ctx.collect) {
    const LETTER = /^[א-ת][׳']?$/;
    walk.full(ast, (node) => {
      if (node.type !== "ArrayExpression" || node.elements.length < 3) return;
      const els = node.elements;
      if (!els.every((e) => e && e.type === "Literal" && typeof e.value === "string" && LETTER.test(e.value))) return;
      const bare = els.map((e) => e.value[0]);
      const geresh = els.some((e) => e.value.length > 1);
      let out = null;
      if (bare.length === 7 && bare.join("") === "אבגדהוש") out = geresh ? DAY_NAMES : ["S", "M", "T", "W", "T", "F", "S"];
      else if (bare.join("") === "אבגדהוזחטיכל".slice(0, bare.length)) out = bare.length >= 7 ? bare.map((_, i) => String(i + 1)) : bare.map((_, i) => "ABCDEFG"[i]);
      if (out) els.forEach((e, i) => letterSwap.set(e, out[i]));
    });
  }
  const skipped = (n) => skip.some(([s, e]) => n.start >= s && n.end <= e);

  // The first node that starts at or after `start` (nodes are sorted).
  function firstAt(start) {
    let lo = 0;
    let hi = nodes.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nodes[mid].start < start) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function emitRange(start, end) {
    let out = "";
    let pos = start;
    let i = firstAt(start);
    if (i >= nodes.length) return src.slice(start, end);
    while (i < nodes.length && nodes[i].start < end) {
      const n = nodes[i];
      out += src.slice(pos, n.start);
      out += emitNode(n);
      pos = n.end;
      i = firstAt(n.end);
    }
    return out + src.slice(pos, end);
  }

  function emitNode(n) {
    const raw = src.slice(n.start, n.end);
    if (n.type === "Literal") {
      if (!ctx.collect && SCRIPT_PATH.test(n.value)) return quoteLike(raw, withLangParam(n.value, ctx.lang));
      // The language's dates and numbers; and text that was right-to-left reads left to right.
      if (!ctx.collect && n.value === "he-IL") return quoteLike(raw, (LANGS[ctx.lang] || LANGS.en).locale);
      if (!ctx.collect && n.value === "rtl") return quoteLike(raw, "ltr");
      if (letterSwap.has(n)) return quoteLike(raw, letterSwap.get(n));
      if (!ctx.collect && /^[א-ז]׳$/.test(n.value)) return quoteLike(raw, DAY_NAMES["אבגדהוז".indexOf(n.value[0])]);
      if (!HEB.test(n.value) || skipped(n)) return raw;
      const next = translateFlat(n.value, ctx);
      return next === n.value ? raw : quoteLike(raw, next);
    }
    // Template literal.
    const exprs = n.expressions.map((e) => emitRange(e.start, e.end));
    const rawTemplate = () => "`" + n.quasis.map((q, i) => q.value.raw + (i < exprs.length ? "${" + exprs[i] + "}" : "")).join("") + "`";
    const cooked = n.quasis.map((q) => q.value.cooked);
    if (cooked.some((c) => c === null || c === undefined) || skipped(n)) return rawTemplate();
    const flat = cooked.map((c, i) => c + (i < exprs.length ? `[[${i}]]` : "")).join("");
    if (!HEB.test(flat)) return rawTemplate();
    const next = translateFlat(flat, ctx);
    if (next === flat) return rawTemplate();
    // Every ${…} must come back exactly once.
    const seen = (next.match(PH) || []).map((m) => +m.slice(2, -2)).sort((a, b) => a - b);
    if (seen.length !== exprs.length || seen.some((v, i) => v !== i)) return rawTemplate();
    let out = "`";
    let last = 0;
    next.replace(PH, (whole, idx, offset) => {
      out += escTemplate(next.slice(last, offset)) + "${" + exprs[+idx] + "}";
      last = offset + whole.length;
      return whole;
    });
    return out + escTemplate(next.slice(last)) + "`";
  }

  return emitRange(0, src.length);
}

/* ── HTML ── */

const EN_CSS_VERSION = 1; // bump with every change to public/css/lang-en.css
const HIDE_CSS = `<style id="pleyi-en-hide">
html.lang-en a[href^="/services/english"],html.lang-en a[href^="/learn-english"],html.lang-en a[href^="/english"],
html.lang-en a[href^="/services/hebrew"],html.lang-en a[href^="/services/lashon"],
html.lang-en [data-he-only]{display:none!important}
</style>`;

function processHtml(html, ctx) {
  let out = "";
  const re = /<(script|style)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  let pos = 0;
  let m;
  while ((m = re.exec(html))) {
    out += translateFlat(html.slice(pos, m.index), { ...ctx, html: true });
    const [, tag, attrs, body] = m;
    let newAttrs = attrs;
    let newBody = body;
    if (tag.toLowerCase() === "script") {
      if (!ctx.collect) newAttrs = attrs.replace(/\bsrc\s*=\s*(["'])([^"']+)\1/i, (w, q, src) => (/^https?:|^\/\//.test(src) || !/\.js(\?|$)/.test(src) ? w : `src=${q}${withLangParam(src, ctx.lang)}${q}`));
      const type = (/\btype\s*=\s*["']([^"']+)/i.exec(attrs) || [])[1] || "";
      if (/ld\+json/i.test(type)) {
        try {
          newBody = JSON.stringify(translateValue(JSON.parse(body), ctx));
        } catch {
          /* leave it */
        }
      } else if (!type || /javascript|module/i.test(type)) {
        if (HEB.test(body) || /js\//.test(body)) newBody = processJs(body, ctx) ?? body;
      }
    }
    out += `<${tag}${newAttrs}>${newBody}</${tag}>`;
    pos = m.index + m[0].length;
  }
  out += translateFlat(html.slice(pos), { ...ctx, html: true });
  if (ctx.collect) return out;
  const lang = ctx.lang || "en";
  const classes = lang === "en" ? "lang-en" : `lang-en lang-${lang}`;
  out = out.replace(/<html\b([^>]*)>/i, (whole, attrs) => {
    let a = attrs.replace(/\blang\s*=\s*["'][^"']*["']/i, "").replace(/\bdir\s*=\s*["'][^"']*["']/i, "");
    if (/\bclass\s*=\s*"/i.test(a)) a = a.replace(/\bclass\s*=\s*"/i, `class="${classes} `);
    else a += ` class="${classes}"`;
    return `<html lang="${lang}" dir="ltr"${a.replace(/\s+/g, " ").replace(/\s$/, "")}>`;
  });
  out = out.replace(/<head\b[^>]*>/i, (h) => `${h}\n<script>window.PLEYI_LANG="${lang}";</script>`);
  out = out.replace(/(property="og:locale" content=")he_IL"/, `$1${(LANGS[lang] || LANGS.en).og}"`).replace(/"inLanguage":"he"/g, `"inLanguage":"${lang}"`);
  // After the page's own styles, so the English fixes win.
  const extra = `${HIDE_CSS}\n<link rel="stylesheet" href="/css/lang-en.css?v=${EN_CSS_VERSION}"/>\n`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, `${extra}</head>`);
  else out = out.replace(/<body\b[^>]*>/i, (b) => `${b}${extra}`);
  return out;
}

// Translates the strings of a JSON-like value (whole strings only).
function translateValue(value, ctx) {
  if (typeof value === "string") return HEB.test(value) ? translateFlat(value, ctx) : value;
  if (Array.isArray(value)) return value.map((v) => translateValue(v, ctx));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = translateValue(v, ctx);
    return out;
  }
  return value;
}

/* A text the code built at run time ("שיעור " + label): the whole text, or a
   dictionary key with [[n]] places whose fixed words match it, with each
   filled-in part translated on its own. */
const PH_PART = /^\[\[\d+\]\]$/;
const escRe = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, (c) => "\\" + c);

function buildPatterns(st) {
  st.patterns = new Map(); // first fixed Hebrew word → [{ re, en, order }]
  for (const [key, en] of st.dict) {
    if (!/\[\[\d+\]\]/.test(key) || /</.test(key)) continue;
    const parts = key.split(/(\[\[\d+\]\])/);
    const re = new RegExp("^" + parts.map((part) => (PH_PART.test(part) ? "(.+?)" : escRe(part))).join("") + "$");
    const order = parts.filter((part) => PH_PART.test(part)).map((part) => +part.slice(2, -2));
    const first = (key.match(/[א-ת]+/) || [""])[0];
    if (!st.patterns.has(first)) st.patterns.set(first, []);
    st.patterns.get(first).push({ re, en, order });
  }
  st.patternsFor = st.dict;
}

function translateText(text, lang = "en") {
  const dict = loadDict(lang);
  const st = stateOf(lang);
  if (typeof text !== "string" || !HEB.test(text)) return text;
  const trimmed = text.trim();
  const direct = dict.get(trimmed);
  if (direct !== undefined) return text.replace(trimmed, () => direct);
  if (st.patternsFor !== dict) buildPatterns(st);
  const words = trimmed.match(/[א-ת]+/g) || [];
  for (const w of words.slice(0, 3)) {
    for (const p of st.patterns.get(w) || []) {
      const m = p.re.exec(trimmed);
      if (!m) continue;
      const vals = {};
      p.order.forEach((n, i) => (vals[n] = translateText(m[i + 1], lang)));
      const en = p.en.replace(/\[\[(\d+)\]\]/g, (whole, n) => (vals[n] !== undefined ? vals[n] : whole));
      return text.replace(trimmed, () => en);
    }
  }
  return translateFlat(text, { dict, lang });
}

/* ── Serving ── */

const cache = new Map(); // "file path|lang" → { mtime, body }

function translatedFile(file, kind, lang = "en") {
  const dict = loadDict(lang);
  const st = fs.statSync(file);
  const hit = cache.get(file + "|" + lang);
  if (hit && hit.mtime === st.mtimeMs) return hit.body;
  const src = fs.readFileSync(file, "utf8");
  const ctx = { dict, lang, skipHiddenSubjects: true };
  let body;
  if (kind === "js") {
    const base = path.basename(file);
    body = KEEP_HEBREW_JS.has(base) ? src : processJs(src, ctx) ?? src;
    body += EPILOGUES[base] || "";
  } else body = processHtml(src, ctx);
  cache.set(file + "|" + lang, { mtime: st.mtimeMs, body });
  return body;
}

// Small additions to some scripts in English mode.
const EPILOGUES = {
  "subject-lessons.js":
    '\n;if (window.SUBJECT_SHORT_LESSONS) window.SUBJECT_SHORT_LESSONS = window.SUBJECT_SHORT_LESSONS.filter(function (l) { return l.subject !== "hebrew" && l.subject !== "lashon"; });\n',
};

function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  const m = raw.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

// The page's language when it isn't Hebrew ("en", "es"), else null.
const pickLang = (v) => (v === "he" ? null : dictReady(v) ? v : null);
function langOf(req) {
  const q = req.query && req.query.lang;
  if (q === "he" || hasLang(q)) return pickLang(q);
  return pickLang(readCookie(req, "pleyi_lang"));
}

// Any language but Hebrew (English, Spanish …).
const isEnglish = (req) => langOf(req) !== null;

function translateHtmlString(html, lang = "en") {
  return processHtml(html, { dict: loadDict(lang), lang, skipHiddenSubjects: true });
}

function mount(app) {
  app.use((req, res, next) => {
    // ?lang=en / ?lang=es / ?lang=he on a page address switches the language for good.
    if (req.query && (req.query.lang === "he" || hasLang(req.query.lang)) && !/\.js$/.test(req.path)) {
      res.cookie("pleyi_lang", req.query.lang, { maxAge: 365 * 86400000, sameSite: "lax", path: "/" });
    }
    const lang = langOf(req);
    res.vary("Cookie");
    // pleyiEnglish: any language but Hebrew (hides the English lessons and the
    // Hebrew subjects); pleyiLang: which one.
    if (lang) {
      req.pleyiEnglish = true;
      req.pleyiLang = lang;
    }
    if (!lang || (req.method !== "GET" && req.method !== "HEAD")) return next();

    if (HIDDEN_PAGES.some((re) => re.test(req.path))) return res.redirect(302, "/");

    // Scripts: /js/x.js?…&lang=en
    if (/\.js$/.test(req.path) && req.query.lang === lang) {
      const file = path.join(PUBLIC_DIR, path.normalize(req.path).replace(/^([/\\])+/, ""));
      if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file)) return next();
      try {
        const body = translatedFile(file, "js", lang);
        res.type("application/javascript; charset=utf-8");
        res.setHeader("Cache-Control", req.query.v ? "public, max-age=2592000, immutable" : "no-cache");
        return res.send(body);
      } catch (err) {
        console.warn("[i18n] script", req.path, err.message);
        return next();
      }
    }

    // Pages from the public folder (express.static would send them as they are).
    let pageFile = null;
    if (req.path === "/" || req.path === "/index.html") pageFile = path.join(PUBLIC_DIR, "index.html");
    else if (/\.html?$/.test(req.path)) pageFile = path.join(PUBLIC_DIR, path.normalize(req.path).replace(/^([/\\])+/, ""));
    if (pageFile && pageFile.startsWith(PUBLIC_DIR) && fs.existsSync(pageFile)) {
      try {
        res.type("html");
        res.setHeader("Cache-Control", "no-cache");
        return res.send(translatedFile(pageFile, "html", lang));
      } catch (err) {
        console.warn("[i18n] page", req.path, err.message);
        return next();
      }
    }

    // Pages sent with res.sendFile / res.send further on.
    const sendFile = res.sendFile.bind(res);
    res.sendFile = function (file, ...rest) {
      if (/\.html?$/i.test(file) && fs.existsSync(file)) {
        try {
          res.type("html");
          res.setHeader("Cache-Control", "no-cache");
          return res.send(translatedFile(file, "html", lang));
        } catch (err) {
          console.warn("[i18n] page", file, err.message);
        }
      }
      return sendFile(file, ...rest);
    };
    const send = res.send.bind(res);
    res.send = function (body) {
      if (typeof body === "string" && /^\s*<!doctype html|^\s*<html/i.test(body) && !/window\.PLEYI_LANG/.test(body.slice(0, 4000))) {
        body = translateHtmlString(body, lang);
      }
      return send(body);
    };
    // API answers: only the messages (error / message) — never people's own
    // data, which would be saved back translated.
    const json = res.json.bind(res);
    res.json = function (obj) {
      if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        for (const k of ["error", "message", "hint"]) {
          if (typeof obj[k] === "string" && HEB.test(obj[k])) obj = { ...obj, [k]: translateText(obj[k], lang) };
        }
      }
      return json(obj);
    };
    next();
  });
}

module.exports = {
  mount,
  isEnglish,
  langOf,
  LANGS,
  processJs,
  processHtml,
  translateFlat,
  translateText,
  translatable,
  translatedFile,
  isHiddenPath: (url) => HIDDEN_PAGES.some((re) => re.test(String(url).split(/[?#]/)[0])),
  KEEP_HEBREW_JS,
  HIDDEN_SUBJECTS,
  DICT_PATH,
  loadDict,
};
