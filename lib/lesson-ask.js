const englishPractice = require("./english-practice");

/**
 * "שאלו על השקופית" — in every lesson (the lesson player, ready-lessons.js)
 * a student asks the AI about the slide on the screen. Gemini first
 * (OpenAI only when Gemini can't answer).
 *
 *   POST /api/lesson/ask {
 *     question, history: [{ role: "user"|"ai", text }],
 *     lesson: title, area: subject, slide: the slide's text,
 *     more: its longer explanation, index, total, quiz, lang: "he"|"en"
 *   } → { ok, reply, ai }
 *
 * Without an AI key, over the limits, or when the model fails, a short
 * "try again" line comes back (ai: false). Nothing the user writes is saved.
 */

const MAX_QUESTION = 300;
const MAX_HISTORY = 6;
const MAX_SLIDE = 2000;
const ASK_TIMEOUT_MS = 30000;
// Per visitor, and for the whole site in a day (to keep the AI bill small).
const PER_HOUR = 40;
const PER_DAY_ALL = 2000;

const visits = new Map();
let day = { date: "", count: 0 };

function allowed(ip) {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (day.date !== today) day = { date: today, count: 0 };
  if (day.count >= PER_DAY_ALL) return false;
  const recent = (visits.get(ip) || []).filter((t) => now - t < 3600000);
  if (recent.length >= PER_HOUR) {
    visits.set(ip, recent);
    return false;
  }
  recent.push(now);
  visits.set(ip, recent);
  day.count++;
  // Forgets visitors who went quiet, so the map stays small.
  if (visits.size > 5000) {
    for (const [key, times] of visits) if (!times.some((t) => now - t < 3600000)) visits.delete(key);
  }
  return true;
}

const line = (value, max) =>
  String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

// The slide's lines stay lines (one idea each), without empty ones.
const block = (value, max) =>
  String(value || "")
    .split(/\n+/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, max);

function cleanInput(body) {
  const history = (Array.isArray(body?.history) ? body.history : [])
    .filter((m) => m && (m.role === "user" || m.role === "ai") && typeof m.text === "string")
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, text: line(m.text, 500) }))
    .filter((m) => m.text);
  const total = Math.max(0, Math.min(200, Number(body?.total) || 0));
  return {
    question: line(body?.question, MAX_QUESTION),
    history,
    lesson: line(body?.lesson, 140),
    area: line(body?.area, 60),
    slide: block(body?.slide, MAX_SLIDE),
    more: block(body?.more, 800),
    index: Math.max(0, Math.min(total, Number(body?.index) || 0)),
    total,
    quiz: !!body?.quiz,
    en: body?.lang === "en",
  };
}

function systemPrompt(en) {
  return [
    "You are the friendly helper teacher inside a lesson on Pleyi (פלייסקול), an Israeli learning website for kids aged 6–14.",
    "The student is looking at one slide of a lesson and asks you about it. Your one job: help them understand THIS slide and its lesson.",
    "",
    "Rules:",
    en
      ? "- Write ONLY in very simple English, as to a young child. Never write Hebrew."
      : "- Write ONLY in very simple Hebrew, as to a young child, even when they write in English. English words the lesson teaches may appear inside a Hebrew line.",
    "- 2–4 short lines, each under 12 words and one idea, separated by \\n. A small example helps a lot.",
    "- No greeting and no \"I'm here to help\": answer right away.",
    en
      ? "- Speak to the reader as a friend (you, let's)."
      : "- Speak to the reader in the plural (נסו, שימו לב, תחשבו), like the site does. You are a boy: speak of yourself in the masculine.",
    "- Explain with what the slide shows. Don't teach far beyond the lesson; if they ask what comes later, give a tiny taste and say the lesson gets there.",
    "- A quiz slide (QUIZ: yes): never say which option is right. Give a hint that helps them think, then let them choose.",
    "- \"I didn't understand\" / \"explain again\": explain the slide's main idea again, other words, simpler, with a new example.",
    "- Anything not about learning (personal questions, news, chat, anything not for kids): say kindly that you help with this lesson, and offer a question about it.",
    "- Never ask for personal details (name, phone, address, school) and don't repeat them.",
    "- No emoji, no markdown, no links, no addresses.",
    "- No romance, no girls' or women's names, nothing scary or violent. Examples use boys, animals and objects.",
    "- When you're not sure of a fact, say so simply instead of guessing.",
    "",
    'Return JSON only: {"reply": "line\\nline"}',
  ].join("\n");
}

function userPrompt(input) {
  return [
    `LESSON: ${input.lesson || "-"}${input.area ? ` (${input.area})` : ""}`,
    `SLIDE: ${input.index + 1} of ${input.total || "?"}${input.quiz ? " — QUIZ: yes" : ""}`,
    "WHAT THE SLIDE SHOWS:",
    input.slide || "(a picture without text)",
    ...(input.more ? ["", "THE SLIDE'S LONGER EXPLANATION (for you, the student may not see it):", input.more] : []),
    "",
    "CONVERSATION:",
    ...input.history.map((m) => `${m.role === "ai" ? "teacher" : "student"}: ${m.text}`),
    `student: ${input.question}`,
  ].join("\n");
}

function cleanReply(text) {
  return String(text || "")
    .replace(/\p{Extended_Pictographic}|️/gu, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*#_`]/g, "")
    .split(/\n+/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 6)
    .join("\n")
    .slice(0, 600);
}

const NO_AI = { he: "אני לא יכול לענות עכשיו.\nנסו שוב עוד מעט", en: "I can't answer right now.\nPlease try again soon" };
const TOO_MANY = { he: "שאלתם הרבה שאלות.\nנסו שוב בעוד שעה", en: "You asked a lot of questions.\nPlease try again in an hour" };

async function ask(body, ip) {
  const input = cleanInput(body);
  if (!input.question) {
    const err = new Error("Empty question");
    err.status = 400;
    throw err;
  }
  const lang = input.en ? "en" : "he";
  if (!englishPractice.isConfigured()) return { reply: NO_AI[lang], ai: false };
  if (!allowed(ip)) return { reply: TOO_MANY[lang], ai: false };
  let timer;
  try {
    const answer = await Promise.race([
      englishPractice.askModel(systemPrompt(input.en), userPrompt(input), 0.3, { prefer: "gemini", fast: true }),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("The answer took too long")), ASK_TIMEOUT_MS);
      }),
    ]);
    // Now and then the model names the field otherwise.
    const reply = cleanReply(answer?.reply || answer?.text || answer?.answer || answer?.message);
    if (!reply) throw new Error("Empty reply");
    return { reply, ai: true };
  } catch (err) {
    console.warn(`[lesson-ask] ${err.message.split("\n")[0]}`);
    return { reply: NO_AI[lang], ai: false };
  } finally {
    clearTimeout(timer);
  }
}

/** Adds POST /api/lesson/ask to an express app. */
function mount(app, clientIp) {
  app.post("/api/lesson/ask", async (req, res) => {
    try {
      res.json({ ok: true, ...(await ask(req.body, clientIp(req))) });
    } catch (e) {
      res.status(e.status || 500).json({ ok: false, error: e.message });
    }
  });
}

module.exports = { mount, ask, _internal: { cleanInput, systemPrompt, userPrompt, cleanReply } };
