/* The holidays' words (/services/holidays, public/js/holidays.js).

   Every holiday has 8 words and 3 short sentences, each in English and in
   Hebrew. On the Hebrew site the student learns the English word; on the
   English site (lib/site-i18n.js) the same pairs teach the Hebrew word, with
   `tr` — how it sounds in English letters. That is why this file is never
   translated (KEEP_HEBREW_JS in lib/site-i18n.js): the Hebrew here is the
   content itself.

   word: { id, en, he, tr, img } — the picture is
   /images/english/vocab/<img>.svg (the "hol-" pictures were drawn for the
   holidays; scripts/vocab-photos.py can swap them for photos).
   sentence: { en, he, word } — `word` is the English word the worksheet
   leaves blank. */

window.HOLIDAY_WORDS = {
  "rosh-hashanah": {
    words: [
      { id: "apple", en: "apple", he: "תפוח", tr: "tapuach", img: "apple" },
      { id: "honey", en: "honey", he: "דבש", tr: "dvash", img: "hol-honey" },
      { id: "shofar", en: "shofar", he: "שופר", tr: "shofar", img: "hol-shofar" },
      { id: "pomegranate", en: "pomegranate", he: "רימון", tr: "rimon", img: "hol-pomegranate" },
      { id: "fish", en: "fish", he: "דג", tr: "dag", img: "fish" },
      { id: "synagogue", en: "synagogue", he: "בית כנסת", tr: "beit knesset", img: "place-synagogue" },
      { id: "new", en: "new", he: "חדש", tr: "chadash", img: "adj-new" },
      { id: "cake", en: "cake", he: "עוגה", tr: "ugah", img: "cake" },
    ],
    sentences: [
      { en: "On Rosh Hashanah we eat an apple with honey.", he: "בראש השנה אנחנו אוכלים תפוח בדבש.", word: "honey" },
      { en: "We hear the shofar in the synagogue.", he: "אנחנו שומעים את השופר בבית הכנסת.", word: "shofar" },
      { en: "A pomegranate has many seeds.", he: "ברימון יש הרבה גרעינים.", word: "pomegranate" },
    ],
  },
  "yom-kippur": {
    words: [
      { id: "synagogue", en: "synagogue", he: "בית כנסת", tr: "beit knesset", img: "place-synagogue" },
      { id: "machzor", en: "prayer book", he: "מחזור", tr: "machzor", img: "hol-machzor" },
      { id: "white", en: "white", he: "לבן", tr: "lavan", img: "color-white" },
      { id: "hungry", en: "hungry", he: "רעב", tr: "ra'ev", img: "hungry" },
      { id: "water", en: "water", he: "מים", tr: "mayim", img: "water" },
      { id: "shoes", en: "shoes", he: "נעליים", tr: "na'alayim", img: "shoes" },
      { id: "bike", en: "bike", he: "אופניים", tr: "ofanayim", img: "bike" },
      { id: "star", en: "star", he: "כוכב", tr: "kochav", img: "star" },
    ],
    sentences: [
      { en: "On Yom Kippur we do not eat or drink.", he: "ביום כיפור לא אוכלים ולא שותים.", word: "eat" },
      { en: "Many people wear white.", he: "הרבה אנשים לובשים לבן.", word: "white" },
      { en: "The kids ride their bikes in the street.", he: "הילדים רוכבים על האופניים ברחוב.", word: "bikes" },
    ],
  },
  sukkot: {
    words: [
      { id: "sukkah", en: "sukkah", he: "סוכה", tr: "sukkah", img: "hol-sukkah" },
      { id: "lulav", en: "lulav", he: "לולב", tr: "lulav", img: "hol-lulav" },
      { id: "etrog", en: "etrog", he: "אתרוג", tr: "etrog", img: "hol-etrog" },
      { id: "table", en: "table", he: "שולחן", tr: "shulchan", img: "table" },
      { id: "star", en: "star", he: "כוכב", tr: "kochav", img: "star" },
      { id: "rain", en: "rain", he: "גשם", tr: "geshem", img: "rain" },
      { id: "torah", en: "Torah", he: "ספר תורה", tr: "sefer Torah", img: "hol-torah" },
      { id: "flag", en: "flag", he: "דגל", tr: "degel", img: "hol-flag" },
    ],
    sentences: [
      { en: "We eat in the sukkah.", he: "אנחנו אוכלים בסוכה.", word: "sukkah" },
      { en: "At night we can see the stars.", he: "בלילה אפשר לראות את הכוכבים.", word: "stars" },
      { en: "On Simchat Torah we dance with the Torah.", he: "בשמחת תורה רוקדים עם ספר התורה.", word: "Torah" },
    ],
  },
  hanukkah: {
    words: [
      { id: "menorah", en: "menorah", he: "חנוכייה", tr: "chanukiyah", img: "hol-menorah" },
      { id: "candles", en: "candles", he: "נרות", tr: "nerot", img: "hol-candles" },
      { id: "dreidel", en: "dreidel", he: "סביבון", tr: "sevivon", img: "hol-dreidel" },
      { id: "doughnut", en: "doughnut", he: "סופגנייה", tr: "sufganiyah", img: "hol-doughnut" },
      { id: "oil", en: "oil", he: "שמן", tr: "shemen", img: "hol-oil" },
      { id: "gift", en: "gift", he: "מתנה", tr: "matanah", img: "hol-gift" },
      { id: "eight", en: "eight", he: "שמונה", tr: "shmoneh", img: "num-8" },
      { id: "window", en: "window", he: "חלון", tr: "chalon", img: "window" },
    ],
    sentences: [
      { en: "We light the candles every night.", he: "אנחנו מדליקים את הנרות בכל ערב.", word: "candles" },
      { en: "Hanukkah has eight nights.", he: "בחנוכה יש שמונה לילות.", word: "eight" },
      { en: "I eat a doughnut and play with a dreidel.", he: "אני אוכל סופגנייה ומשחק בסביבון.", word: "dreidel" },
    ],
  },
  "tu-bishvat": {
    words: [
      { id: "tree", en: "tree", he: "עץ", tr: "etz", img: "tree" },
      { id: "flower", en: "flower", he: "פרח", tr: "perach", img: "flower" },
      { id: "apple", en: "apple", he: "תפוח", tr: "tapuach", img: "apple" },
      { id: "orange", en: "orange", he: "תפוז", tr: "tapuz", img: "orange" },
      { id: "banana", en: "banana", he: "בננה", tr: "banana", img: "banana" },
      { id: "sun", en: "sun", he: "שמש", tr: "shemesh", img: "sun" },
      { id: "rain", en: "rain", he: "גשם", tr: "geshem", img: "rain" },
      { id: "water", en: "water", he: "מים", tr: "mayim", img: "water" },
    ],
    sentences: [
      { en: "On Tu BiShvat we plant a tree.", he: "בט״ו בשבט אנחנו שותלים עץ.", word: "tree" },
      { en: "A tree needs sun and water.", he: "עץ צריך שמש ומים.", word: "water" },
      { en: "We eat an orange and a banana.", he: "אנחנו אוכלים תפוז ובננה.", word: "orange" },
    ],
  },
  purim: {
    words: [
      { id: "mask", en: "mask", he: "מסכה", tr: "masechah", img: "hol-mask" },
      { id: "hat", en: "hat", he: "כובע", tr: "kova", img: "hat" },
      { id: "crown", en: "crown", he: "כתר", tr: "keter", img: "hol-crown" },
      { id: "megillah", en: "Megillah", he: "מגילה", tr: "megillah", img: "hol-megillah" },
      { id: "noisemaker", en: "noisemaker", he: "רעשן", tr: "ra'ashan", img: "hol-noisemaker" },
      { id: "hamantaschen", en: "hamantaschen", he: "אוזני המן", tr: "oznei Haman", img: "hol-hamantaschen" },
      { id: "basket", en: "gift basket", he: "משלוח מנות", tr: "mishloach manot", img: "hol-basket" },
      { id: "happy", en: "happy", he: "שמח", tr: "sameach", img: "happy" },
    ],
    sentences: [
      { en: "On Purim the kids wear masks.", he: "בפורים הילדים מתחפשים עם מסכות.", word: "masks" },
      { en: "We read the Megillah.", he: "אנחנו קוראים את המגילה.", word: "Megillah" },
      { en: "I give a gift basket to my friend.", he: "אני נותן משלוח מנות לחבר שלי.", word: "basket" },
    ],
  },
  passover: {
    words: [
      { id: "matzah", en: "matzah", he: "מצה", tr: "matzah", img: "hol-matzah" },
      { id: "bread", en: "bread", he: "לחם", tr: "lechem", img: "bread" },
      { id: "cup", en: "cup", he: "כוס", tr: "kos", img: "hol-kiddush-cup" },
      { id: "egg", en: "egg", he: "ביצה", tr: "beitzah", img: "egg" },
      { id: "plate", en: "plate", he: "צלחת", tr: "tzalachat", img: "plate" },
      { id: "haggadah", en: "Haggadah", he: "הגדה", tr: "Haggadah", img: "book" },
      { id: "four", en: "four", he: "ארבע", tr: "arba", img: "num-4" },
      { id: "frog", en: "frog", he: "צפרדע", tr: "tzfardea", img: "hol-frog" },
    ],
    sentences: [
      { en: "On Passover we eat matzah.", he: "בפסח אנחנו אוכלים מצה.", word: "matzah" },
      { en: "We do not eat bread.", he: "אנחנו לא אוכלים לחם.", word: "bread" },
      { en: "We read the Haggadah at the table.", he: "אנחנו קוראים את ההגדה ליד השולחן.", word: "Haggadah" },
    ],
  },
  "independence-day": {
    words: [
      { id: "flag", en: "flag", he: "דגל", tr: "degel", img: "hol-flag" },
      { id: "blue", en: "blue", he: "כחול", tr: "kachol", img: "color-blue" },
      { id: "white", en: "white", he: "לבן", tr: "lavan", img: "color-white" },
      { id: "park", en: "park", he: "פארק", tr: "park", img: "place-park" },
      { id: "fireworks", en: "fireworks", he: "זיקוקים", tr: "zikukim", img: "hol-fireworks" },
      { id: "barbecue", en: "barbecue", he: "מנגל", tr: "mangal", img: "hol-barbecue" },
      { id: "sing", en: "sing", he: "לשיר", tr: "lashir", img: "act-sing" },
      { id: "happy", en: "happy", he: "שמח", tr: "sameach", img: "happy" },
    ],
    sentences: [
      { en: "The flag is blue and white.", he: "הדגל כחול ולבן.", word: "flag" },
      { en: "We have a barbecue in the park.", he: "אנחנו עושים מנגל בפארק.", word: "park" },
      { en: "At night we watch the fireworks.", he: "בלילה אנחנו רואים זיקוקים.", word: "fireworks" },
    ],
  },
  "lag-baomer": {
    words: [
      { id: "bonfire", en: "bonfire", he: "מדורה", tr: "medurah", img: "hol-bonfire" },
      { id: "wood", en: "wood", he: "עצים", tr: "etzim", img: "hol-wood" },
      { id: "potato", en: "potato", he: "תפוח אדמה", tr: "tapuach adamah", img: "hol-potato" },
      { id: "bow", en: "bow and arrow", he: "קשת וחץ", tr: "keshet va'chetz", img: "hol-bow" },
      { id: "hot", en: "hot", he: "חם", tr: "cham", img: "adj-hot" },
      { id: "moon", en: "moon", he: "ירח", tr: "yareach", img: "moon" },
      { id: "star", en: "star", he: "כוכב", tr: "kochav", img: "star" },
      { id: "sing", en: "sing", he: "לשיר", tr: "lashir", img: "act-sing" },
    ],
    sentences: [
      { en: "We make a bonfire with our friends.", he: "אנחנו עושים מדורה עם החברים.", word: "bonfire" },
      { en: "We bring wood for the fire.", he: "אנחנו מביאים עצים למדורה.", word: "wood" },
      { en: "We eat a hot potato.", he: "אנחנו אוכלים תפוח אדמה חם.", word: "potato" },
    ],
  },
  shavuot: {
    words: [
      { id: "cheese", en: "cheese", he: "גבינה", tr: "gvinah", img: "cheese" },
      { id: "milk", en: "milk", he: "חלב", tr: "chalav", img: "milk" },
      { id: "cake", en: "cake", he: "עוגה", tr: "ugah", img: "cake" },
      { id: "cow", en: "cow", he: "פרה", tr: "parah", img: "cow" },
      { id: "wheat", en: "wheat", he: "חיטה", tr: "chitah", img: "hol-wheat" },
      { id: "basket", en: "basket", he: "סל", tr: "sal", img: "hol-basket" },
      { id: "flower", en: "flower", he: "פרח", tr: "perach", img: "flower" },
      { id: "torah", en: "Torah", he: "ספר תורה", tr: "sefer Torah", img: "hol-torah" },
    ],
    sentences: [
      { en: "On Shavuot we eat cheese cake.", he: "בשבועות אנחנו אוכלים עוגת גבינה.", word: "cheese" },
      { en: "The cow gives us milk.", he: "הפרה נותנת לנו חלב.", word: "milk" },
      { en: "We put fruit in a basket.", he: "אנחנו שמים פירות בסל.", word: "basket" },
    ],
  },
};
