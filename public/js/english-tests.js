/* Learn English — the questions of the tests a teacher sends (keyed by topic
   id). The teacher picks the topics on the student's file
   (admin-students.js); english-learning.js (#test/<id>) draws some questions
   from each picked topic and grades the test once it is handed in.

   These are new questions, not the practice exercises' (english-data.js) or
   the worksheets' (english-printables.js), so a test checks what the student
   learned and not what they remember from practice. scripts/check-tests.js
   makes sure none of them repeats a practice item.

   Every question uses only what its topic's lessons teach. Keep them free of
   romance and of pictures of girls and women.

   Question types (rendered by english-learning.js, like the practice ones):
   - choice:    c(text, options, answer, context?) — `context`: a Hebrew chip
                under the sentence (the meaning of a word to spell).
   - truefalse: tf(text) for a right sentence, tf(text, fix) for a wrong one.
                `ask` picks other instructions (ENGLISH_TEST_ASK).
   - write:     w(text, answer, hint?, accept?) — `hint` shows in brackets.
   - order:     o(sentence) — its words come mixed up.
   A question's `ask` (a key of ENGLISH_TEST_ASK) replaces the instructions of
   its type. */

(function () {
  const c = (text, options, answer, context) => ({ type: "choice", text, options, answer, ...(context ? { context } : {}) });
  const tf = (text, fix, ask) => ({ type: "truefalse", text, correct: !fix, ...(fix ? { fix } : {}), ...(ask ? { ask } : {}) });
  const w = (text, answer, hint, accept) => ({ type: "write", text, answer, ...(hint ? { hint } : {}), ...(accept ? { accept } : {}) });
  const o = (answer, ask) => ({ type: "order", answer, ...(ask ? { ask } : {}) });
  // A sentence that is true or false about the world (not about its grammar).
  const fact = (text, correct) => ({ type: "truefalse", text, correct, ask: "fact" });
  const ask = (question, key) => ({ ...question, ask: key });

  // [English, Hebrew] instructions; the first five are the types' own.
  window.ENGLISH_TEST_ASK = {
    choice: ["Choose the right answer.", "בחרו את התשובה הנכונה."],
    truefalse: ["Is the sentence written correctly?", "האם המשפט כתוב נכון?"],
    write: ["Type the missing word.", "כתבו את המילה החסרה."],
    order: ["Click the words in the right order.", "לחצו על המילים לפי הסדר הנכון."],
    fact: ["Is the sentence true?", "האם המשפט נכון?"],
    letter: ["Does the word start with the letter written after it?", "האם המילה מתחילה באות שכתובה אחריה?"],
    letterWrite: ["Type the missing letter.", "כתבו את האות החסרה."],
    abc: ["Click the letters in their ABC order.", "לחצו על האותיות לפי סדר ה־ABC."],
    team: ["Does the word have the letter team written after it?", "האם יש במילה את צירוף האותיות שכתוב אחריה?"],
    teamWrite: ["Type the missing letter team.", "כתבו את צירוף האותיות החסר."],
    sayWord: ["Is the word read the way it's written after it?", "האם המילה נקראת כמו שכתוב אחריה?"],
    sayHow: ["How do you say the word?", "איך אומרים את המילה?"],
    time: ["Is the time in words right?", "האם השעה במילים נכונה?"],
    timeWrite: ["Write the time in English words.", "כתבו את השעה במילים באנגלית."],
    connector: ["Does the connecting word fit the sentence?", "האם מילת הקישור מתאימה למשפט?"],
    qword: ["Does the question word fit the answer?", "האם מילת השאלה מתאימה לתשובה?"],
    meaning: ["Is the meaning of the word right?", "האם הפירוש של המילה נכון?"],
    join: ["Join the two parts and type the new word.", "חברו את שני החלקים וכתבו את המילה החדשה."],
    answers: ["First comes a question, then an answer. Does the answer give what the question asks for?", "קודם שאלה ואחריה תשובה. האם התשובה עונה על מה שהשאלה שואלת?"],
    word: ["Type the word in English.", "כתבו את המילה באנגלית."],
  };

  window.ENGLISH_TESTS = {
    letters: [
      c("___ed", ["b", "d", "r"], "b", "מיטה"),
      c("___ig", ["p", "b", "d"], "p", "חזיר"),
      c("w___b", ["e", "a", "i"], "e", "רשת של עכביש"),
      c("h___n", ["e", "a", "u"], "e", "תרנגולת"),
      c("j___m", ["a", "i", "o"], "a", "ריבה"),
      c("G, H, ___", ["I", "J", "F"], "I"),
      c("S, T, ___", ["U", "V", "R"], "U"),
      tf("fox — f", null, "letter"),
      tf("sun — c", "sun — s", "letter"),
      tf("map — n", "map — m", "letter"),
      ask(w("___ox", "f", "שועל"), "letterWrite"),
      o("C G K P", "abc"),
      o("E I N S", "abc"),
    ],

    phonics: [
      c("___ip", ["sh", "ch", "th"], "sh", "ספינה"),
      c("___air", ["ch", "sh", "th"], "ch", "כיסא"),
      c("ba___", ["th", "sh", "ch"], "th", "אמבטיה"),
      c("___ick", ["ch", "sh", "th"], "ch", "אפרוח"),
      c("r___f", ["oo", "ee"], "oo", "גג"),
      c("b___", ["ee", "oo"], "ee", "דבורה"),
      c("sp___n", ["oo", "ee"], "oo", "כף"),
      c("Which word ends with a silent e?", ["cake", "cat", "cup"], "cake"),
      tf("shop — sh", null, "team"),
      tf("moon — ee", "moon — oo", "team"),
      tf("cheese — th", "cheese — ch", "team"),
      ask(w("___eep", "sh", "כבשה"), "teamWrite"),
      ask(w("b___t", "oo", "מגף"), "teamWrite"),
    ],

    "sight-words": [
      c("___", ["said", "sayd", "siad"], "said", "אמר"),
      c("___", ["one", "wun", "wone"], "one", "אחת"),
      c("___", ["eye", "ay", "aye"], "eye", "עין"),
      c("___", ["knife", "nyfe", "naif"], "knife", "סכין"),
      c("___", ["water", "wotter", "wahter"], "water", "מים"),
      c("___", ["eight", "eyt", "aite"], "eight", "שמונה"),
      tf("door — דוֹר", null, "sayWord"),
      tf("brother — בְּרַאדֶ'ר", null, "sayWord"),
      ask(c("two", ["טוּ", "טְווֹ"], "טוּ"), "sayHow"),
      ask(c("bread", ["בְּרִיד", "בְּרֶד"], "בְּרֶד"), "sayHow"),
      tf("of — של", null, "meaning"),
      tf("monkey — קוף", null, "meaning"),
    ],

    greetings: [
      c("___, Dan! How are you?", ["Hello", "Goodbye"], "Hello"),
      c("I am going home now. ___!", ["Goodbye", "Hello"], "Goodbye"),
      c("It is late. I am going to bed. Good ___!", ["night", "morning", "afternoon"], "night"),
      c("A: How are you? B: I am ___, thank you.", ["fine", "name", "old"], "fine"),
      c("A: What is your name? B: My ___ is Tom.", ["name", "fine", "old"], "name"),
      c("A: Hi, I am Dan. B: Hi Dan, I am Tom. Nice to ___ you.", ["meet", "name", "fine"], "meet"),
      c("A: Thank you! B: You are ___.", ["welcome", "sorry", "fine"], "welcome"),
      tf("Good night, Grandpa!"),
      tf("My name are Sam.", "My name is Sam."),
      tf("My name Max is.", "My name is Max."),
      w("Good ___, Tom! It is two o'clock.", "afternoon", "צהריים"),
      o("Hello, my name is Ben."),
      o("Nice to meet you, Tom."),
    ],

    // Only the pronouns: am / is / are is the next topic, so no sentences.
    pronouns: [
      c("Sam → ___", ["he", "it", "they"], "he"),
      c("the bag → ___", ["it", "he", "we"], "it"),
      c("Noam and I → ___", ["we", "they", "he"], "we"),
      c("the kids → ___", ["they", "we", "he"], "they"),
      c("the cup and the plate → ___", ["they", "it", "we"], "they"),
      c("Uncle Dan → ___", ["he", "we", "it"], "he"),
      c("the horse → ___", ["it", "he", "they"], "it"),
      tf("Avi → he"),
      tf("the pen → he", "the pen → it"),
      tf("Gil and Roy → we", "Gil and Roy → they"),
      tf("Uncle Moshe and I → we"),
      tf("the shoes → it", "the shoes → they"),
      w("Itai → ___", "he", "איתי"),
      w("the table → ___", "it", "השולחן"),
      w("Avi and I → ___", "we", "אבי ואני"),
    ],

    possessives: [
      c("I am Dan. ___ bag is blue.", ["My", "His", "Their"], "My"),
      c("This is Ben. ___ cat is black.", ["His", "My", "Our"], "His"),
      c("They are my cousins. ___ house is white.", ["Their", "Our", "His"], "Their"),
      c("This is ___ ball.", ["Tom's", "Toms", "Tom"], "Tom's"),
      c("___ pen is this? It is Dan's.", ["Whose", "Who", "What"], "Whose"),
      c("This book is not yours. It is ___.", ["mine", "my", "me"], "mine"),
      c("Is this bag ___? Yes, it is my bag.", ["yours", "your", "you"], "yours"),
      tf("This is Sam's dog."),
      tf("This is my brother bike.", "This is my brother's bike."),
      tf("The red pencil is mine."),
      w("We are brothers. ___ dog is small.", "Our", "שלנו"),
      o("This is Ben's book."),
      o("Whose shoes are these?"),
    ],

    verbs: [
      c("We ___ water when it is hot.", ["drink", "write", "jump"], "drink"),
      c("We ___ songs in music class.", ["sing", "swim", "sleep"], "sing"),
      c("He ___ football with his friends.", ["plays", "play"], "plays"),
      c("The boys ___ in the sea in summer.", ["swim", "swims"], "swim"),
      c("Dan ___ a letter to Grandpa.", ["writes", "write"], "writes"),
      c("Tom enjoys ___ books.", ["reading", "read", "reads"], "reading"),
      c("I want ___ a cake.", ["to make", "making", "makes"], "to make"),
      tf("My cat sleeps on the sofa."),
      tf("Ben eat an apple.", "Ben eats an apple."),
      tf("I want to jump."),
      w("He ___ very fast.", "runs", "run"),
      o("I want to play football."),
      o("Dan enjoys cooking."),
    ],

    "object-pronouns": [
      c("Tom is my friend. I like ___.", ["him", "he", "his"], "him"),
      c("The boys are in the park. I see ___.", ["them", "they", "their"], "them"),
      c("Please help ___.", ["me", "I", "my"], "me"),
      c("This gift is for ___. Thank you, Dad!", ["me", "I", "mine"], "me"),
      c("We play with ___ after school. They are our friends.", ["them", "they", "us"], "them"),
      c("He cleans his room ___.", ["himself", "myself", "him"], "himself"),
      c("I do my homework ___.", ["myself", "himself", "me"], "myself"),
      tf("Grandpa calls us every day."),
      tf("Come and sit with I.", "Come and sit with me."),
      tf("The cake is for they.", "The cake is for them."),
      w("Dan and I are here. Look at ___!", "us", "אותנו"),
      o("I play with him."),
      o("This is for them."),
    ],

    tobe: [
      c("My dog ___ very big.", ["am", "is", "are"], "is"),
      c("Ben and Max ___ at the pool.", ["am", "is", "are"], "are"),
      c("I ___ nine years old.", ["am", "is", "are"], "am"),
      c("The sky ___ blue today.", ["am", "is", "are"], "is"),
      c("He ___ at school. He is at home.", ["isn't", "aren't", "am not"], "isn't"),
      c("___ you happy?", ["Are", "Is", "Am"], "Are"),
      c("___ the cat on the bed?", ["Is", "Are", "Am"], "Is"),
      tf("The cats are on the sofa."),
      tf("I is a boy.", "I am a boy."),
      tf("Tom and Ben is brothers.", "Tom and Ben are brothers."),
      w("The two dogs ___ hungry.", "are", "am / is / are"),
      o("Is your brother at school?"),
      o("We are not at home."),
    ],

    "have-has": [
      c("We ___ a big garden.", ["have", "has"], "have"),
      c("Dan ___ two brothers.", ["has", "have"], "has"),
      c("The dog ___ a long tail.", ["has", "have"], "has"),
      c("They ___ a new car.", ["have", "has"], "have"),
      c("He ___ a pen. He has a pencil.", ["doesn't have", "don't have", "doesn't has"], "doesn't have"),
      c("___ you have a pet?", ["Do", "Does"], "Do"),
      c("___ Tom have a bike?", ["Does", "Do"], "Does"),
      tf("I have a red ball."),
      tf("He have a cat.", "He has a cat."),
      tf("Does he has a dog?", "Does he have a dog?"),
      w("My cat ___ green eyes.", "has", "have / has"),
      o("I don't have a pencil."),
      o("Does he have a ball?"),
      // "There is" went into this topic (2026-12-23). Added at the end, so
      // a test under way keeps its question numbers.
      c("___ a book on my bed.", ["There is", "There are"], "There is"),
      c("___ five boys in the class.", ["There are", "There is"], "There are"),
      c("There ___ three cups on the table.", ["are", "is"], "are"),
      c("There ___ milk in the fridge.", ["isn't", "aren't"], "isn't"),
      c("___ there a pool in your school?", ["Is", "Are"], "Is"),
      c("There ___ cookies on the plate.", ["aren't", "isn't"], "aren't"),
      tf("There are two cats on the sofa."),
      tf("There is four apples.", "There are four apples."),
      tf("Are there a bus stop here?", "Is there a bus stop here?"),
      w("There ___ a big tree near my house.", "is", "is / are"),
      o("There is a ball under the bed."),
    ],

    calendar: [
      c("The day between Monday and Wednesday is ___.", ["Tuesday", "Thursday", "Sunday"], "Tuesday"),
      c("Two days after Sunday is ___.", ["Tuesday", "Monday", "Wednesday"], "Tuesday"),
      c("The last day of the week is ___.", ["Saturday", "Sunday", "Friday"], "Saturday"),
      c("Summer months: June, July and ___.", ["August", "March", "December"], "August"),
      c("The month before October is ___.", ["September", "November", "August"], "September"),
      c("It is cold and it rains. It is ___.", ["winter", "summer", "spring"], "winter"),
      c("It is very hot. We go to the beach. It is ___.", ["summer", "winter", "autumn"], "summer"),
      fact("Winter comes after autumn.", true),
      fact("August comes after September.", false),
      fact("Wednesday comes before Thursday.", true),
      w("The month before April is ___.", "March", "מרץ"),
      o("The holidays start in July."),
      o("We go to the library on Wednesday."),
    ],

    ordinals: [
      c("January is the ___ month of the year.", ["first", "one"], "first"),
      c("February is the ___ month of the year.", ["second", "two"], "second"),
      c("Wednesday is the ___ day of the week.", ["fourth", "four", "fifth"], "fourth"),
      c("four – ___", ["fourth", "fourst"], "fourth"),
      c("five – ___", ["fifth", "fiveth"], "fifth"),
      c("I live on the ___ floor.", ["third", "three"], "third"),
      c("Dan is ___ in the line. Five boys are before him.", ["sixth", "fifth", "six"], "sixth"),
      fact("Thursday is the fifth day of the week.", true),
      fact("Monday is the first day of the week.", false),
      fact("March is the third month of the year.", true),
      w("ten – ___", "tenth"),
      o("My class is on the second floor."),
    ],

    "telling-time": [
      c("1:30 — It is ___ one.", ["half past", "quarter past", "quarter to"], "half past"),
      c("6:15 — It is ___ six.", ["quarter past", "half past", "quarter to"], "quarter past"),
      c("8:45 — It is ___ nine.", ["quarter to", "quarter past", "half past"], "quarter to"),
      c("12:15 — It is ___ twelve.", ["quarter past", "quarter to", "half past"], "quarter past"),
      c("Quarter past one is ___.", ["1:15", "1:45", "12:45"], "1:15"),
      c("Half past ten is ___.", ["10:30", "10:15", "9:30"], "10:30"),
      tf("5:00 is five o'clock.", null, "time"),
      tf("2:45 is quarter past three.", "2:45 is quarter to three.", "time"),
      tf("6:30 is half past six.", null, "time"),
      ask(w("11:30 — It is ___.", "half past eleven"), "timeWrite"),
      ask(w("2:15 — It is ___.", "quarter past two"), "timeWrite"),
      o("It is quarter past five."),
      o("What time is it now?"),
    ],

    "time-prepositions": [
      c("The movie starts ___ six o'clock.", ["at", "on", "in"], "at"),
      c("My birthday is ___ June.", ["in", "on", "at"], "in"),
      c("We have English ___ Tuesday.", ["on", "in", "at"], "on"),
      c("We have a long vacation ___ summer.", ["in", "on", "at"], "in"),
      c("The bus comes ___ 7:30.", ["at", "on", "in"], "at"),
      c("We go to the park ___ Friday.", ["on", "in", "at"], "on"),
      c("We do homework ___ the evening.", ["in", "on", "at"], "in"),
      tf("The game is at four o'clock."),
      tf("Our trip is in Tuesday.", "Our trip is on Tuesday."),
      tf("The party is in Monday.", "The party is on Monday."),
      w("School ends ___ one o'clock.", "at", "at / on / in"),
      o("I get up at six o'clock."),
      o("We play football in the afternoon."),
    ],

    prepositions: [
      c("The books are ___ the shelf.", ["on", "under", "between"], "on"),
      c("The milk is ___ the bread and the eggs.", ["between", "under", "on"], "between"),
      c("Ben is ___ his friend in class.", ["next to", "under", "in"], "next to"),
      c("The hat is ___ his head.", ["on", "in", "under"], "on"),
      c("The ball is ___ the sofa. Look down!", ["under", "on", "between"], "under"),
      c("In the word CAT, the letter A is ___ C and T.", ["between", "behind", "under"], "between"),
      c("The car is ___ the house, near the door.", ["in front of", "in", "under"], "in front of"),
      fact("The moon is in the sky.", true),
      fact("The letter C is between B and D.", true),
      fact("The sky is under the ground.", false),
      w("The pencil is ___ the bag.", "in", "בתוך"),
      w("The shoes are ___ the bed.", "under", "מתחת ל"),
      o("My bag is next to the door."),
    ],

    connectors: [
      c("Dan is small ___ he is strong.", ["but", "and", "so"], "but"),
      c("My bag is heavy, ___ Dad helps me.", ["so", "but", "because"], "so"),
      c("I eat a sandwich ___ I am hungry.", ["because", "so", "but"], "because"),
      c("Dan ___ Tom are in my class.", ["and", "but", "because"], "and"),
      c("I dry my hands ___ I wash them.", ["after", "before"], "after"),
      c("I open the door ___ I go in.", ["before", "after"], "before"),
      c("The shop is closed, ___ we go home.", ["so", "because", "but"], "so"),
      tf("I am cold, so I put on a coat.", null, "connector"),
      tf("I eat breakfast after I wake up.", null, "connector"),
      tf("I like football but I play it every day.", "I like football and I play it every day.", "connector"),
      w("I wear a hat ___ the sun is hot.", "because", "כי"),
      o("I am hungry, so I eat."),
      o("I read a book after I do my homework."),
    ],

    plurals: [
      c("The three ___ are in the sky.", ["birds", "bird", "birdes"], "birds"),
      c("The two ___ are on the table.", ["glasses", "glass", "glassies"], "glasses"),
      c("The ___ are in the park.", ["men", "mans", "mens"], "men"),
      c("Baby ___ are small.", ["feet", "foots", "feets"], "feet"),
      c("one peach, two peach___", ["es", "s", "ies"], "es"),
      c("one city, two cit___", ["ies", "s", "es"], "ies"),
      c("one book, two book___", ["s", "es", "ies"], "s"),
      tf("These are three cats."),
      tf("These are five boxs.", "These are five boxes."),
      tf("Three mouses are in the house.", "Three mice are in the house."),
      w("one bench, two ___", "benches"),
      w("one tooth, many ___", "teeth"),
      o("These are three red pencils."),
    ],

    quantifiers: [
      c("I want ___ water, please.", ["some", "any"], "some"),
      c("Is there ___ juice in the bottle?", ["any", "some"], "any"),
      c("We don't have ___ bread.", ["any", "some"], "any"),
      c("How ___ pencils are in your bag?", ["many", "much"], "many"),
      c("How ___ milk is in the cup?", ["much", "many"], "much"),
      c("There are ___ cars in the street.", ["a lot of", "much", "any"], "a lot of"),
      c("The soup is ___ hot to eat.", ["too", "enough", "many"], "too"),
      c("I don't have ___ money for the book.", ["enough", "too", "many"], "enough"),
      tf("There is some juice in the glass."),
      tf("I don't have some time.", "I don't have any time."),
      tf("How much chairs are in the room?", "How many chairs are in the room?"),
      w("There isn't ___ water in the bottle.", "any", "some / any"),
      o("There are a lot of people here."),
    ],

    articles: [
      c("It is ___ ant.", ["an", "a"], "an"),
      c("It is ___ blue bike.", ["a", "an"], "a"),
      c("That is ___ old umbrella.", ["an", "a"], "an"),
      c("___ is my pencil, here in my hand.", ["This", "That", "These"], "This"),
      c("___ birds far away are big.", ["Those", "These", "This"], "Those"),
      c("___ shoes in my hands are new.", ["These", "Those", "That"], "These"),
      c("It is a cat. ___ cat is white.", ["The", "A", "An"], "The"),
      tf("That is an old car."),
      tf("That is a owl.", "That is an owl."),
      tf("These book is good.", "This book is good."),
      w("It is ___ elephant.", "an", "a / an"),
      o("That is a big house."),
      o("Those birds are very big."),
    ],

    comparatives: [
      c("A horse is ___ than a cat.", ["bigger", "biggest", "more big"], "bigger"),
      c("Ice is ___ than water.", ["colder", "coldest", "more cold"], "colder"),
      c("A turtle is ___ than a rabbit.", ["slower", "slowest", "more slow"], "slower"),
      c("The elephant is the ___ animal in the zoo.", ["biggest", "bigger", "most big"], "biggest"),
      c("Chess is ___ than TV for me.", ["more interesting", "interestinger", "most interesting"], "more interesting"),
      c("Dan is a ___ player than me.", ["better", "gooder", "best"], "better"),
      c("Dan is the ___ player in the team.", ["best", "better", "goodest"], "best"),
      tf("A cat is smaller than a horse."),
      tf("A bike is more slow than a car.", "A bike is slower than a car."),
      tf("He is the youngest in his family."),
      w("A bus is ___ than a car.", "longer", "long"),
      o("My brother is older than me."),
    ],

    imperatives: [
      c("___ your hands before you eat.", ["Wash", "Washes", "Washing"], "Wash"),
      c("___ the door, please. It is cold.", ["Close", "Closes", "Closing"], "Close"),
      c("___ shout in the library!", ["Don't", "Not", "No"], "Don't"),
      c("___ play football together!", ["Let's", "Lets", "Let"], "Let's"),
      c("It is hot. ___ go to the pool!", ["Let's", "Don't", "Not"], "Let's"),
      c("___ touch the oven. It is hot!", ["Don't", "Let's", "Doesn't"], "Don't"),
      tf("Please close the window."),
      tf("Don't to run!", "Don't run!"),
      tf("Lets eat now.", "Let's eat now."),
      w("___ your book to page ten.", "Open", "פתחו"),
      o("Don't eat in class."),
      o("Let's play a game."),
    ],

    questions: [
      c("___ is your best friend? — Tom.", ["Who", "Where", "When"], "Who"),
      c("___ is my bag? — Under the table.", ["Where", "Who", "What"], "Where"),
      c("___ is the party? — On Friday.", ["When", "Who", "Why"], "When"),
      c("___ are you sad? — Because my dog is sick.", ["Why", "Where", "Who"], "Why"),
      c("___ is your grandpa? — He is fine, thank you.", ["How", "Where", "What"], "How"),
      c("___ is in the box? — A ball.", ["What", "Who", "When"], "What"),
      c("___ old are you? — I am nine.", ["How", "What", "Who"], "How"),
      tf("Where is the ball? — In the box.", null, "qword"),
      tf("Who is the party? — On Sunday.", "When is the party? — On Sunday.", "qword"),
      tf("Why is Dan sad? — Because his bike is broken.", null, "qword"),
      o("Where is my blue pen?"),
      o("Why is the shop closed?"),
    ],

    negation: [
      c("We ___ eat meat with milk.", ["don't", "doesn't"], "don't"),
      c("Dan ___ like cold water.", ["doesn't", "don't"], "doesn't"),
      c("My cat ___ drink milk.", ["doesn't", "don't"], "doesn't"),
      c("___ you speak English?", ["Do", "Does"], "Do"),
      c("___ your dog sleep in the house?", ["Does", "Do"], "Does"),
      c("Does he play the piano? — No, he ___.", ["doesn't", "don't", "isn't"], "doesn't"),
      tf("They don't watch TV."),
      tf("Tom don't eat meat.", "Tom doesn't eat meat."),
      tf("Does Tom likes apples?", "Does Tom like apples?"),
      w("I ___ have a bike.", "don't", "don't / doesn't"),
      o("My brother doesn't eat fish."),
      o("Do they live near the school?"),
    ],

    frequency: [
      c("I ___ eat breakfast. I eat it every day!", ["always", "never", "sometimes"], "always"),
      c("Dan is a kid. He ___ drives a car.", ["never", "always", "usually"], "never"),
      c("We ___ go to the beach in summer, but not every day.", ["sometimes", "never", "always"], "sometimes"),
      c("Cats ___ sleep a lot.", ["usually", "never"], "usually"),
      c("Fish ___ live in the water.", ["always", "never"], "always"),
      tf("We usually eat dinner at seven."),
      tf("He eats always an apple.", "He always eats an apple."),
      tf("We are never late."),
      tf("I go never to the zoo.", "I never go to the zoo."),
      w("I ___ play outside when it rains.", "never", "אף פעם"),
      o("I usually read before bed."),
      o("He sometimes plays chess."),
    ],

    "present-simple": [
      c("My brother ___ to school by bike.", ["rides", "ride"], "rides"),
      c("My cousins ___ in Haifa.", ["live", "lives"], "live"),
      c("Ben ___ the ball every time.", ["catches", "catchs"], "catches"),
      c("The bird ___ in the sky.", ["flies", "flys"], "flies"),
      c("Tom ___ his homework after school.", ["does", "dos"], "does"),
      c("We ___ like cold soup.", ["don't", "doesn't"], "don't"),
      c("___ he play the guitar?", ["Does", "Do"], "Does"),
      tf("My uncle teaches English."),
      tf("Dan watchs TV every evening.", "Dan watches TV every evening."),
      tf("He go to school by bus.", "He goes to school by bus."),
      w("He ___ the dishes after dinner.", "washes", "wash"),
      w("My dog ___ in the garden.", "plays", "play"),
      o("My father reads a book every night."),
    ],

    tenses: [
      c("The weather ___ nice last Friday.", ["was", "were"], "was"),
      c("We ___ at the zoo last week.", ["were", "was"], "were"),
      c("Dan ___ his room yesterday.", ["cleaned", "cleans", "will clean"], "cleaned"),
      c("I ___ my grandpa tomorrow.", ["will visit", "visited", "visit"], "will visit"),
      c("Every morning he ___ his dog.", ["walks", "walked", "will walk"], "walks"),
      c("They ___ play football yesterday.", ["didn't", "don't", "won't"], "didn't"),
      c("___ you walk to school yesterday?", ["Did", "Do", "Will"], "Did"),
      tf("We played in the park last week."),
      tf("He visit Grandpa yesterday.", "He visited Grandpa yesterday."),
      tf("Did you liked the movie?", "Did you like the movie?"),
      w("Last night we ___ a movie.", "watched", "watch"),
      o("We will visit the zoo next week."),
    ],

    progressive: [
      c("Shh! Grandpa ___ sleeping.", ["is", "are", "am"], "is"),
      c("The boys ___ playing in the yard now.", ["are", "is", "am"], "are"),
      c("I ___ writing a letter.", ["am", "is", "are"], "am"),
      c("The dog is ___ in the garden.", ["running", "runing", "runs"], "running"),
      c("He is ___ a picture.", ["drawing", "draws", "drawwing"], "drawing"),
      c("___ you listening to me?", ["Are", "Is", "Do"], "Are"),
      c("Every day I walk to school, but today I ___ the bus.", ["am taking", "take", "takes"], "am taking"),
      tf("The children are playing outside."),
      tf("He is siting on the chair.", "He is sitting on the chair."),
      tf("I am not watching TV."),
      w("The boys are ___ their bikes.", "riding", "ride"),
      o("Where are you going now?"),
    ],

    "past-simple": [
      c("We ___ to the park on Sunday.", ["went", "goed"], "went"),
      c("I ___ my homework last night.", ["did", "doed"], "did"),
      c("He ___ the door.", ["opened", "openned"], "opened"),
      c("The baby ___ in the morning.", ["cried", "cryed"], "cried"),
      c("They ___ a new car last year.", ["bought", "buyed"], "bought"),
      c("I ___ like the soup yesterday.", ["didn't", "don't"], "didn't"),
      c("___ you see the game last night?", ["Did", "Do", "Does"], "Did"),
      tf("He stopped the car."),
      tf("I goed to school.", "I went to school."),
      tf("He didn't went home.", "He didn't go home."),
      w("Last week we ___ a cake.", "made", "make"),
      o("Did he buy a new ball?"),
    ],

    "future-simple": [
      c("Next month he ___ twelve.", ["will be", "will is", "was"], "will be"),
      c("Don't worry. I ___ help you.", ["will", "won't"], "will"),
      c("It is very late. We ___ be on time.", ["won't", "will"], "won't"),
      c("___ it be hot tomorrow?", ["Will", "Does", "Did"], "Will"),
      c("They ___ visit us next week.", ["will", "wills", "willing"], "will"),
      c("He ___ a doctor one day.", ["will be", "will is", "is be"], "will be"),
      tf("We will go home soon."),
      tf("Dan will goes home.", "Dan will go home."),
      tf("I willn't eat it.", "I won't eat it."),
      w("Next week we ___ fly to Eilat.", "will", "will / won't"),
      o("Will he come with us?"),
      o("We won't play today."),
    ],

    "going-to": [
      c("We ___ going to bake a cake.", ["are", "is", "am"], "are"),
      c("Dan ___ going to read a book.", ["is", "are", "am"], "is"),
      c("I ___ going to be late.", ["am not", "is not", "are not"], "am not"),
      c("___ he going to call you?", ["Is", "Are", "Am"], "Is"),
      c("We are going ___ fly to London.", ["to", "for", "at"], "to"),
      c("They are going to ___ the game.", ["watch", "watches", "watching"], "watch"),
      tf("I am going to visit my uncle."),
      tf("He are going to swim.", "He is going to swim."),
      tf("We are going play.", "We are going to play."),
      w("Tom is going to ___ his room.", "clean", "לנקות"),
      o("Is he going to win?"),
      o("I am going to buy a new bag."),
    ],

    "irregular-verbs": [
      c("Last week we ___ to the zoo.", ["went", "go", "goed"], "went"),
      c("Yesterday he ___ a sandwich.", ["ate", "eat", "eated"], "ate"),
      c("I ___ a rainbow this morning.", ["saw", "see", "seed"], "saw"),
      c("A fish ___ swim.", ["can", "could"], "can"),
      c("Dan ___ read when he was five.", ["could", "can"], "could"),
      c("A dog ___ fly.", ["can't", "can"], "can't"),
      tf("We went home."),
      tf("He goed home early.", "He went home early."),
      tf("Dan can jumps high.", "Dan can jump high."),
      w("Yesterday I ___ to school by bus.", "went", "go"),
      o("He could read at five."),
      o("Can you swim?"),
    ],

    "past-progressive": [
      c("I ___ sleeping at ten o'clock.", ["was", "were"], "was"),
      c("We ___ watching TV when Dad came home.", ["were", "was"], "were"),
      c("He was ___ a book.", ["reading", "read", "reads"], "reading"),
      c("At six they ___ dinner.", ["were eating", "are eating", "was eating"], "were eating"),
      c("I was walking home ___ it started to rain.", ["when", "while"], "when"),
      c("He was sleeping ___ I was playing.", ["while", "because", "so"], "while"),
      tf("They were playing in the park."),
      tf("I were reading.", "I was reading."),
      tf("They were sing.", "They were singing."),
      c("The dog was ___ in the garden.", ["running", "run", "runs"], "running"),
      o("What were you doing at five?"),
    ],

    "used-to": [
      c("When I was little, I ___ play with toy cars.", ["used to", "use to"], "used to"),
      c("He used to ___ milk every day.", ["drink", "drinks", "drank"], "drink"),
      c("We didn't ___ have a dog.", ["use to", "used to"], "use to"),
      c("___ you use to live here?", ["Did", "Do", "Were"], "Did"),
      c("My grandpa ___ be a farmer.", ["used to", "uses to"], "used to"),
      c("They ___ use to like vegetables.", ["didn't", "don't", "weren't"], "didn't"),
      tf("I used to have long hair."),
      tf("Grandpa use to fish.", "Grandpa used to fish."),
      tf("Did he used to read?", "Did he use to read?"),
      c("I ___ to sleep with the light on.", ["used", "use"], "used"),
      o("We used to live in Tel Aviv."),
    ],

    modals: [
      c("You ___ wear a helmet on a bike.", ["must", "mustn't"], "must"),
      c("You ___ touch the fire.", ["mustn't", "must"], "mustn't"),
      c("You have a cold. You ___ drink hot tea.", ["should", "shouldn't"], "should"),
      c("You ___ eat candy before dinner.", ["shouldn't", "should"], "shouldn't"),
      c("I ___ wear a uniform at school. It is the rule.", ["have to", "has to"], "have to"),
      c("He ___ get up early tomorrow.", ["has to", "have to"], "has to"),
      c("Take a coat. It ___ be cold later.", ["might", "mustn't"], "might"),
      c("___ I go to the bathroom, please?", ["May", "Might", "Must"], "May"),
      tf("We must listen to the teacher."),
      tf("He musts go now.", "He must go now."),
      tf("We should to help.", "We should help."),
      w("It is cloudy. It ___ rain later.", "might", "might / must", ["may"]),
      o("We mustn't run in the hall."),
    ],

    "word-building": [
      c("Not happy is ___.", ["unhappy", "dishappy", "rehappy"], "unhappy"),
      c("Not to like is to ___.", ["dislike", "unlike", "relike"], "dislike"),
      c("To read again is to ___.", ["reread", "unread", "disread"], "reread"),
      c("A person who runs in a race is a ___.", ["runner", "runful", "runless"], "runner"),
      c("Full of color is ___.", ["colorful", "colorless", "colorly"], "colorful"),
      c("Without a home is ___.", ["homeless", "homeful", "homely"], "homeless"),
      c("He walks in a slow way. He walks ___.", ["slowly", "slowful", "slowless"], "slowly"),
      tf("Helpful means full of help.", null, "meaning"),
      tf("Rebuild means to build again.", null, "meaning"),
      tf("Useless means full of use.", "Useless means without use.", "meaning"),
      c("re + paint = ___", ["repaint", "paintre", "unpaint"], "repaint"),
      c("sing + er = ___", ["singer", "singful", "singless"], "singer"),
    ],

    "present-perfect": [
      c("We ___ visited Jerusalem.", ["have", "has"], "have"),
      c("Dan ___ finished his lunch.", ["has", "have"], "has"),
      c("I have ___ this book three times.", ["read", "readed"], "read"),
      c("Have you ___ eaten sushi?", ["ever", "never"], "ever"),
      c("I have ___ seen snow. I want to see it!", ["never", "ever"], "never"),
      c("We have lived here ___ five years.", ["for", "since"], "for"),
      c("We have been friends ___ first grade.", ["since", "for"], "since"),
      tf("They have eaten breakfast."),
      tf("He have gone home.", "He has gone home."),
      tf("I have saw that movie.", "I have seen that movie."),
      w("Tom has ___ his room.", "cleaned", "clean"),
      o("Have you ever been to Haifa?"),
    ],

    conditionals: [
      c("If Dan comes, we ___ football.", ["will play", "played", "plays"], "will play"),
      c("If you ___ late, you will miss the bus.", ["are", "will be"], "are"),
      c("If you drop an egg, it ___.", ["breaks", "broke"], "breaks"),
      c("If I ___ a fish, I would live in the sea.", ["were", "am", "will be"], "were"),
      c("If I had a lot of money, I ___ buy a big house.", ["would", "will"], "would"),
      c("If you put ice in the sun, it ___.", ["melts", "melted"], "melts"),
      tf("If it rains, I will take an umbrella."),
      tf("If it will rain, we will stay home.", "If it rains, we will stay home."),
      tf("If I was rich, I would buy a boat.", "If I were rich, I would buy a boat."),
      c("If Dan is hungry, he ___ eat a sandwich.", ["will", "would"], "will"),
      o("If it is cold, I will wear a coat."),
    ],

    passive: [
      c("Bread ___ made from flour.", ["is", "are"], "is"),
      c("These toys ___ made in China.", ["are", "is"], "are"),
      c("The letter ___ written yesterday.", ["was", "were"], "was"),
      c("The cookies ___ baked this morning.", ["were", "was"], "were"),
      c("The cake was eaten ___ the children.", ["by", "from", "with"], "by"),
      c("The window ___ every week.", ["is cleaned", "cleans", "is clean"], "is cleaned"),
      tf("The book was written by a famous man."),
      tf("The car is wash every day.", "The car is washed every day."),
      tf("The cups was broken.", "The cups were broken."),
      c("The milk ___ kept in the fridge.", ["is", "are"], "is"),
      o("The bridge was built in 1985."),
    ],

    "reported-speech": [
      c("Tom: “I am hungry.” Tom said that he ___ hungry.", ["was", "is"], "was"),
      c("Dan: “I live in Haifa.” Dan said that he ___ in Haifa.", ["lived", "lives"], "lived"),
      c("Ben: “I will call you.” Ben said that he ___ call me.", ["would", "will"], "would"),
      c("Dad: “Close the door.” Dad told me ___ close the door.", ["to", "that"], "to"),
      c("The teacher: “Don't run.” The teacher told us ___ run.", ["not to", "don't"], "not to"),
      c("Dan: “Where is my bag?” Dan asked where his bag ___.", ["was", "is it"], "was"),
      c("Tom ___ me that he was tired.", ["told", "said"], "told"),
      c("Tom ___ that he was tired.", ["said", "told"], "said"),
      tf("He said that he was happy."),
      tf("Dan said me that he was cold.", "Dan told me that he was cold."),
      tf("The coach told us run fast.", "The coach told us to run fast."),
      o("Dad told me to clean my room."),
    ],

    "relative-clauses": [
      c("I have a cousin ___ lives in Eilat.", ["who", "which"], "who"),
      c("This is the cake ___ Dad made.", ["which", "who"], "which"),
      c("The boy ___ won the game is my friend.", ["who", "which"], "who"),
      c("I like books ___ have pictures.", ["that", "who"], "that"),
      c("a man who ___ cars", ["fixes", "he fixes"], "fixes"),
      c("We saw a movie ___ was very funny.", ["which", "who"], "which"),
      tf("The man who helped us is a doctor."),
      tf("The book who I read is good.", "The book which I read is good."),
      tf("I have a friend which plays chess.", "I have a friend who plays chess."),
      c("This is the bike ___ I got for my birthday.", ["that", "who"], "that"),
      o("The boy who sits next to me is Dan."),
    ],

    bagrut: [
      c("Where is the library? The answer is a ___.", ["place", "time", "person", "reason", "number"], "place"),
      c("How many books did Ben read? The answer is a ___.", ["place", "time", "person", "reason", "number"], "number"),
      c("Why did the boys stay home? The answer is a ___.", ["place", "time", "person", "reason", "number"], "reason"),
      c("Who wrote the letter? The answer is a ___.", ["place", "time", "person", "reason", "number"], "person"),
      c("When does school end? The answer is a ___.", ["place", "time", "person", "reason", "number"], "time"),
      c("Why did Dan run? He ran ___", ["because he was late.", "at seven o'clock.", "in the park."], "because he was late."),
      c("Where does Grandpa live? He lives ___", ["in a small village.", "every summer.", "because he likes it."], "in a small village."),
      c("When did the game start? It started ___", ["at four o'clock.", "in the garden.", "with a ball."], "at four o'clock."),
      tf("Where is Grandpa? — In the kitchen.", null, "answers"),
      tf("Who found the key? — In the morning.", "Who found the key? — Tom.", "answers"),
      tf("How many apples are there? — Five.", null, "answers"),
    ],

    vocabulary: [
      c("I read a story in my ___.", ["book", "cup", "sun"], "book"),
      c("It is raining. Take an ___.", ["umbrella", "apple", "ice cream"], "umbrella"),
      c("A ___ can fly.", ["bird", "fish", "cup"], "bird"),
      c("At night I see the ___ and the stars.", ["moon", "sun", "ball"], "moon"),
      c("I draw with a ___.", ["pencil", "banana", "flower"], "pencil"),
      c("The ___ tells us the time.", ["clock", "tree", "car"], "clock"),
      c("I drink water from a ___.", ["cup", "book", "star"], "cup"),
      fact("A fish lives in the water.", true),
      fact("The sun is cold.", false),
      fact("A flower is an animal.", false),
      w("I kick the ___.", "ball", "כדור"),
      w("We live in a ___.", "house", "בית"),
      o("I have a red car."),
    ],

    "vocab-animals": [
      c("A ___ gives us milk.", ["cow", "lion", "fish"], "cow"),
      c("The ___ is very big and gray.", ["elephant", "rabbit", "duck"], "elephant"),
      c("A ___ likes bananas.", ["monkey", "cow", "fish"], "monkey"),
      c("A ___ swims and says quack.", ["duck", "horse", "lion"], "duck"),
      c("The ___ is the king of the animals.", ["lion", "rabbit", "duck"], "lion"),
      c("A ___ has long ears and eats carrots.", ["rabbit", "horse", "bird"], "rabbit"),
      c("You can ride a ___.", ["horse", "fish", "duck"], "horse"),
      fact("A dog says woof.", true),
      fact("An elephant is small.", false),
      fact("A lion lives in the sea.", false),
      w("A ___ says meow.", "cat", "חתול"),
      w("A ___ swims in the sea.", "fish", "דג"),
      o("The monkey is in the tree."),
    ],

    "vocab-food": [
      c("I drink ___ in the morning.", ["milk", "bread", "cake"], "milk"),
      c("A ___ is orange and long.", ["carrot", "banana", "egg"], "carrot"),
      c("We make a sandwich with ___.", ["bread", "water", "ice cream"], "bread"),
      c("On my birthday I eat ___.", ["cake", "carrot", "egg"], "cake"),
      c("A ___ is yellow and long.", ["banana", "apple", "egg"], "banana"),
      c("A chicken gives us ___.", ["eggs", "milk", "cheese"], "eggs"),
      c("Fish swim in ___.", ["water", "bread", "pizza"], "water"),
      fact("Cheese is made from milk.", true),
      fact("Pizza is a drink.", false),
      fact("Ice cream is hot.", false),
      w("I eat an ___ every day. It is red.", "apple", "תפוח"),
      w("An ___ is a round fruit. It is orange.", "orange", "תפוז"),
      o("I like pizza with cheese."),
    ],

    "vocab-colors": [
      c("The sky is ___.", ["blue", "green", "pink"], "blue"),
      c("The grass is ___.", ["green", "purple", "black"], "green"),
      c("A lemon is ___.", ["yellow", "blue", "black"], "yellow"),
      c("Snow is ___.", ["white", "red", "brown"], "white"),
      c("At night the sky is ___.", ["black", "yellow", "orange"], "black"),
      c("Red and white make ___.", ["pink", "green", "blue"], "pink"),
      c("Red and yellow make ___.", ["orange", "purple", "black"], "orange"),
      c("Blue and red make ___.", ["purple", "green", "white"], "purple"),
      fact("Chocolate is brown.", true),
      fact("The sun is purple.", false),
      fact("A tomato is red.", true),
      w("A carrot is ___.", "orange", "כתום"),
      o("My bag is red and black."),
    ],

    "vocab-numbers": [
      c("two + two = ___", ["four", "five", "three"], "four"),
      c("three + three = ___", ["six", "seven", "five"], "six"),
      c("ten - one = ___", ["nine", "eight", "seven"], "nine"),
      c("I have ___ hands.", ["two", "three", "one"], "two"),
      c("A week has ___ days.", ["seven", "six", "eight"], "seven"),
      c("A dog has ___ legs.", ["four", "two", "six"], "four"),
      c("five + five = ___", ["ten", "nine", "eight"], "ten"),
      fact("Three comes after four.", false),
      fact("One and one are two.", true),
      fact("Nine is more than ten.", false),
      w("four + one = ___", "five"),
      w("seven + one = ___", "eight"),
      o("We have two dogs and one cat."),
    ],

    "vocab-body": [
      c("I see with my ___.", ["eyes", "ears", "nose"], "eyes"),
      c("I hear with my ___.", ["ears", "eyes", "hands"], "ears"),
      c("I smell with my ___.", ["nose", "leg", "hair"], "nose"),
      c("I eat with my ___.", ["mouth", "ear", "foot"], "mouth"),
      c("I put a hat on my ___.", ["head", "foot", "arm"], "head"),
      c("I write with my ___.", ["hand", "nose", "ear"], "hand"),
      c("I brush my ___ after I eat.", ["teeth", "eyes", "ears"], "teeth"),
      fact("We have two legs.", true),
      fact("We have three eyes.", false),
      fact("We walk on our hands.", false),
      w("I wear a shoe on my ___.", "foot", "כף רגל"),
      o("My hair is short and black."),
    ],

    "vocab-clothes": [
      c("I wear ___ on my hands.", ["gloves", "socks", "pants"], "gloves"),
      c("I wear ___ on my feet.", ["socks", "gloves", "hat"], "socks"),
      c("The sun is hot. I wear a ___ on my head.", ["hat", "scarf", "coat"], "hat"),
      c("I wear a ___ around my neck.", ["scarf", "shoe", "glove"], "scarf"),
      c("I wear ___ on my legs.", ["pants", "gloves", "hat"], "pants"),
      c("It is cold and it rains. I put on my ___.", ["coat", "socks", "gloves"], "coat"),
      fact("We wear gloves on our feet.", false),
      fact("A coat keeps us warm.", true),
      fact("We wear a hat on our head.", true),
      c("My ___ are black. I wear them on my feet when I go out.", ["shoes", "gloves", "hats"], "shoes", "נעליים"),
      c("I wear a ___ to school. It is blue.", ["shirt", "scarf", "coat"], "shirt", "חולצה"),
      o("I wear a hat in the sun."),
    ],

    "vocab-family": [
      c("My father's father is my ___.", ["grandfather", "brother", "baby"], "grandfather"),
      c("My dad is my ___.", ["father", "brother", "baby"], "father"),
      c("The ___ is very small. He drinks milk and sleeps a lot.", ["baby", "grandfather", "father"], "baby"),
      c("Dan is my ___. We have the same mom and dad.", ["brother", "father", "grandfather"], "brother"),
      c("My mom, my dad, my brother and I are a ___.", ["family", "baby", "father"], "family"),
      c("My mother's mother is my ___.", ["grandmother", "sister", "mother"], "grandmother"),
      fact("My grandfather is older than my father.", true),
      fact("A baby is very old.", false),
      fact("My father's son is my brother.", true),
      c("My ___ is a boy. He is ten.", ["brother", "father", "grandfather"], "brother", "אח"),
      c("My ___ works in a bank. He is my dad.", ["father", "brother", "baby"], "father", "אבא"),
      o("This is my family."),
    ],

    "vocab-school": [
      c("I cut paper with ___.", ["scissors", "a ruler", "an eraser"], "scissors"),
      c("I draw a straight line with a ___.", ["ruler", "bag", "clock"], "ruler"),
      c("I fix a mistake with an ___.", ["eraser", "pen", "book"], "eraser"),
      c("I put my books in my ___.", ["bag", "clock", "eraser"], "bag"),
      c("I write my homework in my ___.", ["notebook", "scissors", "clock"], "notebook"),
      c("I play games on the ___.", ["computer", "ruler", "pencil"], "computer"),
      fact("We cut paper with a ruler.", false),
      fact("We write with a pen.", true),
      fact("A book has pages.", true),
      c("I write with a ___ and I can erase it.", ["pencil", "ruler", "bag"], "pencil", "עיפרון"),
      c("The ___ on the wall shows the time.", ["clock", "notebook", "computer"], "clock", "שעון"),
      o("My ruler is in my bag."),
    ],

    "vocab-home": [
      c("I sleep in my ___.", ["bed", "bath", "lamp"], "bed"),
      c("I sit on a ___.", ["chair", "window", "lamp"], "chair"),
      c("I open the ___ and go into the house.", ["door", "TV", "bed"], "door"),
      c("I look out of the ___.", ["window", "sofa", "bath"], "window"),
      c("We eat dinner at the ___.", ["table", "bed", "door"], "table"),
      c("I turn on the ___ when it is dark.", ["lamp", "sofa", "table"], "lamp"),
      c("I take a ___ in the evening.", ["bath", "chair", "window"], "bath"),
      fact("We sleep on the table.", false),
      fact("A sofa is soft.", true),
      fact("We watch the TV.", true),
      w("We sit on the ___ and watch TV.", "sofa", "ספה"),
      o("The lamp is on the table."),
    ],

    "vocab-kitchen": [
      c("I eat soup with a ___.", ["spoon", "fork", "knife"], "spoon"),
      c("I cut bread with a ___.", ["knife", "spoon", "cup"], "knife"),
      c("We keep the milk cold in the ___.", ["fridge", "oven", "kettle"], "fridge"),
      c("We bake a cake in the ___.", ["oven", "fridge", "bowl"], "oven"),
      c("I boil water in the ___.", ["kettle", "plate", "fork"], "kettle"),
      c("I eat cereal from a ___.", ["bowl", "knife", "pan"], "bowl"),
      c("I fry an egg in a ___.", ["pan", "cup", "fridge"], "pan"),
      fact("We drink from a fork.", false),
      fact("A pot is for cooking.", true),
      fact("The oven is cold.", false),
      w("I put my food on a ___.", "plate", "צלחת"),
      o("The fork is next to the plate."),
    ],

    "vocab-nature": [
      c("The ___ is hot and yellow.", ["sun", "moon", "snow"], "sun"),
      c("In winter, ___ falls on the mountains.", ["snow", "sun", "star"], "snow"),
      c("After the rain, I see a ___ in the sky.", ["rainbow", "flower", "tree"], "rainbow"),
      c("The ___ blows my hat away.", ["wind", "rain", "moon"], "wind"),
      c("A gray ___ brings rain.", ["cloud", "star", "flower"], "cloud"),
      c("A bee sits on a ___.", ["flower", "cloud", "moon"], "flower"),
      c("At night I see many ___ in the sky.", ["stars", "trees", "flowers"], "stars"),
      fact("The moon is in the sky at night.", true),
      fact("Snow is hot.", false),
      fact("A rainbow has many colors.", true),
      w("Birds make nests in a ___.", "tree", "עץ"),
      w("Take an umbrella. There is a lot of ___ today.", "rain", "גשם"),
      o("The sun is in the sky."),
    ],

    "vocab-transport": [
      c("A ___ flies in the sky.", ["plane", "boat", "bus"], "plane"),
      c("A ___ goes on the water.", ["boat", "truck", "bike"], "boat"),
      c("A ___ goes on tracks.", ["train", "plane", "boat"], "train"),
      c("I ride my ___ to the park. It has two wheels.", ["bike", "bus", "truck"], "bike"),
      c("We wait for the ___ at the bus stop.", ["bus", "boat", "plane"], "bus"),
      c("A big ___ carries heavy things on the road.", ["truck", "bike", "helicopter"], "truck"),
      c("A ___ can fly and stop in the air.", ["helicopter", "car", "boat"], "helicopter"),
      fact("A boat goes on the road.", false),
      fact("A plane can fly.", true),
      fact("A bike has four wheels.", false),
      w("My dad drives a ___ to work.", "car", "מכונית"),
      o("I go to the park by bike."),
    ],

    "vocab-feelings": [
      c("I want to eat. I am ___.", ["hungry", "sad", "angry"], "hungry"),
      c("I want to sleep. I am ___.", ["tired", "hungry", "happy"], "tired"),
      c("It is my birthday! I am ___.", ["happy", "sick", "sad"], "happy"),
      c("I see a big dog and I run. I am ___.", ["scared", "hungry", "tired"], "scared"),
      c("I go to the doctor. I am ___.", ["sick", "surprised", "happy"], "sick"),
      c("My friend broke my toy. I am ___.", ["angry", "happy", "hungry"], "angry"),
      c("Wow! A gift for me? I am ___!", ["surprised", "sick", "tired"], "surprised"),
      fact("When I am hungry, I eat.", true),
      fact("When I am tired, I run.", false),
      fact("When I am happy, I smile.", true),
      w("My dog is lost. I am ___.", "sad", "עצוב"),
      o("My brother is very tired."),
    ],

    "vocab-opposites": [
      c("The opposite of big is ___.", ["small", "fast", "new"], "small"),
      c("The opposite of hot is ___.", ["cold", "slow", "empty"], "cold"),
      c("The opposite of fast is ___.", ["slow", "old", "full"], "slow"),
      c("The opposite of full is ___.", ["empty", "closed", "small"], "empty"),
      c("The opposite of open is ___.", ["closed", "cold", "new"], "closed"),
      c("My shoes are not old. They are ___.", ["new", "fast", "empty"], "new"),
      c("The shop is ___. We can't go in.", ["closed", "open", "new"], "closed"),
      fact("Ice is hot.", false),
      fact("A rabbit is fast.", true),
      fact("A turtle is slow.", true),
      w("The glass has no water. It is ___.", "empty", "ריק"),
      o("The cup is full of tea."),
    ],

    "vocab-actions": [
      c("I ___ in the pool in summer.", ["swim", "sleep", "write"], "swim"),
      c("Monkeys ___ trees.", ["climb", "cook", "sing"], "climb"),
      c("Dad ___ dinner in the kitchen.", ["cooks", "sleeps", "swims"], "cooks"),
      c("I ___ in my bed at night.", ["sleep", "jump", "cook"], "sleep"),
      c("I ___ a story in my notebook.", ["write", "drink", "climb"], "write"),
      c("Kangaroos ___ high.", ["jump", "read", "cook"], "jump"),
      c("We ___ songs at the party.", ["sing", "drink", "climb"], "sing"),
      fact("We eat when we are hungry.", true),
      fact("Fish can climb trees.", false),
      fact("We read with our ears.", false),
      w("I ___ juice from a cup.", "drink", "לשתות"),
      o("The boys play in the park."),
    ],

    "vocab-places": [
      c("We pray in the ___.", ["synagogue", "bakery", "park"], "synagogue"),
      c("I take books from the ___.", ["library", "hospital", "bus stop"], "library"),
      c("We buy bread at the ___.", ["bakery", "library", "fire station"], "bakery"),
      c("Doctors work in a ___.", ["hospital", "restaurant", "park"], "hospital"),
      c("I send a letter at the ___.", ["post office", "school", "bakery"], "post office"),
      c("We eat dinner out at a ___.", ["restaurant", "library", "police station"], "restaurant"),
      c("I wait for the bus at the ___.", ["bus stop", "synagogue", "hospital"], "bus stop"),
      fact("We learn at school.", true),
      fact("We swim in the library.", false),
      fact("We buy food at the supermarket.", true),
      w("I play on the slide in the ___.", "park", "פארק"),
      o("The school is near the park."),
    ],

    "vocab-jobs": [
      c("A ___ flies a plane.", ["pilot", "chef", "farmer"], "pilot"),
      c("A ___ helps sick animals.", ["vet", "builder", "teacher"], "vet"),
      c("A ___ cooks food in a restaurant.", ["chef", "dentist", "pilot"], "chef"),
      c("A ___ puts out fires.", ["firefighter", "farmer", "vet"], "firefighter"),
      c("A ___ looks at your teeth.", ["dentist", "bus driver", "builder"], "dentist"),
      c("A ___ builds houses.", ["builder", "pilot", "doctor"], "builder"),
      c("A ___ brings letters to our house.", ["mail carrier", "chef", "dentist"], "mail carrier"),
      c("A ___ grows vegetables and has cows.", ["farmer", "pilot", "teacher"], "farmer"),
      fact("A teacher works in a school.", true),
      fact("A bus driver flies a plane.", false),
      w("A ___ helps sick people.", "doctor", "רופא"),
      o("My uncle is a police officer."),
    ],

    "vocab-hobbies": [
      c("I play ___ with a racket and a ball.", ["tennis", "chess", "drums"], "tennis"),
      c("Dan plays the ___. It has six strings.", ["guitar", "drums", "chess"], "guitar"),
      c("In ___, you kick the ball into the goal.", ["football", "basketball", "tennis"], "football"),
      c("In ___, you throw the ball into a basket.", ["basketball", "football", "fishing"], "basketball"),
      c("We play ___ with black and white pieces.", ["chess", "piano", "fishing"], "chess"),
      c("I like ___. I take pictures with my camera.", ["photography", "painting", "fishing"], "photography"),
      c("Grandpa sits by the sea. He loves ___.", ["fishing", "drums", "basketball"], "fishing"),
      fact("We play the piano with our feet.", false),
      fact("We play the drums with sticks.", true),
      fact("We play football with a ball.", true),
      w("I play the ___. It has black and white keys.", "piano", "פסנתר"),
      o("I like painting pictures."),
    ],

    "vocab-holidays": [
      c("We light ___ on Shabbat.", ["candles", "matzah", "masks"], "candles"),
      c("On Passover we eat ___.", ["matzah", "challah", "a dreidel"], "matzah"),
      c("On Rosh Hashanah we hear the ___.", ["shofar", "dreidel", "flag"], "shofar"),
      c("On Sukkot we sit in a ___.", ["sukkah", "menorah", "mask"], "sukkah"),
      c("On Hanukkah we light the ___.", ["menorah", "shofar", "sukkah"], "menorah"),
      c("On Hanukkah we play with a ___.", ["dreidel", "Torah", "challah"], "dreidel"),
      c("On Purim we wear a ___.", ["mask", "sukkah", "shofar"], "mask"),
      c("On Rosh Hashanah we eat ___.", ["apple and honey", "matzah", "a dreidel"], "apple and honey"),
      fact("We eat challah on Shabbat.", true),
      fact("We play with a dreidel on Passover.", false),
      w("We make kiddush on Shabbat with a ___.", "kiddush cup", "גביע קידוש"),
      o("We read the Torah in the synagogue."),
    ],
  };

  // No question where the student types the word (the user's call,
  // 2026-12-14): the write questions are left out of the bank, so no test
  // asks them — a teacher's, a stage's, a topic's or the placement test.
  Object.keys(window.ENGLISH_TESTS).forEach((id) => {
    window.ENGLISH_TESTS[id] = window.ENGLISH_TESTS[id].filter((q) => q.type !== "write");
  });

  // The "going-to" topic, now in "future-simple" (2026-12-23): its questions
  // join the future's, after them, so the future's keep their numbers. The
  // old key stays, not enumerable, for tests sent before the merge.
  const goingTo = window.ENGLISH_TESTS["going-to"];
  delete window.ENGLISH_TESTS["going-to"];
  window.ENGLISH_TESTS["future-simple"] = [...window.ENGLISH_TESTS["future-simple"], ...goingTo];
  Object.defineProperty(window.ENGLISH_TESTS, "going-to", { enumerable: false, value: goingTo });

  // The old "There is" topic, now in "have-has" (2026-12-23): only for
  // tests sent before the merge, at the same question numbers (its typing
  // question already left out). Not enumerable, so no list shows it.
  Object.defineProperty(window.ENGLISH_TESTS, "there-is", {
    enumerable: false,
    value: [
    c("___ a book on my bed.", ["There is", "There are"], "There is"),
    c("___ five boys in the class.", ["There are", "There is"], "There are"),
    c("There ___ three cups on the table.", ["are", "is"], "are"),
    c("There ___ milk in the fridge.", ["isn't", "aren't"], "isn't"),
    c("___ there a pool in your school?", ["Is", "Are"], "Is"),
    c("How ___ chairs are there?", ["many", "is", "are"], "many"),
    c("There ___ cookies on the plate.", ["aren't", "isn't"], "aren't"),
    tf("There are two cats on the sofa."),
    tf("There is four apples.", "There are four apples."),
    tf("Are there a bus stop here?", "Is there a bus stop here?"),
    o("There is a ball under the bed."),
    o("How many books are there?"),
    ],
  });

  /* ── Stage tests: at the end of every stage of the learning path
     (ENGLISH_PATH) the student can take tests on all of its topics — many
     kinds, each handed in once (lib/student-progress.js). The student's map
     lists a stage's kinds (lib/english-map.js reads this file too) and
     english-learning.js (#stage-test/<stage id>.<kind>) runs them.

     A kind asks questions of the bank above (`types`: only those types;
     none: every type) or picture words the stage's exercises teach
     (`words`: how they are asked). A stage gets a kind only when it has
     `min` questions for it; a test asks `size` of them, spread over the
     stage's topics. `minutes`: a clock — when it runs out, the test is
     handed in. ── */
  window.ENGLISH_STAGE_TESTS = [
    { id: "all", title: "המבחן המסכם", titleEn: "The big test", lead: "שאלות מכל הסוגים על כל הנושאים", leadEn: "All kinds of questions on every topic", size: 20, min: 8 },
    { id: "choice", title: "מבחן אמריקאי", titleEn: "Multiple choice", lead: "בוחרים תשובה אחת מכמה", leadEn: "Choose one answer", types: ["choice"], size: 10, min: 10 },
    { id: "truefalse", title: "נכון או לא נכון", titleEn: "True or false", lead: "מחליטים אם המשפט נכון", leadEn: "Is the sentence right?", types: ["truefalse"], size: 10, min: 6 },
    { id: "order", title: "בונים משפטים", titleEn: "Build sentences", lead: "מסדרים את המילים במשפט", leadEn: "Put the words in order", types: ["order"], size: 8, min: 5 },
    { id: "speed", title: "מבחן מהיר", titleEn: "Speed test", lead: "12 שאלות ו־3 דקות על השעון", leadEn: "12 questions in 3 minutes", types: ["choice", "truefalse"], size: 12, min: 20, minutes: 3 },
    { id: "picture", title: "מבחן תמונות", titleEn: "Pictures", lead: "מה רואים בתמונה?", leadEn: "What is in the picture?", words: "picture", size: 10, min: 8 },
    { id: "listen", title: "מבחן הקשבה", titleEn: "Listening", lead: "שומעים מילה ובוחרים תמונה", leadEn: "Hear a word, pick its picture", words: "listen", size: 10, min: 8 },
    { id: "spell", title: "מבחן איות", titleEn: "Spelling", lead: "מסדרים אותיות למילה", leadEn: "Spell the word", words: "spell", size: 8, min: 8 },
  ];

  // A word to spell is one short word: no spaces, no long ones.
  const SPELLABLE = /^[a-z]{3,8}$/i;

  // What a stage test can ask: "topicId:index" of the bank, or
  // "topicId@wordId" of a picture word (once, under its first topic).
  window.ENGLISH_STAGE_POOL = function (stage, kind) {
    const topics = new Map((window.ENGLISH_TOPICS || []).map((topic) => [topic.id, topic]));
    if (kind.words) {
      const seen = new Set();
      return stage.topics.flatMap((id) =>
        (topics.get(id)?.noVocab ? [] : topics.get(id)?.exercises || [])
          .flatMap((ex) => ex.words || [])
          .filter((word) => {
            const v = window.ENGLISH_VOCAB?.[word];
            if (!v || seen.has(word) || (kind.words === "spell" && !SPELLABLE.test(v.en))) return false;
            seen.add(word);
            return true;
          })
          .map((word) => `${id}@${word}`)
      );
    }
    return stage.topics.flatMap((id) =>
      (window.ENGLISH_TESTS[id] || []).map((q, i) => (!kind.types || kind.types.includes(q.type) ? `${id}:${i}` : "")).filter(Boolean)
    );
  };

  // The kinds of test a stage has.
  window.ENGLISH_STAGE_KINDS = (stage) => window.ENGLISH_STAGE_TESTS.filter((kind) => window.ENGLISH_STAGE_POOL(stage, kind).length >= kind.min);
})();
