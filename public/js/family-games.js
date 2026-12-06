/* Parents and kids (/services/family) — thinking and learning games for a
   parent and a child to play together on one phone or tablet. The board
   games take turns and keep the score; the talk games are cards to answer
   together. All the content lives here; each game's `kind` has its screen
   in KINDS. The game screen reuses the class-games look (class-games.css). */

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);

  const grid = $("#familyGamesGrid");
  if (!grid) return;

  // The site in English (lib/site-i18n.js translates the Hebrew strings);
  // a few short words are spelled out here, where one word alone is unclear.
  const EN = window.PLEYI_LANG === "en";

  // The two players: "a" is the parent (teal), "b" the child (yellow).
  const PLAYERS = {
    a: { name: EN ? "Parent" : "הורה", the: EN ? "the parent" : "ההורה", turn: "תור ההורה", win: "ההורה ניצח!", first: "ההורה הביא ראשון" },
    b: { name: EN ? "Kid" : "ילד", the: EN ? "the kid" : "הילד", turn: "תור הילד", win: "הילד ניצח!", first: "הילד הביא ראשון" },
  };
  const other = (p) => (p === "a" ? "b" : "a");

  // --- Content ---
  const TALK_TO = { both: "שאלה לשניכם", parent: "שאלה להורה", kid: "שאלה לילד" };
  const TALK = [
    ["both", "מה היה הרגע הכי טוב היום?"],
    ["both", "מה הדבר הכי מצחיק שקרה השבוע?"],
    ["both", "אם היה אפשר לבחור כוח־על אחד, איזה כוח זה היה?"],
    ["both", "איזה מקום בעולם הכי מעניין לבקר בו?"],
    ["both", "מה המאכל הכי טעים בעולם?"],
    ["both", "מה הזיכרון הכי יפה מטיול משפחתי?"],
    ["both", "אם הייתה לנו חיית מחמד חדשה, איזו חיה זו הייתה ואיך היינו קוראים לה?"],
    ["both", "מה למדת השבוע שלא ידעת קודם?"],
    ["both", "איזה דבר טוב אפשר לעשות מחר בשביל מישהו?"],
    ["both", "אם היה לנו יום חופש שלם ביחד, מה היינו עושים?"],
    ["both", "מה הדבר שהכי משמח אותך?"],
    ["both", "איזה ספר או סיפור הכי אהוב עליך?"],
    ["both", "מה עוזר לך להירגע כשמשהו מעצבן?"],
    ["both", "על מה הכי גאים השנה?"],
    ["both", "אם היה אפשר להמציא חג חדש, מה היו חוגגים בו?"],
    ["both", "איזו חיה הכי דומה לך, ולמה?"],
    ["both", "מה הדבר הכי יפה שראית בטבע?"],
    ["both", "מה אפשר לשנות בבית כדי שיהיה עוד יותר כיף?"],
    ["both", "אם היה לנו רובוט שעוזר בבית, מה הוא היה עושה?"],
    ["both", "מתי בפעם האחרונה צחקת כל כך שכאבה הבטן?"],
    ["both", "מה היית רוצה ללמוד לעשות השנה?"],
    ["both", "איזה משחק הכי כיף לשחק ביחד?"],
    ["both", "על מה אפשר להגיד תודה היום?"],
    ["both", "מה החלום הכי גדול שלך?"],
    ["both", "איזה מקצוע הכי מעניין לעבוד בו?"],
    ["both", "מה המאכל הכי מוזר שטעמת?"],
    ["both", "אם היה אפשר לבלות יום אחד בתוך סרט מצויר, איזה סרט זה היה?"],
    ["both", "מה הדבר הכי קשה שהצלחת לעשות?"],
    ["parent", "מה היה המשחק הכי אהוב עליך בילדות?"],
    ["parent", "מה הדבר הכי שובב שעשית בילדות?"],
    ["parent", "איך נראה בית הספר שלך פעם?"],
    ["parent", "באיזה מקצוע חלמת לעבוד כשהיית ילד?"],
    ["parent", "איזה סיפור מצחיק קרה כשהילד היה תינוק?"],
    ["parent", "מה הדבר שהכי אוהבים בילד?"],
    ["parent", "מה הייתה המתנה הכי טובה שקיבלת בילדות?"],
    ["kid", "מה הדבר שהכי כיף לעשות עם ההורה?"],
    ["kid", "אם היית ההורה ליום אחד, מה היית משנה בבית?"],
    ["kid", "מה היית רוצה ללמד את ההורה?"],
    ["kid", "מה הדבר שהכי אהבת השבוע בבית הספר?"],
    ["kid", "מי החבר הכי טוב שלך, ומה הכי כיף לעשות איתו?"],
  ];

  const RATHER = [
    ["לבשל ארוחה ביחד", "לאפות עוגה ביחד"],
    ["טיול משפחתי בים", "טיול משפחתי ביער"],
    ["ערב משחקי קופסה", "ערב של בניית מבצר מכריות"],
    ["לטוס לירח", "לצלול לתחתית הים"],
    ["חיית מחמד שמדברת", "חיית מחמד שעפה"],
    ["לגור בבית על עץ", "לגור בספינה"],
    ["יום שבו הילד מחליט הכל", "יום שבו ההורה מחליט הכל"],
    ["להיות קטנים כמו נמלה ליום אחד", "להיות גבוהים כמו ג'ירפה ליום אחד"],
    ["לדעת לדבר עם חיות", "לדעת לעוף"],
    ["פיקניק בפארק", "פיקניק בסלון"],
    ["לקרוא סיפור לפני השינה", "להמציא סיפור לפני השינה"],
    ["ארוחת בוקר בחוץ", "ארוחת ערב בחוץ"],
    ["לבנות מגדל קוביות ענק", "לצייר ציור ענק ביחד"],
    ["טיול אופניים", "טיול ברגל בטבע"],
    ["לגדל עגבניות בגינה", "לגדל דגים באקווריום"],
    ["לישון באוהל בחצר", "לישון בבית על עץ"],
    ["יום שלג", "יום ים"],
    ["רובוט שמסדר את החדר", "רובוט שמכין ארוחת ערב"],
    ["לאכול רק פיצה שבוע שלם", "לאכול רק פסטה שבוע שלם"],
    ["לבקר בגן חיות", "לבקר במוזיאון מדע"],
    ["להיות שף ליום אחד", "להיות טייס ליום אחד"],
    ["כוח לעצור את הזמן", "כוח לחזור אחורה בזמן"],
    ["מחבואים בחושך עם פנסים", "חיפוש אוצר בבית"],
    ["לשיר ביחד", "לנגן ביחד"],
    ["לטפס על הר", "לשוט בסירה"],
    ["לחזור לימי הדינוזאורים", "לבקר בעתיד"],
    ["חתול", "כלב"],
    ["קיץ כל השנה", "חורף כל השנה"],
    ["לבנות רובוט", "לבנות חללית"],
    ["לגור ליד הים", "לגור בהרים"],
  ];

  const RIDDLES = [
    ["מה עולה ואף פעם לא יורד?", "הגיל שלך"],
    ["מה נהיה רטוב יותר ככל שהוא מייבש?", "מגבת"],
    ["יש לו שיניים, אבל הוא לא נושך. מה זה?", "מסרק"],
    ["יש לו צוואר, אבל אין לו ראש. מה זה?", "בקבוק"],
    ["מה אפשר לשבור בלי לגעת בו?", "הבטחה"],
    ["מה מלא חורים, ובכל זאת מחזיק מים?", "ספוג"],
    ["ככל שלוקחים ממנו יותר, הוא נהיה גדול יותר. מה זה?", "בור"],
    ["מה הולך ומתקצר ככל שהוא בוער?", "נר"],
    ["לאבא של דני יש שלושה בנים: יוסי, משה, ו...?", "דני"],
    ["מה שייך לך, אבל אחרים משתמשים בו יותר ממך?", "השם שלך"],
    ["תרנגול הטיל ביצה על גג משופע. לאיזה צד היא תתגלגל?", "לאף צד: תרנגולים לא מטילים ביצים"],
    ["בחדר יש 4 פינות. בכל פינה יושב חתול, ומול כל חתול יושבים 3 חתולים. כמה חתולים יש בחדר?", "4 חתולים"],
    ["מה קל כמו נוצה, אבל אף אחד לא יכול להחזיק אותו הרבה זמן?", "הנשימה שלך"],
    ["כמה חודשים בשנה יש בהם 28 ימים?", "כל החודשים"],
    ["אני תמיד לפניך, אבל אי אפשר לראות אותי. מה אני?", "העתיד"],
    ["בסל יש 3 תפוחים. לוקחים ממנו 2. כמה תפוחים יש ביד?", "2"],
    ["מה שוקל יותר: קילו נוצות או קילו ברזל?", "אותו דבר: שניהם קילו"],
    ["יש לו רגליים, אבל הוא לא הולך. מה זה?", "שולחן או כיסא"],
    ["יש לו כובע, אבל אין לו ראש. מה זה?", "פטרייה"],
    ["שני אבות ושני בנים הלכו לדוג. כל אחד תפס דג אחד, אבל יש רק 3 דגים. איך?", "הם סבא, אבא ונכד"],
    ["לפני שנתיים רוני היה בן 6. בן כמה הוא היום?", "8"],
    ["חילזון בתחתית בור בעומק 5 מטר. ביום הוא מטפס 3 מטר, ובלילה מחליק 2 מטר. באיזה יום הוא יוצא?", "ביום השלישי"],
    ["אני מספר. אם מכפילים אותי ב־2 ומוסיפים 3, מקבלים 11. מי אני?", "4"],
    ["מה יורד ואף פעם לא עולה?", "גשם"],
    ["מה מסתובב כל הזמן, ואף פעם לא מסתחרר?", "כדור הארץ"],
    ["אפשר להחזיק אותו ביד שמאל, אבל אף פעם לא ביד ימין. מה זה?", "המרפק של יד ימין"],
    ["מה יש לו פנים ושתי ידיים, אבל אין לו רגליים?", "שעון"],
    ["רועה עם 10 כבשים. כולן חוץ מ־7 ברחו. כמה כבשים נשארו?", "7"],
    ["מה נכנס למים ויוצא בלי להירטב?", "צל"],
    ["מה יש בלילה ובבוקר כבר לא? (וזה לא החושך)", "כוכבים בשמיים"],
  ];

  const HINT_KIND = { animal: "חיה", thing: "חפץ", food: "אוכל", place: "מקום", nature: "בטבע", ride: "כלי תחבורה" };
  const WORDS = [
    ["פיל", "animal"], ["ג'ירפה", "animal"], ["אריה", "animal"], ["דולפין", "animal"], ["תנין", "animal"],
    ["פינגווין", "animal"], ["נמלה", "animal"], ["דבורה", "animal"], ["ינשוף", "animal"], ["צב", "animal"],
    ["קנגורו", "animal"], ["זברה", "animal"], ["פרפר", "animal"], ["כריש", "animal"], ["תמנון", "animal"],
    ["מטרייה", "thing"], ["מקרר", "thing"], ["שעון", "thing"], ["משקפיים", "thing"], ["כרית", "thing"],
    ["מברשת שיניים", "thing"], ["פנס", "thing"], ["כדורגל", "thing"], ["גיטרה", "thing"], ["מספריים", "thing"],
    ["עיפרון", "thing"], ["מחשב", "thing"], ["סולם", "thing"], ["מפתח", "thing"], ["כובע", "thing"],
    ["תפוח", "food"], ["בננה", "food"], ["אבטיח", "food"], ["פיצה", "food"], ["גלידה", "food"],
    ["לחם", "food"], ["עוגה", "food"], ["ביצה", "food"], ["גזר", "food"], ["שוקולד", "food"],
    ["ענן", "nature"], ["קשת בענן", "nature"], ["שמש", "nature"], ["ירח", "nature"], ["הר געש", "nature"],
    ["עץ", "nature"], ["שלג", "nature"], ["מפל", "nature"],
    ["ים", "place"], ["טירה", "place"], ["ספרייה", "place"], ["גן חיות", "place"], ["בית חולים", "place"], ["מגדלור", "place"],
    ["אופניים", "ride"], ["מסוק", "ride"], ["ספינה", "ride"], ["רכבת", "ride"], ["חללית", "ride"], ["אוטובוס", "ride"],
  ];

  const STORY = {
    hero: [
      "דרקון קטן שמפחד מאש", "רובוט שלא יודע לצחוק", "ילד שמצא מפה ישנה", "חתול שרוצה להיות טייס",
      "דינוזאור שאוהב ספרים", "צב שרץ מהר מכולם", "ינשוף שלא מצליח להירדם", "סבא קוסם",
      "פינגווין שגר במדבר", "אסטרונאוט צעיר", "פיל שמפחד מעכברים", "שוטר עם כלב חכם",
    ],
    place: [
      "בחלל", "מתחת לים", "בטירה עתיקה", "בג'ונגל", "בבית הספר בלילה", "על ענן",
      "במדבר", "בתוך מחשב", "באי בודד", "בעיר של צעצועים", "בקוטב הצפוני", "ברכבת שלא עוצרת",
    ],
    problem: [
      "המפתח של הבית נעלם", "השמש שכחה לזרוח", "כל הצבעים בעולם נעלמו", "התחילה סופה גדולה",
      "החבר הכי טוב הלך לאיבוד", "הגשר היחיד נשבר", "מישהו לקח את הירח", "כולם נרדמו חוץ מהגיבור",
      "המים בעיר נגמרו", "הרובוטים התחילו לעשות שטויות", "מפה סודית נקרעה לשלושה חלקים", "ביצה ענקית התחילה לזוז",
    ],
    item: [
      "מטרייה מעופפת", "משקפיים שרואים דרך קירות", "נעליים קופצות", "פנס קסום", "מפתח זהב",
      "שעון שעוצר את הזמן", "כדור שמדבר", "מפה שמשנה צורה", "כובע שמבין חיות", "שטיח מעופף",
      "עיפרון שכל מה שמציירים בו נהיה אמיתי", "בקבוק עם פתק בפנים",
    ],
    twist: [
      "מטרייה", "פיצה", "טיל", "ענן", "בלון", "מסוק", "אוצר", "גמל", "סולם", "עוגה",
      "צוללת", "תוכי", "שוקולד", "מצלמה", "גיטרה",
    ],
  };
  const STORY_LABELS = { hero: "הגיבור", place: "המקום", problem: "הבעיה", item: "חפץ מיוחד" };

  const HUNT = [
    "משהו עגול", "משהו רך", "משהו שמשמיע קול", "שלושה דברים בצבע כחול", "משהו קטן יותר מאגודל",
    "משהו שיש לו גלגלים", "משהו שאפשר לקרוא בו", "משהו מהמטבח שאינו אוכל", "משהו מעץ", "משהו חלק",
    "משהו שאפשר לפתוח ולסגור", "שני דברים שהם זוג", "משהו קל כמו נוצה", "משהו מפלסטיק", "משהו שמאיר",
    "משהו שיש עליו מספרים", "משהו שמריח טוב", "משהו מצחיק", "משהו בצורת ריבוע", "משהו שאפשר להתכרבל בו",
    "משהו שמזכיר טיול", "משהו ירוק", "משהו שעושה רעש כשמנערים אותו", "משהו שיש בו כפתורים",
  ];

  // Each pair in one string, so a word is never translated without its partner.
  const OPPOSITES = [
    "גדול – קטן", "חם – קר", "יום – לילה", "למעלה – למטה", "מהר – לאט",
    "פתוח – סגור", "שמח – עצוב", "רטוב – יבש", "ארוך – קצר", "רחוק – קרוב",
    "ריק – מלא", "חזק – חלש", "ימין – שמאל", "ראשון – אחרון", "נקי – מלוכלך",
    "רועש – שקט", "גבוה – נמוך", "בהיר – חשוך",
  ];

  // Shapes for the little ones (memory and patterns), drawn in a 100×100 box.
  const SHAPES = {
    circle: '<circle cx="50" cy="50" r="38"/>',
    square: '<rect x="14" y="14" width="72" height="72" rx="8"/>',
    triangle: '<path d="M50 10 L91 86 H9 Z"/>',
    star: '<path d="M50 6 L61 37 L94 38 L68 58 L77 90 L50 71 L23 90 L32 58 L6 38 L39 37 Z"/>',
    heart: '<path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 21 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z"/>',
    diamond: '<path d="M50 6 L90 50 L50 94 L10 50 Z"/>',
    moon: '<path d="M64 8 A43 43 0 1 0 92 70 A35 35 0 0 1 64 8 Z"/>',
    plus: '<path d="M36 8 H64 V36 H92 V64 H64 V92 H36 V64 H8 V36 H36 Z"/>',
    hexagon: '<path d="M28 10 H72 L94 50 L72 90 H28 L6 50 Z"/>',
    drop: '<path d="M50 6 C66 30 82 48 82 64 A32 32 0 0 1 18 64 C18 48 34 30 50 6 Z"/>',
  };
  const SHAPE_COLORS = ["#00c9b7", "#ffe135", "#ff7eb6", "#ff9f40", "#a66bff", "#4d8dff", "#34c759", "#ff5c5c"];

  const CODE_COLORS = [
    { fill: "#ff5c5c", name: "אדום" },
    { fill: "#4d8dff", name: "כחול" },
    { fill: "#34c759", name: "ירוק" },
    { fill: "#ffe135", name: "צהוב" },
    { fill: "#a66bff", name: "סגול" },
    { fill: "#ff9f40", name: "כתום" },
  ];
  const CODE_LEN = 4;
  const CODE_TRIES = 10;

  const DOTS_N = 4; // boxes on each side
  const STICKS = 20;
  const DUEL_GOAL = 10;
  const DUEL_LEVELS = { easy: "קל", mid: "בינוני", hard: "קשה" };
  const HUNT_SECONDS = 60;
  const PEEK_MS = 3000;

  const MEMORY_SETS = { shapes: "צורות וצבעים", opposites: "הפכים", plus: "חיבור", times: "לוח הכפל" };
  const PATTERN_SETS = { shapes: "צורות", numbers: "מספרים", hard: "אתגר" };
  const SECRET_RANGES = { 20: "1 עד 20", 100: "1 עד 100" };

  // --- The games: one card each ---
  const GAMES = [
    { id: "four", kind: "four", type: "think", ages: ["mid", "big"], title: "ארבע בשורה",
      back: ["דיסקית אחת בכל תור", "ארבע בשורה מנצחות"] },
    { id: "memory", kind: "memory", type: "learn", ages: ["small", "mid", "big"], title: "זיכרון זוגות",
      back: ["הופכים 2 קלפים", "זוג שמצאתם שלכם"] },
    { id: "duel", kind: "duel", type: "learn", ages: ["mid", "big"], title: "דו-קרב חשבון",
      back: ["כל אחד ברמה שלו", "הראשון ל־10 מנצח"] },
    { id: "dots", kind: "dots", type: "think", ages: ["mid", "big"], title: "נקודות וריבועים",
      back: ["מותחים קו בתורות", "ריבוע שסגרתם שלכם"] },
    { id: "code", kind: "code", type: "think", ages: ["mid", "big"], title: "הקוד הסודי",
      back: ["מנחשים 4 צבעים", "רמז אחרי כל ניסיון"] },
    { id: "secret", kind: "secret", type: "learn", ages: ["small", "mid", "big"], title: "המספר הסודי",
      back: ["מנחשים בתורות", "רמז: גדול או קטן"] },
    { id: "patterns", kind: "patterns", type: "think", ages: ["small", "mid", "big"], title: "מה בא אחר כך?",
      back: ["מגלים את החוק", "ופותרים ביחד"] },
    { id: "sticks", kind: "sticks", type: "think", ages: ["mid", "big"], title: "המקל האחרון",
      back: ["לוקחים 1, 2 או 3", "האחרון מנצח"] },
    { id: "riddles", kind: "riddles", type: "think", ages: ["mid", "big"], title: "חידות לשניים", items: RIDDLES,
      back: ["חידה אחת בכל פעם", "חושבים ביחד"] },
    { id: "twenty", kind: "twenty", type: "talk", ages: ["small", "mid", "big"], title: "20 שאלות", items: WORDS,
      back: ["אחד רואה מילה", "השני שואל כן או לא"] },
    { id: "talk", kind: "talk", type: "talk", ages: ["small", "mid", "big"], title: "שאלות לשיחה", items: TALK,
      back: ["שאלה אחת בכל פעם", "גם ההורה עונה"] },
    { id: "rather", kind: "rather", type: "talk", ages: ["small", "mid", "big"], title: "מה הייתם מעדיפים?", items: RATHER,
      back: ["שתי אפשרויות", "בוחרים ומסבירים"] },
    { id: "story", kind: "story", type: "create", ages: ["small", "mid", "big"], title: "ממציאים סיפור",
      back: ["ארבעה קלפים", "כל אחד מוסיף משפט"] },
    { id: "hunt", kind: "hunt", type: "move", ages: ["small", "mid"], title: "מצאו בבית", items: HUNT,
      back: ["מחפשים בבית בזמן", "הראשון מקבל נקודה"] },
  ];

  const TYPES = { think: "חשיבה", learn: "לימוד", talk: "שיחה", create: "דמיון", move: "תנועה" };
  const AGES = { small: "גיל 4–6", mid: "גיל 6–9", big: "גיל 9+" };

  const ICONS = {
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="5.5" r="1.4" fill="currentColor" stroke-width="1.6"/><path d="M12 11v8.5"/></svg>`,
    turnBack: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 3.5V9h5.5"/></svg>`,
  };

  // --- Helpers ---
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

  function pickFrom(list, avoid) {
    const pool = list.length > 1 ? list.filter((x) => x !== avoid) : list;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function shapeSvg([shape, color]) {
    return `<svg class="fg-shape" viewBox="0 0 100 100" aria-hidden="true"><g fill="${color}" stroke="#000" stroke-width="6" stroke-linejoin="round">${SHAPES[shape]}</g></svg>`;
  }

  // Shape-and-color tokens, every one different in both.
  function shapeTokens(n) {
    const shapes = shuffle(Object.keys(SHAPES));
    const colors = shuffle(SHAPE_COLORS);
    return Array.from({ length: n }, (_, i) => [shapes[i], colors[i % colors.length]]);
  }

  const ltr = (text) => `<bdi dir="ltr">${escapeHtml(text)}</bdi>`;

  // --- The cards grid ---
  grid.innerHTML = GAMES.map((g) => `
    <article class="cg-card fg-card" data-game="${g.id}">
      <button type="button" class="cg-card-info fg-card-info" aria-pressed="false" aria-label="${escapeHtml(`בקצרה על המשחק ${g.title}`)}" title="בקצרה">${ICONS.info}</button>
      <span class="cg-card-title">${escapeHtml(g.title)}</span>
      <span class="fg-card-back" aria-hidden="true">
        <span class="fg-card-back-text">${g.back.map((line) => `<span>${escapeHtml(line)}</span>`).join("")}</span>
      </span>
      <button type="button" class="btn btn-primary btn-candy font-cartoon cg-card-play">שחק</button>
    </article>`).join("");

  // The back's two lines shrink until they fit the card.
  function fitBack(card) {
    const box = $(".fg-card-back", card);
    const text = $(".fg-card-back-text", card);
    text.style.fontSize = "";
    let size = parseFloat(getComputedStyle(text).fontSize);
    while (text.offsetHeight > box.clientHeight && size > 13) {
      size -= 1;
      text.style.fontSize = `${size}px`;
    }
  }

  // The "i" turns the card over (half a turn, swap faces, half back).
  function flipCard(btn) {
    const card = btn.closest(".fg-card");
    if (!card || card.dataset.flipping) return;
    const flipped = !card.classList.contains("is-flipped");
    const title = $(".cg-card-title", card).textContent;
    const swap = () => {
      card.classList.toggle("is-flipped", flipped);
      $(".fg-card-back", card).setAttribute("aria-hidden", flipped ? "false" : "true");
      btn.setAttribute("aria-pressed", flipped ? "true" : "false");
      btn.setAttribute("aria-label", flipped ? `חזרה לכרטיס ${title}` : `בקצרה על המשחק ${title}`);
      btn.title = flipped ? "חזרה" : "בקצרה";
      btn.innerHTML = flipped ? ICONS.turnBack : ICONS.info;
      if (flipped) fitBack(card);
    };
    if (!card.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
    card.dataset.flipping = "1";
    const turn = (from, to, easing) => card.animate(
      [{ transform: `perspective(900px) rotateY(${from}deg)` }, { transform: `perspective(900px) rotateY(${to}deg)` }],
      { duration: 180, easing, fill: "forwards" },
    );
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

  // --- Filters: type and age ---
  const filterBar = $("#fgFilters");
  const emptyNote = $("#fgEmpty");
  const filters = { type: "all", age: "all" };
  let openFilter = null;

  function closeFilter() {
    if (!openFilter) return;
    openFilter.classList.remove("is-open");
    $(".svc-filter-menu", openFilter).classList.add("hidden");
    $(".svc-filter-trigger", openFilter).setAttribute("aria-expanded", "false");
    openFilter = null;
  }

  function applyFilters() {
    let shown = 0;
    grid.querySelectorAll(".fg-card").forEach((card) => {
      const g = GAMES.find((x) => x.id === card.dataset.game);
      const show = (filters.type === "all" || g.type === filters.type)
        && (filters.age === "all" || g.ages.includes(filters.age));
      card.classList.toggle("hidden", !show);
      if (show) shown += 1;
    });
    emptyNote.classList.toggle("hidden", shown > 0);
  }

  [["type", TYPES], ["age", AGES]].forEach(([key, names]) => {
    const wrap = $(`[data-filter-key="${key}"]`, filterBar);
    const trigger = $(".svc-filter-trigger", wrap);
    const menu = $(".svc-filter-menu", wrap);
    menu.innerHTML = Object.entries({ all: "הכל", ...names }).map(([value, label]) =>
      `<li><button type="button" data-value="${value}"${value === "all" ? ' class="active"' : ""}>${label}</button></li>`).join("");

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
      menu.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      $(".svc-filter-trigger-value", wrap).textContent = btn.textContent;
      closeFilter();
      applyFilters();
    });
  });

  document.addEventListener("click", closeFilter);

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".fg-card");
    if (!card) return;
    const info = e.target.closest(".fg-card-info");
    if (info) return flipCard(info);
    openGame(GAMES.find((g) => g.id === card.dataset.game));
  });

  // --- The game screen ---
  const runner = document.createElement("div");
  runner.className = "cg-runner fg-runner hidden";
  runner.setAttribute("role", "dialog");
  runner.setAttribute("aria-modal", "true");
  runner.setAttribute("aria-labelledby", "fgRunnerTitle");
  runner.innerHTML = `
    <header class="cg-bar">
      <button type="button" class="cg-round-btn" data-act="close" aria-label="סגירה">×</button>
      <h2 class="cg-title font-cartoon"><span class="cg-key" id="fgRunnerTitle"></span></h2>
      <div class="cg-bar-end">
        <span class="cg-count"></span>
        <button type="button" class="cg-round-btn" data-act="fullscreen" aria-label="מסך מלא">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>
        </button>
      </div>
    </header>
    <div class="fg-players" hidden></div>
    <p class="cg-instr"></p>
    <div class="cg-stage"></div>
    <div class="cg-controls"></div>`;
  document.body.appendChild(runner);

  let game = null; // the open game
  let kind = null; // its screen (KINDS)
  let view = {}; // the current round's state
  let score = { a: 0, b: 0 }; // rounds won since the game opened
  let first = "b"; // who starts this round: the child, then by turns
  let turn = "b";
  let deck = [];
  let pos = 0;
  let laterId = null;
  // Choices that stay for the next round of the same game.
  const keep = { memory: null, patterns: null, secret: null, duel: { a: "hard", b: "easy" } };

  function later(ms, fn) {
    clearTimeout(laterId);
    laterId = setTimeout(() => {
      laterId = null;
      if (game) fn();
    }, ms);
  }

  // --- Timer (the home hunt) ---
  const timer = { left: 0, id: null };

  function formatTime(seconds) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function beep(notes = [[740, 0], [740, 0.35]]) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = beep.ctx || (beep.ctx = new Ctx());
      notes.forEach(([freq, at]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.22, ctx.currentTime + at);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + 0.3);
        osc.start(ctx.currentTime + at);
        osc.stop(ctx.currentTime + at + 0.3);
      });
    } catch {
      /* no sound on this device */
    }
  }
  const WIN_NOTES = [[523, 0], [659, 0.14], [784, 0.28], [1047, 0.42]];

  function paintTimer() {
    const box = $(".cg-timer", runner);
    if (!box) return;
    $(".cg-timer-time", box).textContent = formatTime(timer.left);
    box.classList.toggle("is-low", timer.left > 0 && timer.left <= 10);
    box.classList.toggle("is-done", timer.left === 0);
    const btn = $("[data-act='timer']", box);
    if (btn) btn.textContent = timer.id ? "עצירה" : timer.left === 0 ? "שוב" : "התחלה";
  }

  function stopTimer() {
    clearInterval(timer.id);
    timer.id = null;
  }

  function startTimer() {
    stopTimer();
    timer.id = setInterval(() => {
      timer.left = Math.max(0, timer.left - 1);
      if (timer.left === 0) {
        stopTimer();
        beep();
      }
      paintTimer();
    }, 1000);
    paintTimer();
  }

  const timerHtml = () => `
    <div class="cg-timer">
      <span class="cg-timer-time"></span>
      <button type="button" class="cg-timer-btn" data-act="timer"></button>
    </div>`;

  function button(act, label, { alt = false, disabled = false, data = "" } = {}) {
    const look = alt ? "cg-btn-alt" : "btn-primary";
    return `<button type="button" class="btn ${look} btn-candy font-cartoon cg-btn" data-act="${act}"${data}${disabled ? " disabled" : ""}>${label}</button>`;
  }

  // A row of big choice buttons (which cards, which range...).
  function choiceHtml(act, options) {
    return `
      <div class="fg-choices">
        ${Object.entries(options).map(([value, label]) =>
          `<button type="button" class="fg-choice font-cartoon" data-act="${act}" data-value="${value}">${escapeHtml(label)}</button>`).join("")}
      </div>`;
  }

  function nextCard() {
    pos += 1;
    if (pos >= deck.length) {
      deck = shuffle(game.items);
      pos = 0;
    }
  }

  // Who won a round by points (boxes, pairs); null on a tie.
  function leader(points) {
    if (points.a === points.b) return null;
    return points.a > points.b ? "a" : "b";
  }

  function endRound(winner) {
    view.over = true;
    view.winner = winner;
    if (winner) score[winner] += 1;
    beep(WIN_NOTES);
  }

  // --- Four in a row ---
  function fourLine(board, r, c) {
    const who = board[r][c];
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const line = [[r, c]];
      for (const s of [1, -1]) {
        let rr = r + dr * s;
        let cc = c + dc * s;
        while (rr >= 0 && rr < 6 && cc >= 0 && cc < 7 && board[rr][cc] === who) {
          line.push([rr, cc]);
          rr += dr * s;
          cc += dc * s;
        }
      }
      if (line.length >= 4) return line;
    }
    return null;
  }

  // --- Memory: 8 pairs ---
  function memoryPairs(set) {
    if (set === "shapes") return shapeTokens(8).map((t) => [shapeSvg(t), shapeSvg(t)]);
    if (set === "opposites") return shuffle(OPPOSITES).slice(0, 8).map((pair) => pair.split(/\s*[–-]\s*/).map(escapeHtml));
    const pairs = [];
    const seen = new Set();
    while (pairs.length < 8) {
      const a = set === "plus" ? rnd(1, 9) : rnd(2, 9);
      const b = set === "plus" ? rnd(1, 9) : rnd(2, 9);
      const ans = set === "plus" ? a + b : a * b;
      if (seen.has(ans)) continue;
      seen.add(ans);
      pairs.push([ltr(`${a} ${set === "plus" ? "+" : "×"} ${b}`), ltr(String(ans))]);
    }
    return pairs;
  }

  // --- Code breaker ---
  function codeMarks(guess, secret) {
    const exact = guess.filter((c, i) => c === secret[i]).length;
    const common = guess.filter((c) => secret.includes(c)).length;
    return { exact, near: common - exact };
  }

  function codeDot(color, attrs = "") {
    const c = CODE_COLORS[color];
    return c
      ? `<span class="fg-code-dot" style="--dot:${c.fill}" ${attrs}></span>`
      : `<span class="fg-code-dot is-empty" ${attrs}></span>`;
  }

  // --- Math duel ---
  function duelQuestion(level) {
    let text;
    let ans;
    if (level === "easy") {
      if (Math.random() < 0.5) {
        const a = rnd(0, 9);
        const b = rnd(0, 10 - a);
        text = `${a} + ${b}`;
        ans = a + b;
      } else {
        const a = rnd(1, 10);
        const b = rnd(0, a);
        text = `${a} − ${b}`;
        ans = a - b;
      }
    } else if (level === "mid") {
      const k = rnd(0, 2);
      if (k === 0) {
        const a = rnd(11, 89);
        const b = rnd(2, 9);
        text = `${a} + ${b}`;
        ans = a + b;
      } else if (k === 1) {
        const a = rnd(12, 99);
        const b = rnd(2, 9);
        text = `${a} − ${b}`;
        ans = a - b;
      } else {
        const a = rnd(2, 5);
        const b = rnd(2, 5);
        text = `${a} × ${b}`;
        ans = a * b;
      }
    } else {
      const k = rnd(0, 2);
      if (k === 0) {
        const a = rnd(3, 10);
        const b = rnd(3, 10);
        text = `${a} × ${b}`;
        ans = a * b;
      } else if (k === 1) {
        const a = rnd(15, 85);
        const b = rnd(12, 60);
        text = `${a} + ${b}`;
        ans = a + b;
      } else {
        const a = rnd(40, 99);
        const b = rnd(12, a - 5);
        text = `${a} − ${b}`;
        ans = a - b;
      }
    }
    const opts = new Set([ans]);
    const near = level === "easy" ? [1, 2, -1, -2] : [1, -1, 2, -2, 10, -10];
    while (opts.size < 3) {
      const v = ans + near[rnd(0, near.length - 1)];
      if (v >= 0) opts.add(v);
    }
    return { text, ans, opts: shuffle([...opts]) };
  }

  function duelSideHtml(p) {
    const name = `<span class="fg-duel-name fg-player fg-player--${p}"><span class="fg-player-dot"></span>${PLAYERS[p].name}</span>`;
    if (view.phase === "setup") {
      return `
        ${name}
        <div class="fg-duel-levels" role="group" aria-label="רמה">
          ${Object.entries(DUEL_LEVELS).map(([lv, label]) =>
            `<button type="button" class="fg-duel-level${keep.duel[p] === lv ? " is-on" : ""}" data-act="level" data-side="${p}" data-value="${lv}" aria-pressed="${keep.duel[p] === lv}">${label}</button>`).join("")}
        </div>`;
    }
    if (view.phase === "count") {
      return `${name}<p class="fg-duel-big font-cartoon">${view.count}</p>`;
    }
    const side = view.sides[p];
    const dots = Array.from({ length: DUEL_GOAL }, (_, i) => `<span class="fg-duel-step${i < side.points ? " is-on" : ""}"></span>`).join("");
    if (view.phase === "end") {
      return `
        ${name}
        <p class="fg-duel-big font-cartoon">${view.winner === p ? "ניצחת!" : "כמעט!"}</p>
        <div class="fg-duel-steps">${dots}</div>`;
    }
    const locked = side.lockUntil > Date.now();
    return `
      <div class="fg-duel-top">${name}<div class="fg-duel-steps">${dots}</div></div>
      <p class="fg-duel-q" dir="ltr">${escapeHtml(side.q.text)}</p>
      <div class="fg-duel-answers${locked ? " is-locked" : ""}">
        ${side.q.opts.map((v) => `<button type="button" class="fg-duel-answer${side.wrong === v ? " is-wrong" : ""}" data-duel="${v}" data-side="${p}">${v}</button>`).join("")}
      </div>`;
  }

  function paintDuelSide(p) {
    const box = $(`.fg-duel-side[data-side="${p}"]`, runner);
    if (box) box.innerHTML = duelSideHtml(p);
  }

  function duelAnswer(p, value) {
    if (view.phase !== "play") return;
    const side = view.sides[p];
    if (side.lockUntil > Date.now()) return;
    if (value === side.q.ans) {
      side.points += 1;
      side.wrong = null;
      if (side.points >= DUEL_GOAL) {
        view.phase = "end";
        endRound(p);
        render();
        return;
      }
      side.q = duelQuestion(keep.duel[p]);
      beep([[880, 0]]);
    } else {
      side.wrong = value;
      side.lockUntil = Date.now() + 900;
      setTimeout(() => {
        if (view.sides?.[p] !== side) return;
        side.wrong = null;
        paintDuelSide(p);
      }, 920);
    }
    paintDuelSide(p);
  }

  // --- Patterns: what comes next ---
  function patternQuestion(level) {
    if (level === "shapes") {
      const motif = pickFrom(["AB", "AAB", "ABB", "ABC", "AABB", "ABAC"]);
      const letters = [...new Set(motif)];
      const tokens = shapeTokens(letters.length + 2);
      const map = Object.fromEntries(letters.map((l, i) => [l, tokens[i]]));
      const total = Math.min(8, motif.length * 2 + 1);
      const seq = Array.from({ length: total }, (_, i) => motif[i % motif.length]);
      const answer = map[seq.pop()];
      const others = shuffle(tokens.filter((t) => t !== answer)).slice(0, 2);
      return {
        seq: seq.map((l) => shapeSvg(map[l])),
        answer: shapeSvg(answer),
        opts: shuffle([answer, ...others]).map(shapeSvg),
      };
    }
    let seq;
    if (level === "numbers") {
      const d = pickFrom([2, 3, 4, 5, 10, -1, -2, -3]);
      const s = d > 0 ? rnd(1, 20) : rnd(15, 40);
      seq = Array.from({ length: 6 }, (_, i) => s + d * i);
    } else {
      const k = rnd(0, 4);
      if (k === 0) {
        const s = rnd(1, 5);
        seq = Array.from({ length: 6 }, (_, i) => s * 2 ** i);
      } else if (k === 1) {
        let v = rnd(1, 10);
        seq = Array.from({ length: 6 }, (_, i) => (v += i));
      } else if (k === 2) {
        const up = rnd(3, 6);
        const down = rnd(1, up - 1);
        let v = rnd(5, 20);
        seq = Array.from({ length: 6 }, (_, i) => (i === 0 ? v : (v += i % 2 ? up : -down)));
      } else if (k === 3) {
        const s = rnd(1, 4);
        seq = Array.from({ length: 6 }, (_, i) => (s + i) ** 2);
      } else {
        const fib = [rnd(1, 3)];
        fib.push(fib[0] + rnd(0, 3));
        while (fib.length < 6) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
        seq = fib;
      }
    }
    const answer = seq.pop();
    const last = seq[seq.length - 1];
    const straight = last + (last - seq[seq.length - 2]);
    const pool = [straight, answer + 1, answer - 1, answer + 2, answer - 2].filter((v) => v !== answer && v >= 0);
    const others = [...new Set(pool)].slice(0, 2);
    const num = (n) => `<span class="fg-pat-num">${n}</span>`;
    return { seq: seq.map(num), answer: num(answer), opts: shuffle([answer, ...others]).map(num) };
  }

  // --- Each game: start, instruction, stage, buttons, actions ---
  const KINDS = {
    four: {
      players: true,
      start() {
        view = { board: Array.from({ length: 6 }, () => Array(7).fill(null)), last: null, line: null };
      },
      instr() {
        if (view.over) return view.winner ? PLAYERS[view.winner].win : "תיקו! הלוח התמלא.";
        return `${PLAYERS[turn].turn}: בוחרים טור`;
      },
      stage() {
        const cols = [];
        for (let c = 0; c < 7; c++) {
          let cells = "";
          for (let r = 0; r < 6; r++) {
            const who = view.board[r][c];
            const last = view.last && view.last[0] === r && view.last[1] === c;
            const win = view.line?.some(([wr, wc]) => wr === r && wc === c);
            cells += `<span class="fg-four-cell">${who ? `<span class="fg-disc fg-disc--${who}${last ? " is-drop" : ""}${win ? " is-win" : ""}" style="--fall:${r + 1}"></span>` : ""}</span>`;
          }
          const full = !!view.board[0][c];
          cols.push(`<button type="button" class="fg-four-col" data-act="drop" data-col="${c}" aria-label="${escapeHtml(`טור ${c + 1}`)}"${view.over || full ? " disabled" : ""}>${cells}</button>`);
        }
        return `<div class="fg-board fg-four is-turn-${turn}">${cols.join("")}</div>`;
      },
      controls: () => (view.over ? button("again", "עוד סיבוב") : ""),
      act(act, el) {
        if (act !== "drop" || view.over) return;
        const c = +el.dataset.col;
        let r = 5;
        while (r >= 0 && view.board[r][c]) r -= 1;
        if (r < 0) return;
        view.board[r][c] = turn;
        view.last = [r, c];
        const line = fourLine(view.board, r, c);
        if (line) {
          view.line = line;
          endRound(turn);
        } else if (view.board[0].every(Boolean)) {
          endRound(null);
        } else {
          turn = other(turn);
        }
        render();
      },
    },

    dots: {
      players: true,
      points: () => view.boxCount,
      start() {
        view = { lines: {}, boxes: {}, boxCount: { a: 0, b: 0 }, last: null, again: false };
      },
      instr() {
        if (view.over) return view.winner ? PLAYERS[view.winner].win : "תיקו!";
        if (view.again) return `${PLAYERS[turn].turn}: סגרת ריבוע, יש לך עוד תור!`;
        return `${PLAYERS[turn].turn}: מותחים קו בין שתי נקודות`;
      },
      stage() {
        const S = 100;
        const P = 26;
        const size = DOTS_N * S + P * 2;
        const at = (i) => P + i * S;
        const cut = 15; // the free lines stop short of the dots
        let boxes = "";
        let drawn = "";
        let free = "";
        let dots = "";
        for (let r = 0; r < DOTS_N; r++) {
          for (let c = 0; c < DOTS_N; c++) {
            const who = view.boxes[`${r},${c}`];
            if (who) boxes += `<rect class="fg-dots-box fg-dots-box--${who}" x="${at(c) + 7}" y="${at(r) + 7}" width="${S - 14}" height="${S - 14}" rx="10"/>`;
          }
        }
        const line = (key, x1, y1, x2, y2) => {
          const who = view.lines[key];
          if (who) {
            drawn += `<line class="fg-dots-line${view.last === key ? ` is-last is-last--${who}` : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
            return;
          }
          const h = y1 === y2;
          const [a1, b1, a2, b2] = h ? [x1 + cut, y1, x2 - cut, y2] : [x1, y1 + cut, x2, y2 - cut];
          free += `<g class="fg-dots-free" data-act="line" data-line="${key}"><line class="fg-dots-ghost" x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}"/><line class="fg-dots-hit" x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}"/></g>`;
        };
        for (let r = 0; r <= DOTS_N; r++) for (let c = 0; c < DOTS_N; c++) line(`h,${r},${c}`, at(c), at(r), at(c + 1), at(r));
        for (let r = 0; r < DOTS_N; r++) for (let c = 0; c <= DOTS_N; c++) line(`v,${r},${c}`, at(c), at(r), at(c), at(r + 1));
        for (let r = 0; r <= DOTS_N; r++) for (let c = 0; c <= DOTS_N; c++) dots += `<circle class="fg-dots-dot" cx="${at(c)}" cy="${at(r)}" r="10"/>`;
        return `
          <div class="fg-board fg-dots">
            <svg class="fg-dots-svg is-turn-${turn}${view.over ? " is-over" : ""}" viewBox="0 0 ${size} ${size}" role="img" aria-label="לוח נקודות">${boxes}${drawn}${dots}${free}</svg>
          </div>`;
      },
      controls: () => (view.over ? button("again", "עוד סיבוב") : ""),
      act(act, el) {
        if (act !== "line" || view.over) return;
        const key = el.dataset.line;
        if (view.lines[key]) return;
        view.lines[key] = turn;
        view.last = key;
        const [t, rs, cs] = key.split(",");
        const r = +rs;
        const c = +cs;
        const near = t === "h" ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]];
        let closed = 0;
        near.forEach(([br, bc]) => {
          if (br < 0 || bc < 0 || br >= DOTS_N || bc >= DOTS_N) return;
          const L = view.lines;
          if (L[`h,${br},${bc}`] && L[`h,${br + 1},${bc}`] && L[`v,${br},${bc}`] && L[`v,${br},${bc + 1}`]) {
            view.boxes[`${br},${bc}`] = turn;
            view.boxCount[turn] += 1;
            closed += 1;
          }
        });
        view.again = closed > 0;
        if (Object.keys(view.boxes).length === DOTS_N * DOTS_N) endRound(leader(view.boxCount));
        else if (!closed) turn = other(turn);
        render();
      },
    },

    sticks: {
      players: true,
      start() {
        view = { left: STICKS, just: [], justBy: null, tip: false };
      },
      instr() {
        if (view.over) return PLAYERS[view.winner].win;
        return `${PLAYERS[turn].turn}: כמה מקלות לוקחים?`;
      },
      stage() {
        let sticks = "";
        for (let i = 0; i < STICKS; i++) {
          const gone = i >= view.left;
          const just = view.just.includes(i);
          sticks += `<span class="fg-stick${gone ? " is-gone" : ""}${just ? ` is-just is-just--${view.justBy}` : ""}"></span>`;
        }
        return `
          <div class="fg-sticks-wrap">
            <div class="fg-sticks">${sticks}</div>
            <p class="fg-sticks-left">נשארו <b>${view.left}</b> מקלות</p>
            ${view.tip ? `<p class="fg-tip">הסוד: מי שמשאיר לשני 4, 8, 12 או 16 מקלות, ינצח תמיד.</p>` : ""}
          </div>`;
      },
      controls() {
        if (view.over) return button("again", "עוד סיבוב");
        const takes = [1, 2, 3].map((n) => button("take", String(n), { data: ` data-value="${n}" aria-label="${escapeHtml(`לוקחים ${n}`)}"`, disabled: n > view.left })).join("");
        const label = "לוקחים:";
        return `<span class="fg-take-label">${label}</span>${takes}${button("tip", view.tip ? "הסתרת הסוד" : "הסוד", { alt: true })}`;
      },
      act(act, el) {
        if (act === "tip") {
          view.tip = !view.tip;
          render();
          return;
        }
        if (act !== "take" || view.over) return;
        const n = Math.min(+el.dataset.value, view.left);
        view.just = Array.from({ length: n }, (_, i) => view.left - 1 - i);
        view.justBy = turn;
        view.left -= n;
        if (view.left === 0) endRound(turn);
        else turn = other(turn);
        render();
      },
    },

    memory: {
      players: true,
      points: () => view.pairs || { a: 0, b: 0 },
      turnOn: () => view.phase === "play" && !view.over,
      start() {
        const set = keep.memory;
        view = { phase: set ? "play" : "pick", pairs: { a: 0, b: 0 }, picks: [], fresh: null, again: false };
        if (!set) return;
        view.cards = shuffle(memoryPairs(set).flatMap((faces, pair) => faces.map((face) => ({ pair, face, open: false, done: null }))));
        view.text = set !== "shapes";
      },
      instr() {
        if (view.phase === "pick") return "בוחרים איזה קלפים לשחק";
        if (view.over) return view.winner ? PLAYERS[view.winner].win : "תיקו!";
        if (view.again) return `${PLAYERS[turn].turn}: מצאת זוג, יש לך עוד תור!`;
        return `${PLAYERS[turn].turn}: הופכים שני קלפים`;
      },
      stage() {
        if (view.phase === "pick") return choiceHtml("set", MEMORY_SETS);
        const cards = view.cards.map((card, i) => {
          const face = card.open || card.done;
          const cls = `fg-mem-card${face ? " is-face" : ""}${card.done ? ` is-done is-done--${card.done}` : ""}${view.fresh === i ? " is-new" : ""}`;
          return `<button type="button" class="${cls}" data-act="flip" data-i="${i}" aria-label="${escapeHtml(`קלף ${i + 1}`)}">${face ? `<span class="fg-mem-face">${card.face}</span>` : ""}</button>`;
        }).join("");
        return `<div class="fg-board fg-mem${view.text ? " is-text" : ""}">${cards}</div>`;
      },
      controls() {
        if (view.phase === "pick") return "";
        if (view.over) return button("again", "עוד סיבוב") + button("pick", "קלפים אחרים", { alt: true });
        return "";
      },
      act(act, el) {
        if (act === "set") {
          keep.memory = el.dataset.value;
          this.start();
          render();
          return;
        }
        if (act === "pick") {
          keep.memory = null;
          this.start();
          render();
          return;
        }
        if (act !== "flip" || view.lock || view.over) return;
        const i = +el.dataset.i;
        const card = view.cards[i];
        if (card.open || card.done) return;
        card.open = true;
        view.fresh = i;
        view.picks.push(i);
        if (view.picks.length === 2) {
          const [x, y] = view.picks.map((j) => view.cards[j]);
          view.picks = [];
          if (x.pair === y.pair) {
            x.done = y.done = turn;
            x.open = y.open = false;
            view.pairs[turn] += 1;
            view.again = true;
            if (view.cards.every((cd) => cd.done)) endRound(leader(view.pairs));
          } else {
            view.lock = true;
            view.again = false;
            later(1200, () => {
              x.open = y.open = false;
              view.lock = false;
              view.fresh = null;
              turn = other(turn);
              render();
            });
          }
        }
        render();
      },
    },

    code: {
      start() {
        view = { phase: "mode", cur: Array(CODE_LEN).fill(null), rows: [], secret: null, mode: null };
      },
      count: () => (view.phase === "play" || view.phase === "end" ? `${view.rows.length}/${CODE_TRIES}` : ""),
      instr() {
        if (view.phase === "mode") return "מי בוחר את הקוד הסודי?";
        if (view.phase === "set") return "ההורה בוחר 4 צבעים בסתר. הילד לא מסתכל!";
        if (view.phase === "end") {
          if (!view.won) return "נגמרו הניסיונות. זה היה הקוד:";
          return view.rows.length === 1 ? "פיצחתם את הקוד בניסיון הראשון!" : `פיצחתם את הקוד ב־${view.rows.length} ניסיונות!`;
        }
        return view.mode === "parent" ? "הילד מנחש: בוחרים 4 צבעים ולוחצים על בדיקה" : "חושבים ביחד: בוחרים 4 צבעים ולוחצים על בדיקה";
      },
      stage() {
        if (view.phase === "mode") return choiceHtml("mode", { auto: "המחשב בוחר קוד", parent: "ההורה בוחר קוד בסתר" });
        const rows = view.rows.map((row, n) => `
          <li class="fg-code-row">
            <span class="fg-code-num">${n + 1}</span>
            <span class="fg-code-dots">${row.guess.map((c) => codeDot(c)).join("")}</span>
            <span class="fg-code-pegs" aria-label="${escapeHtml(`${row.exact} במקום, ${row.near} בצבע`)}">
              ${Array.from({ length: CODE_LEN }, (_, i) => `<span class="fg-peg${i < row.exact ? " is-exact" : i < row.exact + row.near ? " is-near" : ""}"></span>`).join("")}
            </span>
          </li>`).join("");
        if (view.phase === "end") {
          return `
            <div class="fg-code">
              <ol class="fg-code-rows">${rows}</ol>
              <div class="fg-code-cur is-secret">${view.secret.map((c) => codeDot(c)).join("")}</div>
            </div>`;
        }
        const cur = view.cur.map((c, i) => codeDot(c, `role="button" tabindex="0" data-act="clear" data-i="${i}" aria-label="${escapeHtml(`מקום ${i + 1}`)}"`)).join("");
        const palette = CODE_COLORS.map((c, i) => `<button type="button" class="fg-code-color" style="--dot:${c.fill}" data-act="color" data-value="${i}" aria-label="${c.name}"${view.cur.includes(i) ? " disabled" : ""}></button>`).join("");
        return `
          <div class="fg-code">
            ${view.phase === "play" ? `<ol class="fg-code-rows">${rows}</ol>` : ""}
            <div class="fg-code-cur">${cur}</div>
            <div class="fg-code-palette">${palette}</div>
            ${view.phase === "play" ? `<p class="fg-code-legend"><span class="fg-peg is-exact"></span> צבע נכון במקום הנכון <span class="fg-peg is-near"></span> צבע נכון במקום אחר</p>` : ""}
          </div>`;
      },
      controls() {
        if (view.phase === "mode") return "";
        if (view.phase === "end") return button("again", "עוד משחק");
        const full = view.cur.every((c) => c !== null);
        const go = view.phase === "set" ? button("hide", "הסתרת הקוד", { disabled: !full }) : button("check", "בדיקה", { disabled: !full });
        return button("wipe", "מחיקה", { alt: true, disabled: view.cur.every((c) => c === null) }) + go;
      },
      act(act, el) {
        if (act === "mode") {
          view.mode = el.dataset.value;
          if (view.mode === "auto") {
            view.secret = shuffle([0, 1, 2, 3, 4, 5]).slice(0, CODE_LEN);
            view.phase = "play";
          } else {
            view.phase = "set";
          }
        } else if (act === "color") {
          const i = view.cur.indexOf(null);
          const color = +el.dataset.value;
          if (i < 0 || view.cur.includes(color)) return;
          view.cur[i] = color;
        } else if (act === "clear") {
          view.cur[+el.dataset.i] = null;
        } else if (act === "wipe") {
          view.cur.fill(null);
        } else if (act === "hide") {
          view.secret = view.cur.slice();
          view.cur.fill(null);
          view.phase = "play";
        } else if (act === "check") {
          if (view.cur.includes(null)) return;
          const guess = view.cur.slice();
          view.rows.push({ guess, ...codeMarks(guess, view.secret) });
          view.cur.fill(null);
          const won = view.rows[view.rows.length - 1].exact === CODE_LEN;
          if (won || view.rows.length >= CODE_TRIES) {
            view.phase = "end";
            view.won = won;
            if (won) beep(WIN_NOTES);
          }
        } else {
          return;
        }
        render();
      },
    },

    duel: {
      start() {
        view = { phase: "setup", sides: {} };
      },
      instr() {
        if (view.phase === "setup") return "מניחים את הטלפון בין שניכם. כל אחד בוחר רמה.";
        if (view.phase === "end") return PLAYERS[view.winner].win;
        return "";
      },
      stage: () => `
        <div class="fg-duel fg-duel--${view.phase}">
          <div class="fg-duel-side fg-duel-side--a" data-side="a">${duelSideHtml("a")}</div>
          <div class="fg-duel-side fg-duel-side--b" data-side="b">${duelSideHtml("b")}</div>
        </div>`,
      controls() {
        if (view.phase === "setup") return button("go", "התחלה");
        if (view.phase === "end") return button("again", "עוד סיבוב");
        return "";
      },
      count: () => (view.phase === "setup" ? "" : `${score.a} : ${score.b}`),
      act(act, el) {
        if (act === "level") {
          keep.duel[el.dataset.side] = el.dataset.value;
          render();
        } else if (act === "go") {
          view.phase = "count";
          view.count = 3;
          render();
          const tick = () => {
            view.count -= 1;
            if (view.count > 0) {
              render();
              later(700, tick);
              return;
            }
            view.phase = "play";
            view.sides = {
              a: { points: 0, q: duelQuestion(keep.duel.a), lockUntil: 0, wrong: null },
              b: { points: 0, q: duelQuestion(keep.duel.b), lockUntil: 0, wrong: null },
            };
            render();
          };
          later(700, tick);
        }
      },
    },

    secret: {
      players: true,
      count: () => (view.phase === "play" ? `${view.guesses.length}` : ""),
      start() {
        const max = keep.secret;
        view = { phase: max ? "play" : "pick", max, guesses: [], last: null };
        if (!max) return;
        Object.assign(view, { secret: rnd(1, max), lo: 1, hi: max });
      },
      instr() {
        if (view.phase === "pick") return "בוחרים עד איזה מספר משחקים";
        if (view.over) return PLAYERS[view.winner].win;
        return `${PLAYERS[turn].turn}: בוחרים מספר`;
      },
      stage() {
        if (view.phase === "pick") return choiceHtml("range", SECRET_RANGES);
        let hint;
        if (view.over) hint = `המספר הסודי היה ${view.secret}`;
        else if (!view.last) hint = `המספר הסודי בין 1 ל־${view.max}`;
        else if (view.last.up) hint = `המספר הסודי גדול מ־${view.last.n}`;
        else hint = `המספר הסודי קטן מ־${view.last.n}`;
        let tiles = "";
        for (let n = 1; n <= view.max; n++) {
          const out = n < view.lo || n > view.hi;
          const found = view.over && n === view.secret;
          tiles += `<button type="button" class="fg-num${out ? " is-out" : ""}${found ? ` is-found is-found--${view.winner}` : ""}" data-act="guess" data-value="${n}"${out || view.over ? " disabled" : ""}>${n}</button>`;
        }
        return `
          <div class="fg-secret">
            <p class="fg-secret-hint">${hint}</p>
            <div class="fg-board fg-nums fg-nums--${view.max}">${tiles}</div>
          </div>`;
      },
      controls() {
        if (view.phase === "pick") return "";
        if (view.over) return button("again", "עוד סיבוב") + button("range", "טווח אחר", { alt: true, data: ' data-value=""' });
        return "";
      },
      act(act, el) {
        if (act === "range") {
          keep.secret = +el.dataset.value || null;
          this.start();
          render();
          return;
        }
        if (act !== "guess" || view.over) return;
        const n = +el.dataset.value;
        view.guesses.push(n);
        if (n === view.secret) {
          endRound(turn);
        } else {
          view.last = { n, up: view.secret > n };
          if (view.secret > n) view.lo = n + 1;
          else view.hi = n - 1;
          turn = other(turn);
        }
        render();
      },
    },

    patterns: {
      count: () => (view.phase === "play" ? `${view.right}` : ""),
      start() {
        const level = keep.patterns;
        view = { phase: level ? "play" : "pick", right: 0, solved: false, wrong: null };
        if (level) view.q = patternQuestion(level);
      },
      instr() {
        if (view.phase === "pick") return "בוחרים רמה";
        if (view.solved) return "נכון! כל הכבוד!";
        return "חושבים ביחד: מה בא במקום סימן השאלה?";
      },
      stage() {
        if (view.phase === "pick") return choiceHtml("level", PATTERN_SETS);
        const q = view.q;
        return `
          <div class="fg-pat">
            <div class="fg-pat-seq" dir="ltr">
              ${q.seq.map((item) => `<span class="fg-pat-item">${item}</span>`).join("")}
              <span class="fg-pat-item fg-pat-ask${view.solved ? " is-right" : ""}">${view.solved ? q.answer : "?"}</span>
            </div>
            <div class="fg-pat-opts" dir="ltr">
              ${q.opts.map((item, i) => `<button type="button" class="fg-pat-opt${view.wrong === i ? " is-wrong" : ""}${view.solved && item === q.answer ? " is-right" : ""}" data-act="opt" data-i="${i}" aria-label="${escapeHtml(`תשובה ${i + 1}`)}"${view.solved ? " disabled" : ""}>${item}</button>`).join("")}
            </div>
          </div>`;
      },
      controls() {
        if (view.phase === "pick") return "";
        return button("level", "רמה אחרת", { alt: true, data: ' data-value=""' }) + button("skip", "סדרה אחרת", { alt: true });
      },
      act(act, el) {
        if (act === "level") {
          keep.patterns = el.dataset.value || null;
          this.start();
        } else if (act === "skip") {
          view.q = patternQuestion(keep.patterns);
          view.wrong = null;
          view.solved = false;
        } else if (act === "opt" && !view.solved) {
          const i = +el.dataset.i;
          if (view.q.opts[i] === view.q.answer) {
            view.solved = true;
            view.wrong = null;
            view.right += 1;
            beep([[660, 0], [880, 0.12]]);
            later(1300, () => {
              view.q = patternQuestion(keep.patterns);
              view.solved = false;
              render();
            });
          } else {
            view.wrong = i;
          }
        } else {
          return;
        }
        render();
      },
    },

    talk: {
      count: () => `${pos + 1}/${deck.length}`,
      instr: () => "קוראים בקול ועונים. אין תשובה לא נכונה.",
      stage() {
        const [to, q] = deck[pos];
        return `
          <div class="cg-big">
            <p class="cg-lead"><span class="cg-key">${TALK_TO[to]}</span></p>
            <p class="cg-main">${escapeHtml(q)}</p>
          </div>`;
      },
      controls: () => button("next", "שאלה הבאה"),
    },

    rather: {
      count: () => `${pos + 1}/${deck.length}`,
      instr: () => "כל אחד בוחר, ומסביר למה.",
      stage() {
        const [x, y] = deck[pos];
        return `
          <div class="cg-wyr">
            <div class="cg-wyr-option cg-wyr-option--a"><span>${escapeHtml(x)}</span></div>
            <span class="cg-wyr-or font-cartoon">או</span>
            <div class="cg-wyr-option cg-wyr-option--b"><span>${escapeHtml(y)}</span></div>
          </div>`;
      },
      controls: () => button("next", "הבא"),
    },

    riddles: {
      count: () => `${pos + 1}/${deck.length}`,
      instr: () => "חושבים ביחד. מי שיודע, אומר.",
      stage() {
        const [q, a] = deck[pos];
        return `
          <div class="cg-big">
            <p class="cg-main">${escapeHtml(q)}</p>
            ${view.answer ? `<p class="cg-answer"><span class="cg-key">${escapeHtml(a)}</span></p>` : ""}
          </div>`;
      },
      controls: () => (view.answer ? "" : button("answer", "הצגת התשובה", { alt: true })) + button("next", "הבא"),
      act(act) {
        if (act !== "answer") return;
        view.answer = true;
        render();
      },
    },

    twenty: {
      players: true,
      turnOn: () => false,
      count: () => (view.phase === "ask" ? `${view.asked}/20` : ""),
      start() {
        // The thinker (`turn`) sees the word; the other one asks.
        if (game.started) nextCard();
        game.started = true;
        view = { phase: "ready", asked: 0, hint: false, word: deck[pos] };
      },
      instr() {
        const thinker = PLAYERS[turn].the;
        const asker = PLAYERS[other(turn)].the;
        if (view.phase === "ready") return `${thinker} מסתכל על המילה. ${asker} לא מסתכל!`;
        if (view.phase === "peek") return `רק ${thinker} מסתכל...`;
        if (view.phase === "ask") return `${asker} שואל שאלות של כן ולא. ${thinker} עונה רק "כן" או "לא".`;
        return view.guessed ? `${asker} ניחש אחרי ${view.asked} שאלות!` : "נגמרו השאלות! זאת הייתה המילה:";
      },
      stage() {
        const [word, hintKind] = view.word;
        if (view.phase === "peek" || view.phase === "end") {
          return `<div class="cg-big"><p class="cg-lead"><span class="cg-key">${HINT_KIND[hintKind]}</span></p><p class="cg-main cg-word">${escapeHtml(word)}</p></div>`;
        }
        if (view.phase === "ask") {
          return `
            <div class="cg-big">
              <p class="cg-lead">${view.hint ? `רמז: <span class="cg-key">${HINT_KIND[hintKind]}</span>` : "כמה שאלות שאלתם?"}</p>
              <p class="cg-main cg-word" dir="ltr">${view.asked}</p>
            </div>`;
        }
        return `<div class="cg-big cg-cover"><p class="cg-main">המילה מוסתרת</p></div>`;
      },
      controls() {
        if (view.phase === "ready") return button("peek", "הצצה", { alt: true });
        if (view.phase === "peek") return "";
        if (view.phase === "ask") {
          return button("hint", "רמז", { alt: true, disabled: view.hint })
            + button("peek", "הצצה שוב", { alt: true })
            + button("ask", "עוד שאלה")
            + button("got", "ניחש!");
        }
        return button("again", "סיבוב הבא");
      },
      act(act) {
        if (act === "peek") {
          view.phase = "peek";
          render();
          later(PEEK_MS, () => {
            view.phase = "ask";
            render();
          });
          return;
        }
        if (act === "hint") view.hint = true;
        else if (act === "ask") {
          view.asked += 1;
          if (view.asked >= 20) {
            view.phase = "end";
            view.guessed = false;
            score[turn] += 1;
          }
        } else if (act === "got") {
          view.phase = "end";
          view.guessed = true;
          score[other(turn)] += 1;
          beep(WIN_NOTES);
        } else return;
        render();
      },
    },

    story: {
      start() {
        view = {
          cards: Object.fromEntries(["hero", "place", "problem", "item"].map((k) => [k, pickFrom(STORY[k], view.cards?.[k])])),
          twist: null,
        };
      },
      instr: () => "ממציאים סיפור ביחד. כל אחד בתורו מוסיף משפט.",
      stage: () => `
        <div class="fg-story">
          <div class="fg-story-cards">
            ${Object.entries(view.cards).map(([k, text]) => `
              <div class="fg-story-card fg-story-card--${k}">
                <span class="cg-key">${STORY_LABELS[k]}</span>
                <p>${escapeHtml(text)}</p>
              </div>`).join("")}
          </div>
          ${view.twist ? `<p class="fg-story-twist">מילה שחייבת להיכנס לסיפור: <span class="cg-key">${escapeHtml(view.twist)}</span></p>` : ""}
        </div>`,
      controls: () => button("twist", "מילה מפתיעה", { alt: true }) + button("deal", "קלפים חדשים"),
      act(act) {
        if (act === "twist") view.twist = pickFrom(STORY.twist, view.twist);
        else if (act === "deal") this.start();
        else return;
        render();
      },
    },

    hunt: {
      players: true,
      turnOn: () => false,
      count: () => `${pos + 1}/${deck.length}`,
      start() {
        view = {};
        stopTimer();
        timer.left = HUNT_SECONDS;
      },
      instr: () => "מפעילים את השעון ויוצאים לחפש. מי שחוזר ראשון מקבל נקודה.",
      stage: () => `
        <div class="cg-big">
          <p class="cg-lead"><span class="cg-key">מצאו בבית...</span></p>
          <p class="cg-main">${escapeHtml(deck[pos])}</p>
        </div>`,
      controls: () => timerHtml()
        + button("point", PLAYERS.a.first, { alt: true, data: ' data-value="a"' })
        + button("point", PLAYERS.b.first, { alt: true, data: ' data-value="b"' })
        + button("next", "הבא"),
      act(act, el) {
        if (act !== "point") return;
        score[el.dataset.value] += 1;
        beep([[660, 0], [880, 0.12]]);
        nextCard();
        this.start();
        render();
      },
    },
  };

  // --- Open, render, close ---
  function playersHtml() {
    const pts = kind.points ? kind.points() : score;
    const on = kind.turnOn ? kind.turnOn() : !view.over;
    return ["a", "b"].map((p) => `
      <span class="fg-player fg-player--${p}${on && turn === p ? " is-turn" : ""}">
        <span class="fg-player-dot"></span>
        <span class="fg-player-name">${PLAYERS[p].name}</span>
        <b class="fg-player-score">${pts[p]}</b>
      </span>`).join("");
  }

  function render() {
    const box = $(".fg-players", runner);
    const players = kind.players && view.phase !== "pick";
    box.hidden = !players;
    box.innerHTML = players ? playersHtml() : "";
    let instr = kind.instr?.() || "";
    if (EN) instr = instr.charAt(0).toUpperCase() + instr.slice(1);
    $(".cg-instr", runner).textContent = instr;
    $(".cg-instr", runner).hidden = !instr;
    $(".cg-stage", runner).innerHTML = kind.stage();
    $(".cg-controls", runner).innerHTML = kind.controls?.() || "";
    $(".cg-count", runner).textContent = kind.count ? kind.count() : "";
    runner.dataset.phase = view.phase || "";
    paintTimer();
  }

  function openGame(target) {
    game = target;
    kind = KINDS[game.kind];
    window.PleyiStats?.hit("game", `family-${game.id}`, game.title);
    score = { a: 0, b: 0 };
    first = "b";
    turn = first;
    deck = game.items ? shuffle(game.items) : [];
    pos = 0;
    view = {};
    kind.start?.();
    $("#fgRunnerTitle").textContent = game.title;
    runner.dataset.kind = game.kind;
    runner.classList.remove("hidden");
    document.documentElement.classList.add("cg-open");
    render();
    $("[data-act='close']", runner).focus();
  }

  function newRound() {
    clearTimeout(laterId);
    first = other(first);
    turn = first;
    view = {};
    kind.start?.();
    render();
  }

  function closeGame() {
    stopTimer();
    clearTimeout(laterId);
    runner.classList.add("hidden");
    document.documentElement.classList.remove("cg-open");
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    if (game) delete game.started;
    game = null;
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }

  runner.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el || !game || el.disabled) return;
    const act = el.dataset.act;
    if (act === "close") closeGame();
    else if (act === "fullscreen") toggleFullscreen();
    else if (act === "again") newRound();
    else if (act === "next") {
      nextCard();
      view = {};
      kind.start?.();
      render();
    } else if (act === "timer") {
      if (timer.id) stopTimer();
      else {
        if (timer.left === 0) timer.left = HUNT_SECONDS;
        startTimer();
      }
      paintTimer();
    } else kind.act?.(act, el);
  });

  // The code's slots are spans; Enter or Space clears one too.
  runner.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".fg-code-dot[data-act]")) {
      e.preventDefault();
      e.target.click();
    }
  });

  // The duel answers on touch-down, so both players can press at once.
  runner.addEventListener("pointerdown", (e) => {
    const el = e.target.closest("[data-duel]");
    if (!el || game?.kind !== "duel") return;
    e.preventDefault();
    duelAnswer(el.dataset.side, +el.dataset.duel);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (openFilter) closeFilter();
    else if (game) closeGame();
  });
})();
