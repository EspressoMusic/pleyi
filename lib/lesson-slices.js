/* Speed: public/js/subject-lessons.js holds the lessons of every subject
   (2 MB). A page that needs one subject gets only that subject's part:
     /js/subject-lessons.js?v=N&only=road
   The file stays the one place the lessons are written; the part is cut from
   it here, kept until the file changes, and translated like the whole file
   when the site is in English.
   - The road-safety site asks for "road" in its script tag.
   - /services/<subject> (one page, subject.html) gets its subject added to
     the script's address when it's sent (subjectPage below).
   - An address without ?only= still gets the whole file (the lessons
     library, the teacher's room, the live lesson). */
const fs = require("fs");
const path = require("path");
const acorn = require("acorn");
const siteI18n = require("./site-i18n");

const PUBLIC_DIR = path.join(__dirname, "..", "public");
const FILE = path.join(PUBLIC_DIR, "js", "subject-lessons.js");
const SUBJECT_PAGE = path.join(PUBLIC_DIR, "services", "subject.html");
const LONG_CACHE = "public, max-age=2592000, immutable";

let parsed = null; // { mtime, lessons: [{ subject, src }] }
const slices = new Map(); // "subjects|lang" → { dict, body }; emptied when the file changes

// The file's lessons, each as its own piece of source text.
function lessons() {
  const mtime = fs.statSync(FILE).mtimeMs;
  if (parsed && parsed.mtime === mtime) return parsed.lessons;
  const src = fs.readFileSync(FILE, "utf8");
  const ast = acorn.parse(src, { ecmaVersion: "latest" });
  const expr = ast.body.length === 1 && ast.body[0].expression;
  const target = expr && expr.type === "AssignmentExpression" && expr.left;
  if (!target || target.type !== "MemberExpression" || target.property.name !== "SUBJECT_SHORT_LESSONS" || expr.right.type !== "ArrayExpression") {
    throw new Error("subject-lessons.js is not one `window.SUBJECT_SHORT_LESSONS = [...]`");
  }
  const list = expr.right.elements.map((el) => {
    const prop = el.type === "ObjectExpression" && el.properties.find((p) => p.type === "Property" && !p.computed && (p.key.name === "subject" || p.key.value === "subject"));
    if (!prop || prop.value.type !== "Literal") throw new Error(`a lesson without a plain subject at ${el.start}`);
    return { subject: prop.value.value, src: src.slice(el.start, el.end) };
  });
  parsed = { mtime, lessons: list };
  slices.clear();
  return list;
}

// The script for `subjects`, in Hebrew (lang null) or translated.
function sliceBody(subjects, lang) {
  const list = lessons();
  const key = `${subjects.join(",")}|${lang || "he"}`;
  const dict = lang ? siteI18n.loadDict(lang) : null;
  const hit = slices.get(key);
  if (hit && hit.dict === dict) return hit.body;
  // In English the Hebrew-language subjects are left out, as in the whole file.
  const chosen = list.filter((l) => subjects.includes(l.subject) && !(lang && siteI18n.HIDDEN_SUBJECTS.has(l.subject)));
  let body = `/* subject-lessons.js, only: ${subjects.join(", ")} (lib/lesson-slices.js) */\nwindow.SUBJECT_SHORT_LESSONS = [\n  ${chosen.map((l) => l.src).join(",\n  ")}\n];\n`;
  if (lang) body = siteI18n.processJs(body, { dict, lang, skipHiddenSubjects: true }) ?? body;
  slices.set(key, { dict, body });
  return body;
}

// "road", "math", … from ?only=road (or "math,science").
function subjectsOf(only) {
  if (typeof only !== "string") return null;
  const list = only.split(",").filter((s) => /^[a-z-]{1,30}$/.test(s));
  return list.length ? [...new Set(list)].sort() : null;
}

// subject.html for the page's language, with its lessons script asking for
// the page's subject only.
let subjectHtml = null; // { mtime, body }
function subjectPage(req, res, slug) {
  try {
    let html;
    if (req.pleyiLang) html = siteI18n.translatedFile(SUBJECT_PAGE, "html", req.pleyiLang);
    else {
      const mtime = fs.statSync(SUBJECT_PAGE).mtimeMs;
      if (!subjectHtml || subjectHtml.mtime !== mtime) subjectHtml = { mtime, body: fs.readFileSync(SUBJECT_PAGE, "utf8") };
      html = subjectHtml.body;
    }
    const out = html.replace(/(\/js\/subject-lessons\.js\?v=\d+)(?!&only=)/, `$1&only=${slug}`);
    res.type("html");
    res.setHeader("Cache-Control", "no-cache");
    return res.send(out);
  } catch (err) {
    console.warn("[lesson-slices] page", slug, err.message);
    return res.sendFile(SUBJECT_PAGE);
  }
}

function mount(app) {
  app.get("/js/subject-lessons.js", (req, res, next) => {
    const subjects = subjectsOf(req.query.only);
    if (!subjects) return next();
    try {
      const lang = siteI18n.langOf(req);
      res.vary("Cookie");
      const body = sliceBody(subjects, lang && req.query.lang === lang ? lang : null);
      res.type("application/javascript; charset=utf-8");
      res.setHeader("Cache-Control", req.query.v ? LONG_CACHE : "no-cache");
      return res.send(body);
    } catch (err) {
      console.warn("[lesson-slices]", err.message);
      return next();
    }
  });
}

module.exports = { mount, subjectPage, sliceBody, subjectsOf };
