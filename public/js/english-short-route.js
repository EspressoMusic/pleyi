/* The English short route ("מסלול מקוצר", the user's ask, 2026-12-23):
   the topics a student can't do without, three a stage. The progress map
   (progress-road.js) draws it; while `only` is true ("בינתיים", 2026-12-23)
   it is the only route anyone sees: the map has no "מפה מורחבת" plank, and
   the English topics page and the lesson libraries (student file, /my-room,
   /learn-english) list its stages instead of the whole path. The other
   topics keep their pages and links. `only: false` brings the whole path
   back.

   Each stage takes its id, test and sign from `stage` (a stage of
   ENGLISH_PATH), its topics from any stage of the path, in this order;
   `title` (`titleEn`) renames it. `keep` are the path's stages listed after them as they
   are; `add` puts topics of the road in one (telling-time sits in the
   special stage, as on the map). */
(function () {
  const ROUTE = {
    only: true,
    stages: [
      { stage: "read-letters", topics: ["letters", "phonics", "sight-words"] },
      { stage: "first-sentence", topics: ["pronouns", "tobe", "plurals"] },
      { stage: "what-i-do", topics: ["have-has", "prepositions", "verbs"] },
      // telling-time moved to the special stage (END_TOPICS in progress-road.js);
      // articles (a/an/the, this/that) added (the user's ask, 2026-12-23).
      { stage: "say-and-ask", title: "שואלים ועונים", titleEn: "Asking and Answering", topics: ["articles", "negation", "questions"] },
      { stage: "now-and-then", topics: ["present-simple", "past-simple", "irregular-verbs"] },
      // What reading passages need most that the route lacked (the user's
      // ask, 2026-12-24): 's / his / their, must / should / might (can is in
      // irregular-verbs) and because / but / so.
      { stage: "longer-sentences", topics: ["possessives", "modals", "connectors"] },
    ],
    keep: [{ stage: "read-and-understand", add: ["telling-time"] }, { stage: "reading-topics" }, { stage: "vocabulary-words" }],
  };
  window.ENGLISH_SHORT_ROUTE = ROUTE;

  // A stage of the path as its stage tests ask it: while `only`, a stage
  // of the route asks the route's topics, not the path's (english-learning.js
  // stageTestOf, lib/english-map.js).
  window.englishTestStage = function (stage) {
    const group = ROUTE.only && stage && ROUTE.stages.find((g) => g.stage === stage.id);
    return group ? { ...stage, topics: group.topics } : stage;
  };

  // The path (ENGLISH_PATH's stages: { id, title, topics: [ids] }) as the
  // lists show it: the whole path unless `only`.
  window.englishShownPath = function (path) {
    if (!ROUTE.only || !path?.length) return path || [];
    const byId = new Map(path.map((stage) => [stage.id, stage]));
    const known = new Set(path.flatMap((stage) => stage.topics));
    const has = (ids) => ids.filter((id) => known.has(id));
    const short = ROUTE.stages
      .map((group) => {
        const stage = byId.get(group.stage);
        const topics = has(group.topics);
        return stage && topics.length ? { ...stage, ...(group.title ? { title: group.title, titleEn: group.titleEn } : {}), topics } : null;
      })
      .filter(Boolean);
    const kept = ROUTE.keep
      .map((keep) => {
        const stage = byId.get(keep.stage);
        return stage ? { ...stage, topics: [...has(keep.add || []), ...stage.topics] } : null;
      })
      .filter(Boolean);
    return short.length ? [...short, ...kept] : path;
  };
})();
