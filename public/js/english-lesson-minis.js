/* Learn English — "3 משפטים ושאלות" ("mini-read") for every topic: like the
   reading exercise, only easier (2026-12-17, the user's ask). Three short
   sentences stay on top and three questions about them change under them,
   one at a time (english-learning.js renders it, as on the reading tiles).
   Every sentence holds the topic's own content: in "to be" every sentence
   has am / is / are, in "there is" every sentence has there is / are.

   MINIS[<lesson id>] = [[sentences, questions], ...]
   - sentences: three short English sentences.
   - questions: ask(question, Hebrew, options) — options[0] is right (the
                page shuffles them).
   Only words and grammar the student already knows: the topic's own and
   the topics before it on ENGLISH_PATH (no "Where…?" before the questions
   topic, no was / will / can before their topics). Boys, animals and
   objects only. Every word needs a meaning in english-dict.js.

   Loaded after english-lesson-reads.js; the exercise comes right after the
   topic's "קוראים ומוצאים". */

(function () {
  const TOPICS = window.ENGLISH_TOPICS || [];
  const ask = (q, he, options) => ({ q, he, options, answer: options[0] });

  const MINIS = {
    /* ── Stage 2: a first sentence ── */
    "greetings-1": [
      [["Good morning, Dad!", "Hello, Tom! How are you?", "Fine, thank you!"], [
        ask("___, Dad!", "מה אומרים לאבא בבוקר?", ["Good morning", "Good night", "Goodbye"]),
        ask("Hello, ___!", "למי אומרים שלום?", ["Tom", "Dad", "Ben"]),
        ask("Fine, ___!", "מה אומרים אחרי המילה Fine בקטע?", ["thank you", "sorry", "goodbye"]),
      ]],
      [["Hi! My name is Ben.", "What is your name?", "Nice to meet you, Ben!"], [
        ask("My name is ___.", "מה השם שלו?", ["Ben", "Tom", "Dan"]),
        ask("What is your ___?", "על מה הוא שואל?", ["name", "dog", "bag"]),
        ask("Nice to ___ you!", "איזו מילה חסרה?", ["meet", "thank", "hello"]),
      ]],
      [["Good night, Grandpa!", "Thank you, Grandpa!", "See you tomorrow!"], [
        ask("Good ___, Grandpa!", "מה אומרים לסבא בלילה?", ["night", "morning", "afternoon"]),
        ask("___ you, Grandpa!", "איזו מילה חסרה?", ["Thank", "Sorry", "Hello"]),
        ask("See you ___!", "מתי נתראה?", ["tomorrow", "night", "morning"]),
      ]],
    ],
    "tobe-1": [
      [["I am Tom.", "I am ten.", "My dog is big."], [
        ask("I am ___.", "בן כמה תום?", ["ten", "nine", "six"]),
        ask("Is the dog big?", "האם הכלב גדול?", ["Yes, it is.", "No, it isn't.", "Yes, I am."]),
        ask("My dog ___ big.", "איזו מילה חסרה?", ["is", "am", "are"]),
      ]],
      [["Ben and Dan are friends.", "They are in the park.", "They are happy."], [
        ask("Ben and Dan ___ friends.", "איזו מילה חסרה?", ["are", "is", "am"]),
        ask("They are in the ___.", "איפה הם?", ["park", "house", "car"]),
        ask("Are they happy?", "האם הם שמחים?", ["Yes, they are.", "No, they aren't.", "Yes, he is."]),
      ]],
      [["The cat is small.", "It isn't hungry.", "It is tired."], [
        ask("The cat is ___.", "מה הגודל של החתול?", ["small", "big", "tall"]),
        ask("Is the cat hungry?", "האם החתול רעב?", ["No, it isn't.", "Yes, it is.", "Yes, they are."]),
        ask("It is ___.", "איך החתול מרגיש?", ["tired", "hungry", "sad"]),
      ]],
    ],
    "articles-1": [
      [["This is a cat.", "The cat is black.", "That is an egg."], [
        ask("This is ___ cat.", "איזו מילה חסרה?", ["a", "an", "these"]),
        ask("The cat is ___.", "באיזה צבע החתול?", ["black", "white", "red"]),
        ask("That is ___ egg.", "איזו מילה באה לפני egg בקטע?", ["an", "a", "these"]),
      ]],
      [["These are my books.", "Those are my shoes.", "The shoes are new."], [
        ask("___ are my books.", "איזו מילה חסרה?", ["These", "This", "That"]),
        ask("Those are my ___.", "מה רחוק ממני?", ["shoes", "books", "cats"]),
        ask("The shoes are ___.", "איך הנעליים?", ["new", "old", "small"]),
      ]],
      [["It is an apple.", "The apple is red.", "It is on the table."], [
        ask("It is ___ apple.", "איזו מילה באה לפני apple בקטע?", ["an", "a", "these"]),
        ask("The apple is ___.", "באיזה צבע התפוח?", ["red", "green", "yellow"]),
        ask("It is on the ___.", "איפה התפוח?", ["table", "bed", "box"]),
      ]],
    ],
    "plurals-1": [
      [["The cats are white.", "The dogs are black.", "The boxes are big."], [
        ask("The cats are ___.", "באיזה צבע החתולים?", ["white", "black", "red"]),
        ask("The ___ are black.", "מי שחורים?", ["dogs", "dog", "cats"]),
        ask("The ___ are big.", "מה גדול?", ["boxes", "boxs", "box"]),
      ]],
      [["The children are in the park.", "The babies are happy.", "The leaves are green."], [
        ask("The ___ are in the park.", "מי בפארק?", ["children", "childs", "child"]),
        ask("The babies are ___.", "איך התינוקות מרגישים?", ["happy", "sad", "tired"]),
        ask("The leaves are ___.", "באיזה צבע העלים?", ["green", "red", "yellow"]),
      ]],
      [["My feet are cold.", "The men are tall.", "The sheep are white."], [
        ask("My ___ are cold.", "מה קר לי?", ["feet", "foots", "foot"]),
        ask("The ___ are tall.", "מי גבוהים?", ["men", "mans", "man"]),
        ask("The sheep are ___.", "באיזה צבע הכבשים?", ["white", "black", "brown"]),
      ]],
    ],

    /* ── Stage 3: what I have and where ── */
    "possessives-1": [
      [["I am Ben.", "This is my dog.", "His name is Max."], [
        ask("This is ___ dog.", "איזו מילה חסרה?", ["my", "I", "you"]),
        ask("His name is ___.", "מה השם של הכלב?", ["Max", "Ben", "Rex"]),
        ask("Max is ___ dog.", "של מי מקס?", ["Ben's", "Bens", "Ben"]),
      ]],
      [["Tom and Dan are brothers.", "Their house is big.", "Their dog is small."], [
        ask("___ house is big.", "איזו מילה חסרה?", ["Their", "They", "He"]),
        ask("Their house is ___.", "איך הבית שלהם?", ["big", "small", "old"]),
        ask("Their ___ is small.", "מה קטן?", ["dog", "house", "cat"]),
      ]],
      [["This bag is mine.", "That bag is yours.", "The red ball is ours."], [
        ask("This bag is ___.", "של מי התיק הזה?", ["mine", "my", "I"]),
        ask("That bag is ___.", "של מי התיק ההוא?", ["yours", "your", "you"]),
        ask("The ___ ball is ours.", "איזה כדור שלנו?", ["red", "blue", "green"]),
      ]],
    ],
    "have-has-1": [
      [["I have a cat.", "Tom has a dog.", "The dog has a ball."], [
        ask("I ___ a cat.", "איזו מילה חסרה?", ["have", "has", "am"]),
        ask("Tom has a ___.", "מה יש לתום?", ["dog", "cat", "bird"]),
        ask("The dog ___ a ball.", "איזו מילה חסרה?", ["has", "have", "is"]),
      ]],
      [["We have a big house.", "It has a garden.", "We don't have a car."], [
        ask("We have a big ___.", "מה יש לנו?", ["house", "car", "dog"]),
        ask("It has a ___.", "מה יש לבית?", ["garden", "car", "cat"]),
        ask("Do we have a car?", "האם יש לנו מכונית?", ["No, we don't.", "Yes, we do.", "Yes, it is."]),
      ]],
      [["Dan has a brother.", "His brother has a bike.", "Dan doesn't have a bike."], [
        ask("Dan has a ___.", "מה יש לדן?", ["brother", "bike", "cat"]),
        ask("His brother ___ a bike.", "איזו מילה חסרה?", ["has", "have", "is"]),
        ask("Does Dan have a bike?", "האם יש לדן אופניים?", ["No, he doesn't.", "Yes, he does.", "Yes, I do."]),
      ]],
    ],
    "there-is-1": [
      [["There is a cat in the garden.", "There are two dogs.", "There is a tree."], [
        ask("There is a ___ in the garden.", "מה יש בגינה?", ["cat", "dog", "bird"]),
        ask("There are ___ dogs.", "כמה כלבים יש?", ["two", "three", "one"]),
        ask("There ___ a tree.", "איזו מילה חסרה?", ["is", "are", "am"]),
      ]],
      [["There are books on the table.", "There is a pen.", "There isn't a bag."], [
        ask("There are ___ on the table.", "מה יש על השולחן?", ["books", "bags", "cats"]),
        ask("There is a ___.", "מה עוד יש?", ["pen", "bag", "ball"]),
        ask("Is there a bag?", "האם יש תיק?", ["No, there isn't.", "Yes, there is.", "Yes, it is."]),
      ]],
      [["There are three boys in the park.", "There is a big ball.", "There are two birds in the tree."], [
        ask("There are ___ boys.", "כמה בנים יש בפארק?", ["three", "two", "four"]),
        ask("There is a big ___.", "מה גדול?", ["ball", "tree", "bird"]),
        ask("Are there birds in the tree?", "האם יש ציפורים בעץ?", ["Yes, there are.", "No, there aren't.", "Yes, it is."]),
      ]],
    ],
    "prepositions-1": [
      [["The cat is on the bed.", "The ball is under the bed.", "The dog is next to the door."], [
        ask("The cat is ___ the bed.", "איפה החתול?", ["on", "under", "in"]),
        ask("The ball is under the ___.", "איפה הכדור?", ["bed", "table", "door"]),
        ask("The dog is next to the ___.", "ליד מה הכלב?", ["door", "bed", "box"]),
      ]],
      [["My bag is in the box.", "The box is behind the chair.", "The pen is in front of the box."], [
        ask("My bag is ___ the box.", "איפה התיק שלי?", ["in", "on", "under"]),
        ask("The box is behind the ___.", "מאחורי מה הקופסה?", ["chair", "door", "table"]),
        ask("The pen is ___ the box.", "איפה העט?", ["in front of", "behind", "under"]),
      ]],
      [["Tom is at school.", "He is between Dan and Ben.", "Dan is next to the window."], [
        ask("Tom is at ___.", "איפה תום?", ["school", "home", "the park"]),
        ask("Tom is ___ Dan and Ben.", "איפה תום יושב?", ["between", "on", "under"]),
        ask("Dan is next to the ___.", "ליד מה דן?", ["window", "door", "table"]),
      ]],
    ],

    /* ── Stage 4: what I do ── */
    "verbs-1": [
      [["I play football.", "Tom reads books.", "We eat pizza."], [
        ask("I play ___.", "במה אני משחק?", ["football", "chess", "tennis"]),
        ask("Tom ___ books.", "איזו מילה חסרה?", ["reads", "read", "eat"]),
        ask("We eat ___.", "מה אנחנו אוכלים?", ["pizza", "cake", "bread"]),
      ]],
      [["Ben goes to school.", "He drinks milk.", "He sleeps at night."], [
        ask("Ben ___ to school.", "איזו מילה חסרה?", ["goes", "go", "gos"]),
        ask("He drinks ___.", "מה בן שותה?", ["milk", "water", "tea"]),
        ask("He sleeps at ___.", "מתי בן ישן?", ["night", "school", "home"]),
      ]],
      [["Dan wants to play football.", "He needs to find his ball.", "The ball is under the bed."], [
        ask("Dan wants to play ___.", "מה דן רוצה לשחק?", ["football", "tennis", "chess"]),
        ask("He needs to find his ___.", "מה דן צריך למצוא?", ["ball", "bag", "book"]),
        ask("The ball is under the ___.", "איפה הכדור?", ["bed", "table", "chair"]),
      ]],
    ],
    "object-pronouns-1": [
      [["Tom has a dog.", "He loves it.", "The dog loves him."], [
        ask("Tom has a ___.", "מה יש לתום?", ["dog", "cat", "bird"]),
        ask("He loves ___.", "תום אוהב את הכלב. איזו מילה חסרה?", ["it", "me", "us"]),
        ask("The dog loves ___.", "הכלב אוהב את תום. איזו מילה חסרה?", ["him", "he", "his"]),
      ]],
      [["Ben and Dan are my friends.", "I see them at school.", "They help me."], [
        ask("I see ___ at school.", "אני רואה את בן ודן. איזו מילה חסרה?", ["them", "they", "their"]),
        ask("They help ___.", "הם עוזרים לי. איזו מילה חסרה?", ["me", "I", "my"]),
        ask("I see them at ___.", "איפה אני רואה אותם?", ["school", "home", "the park"]),
      ]],
      [["I make my bed myself.", "Tom makes his bed himself.", "We clean the room ourselves."], [
        ask("I make my ___ myself.", "מה אני מסדר לבד?", ["bed", "room", "bag"]),
        ask("Tom makes his bed ___.", "איזו מילה חסרה?", ["himself", "myself", "ourselves"]),
        ask("We clean the room ___.", "איזו מילה חסרה?", ["ourselves", "himself", "myself"]),
      ]],
    ],
    "negation-1": [
      [["Tom doesn't like milk.", "He likes water.", "Ben and Dan don't like water."], [
        ask("Does Tom like milk?", "האם תום אוהב חלב?", ["No, he doesn't.", "Yes, he does.", "Yes, they do."]),
        ask("Tom likes ___.", "מה תום אוהב?", ["water", "milk", "juice"]),
        ask("Ben and Dan ___ like water.", "איזו מילה חסרה?", ["don't", "doesn't", "isn't"]),
      ]],
      [["My dog doesn't sleep in the house.", "It sleeps in the garden.", "It doesn't eat cake."], [
        ask("Does the dog sleep in the house?", "האם הכלב ישן בבית?", ["No, it doesn't.", "Yes, it does.", "Yes, I do."]),
        ask("It sleeps in the ___.", "איפה הכלב ישן?", ["garden", "house", "car"]),
        ask("It ___ eat cake.", "איזו מילה חסרה?", ["doesn't", "don't", "isn't"]),
      ]],
      [["Tom, do you play football?", "Yes, I do.", "I don't play tennis."], [
        ask("Tom, ___ you play football?", "איזו מילה חסרה?", ["do", "does", "are"]),
        ask("Tom plays ___.", "באיזה משחק תום משחק?", ["football", "tennis", "chess"]),
        ask("Does Tom play tennis?", "האם תום משחק טניס?", ["No, he doesn't.", "Yes, he does.", "Yes, I do."]),
      ]],
    ],
    "imperatives-1": [
      [["Open the door, please.", "Come in, Tom.", "Sit down."], [
        ask("Open the ___, please.", "מה פותחים?", ["door", "book", "window"]),
        ask("Come ___, Tom.", "איזו מילה חסרה?", ["in", "on", "under"]),
        ask("___ down.", "איזו מילה חסרה?", ["Sit", "Open", "Come"]),
      ]],
      [["Don't run in the class.", "Walk, please.", "Don't eat in the class."], [
        ask("Don't run in the ___.", "איפה אסור לרוץ?", ["class", "park", "garden"]),
        ask("___, please.", "מה כן עושים בכיתה?", ["Walk", "Run", "Jump"]),
        ask("___ eat in the class.", "איזו מילה חסרה?", ["Don't", "Doesn't", "Isn't"]),
      ]],
      [["Let's go to the park!", "Let's play ball.", "Look! The ball is in the tree."], [
        ask("Let's go to the ___.", "לאן הולכים?", ["park", "school", "sea"]),
        ask("Let's play ___.", "במה משחקים?", ["ball", "chess", "tennis"]),
        ask("The ball is in the ___.", "איפה הכדור?", ["tree", "house", "box"]),
      ]],
    ],
    "questions-1": [
      [["Who is that boy?", "That is my brother, Yoni.", "How old is Yoni? He is six."], [
        ask("Who is Yoni?", "מי זה יוני?", ["my brother", "my dad", "my dog"]),
        ask("How old is Yoni?", "בן כמה יוני?", ["six", "ten", "eight"]),
        ask("___ old is Yoni?", "איזו מילה חסרה?", ["How", "Who", "Where"]),
      ]],
      [["Where is my cat?", "It is under the bed.", "Why is it there? It is scared."], [
        ask("Where is the cat?", "איפה החתול?", ["under the bed", "on the bed", "in the garden"]),
        ask("Why is the cat under the bed?", "למה החתול מתחת למיטה?", ["It is scared.", "It is hungry.", "It is hot."]),
        ask("___ is my cat?", "איזו מילה חסרה?", ["Where", "Why", "When"]),
      ]],
      [["What is in your bag?", "A book and a pen.", "How many pens? Three pens."], [
        ask("What is in the bag?", "מה יש בתיק?", ["a book and a pen", "a ball", "a cat"]),
        ask("How many pens?", "כמה עטים?", ["three", "two", "one"]),
        ask("___ many pens?", "איזו מילה חסרה?", ["How", "What", "Who"]),
      ]],
    ],
    "frequency": [
      [["I always eat breakfast.", "I usually drink milk.", "I never drink coffee."], [
        ask("I always eat ___.", "מה אני תמיד אוכל?", ["breakfast", "pizza", "cake"]),
        ask("I usually drink ___.", "מה אני שותה בדרך כלל?", ["milk", "water", "coffee"]),
        ask("I ___ drink coffee.", "אני אף פעם לא שותה קפה. איזו מילה חסרה?", ["never", "always", "usually"]),
      ]],
      [["Tom often plays football.", "He sometimes plays tennis.", "He never plays chess."], [
        ask("Tom often plays ___.", "במה תום משחק לעיתים קרובות?", ["football", "tennis", "chess"]),
        ask("He ___ plays tennis.", "תום משחק טניס לפעמים. איזו מילה חסרה?", ["sometimes", "never", "always"]),
        ask("Does Tom play chess?", "האם תום משחק שחמט?", ["No, he never plays chess.", "Yes, he always plays chess.", "Yes, he often plays chess."]),
      ]],
      [["My dog always sleeps on my bed.", "It usually eats in the morning.", "It never eats cake."], [
        ask("Where does the dog sleep?", "איפה הכלב ישן?", ["on my bed", "in the garden", "under the table"]),
        ask("It usually eats in the ___.", "מתי הכלב אוכל בדרך כלל?", ["morning", "night", "evening"]),
        ask("Does the dog eat cake?", "האם הכלב אוכל עוגה?", ["No, never.", "Yes, always.", "Yes, usually."]),
      ]],
    ],
    "calendar-1": [
      [["Today is Sunday.", "Tomorrow is Monday.", "Friday is a short day."], [
        ask("Today is ___.", "איזה יום היום?", ["Sunday", "Monday", "Friday"]),
        ask("Tomorrow is ___.", "איזה יום מחר?", ["Monday", "Sunday", "Tuesday"]),
        ask("___ is a short day.", "איזה יום קצר?", ["Friday", "Sunday", "Monday"]),
      ]],
      [["My birthday is in May.", "May is in spring.", "Spring is warm."], [
        ask("My birthday is in ___.", "באיזה חודש יום ההולדת שלי?", ["May", "March", "July"]),
        ask("May is in ___.", "באיזו עונה חודש מאי?", ["spring", "summer", "winter"]),
        ask("Spring is ___.", "איך מזג האוויר באביב?", ["warm", "cold", "hot"]),
      ]],
      [["Winter is cold.", "It rains in winter.", "Summer is hot."], [
        ask("Winter is ___.", "איך מזג האוויר בחורף?", ["cold", "hot", "warm"]),
        ask("It rains in ___.", "מתי יורד גשם?", ["winter", "summer", "spring"]),
        ask("___ is hot.", "איזו עונה חמה?", ["Summer", "Winter", "Autumn"]),
      ]],
    ],
    "ordinals-1": [
      [["Tom is first.", "Ben is second.", "Dan is third."], [
        ask("Tom is ___.", "באיזה מקום תום?", ["first", "second", "third"]),
        ask("___ is second.", "מי במקום השני?", ["Ben", "Tom", "Dan"]),
        ask("Dan is ___.", "באיזה מקום דן?", ["third", "first", "second"]),
      ]],
      [["I live on the fifth floor.", "My friend lives on the second floor.", "The shop is on the first floor."], [
        ask("I live on the ___ floor.", "באיזו קומה אני גר?", ["fifth", "second", "first"]),
        ask("My friend lives on the ___ floor.", "באיזו קומה החבר שלי גר?", ["second", "fifth", "third"]),
        ask("The shop is on the ___ floor.", "באיזו קומה החנות?", ["first", "fifth", "tenth"]),
      ]],
      [["Sunday is the first day of the week.", "Monday is the second day.", "Friday is the sixth day."], [
        ask("Sunday is the ___ day.", "איזה יום בשבוע הוא יום ראשון?", ["first", "second", "sixth"]),
        ask("Monday is the ___ day.", "איזה יום בשבוע הוא יום שני?", ["second", "third", "first"]),
        ask("Friday is the ___ day.", "איזה יום בשבוע הוא יום שישי?", ["sixth", "fifth", "seventh"]),
      ]],
    ],
    "telling-time": [
      [["It is seven o'clock.", "I go to school at eight o'clock.", "I come home at one o'clock."], [
        ask("What time is it?", "מה השעה?", ["seven o'clock", "eight o'clock", "one o'clock"]),
        ask("I go to school at ___.", "מתי אני הולך לבית הספר?", ["eight o'clock", "seven o'clock", "one o'clock"]),
        ask("I come home at ___.", "מתי אני חוזר הביתה?", ["one o'clock", "two o'clock", "eight o'clock"]),
      ]],
      [["It is half past four.", "Tom plays football at five o'clock.", "He eats dinner at seven o'clock."], [
        ask("What time is it?", "מה השעה?", ["half past four", "four o'clock", "quarter past four"]),
        ask("Tom plays football at ___.", "מתי תום משחק כדורגל?", ["five o'clock", "four o'clock", "seven o'clock"]),
        ask("He eats dinner at ___.", "מתי תום אוכל ארוחת ערב?", ["seven o'clock", "five o'clock", "eight o'clock"]),
      ]],
      [["It is quarter past six.", "Dad comes home at quarter to seven.", "We sleep at nine o'clock."], [
        ask("What time is it?", "מה השעה?", ["quarter past six", "quarter to six", "half past six"]),
        ask("Dad comes home at ___.", "מתי אבא חוזר הביתה?", ["quarter to seven", "quarter past seven", "seven o'clock"]),
        ask("We sleep at ___.", "מתי אנחנו הולכים לישון?", ["nine o'clock", "eight o'clock", "ten o'clock"]),
      ]],
    ],
    "time-prepositions-1": [
      [["I wake up at seven o'clock.", "I go to school in the morning.", "I play in the afternoon."], [
        ask("I wake up ___ seven o'clock.", "איזו מילה חסרה?", ["at", "on", "in"]),
        ask("I go to school in the ___.", "מתי אני הולך לבית הספר?", ["morning", "afternoon", "evening"]),
        ask("I play in the ___.", "מתי אני משחק?", ["afternoon", "morning", "evening"]),
      ]],
      [["My birthday is on Monday.", "It is in June.", "The party is at five o'clock."], [
        ask("My birthday is ___ Monday.", "איזו מילה חסרה?", ["on", "in", "at"]),
        ask("It is in ___.", "באיזה חודש יום ההולדת?", ["June", "July", "May"]),
        ask("The party is at ___.", "מתי המסיבה?", ["five o'clock", "six o'clock", "four o'clock"]),
      ]],
      [["We swim in summer.", "We go to the sea on Friday.", "We come home at night."], [
        ask("We swim ___ summer.", "איזו מילה חסרה?", ["in", "on", "at"]),
        ask("We go to the sea on ___.", "באיזה יום הולכים לים?", ["Friday", "Sunday", "Monday"]),
        ask("We come home at ___.", "מתי חוזרים הביתה?", ["night", "noon", "six o'clock"]),
      ]],
    ],

    /* ── Stage 5: now, yesterday and tomorrow ── */
    "present-simple-1": [
      [["Yoni gets up at seven.", "He washes his face.", "He eats an egg."], [
        ask("When does Yoni get up?", "מתי יוני קם?", ["at seven", "at eight", "at six"]),
        ask("He ___ his face.", "איזו מילה חסרה?", ["washes", "washs", "wash"]),
        ask("What does Yoni eat?", "מה יוני אוכל?", ["an egg", "a cake", "an apple"]),
      ]],
      [["My brother studies every day.", "He likes math.", "He doesn't like art."], [
        ask("My brother ___ every day.", "איזו מילה חסרה?", ["studies", "studys", "study"]),
        ask("What does he like?", "מה הוא אוהב?", ["math", "art", "music"]),
        ask("Does he like art?", "האם הוא אוהב אמנות?", ["No, he doesn't.", "Yes, he does.", "Yes, I do."]),
      ]],
      [["Our cat sleeps all day.", "It plays at night.", "Do cats like milk? Yes, they do."], [
        ask("When does the cat sleep?", "מתי החתול ישן?", ["all day", "at night", "never"]),
        ask("When does the cat play?", "מתי החתול משחק?", ["at night", "in the morning", "all day"]),
        ask("Do cats like milk?", "האם חתולים אוהבים חלב?", ["Yes, they do.", "No, they don't.", "Yes, it is."]),
      ]],
    ],
    "progressive-1": [
      [["Tom is playing football.", "Dan is watching him.", "The dog is running."], [
        ask("What is Tom doing?", "מה תום עושה?", ["He is playing football.", "He is reading.", "He is sleeping."]),
        ask("Dan is ___ him.", "איזו מילה חסרה?", ["watching", "watch", "watches"]),
        ask("The dog is ___.", "מה הכלב עושה?", ["running", "sleeping", "eating"]),
      ]],
      [["I am reading a book.", "Dad is cooking dinner.", "It is raining."], [
        ask("I am reading a ___.", "מה אני קורא?", ["book", "letter", "story"]),
        ask("What is Dad doing?", "מה אבא עושה?", ["He is cooking.", "He is reading.", "He is sleeping."]),
        ask("Is it raining?", "האם יורד גשם?", ["Yes, it is.", "No, it isn't.", "Yes, he is."]),
      ]],
      [["The boys are swimming in the sea.", "Grandpa is sitting on the sand.", "He is not swimming."], [
        ask("Where are the boys swimming?", "איפה הבנים שוחים?", ["in the sea", "in the pool", "in the river"]),
        ask("Grandpa is sitting on the ___.", "על מה סבא יושב?", ["sand", "chair", "bed"]),
        ask("Is Grandpa swimming?", "האם סבא שוחה?", ["No, he isn't.", "Yes, he is.", "Yes, they are."]),
      ]],
    ],
    "past-simple-1": [
      [["Yesterday, I played football.", "I watched TV in the evening.", "I went to bed at nine."], [
        ask("What did I play yesterday?", "במה שיחקתי אתמול?", ["football", "tennis", "chess"]),
        ask("I ___ TV in the evening.", "איזו מילה חסרה?", ["watched", "watch", "watches"]),
        ask("When did I go to bed?", "מתי הלכתי לישון?", ["at nine", "at ten", "at eight"]),
      ]],
      [["Last week, we went to the sea.", "We swam in the water.", "We ate ice cream."], [
        ask("Where did we go?", "לאן הלכנו?", ["to the sea", "to the park", "to school"]),
        ask("We ___ in the water.", "איזו מילה חסרה?", ["swam", "swimmed", "swims"]),
        ask("What did we eat?", "מה אכלנו?", ["ice cream", "pizza", "cake"]),
      ]],
      [["Ben didn't go to school yesterday.", "He stayed at home.", "He didn't play outside."], [
        ask("Did Ben go to school?", "האם בן הלך לבית הספר?", ["No, he didn't.", "Yes, he did.", "Yes, he does."]),
        ask("Where did Ben stay?", "איפה בן נשאר?", ["at home", "at school", "in the park"]),
        ask("Did he play outside?", "האם בן שיחק בחוץ?", ["No, he didn't.", "Yes, he did.", "Yes, he is."]),
      ]],
    ],
    "irregular-verbs-1": [
      [["Yesterday, Tom saw a big dog.", "The dog had a ball.", "Tom took the ball."], [
        ask("What did Tom see?", "מה תום ראה?", ["a big dog", "a small cat", "a bird"]),
        ask("What did the dog have?", "מה היה לכלב?", ["a ball", "a bone", "a hat"]),
        ask("Who took the ball?", "מי לקח את הכדור?", ["Tom", "the dog", "Dad"]),
      ]],
      [["Omer can swim.", "His brother can't swim.", "His brother can run fast."], [
        ask("Can Omer swim?", "האם עומר יודע לשחות?", ["Yes, he can.", "No, he can't.", "Yes, he does."]),
        ask("Can his brother swim?", "האם האח שלו יודע לשחות?", ["No, he can't.", "Yes, he can.", "No, he doesn't."]),
        ask("His brother can run ___.", "איך האח שלו רץ?", ["fast", "slow", "far"]),
      ]],
      [["Grandpa came to our house.", "We ate cake.", "We couldn't eat all the cake."], [
        ask("Who came to our house?", "מי בא אלינו הביתה?", ["Grandpa", "Dad", "Tom"]),
        ask("What did we eat?", "מה אכלנו?", ["cake", "pizza", "bread"]),
        ask("Could we eat all the cake?", "האם יכולנו לאכול את כל העוגה?", ["No, we couldn't.", "Yes, we could.", "Yes, we can."]),
      ]],
    ],
    "past-progressive-1": [
      [["I was reading a book.", "Dad was cooking dinner.", "The dogs were sleeping."], [
        ask("What was I reading?", "מה קראתי?", ["a book", "a letter", "a story"]),
        ask("What was Dad doing?", "מה אבא עשה?", ["He was cooking.", "He was reading.", "He was sleeping."]),
        ask("The dogs ___ sleeping.", "איזו מילה חסרה?", ["were", "was", "is"]),
      ]],
      [["It was raining.", "We were waiting for the bus.", "A dog was barking."], [
        ask("Was it raining?", "האם ירד גשם?", ["Yes, it was.", "No, it wasn't.", "Yes, it is."]),
        ask("What were we waiting for?", "למה חיכינו?", ["the bus", "the train", "Dad"]),
        ask("A dog was ___.", "מה הכלב עשה?", ["barking", "eating", "running"]),
      ]],
      [["Tom was walking in the park.", "He was holding a ball.", "Two boys were playing football."], [
        ask("Where was Tom walking?", "איפה תום הלך?", ["in the park", "at school", "at home"]),
        ask("He was holding a ___.", "מה תום החזיק?", ["ball", "book", "bag"]),
        ask("Two boys were playing ___.", "במה שני הבנים שיחקו?", ["football", "tennis", "chess"]),
      ]],
    ],
    "used-to-1": [
      [["Grandpa used to live in a small house.", "He used to have a horse.", "Now he lives in the city."], [
        ask("Where did Grandpa use to live?", "איפה סבא גר פעם?", ["in a small house", "in a big house", "in the city"]),
        ask("He used to have a ___.", "מה היה לסבא פעם?", ["horse", "dog", "car"]),
        ask("Where does he live now?", "איפה סבא גר עכשיו?", ["in the city", "in a small house", "on a farm"]),
      ]],
      [["Tom used to play football.", "He didn't use to play chess.", "Now he plays chess."], [
        ask("Tom used to play ___.", "במה תום שיחק פעם?", ["football", "chess", "tennis"]),
        ask("Did Tom use to play chess?", "האם תום שיחק שחמט פעם?", ["No, he didn't.", "Yes, he did.", "Yes, he does."]),
        ask("What does Tom play now?", "במה תום משחק עכשיו?", ["chess", "football", "tennis"]),
      ]],
      [["Did you use to have a dog?", "Yes, I used to have a big dog.", "His name was Rex."], [
        ask("What did I use to have?", "מה היה לי פעם?", ["a big dog", "a small cat", "a bird"]),
        ask("What was the dog's name?", "מה היה השם של הכלב?", ["Rex", "Max", "Tom"]),
        ask("___ you use to have a dog?", "איזו מילה חסרה?", ["Did", "Do", "Does"]),
      ]],
    ],
    "future-simple-1": [
      [["Tomorrow, it will rain.", "I will take my umbrella.", "I won't play outside."], [
        ask("Will it rain tomorrow?", "האם מחר ירד גשם?", ["Yes, it will.", "No, it won't.", "Yes, it is."]),
        ask("What will I take?", "מה אקח?", ["my umbrella", "my ball", "my bike"]),
        ask("I ___ play outside.", "לא אשחק בחוץ. איזו מילה חסרה?", ["won't", "will", "am"]),
      ]],
      [["Next week, Ben will be ten.", "We will have a party.", "Dad will make a cake."], [
        ask("How old will Ben be?", "בן כמה בן יהיה?", ["ten", "nine", "eleven"]),
        ask("We will have a ___.", "מה יהיה לנו?", ["party", "test", "game"]),
        ask("Who will make a cake?", "מי יכין עוגה?", ["Dad", "Ben", "Grandpa"]),
      ]],
      [["I'll call Grandpa tonight.", "He'll be happy.", "We'll talk about school."], [
        ask("When will I call Grandpa?", "מתי אתקשר לסבא?", ["tonight", "tomorrow", "now"]),
        ask("He'll be ___.", "איך סבא ירגיש?", ["happy", "sad", "angry"]),
        ask("We'll talk about ___.", "על מה נדבר?", ["school", "football", "the dog"]),
      ]],
    ],
    "going-to": [
      [["Tomorrow, I am going to visit Grandpa.", "We are going to eat pizza.", "Dad is going to drive."], [
        ask("Who am I going to visit?", "את מי אני הולך לבקר?", ["Grandpa", "Tom", "Dan"]),
        ask("What are we going to eat?", "מה אנחנו הולכים לאכול?", ["pizza", "cake", "fish"]),
        ask("Dad ___ going to drive.", "איזו מילה חסרה?", ["is", "are", "am"]),
      ]],
      [["Look at the clouds!", "It is going to rain.", "Are you going to take a coat?"], [
        ask("Look at the ___!", "על מה מסתכלים?", ["clouds", "sun", "stars"]),
        ask("What is going to happen?", "מה הולך לקרות?", ["It is going to rain.", "It is going to snow.", "It is going to be hot."]),
        ask("___ you going to take a coat?", "איזו מילה חסרה?", ["Are", "Is", "Do"]),
      ]],
      [["Ben is going to play football.", "He is not going to play tennis.", "His friends are going to watch him."], [
        ask("What is Ben going to play?", "במה בן הולך לשחק?", ["football", "tennis", "chess"]),
        ask("Is Ben going to play tennis?", "האם בן הולך לשחק טניס?", ["No, he isn't.", "Yes, he is.", "Yes, he will."]),
        ask("Who is going to watch Ben?", "מי הולך לצפות בבן?", ["his friends", "his dad", "his dog"]),
      ]],
    ],
    "tenses-1": [
      [["Yesterday, I was at the park.", "My friends were there.", "We played football."], [
        ask("Where was I yesterday?", "איפה הייתי אתמול?", ["at the park", "at school", "at home"]),
        ask("My friends ___ there.", "איזו מילה חסרה?", ["were", "was", "is"]),
        ask("What did we play?", "במה שיחקנו?", ["football", "tennis", "chess"]),
      ]],
      [["Every day, Tom walks to school.", "Yesterday, he didn't walk.", "He went by bus."], [
        ask("How does Tom go to school every day?", "איך תום הולך לבית הספר כל יום?", ["He walks.", "He goes by bus.", "He goes by car."]),
        ask("Did Tom walk yesterday?", "האם תום הלך ברגל אתמול?", ["No, he didn't.", "Yes, he did.", "Yes, he does."]),
        ask("How did he go yesterday?", "איך הוא נסע אתמול?", ["by bus", "by car", "by train"]),
      ]],
      [["Yesterday, it was hot.", "Today, it is cold.", "Tomorrow, it will rain."], [
        ask("How was the weather yesterday?", "איך היה מזג האוויר אתמול?", ["hot", "cold", "rainy"]),
        ask("Today, it ___ cold.", "היום קר. איזו מילה חסרה?", ["is", "were", "are"]),
        ask("What will happen tomorrow?", "מה יקרה מחר?", ["It will rain.", "It will be hot.", "It will snow."]),
      ]],
    ],
    "modals-1": [
      [["You must stop at a red light.", "You mustn't run on the road.", "You should look left and right."], [
        ask("You must stop at a ___ light.", "באיזה רמזור חייבים לעצור?", ["red", "green", "blue"]),
        ask("You mustn't run on the ___.", "איפה אסור לרוץ?", ["road", "grass", "sand"]),
        ask("You ___ look left and right.", "כדאי להסתכל שמאלה וימינה. איזו מילה חסרה?", ["should", "shouldn't", "mustn't"]),
      ]],
      [["Ben has a test tomorrow.", "He has to study today.", "He shouldn't watch TV."], [
        ask("What does Ben have tomorrow?", "מה יש לבן מחר?", ["a test", "a party", "a game"]),
        ask("Ben has to ___ today.", "מה בן צריך לעשות היום?", ["study", "play", "sleep"]),
        ask("Ben ___ watch TV.", "לא כדאי לבן לצפות בטלוויזיה. איזו מילה חסרה?", ["shouldn't", "should", "must"]),
      ]],
      [["We might go to the park today.", "It might rain.", "You may take my umbrella."], [
        ask("Where might we go?", "לאן אולי נלך?", ["to the park", "to the sea", "to school"]),
        ask("It ___ rain.", "אולי ירד גשם. איזו מילה חסרה?", ["might", "must", "mustn't"]),
        ask("You may take my ___.", "מה מותר לך לקחת?", ["umbrella", "coat", "bike"]),
      ]],
    ],

    /* ── Stage 6: longer sentences ── */
    "connectors-1": [
      [["I like pizza and cake.", "I like milk, but I don't like coffee.", "I am hungry, so I eat."], [
        ask("I like pizza and ___.", "מה עוד אני אוהב?", ["cake", "fish", "eggs"]),
        ask("Do I like coffee?", "האם אני אוהב קפה?", ["No, I don't.", "Yes, I do.", "Yes, I am."]),
        ask("I am hungry, ___ I eat.", "איזו מילה חסרה?", ["so", "but", "or"]),
      ]],
      [["Tom is happy because it is his birthday.", "He wants a ball or a bike.", "Dad gives him a bike."], [
        ask("Why is Tom happy?", "למה תום שמח?", ["It is his birthday.", "He has a dog.", "It is summer."]),
        ask("He wants a ball ___ a bike.", "איזו מילה חסרה?", ["or", "so", "because"]),
        ask("What does Dad give him?", "מה אבא נותן לו?", ["a bike", "a ball", "a book"]),
      ]],
      [["First, I wash my hands.", "Then I eat lunch.", "After lunch, I play."], [
        ask("What do I do first?", "מה אני עושה קודם?", ["I wash my hands.", "I eat lunch.", "I play."]),
        ask("Then I eat ___.", "מה אני אוכל?", ["lunch", "dinner", "breakfast"]),
        ask("When do I play?", "מתי אני משחק?", ["after lunch", "before lunch", "at night"]),
      ]],
    ],
    "comparatives-1": [
      [["Tom is taller than Ben.", "Ben is taller than Dan.", "Tom is the tallest."], [
        ask("Who is the tallest?", "מי הכי גבוה?", ["Tom", "Ben", "Dan"]),
        ask("Ben is ___ than Dan.", "איזו מילה חסרה?", ["taller", "tall", "tallest"]),
        ask("Is Dan taller than Ben?", "האם דן גבוה יותר מבן?", ["No, he isn't.", "Yes, he is.", "Yes, he does."]),
      ]],
      [["A cat is bigger than a mouse.", "A dog is bigger than a cat.", "An elephant is the biggest."], [
        ask("What is the biggest?", "מה הכי גדול?", ["an elephant", "a dog", "a cat"]),
        ask("A cat is ___ than a mouse.", "איזו מילה חסרה?", ["bigger", "biger", "big"]),
        ask("Is a mouse bigger than a cat?", "האם עכבר גדול יותר מחתול?", ["No, it isn't.", "Yes, it is.", "Yes, it does."]),
      ]],
      [["This book is good.", "That book is better.", "My book is the best."], [
        ask("Which book is the best?", "איזה ספר הכי טוב?", ["my book", "this book", "that book"]),
        ask("That book is ___.", "איזו מילה חסרה?", ["better", "gooder", "best"]),
        ask("This book is ___.", "איך הספר הזה?", ["good", "better", "the best"]),
      ]],
    ],
    "quantifiers-1": [
      [["There are some apples on the table.", "There isn't any milk.", "We have a lot of bread."], [
        ask("There are ___ apples.", "איזו מילה חסרה?", ["some", "any", "much"]),
        ask("Is there any milk?", "האם יש חלב?", ["No, there isn't.", "Yes, there is.", "Yes, a lot."]),
        ask("We have a lot of ___.", "ממה יש לנו הרבה?", ["bread", "milk", "apples"]),
      ]],
      [["How many books do you have?", "I have many books.", "I don't have much time."], [
        ask("___ many books do you have?", "איזו מילה חסרה?", ["How", "What", "Who"]),
        ask("I have ___ books.", "איזו מילה חסרה?", ["many", "much", "any"]),
        ask("I don't have much ___.", "ממה אין לי הרבה?", ["time", "books", "milk"]),
      ]],
      [["The soup is too hot.", "There is too much salt.", "We don't have enough bread."], [
        ask("The soup is too ___.", "איך המרק?", ["hot", "cold", "sweet"]),
        ask("There is too much ___.", "ממה יש יותר מדי?", ["salt", "bread", "water"]),
        ask("Do we have enough bread?", "האם יש לנו מספיק לחם?", ["No, we don't.", "Yes, we do.", "Yes, a lot."]),
      ]],
    ],
    "word-building-1": [
      [["Dan is a good football player.", "He runs quickly.", "He is very careful."], [
        ask("Dan is a good football ___.", "מה דן?", ["player", "play", "plays"]),
        ask("He runs ___.", "איך דן רץ?", ["quickly", "quick", "slowly"]),
        ask("He is very ___.", "איך דן?", ["careful", "careless", "care"]),
      ]],
      [["Tom is unhappy today.", "He dislikes rain.", "His friend is helpful."], [
        ask("Tom is ___ today.", "איך תום מרגיש היום?", ["unhappy", "happy", "careful"]),
        ask("He dislikes ___.", "מה תום לא אוהב?", ["rain", "sun", "snow"]),
        ask("His friend is ___.", "איך החבר שלו?", ["helpful", "useless", "unkind"]),
      ]],
      [["My English teacher is very kind.", "He reads slowly.", "He is never unkind."], [
        ask("My English ___ is very kind.", "מי נחמד מאוד?", ["teacher", "teach", "teachful"]),
        ask("He reads ___.", "איך הוא קורא?", ["slowly", "slow", "quickly"]),
        ask("Is he unkind?", "האם הוא לא נחמד?", ["No, never.", "Yes, always.", "Yes, he is."]),
      ]],
    ],

    /* ── Stage 7: advanced sentences ── */
    "present-perfect-1": [
      [["I have finished my homework.", "Dan has washed the dishes.", "We have eaten lunch."], [
        ask("I have finished my ___.", "מה סיימתי?", ["homework", "lunch", "book"]),
        ask("Dan ___ washed the dishes.", "איזו מילה חסרה?", ["has", "have", "is"]),
        ask("Have we eaten lunch?", "האם אכלנו ארוחת צהריים?", ["Yes, we have.", "No, we haven't.", "Yes, we do."]),
      ]],
      [["Have you ever been to Eilat?", "Yes, I have been there.", "I have never seen snow."], [
        ask("Have I been to Eilat?", "האם הייתי באילת?", ["Yes, I have.", "No, I haven't.", "Yes, I do."]),
        ask("I have never seen ___.", "מה לא ראיתי אף פעם?", ["snow", "the sea", "a cat"]),
        ask("Have you ___ been to Eilat?", "איזו מילה חסרה?", ["ever", "never", "for"]),
      ]],
      [["Tom has lived here for five years.", "He has had his dog since last summer.", "How long have you lived here?"], [
        ask("How long has Tom lived here?", "כמה זמן תום גר כאן?", ["five years", "two years", "ten years"]),
        ask("He has had his dog ___ last summer.", "איזו מילה חסרה?", ["since", "for", "how long"]),
        ask("___ long have you lived here?", "איזו מילה חסרה?", ["How", "What", "Who"]),
      ]],
    ],
    "conditionals-1": [
      [["If it rains, I take my umbrella.", "If it is hot, I swim.", "If I am tired, I sleep."], [
        ask("What do I take if it rains?", "מה אני לוקח אם יורד גשם?", ["my umbrella", "my ball", "my hat"]),
        ask("If it is hot, I ___.", "מה אני עושה כשחם?", ["swim", "sleep", "read"]),
        ask("___ I am tired, I sleep.", "איזו מילה חסרה?", ["If", "So", "But"]),
      ]],
      [["If Ben studies, he will pass the test.", "If he doesn't study, he won't pass.", "Ben will study tonight."], [
        ask("Will Ben pass if he studies?", "האם בן יעבור את המבחן אם ילמד?", ["Yes, he will.", "No, he won't.", "Yes, he does."]),
        ask("If he doesn't study, he ___ pass.", "אם לא ילמד, הוא לא יעבור. איזו מילה חסרה?", ["won't", "will", "isn't"]),
        ask("When will Ben study?", "מתי בן ילמד?", ["tonight", "tomorrow", "now"]),
      ]],
      [["If I had money, I would buy a horse.", "If I were a bird, I would fly.", "I would fly to Grandpa."], [
        ask("What would I buy?", "מה הייתי קונה?", ["a horse", "a car", "a bike"]),
        ask("If I were a bird, I would ___.", "מה הייתי עושה אילו הייתי ציפור?", ["fly", "swim", "run"]),
        ask("If I ___ a bird, I would fly.", "איזו מילה חסרה?", ["were", "am", "is"]),
      ]],
    ],
    "passive-1": [
      [["This table is made of wood.", "The windows are cleaned every day.", "English is spoken here."], [
        ask("The table is made of ___.", "ממה עשוי השולחן?", ["wood", "glass", "paper"]),
        ask("When are the windows cleaned?", "מתי מנקים את החלונות?", ["every day", "every week", "never"]),
        ask("English is ___ here.", "איזו מילה חסרה?", ["spoken", "speak", "speaks"]),
      ]],
      [["Our house was built by Grandpa.", "The door was painted blue.", "The window was fixed by Dad."], [
        ask("Who built our house?", "מי בנה את הבית שלנו?", ["Grandpa", "Dad", "Tom"]),
        ask("The door was painted ___.", "באיזה צבע נצבעה הדלת?", ["blue", "red", "white"]),
        ask("The window was ___ by Dad.", "איזו מילה חסרה?", ["fixed", "fix", "fixes"]),
      ]],
      [["The cake was made by Dad.", "It was eaten by the boys.", "The plates were washed by Tom."], [
        ask("Who made the cake?", "מי הכין את העוגה?", ["Dad", "Tom", "the boys"]),
        ask("It was eaten by the ___.", "מי אכל את העוגה?", ["boys", "dogs", "birds"]),
        ask("The plates were ___ by Tom.", "מה תום עשה לצלחות?", ["washed", "eaten", "painted"]),
      ]],
    ],
    "reported-speech-1": [
      [["Tom said that he was tired.", "Dad told him to go to bed.", "Tom said that he wasn't hungry."], [
        ask("What did Tom say?", "מה תום אמר?", ["He was tired.", "He was hungry.", "He was happy."]),
        ask("Dad told him to go to ___.", "לאן אבא אמר לו ללכת?", ["bed", "school", "the park"]),
        ask("Was Tom hungry?", "האם תום היה רעב?", ["No, he wasn't.", "Yes, he was.", "Yes, he did."]),
      ]],
      [["The teacher told us to open our books.", "He told us not to talk.", "Ben said that he didn't have a book."], [
        ask("The teacher told us to open our ___.", "מה המורה אמר לפתוח?", ["books", "bags", "windows"]),
        ask("He told us not to ___.", "מה המורה אמר לא לעשות?", ["talk", "read", "write"]),
        ask("What did Ben say?", "מה בן אמר?", ["He didn't have a book.", "He was sick.", "He had two books."]),
      ]],
      [["Grandpa asked me if I was hungry.", "I said that I wanted pizza.", "He asked me where Ben was."], [
        ask("Grandpa asked me if I was ___.", "מה סבא שאל אותי?", ["hungry", "tired", "sick"]),
        ask("I said that I wanted ___.", "מה אמרתי שאני רוצה?", ["pizza", "cake", "milk"]),
        ask("He asked me ___ Ben was.", "איזו מילה חסרה?", ["where", "if", "that"]),
      ]],
    ],
    "relative-clauses-1": [
      [["I have a friend who plays the guitar.", "He has a dog which can swim.", "This is the ball that I like."], [
        ask("My friend plays the ___.", "על מה החבר שלי מנגן?", ["guitar", "piano", "drums"]),
        ask("He has a dog ___ can swim.", "איזו מילה חסרה?", ["which", "where", "when"]),
        ask("This is the ___ that I like.", "מה אני אוהב?", ["ball", "dog", "guitar"]),
      ]],
      [["The man who drives our bus is kind.", "The bus that he drives is green.", "Tom is the boy who sits next to me."], [
        ask("The man who drives our bus is ___.", "איך הנהג?", ["kind", "angry", "tired"]),
        ask("The bus that he drives is ___.", "באיזה צבע האוטובוס?", ["green", "yellow", "red"]),
        ask("Tom is the boy ___ sits next to me.", "איזו מילה חסרה?", ["who", "which", "where"]),
      ]],
      [["This is the cake which Dad made.", "The boys who ate it are happy.", "The plate that was full is empty now."], [
        ask("Who made the cake?", "מי הכין את העוגה?", ["Dad", "Grandpa", "the boys"]),
        ask("The boys who ate it are ___.", "איך הבנים מרגישים?", ["happy", "sad", "hungry"]),
        ask("The plate is ___ now.", "איך הצלחת עכשיו?", ["empty", "full", "big"]),
      ]],
    ],

    /* ── Vocabulary (after "a first sentence": is / are, a / the) ── */
    "vocabulary": [
      [["This is a dog.", "That is a cat.", "The bird is in the tree."], [
        ask("This is a ___.", "מה זה?", ["dog", "cat", "bird"]),
        ask("That is a ___.", "מה זה שם?", ["cat", "dog", "fish"]),
        ask("The bird is in the ___.", "איפה הציפור?", ["tree", "house", "car"]),
      ]],
      [["The apple is red.", "The banana is yellow.", "The ice cream is cold."], [
        ask("The apple is ___.", "באיזה צבע התפוח?", ["red", "yellow", "blue"]),
        ask("The ___ is yellow.", "מה צהוב?", ["banana", "apple", "ice cream"]),
        ask("The ice cream is ___.", "איך הגלידה?", ["cold", "hot", "red"]),
      ]],
      [["The ball is on the bed.", "The clock is on the wall.", "The car is red."], [
        ask("The ball is on the ___.", "איפה הכדור?", ["bed", "wall", "car"]),
        ask("The ___ is on the wall.", "מה על הקיר?", ["clock", "ball", "car"]),
        ask("The car is ___.", "באיזה צבע המכונית?", ["red", "blue", "green"]),
      ]],
    ],
    "vocab-numbers": [
      [["I am ten.", "My brother is six.", "My dog is three."], [
        ask("I am ___.", "בן כמה אני?", ["ten", "six", "three"]),
        ask("My brother is ___.", "בן כמה אחי?", ["six", "ten", "seven"]),
        ask("My dog is ___.", "בן כמה הכלב שלי?", ["three", "two", "six"]),
      ]],
      [["Two dogs are in the park.", "Five birds are in the tree.", "Seven fish are in the water."], [
        ask("___ dogs are in the park.", "כמה כלבים בפארק?", ["Two", "Five", "Seven"]),
        ask("Five ___ are in the tree.", "מי על העץ?", ["birds", "dogs", "fish"]),
        ask("___ fish are in the water.", "כמה דגים במים?", ["Seven", "Two", "Four"]),
      ]],
      [["One and one is two.", "Two and two is four.", "Five and five is ten."], [
        ask("One and one is ___.", "כמה זה אחת ועוד אחת?", ["two", "three", "one"]),
        ask("Two and two is ___.", "כמה זה שתיים ועוד שתיים?", ["four", "five", "three"]),
        ask("Five and five is ___.", "כמה זה חמש ועוד חמש?", ["ten", "nine", "eight"]),
      ]],
    ],
    "vocab-colors": [
      [["My bag is red.", "My pen is blue.", "My shoes are black."], [
        ask("My bag is ___.", "באיזה צבע התיק שלי?", ["red", "blue", "black"]),
        ask("My pen is ___.", "באיזה צבע העט שלי?", ["blue", "red", "green"]),
        ask("My shoes are ___.", "באיזה צבע הנעליים שלי?", ["black", "white", "brown"]),
      ]],
      [["The cat is white.", "The dog is brown.", "The fish is orange."], [
        ask("The cat is ___.", "באיזה צבע החתול?", ["white", "black", "brown"]),
        ask("The dog is ___.", "באיזה צבע הכלב?", ["brown", "white", "orange"]),
        ask("The fish is ___.", "באיזה צבע הדג?", ["orange", "pink", "purple"]),
      ]],
      [["The flower is pink.", "The ball is green and white.", "The car is purple."], [
        ask("The flower is ___.", "באיזה צבע הפרח?", ["pink", "purple", "red"]),
        ask("The ball is green and ___.", "באיזה צבע הכדור?", ["white", "black", "yellow"]),
        ask("The car is ___.", "באיזה צבע המכונית?", ["purple", "pink", "green"]),
      ]],
    ],
    "vocab-animals": [
      [["The cow is big.", "The duck is small.", "The pig is pink."], [
        ask("The ___ is big.", "מי גדולה?", ["cow", "duck", "pig"]),
        ask("The duck is ___.", "איך הברווז?", ["small", "big", "pink"]),
        ask("The pig is ___.", "באיזה צבע החזיר?", ["pink", "white", "black"]),
      ]],
      [["The elephant is big.", "The monkey is brown.", "The lion is yellow."], [
        ask("The ___ is big.", "מי גדול?", ["elephant", "monkey", "lion"]),
        ask("The monkey is ___.", "באיזה צבע הקוף?", ["brown", "yellow", "white"]),
        ask("The ___ is yellow.", "מי צהוב?", ["lion", "monkey", "elephant"]),
      ]],
      [["The rabbit is white.", "The horse is fast.", "The fish is in the water."], [
        ask("The rabbit is ___.", "באיזה צבע הארנב?", ["white", "brown", "black"]),
        ask("The ___ is fast.", "מי מהיר?", ["horse", "rabbit", "fish"]),
        ask("The fish is in the ___.", "איפה הדג?", ["water", "tree", "house"]),
      ]],
    ],
    "vocab-family": [
      [["This is my family.", "My father is tall.", "My brother is small."], [
        ask("This is my ___.", "מה זה?", ["family", "house", "dog"]),
        ask("My father is ___.", "איך אבא שלי?", ["tall", "small", "old"]),
        ask("My ___ is small.", "מי קטן?", ["brother", "father", "grandfather"]),
      ]],
      [["My grandfather is old.", "My father is not old.", "My brother is a baby."], [
        ask("My grandfather is ___.", "איך סבא שלי?", ["old", "small", "new"]),
        ask("Is my father old?", "האם אבא שלי זקן?", ["No, he isn't.", "Yes, he is.", "Yes, it is."]),
        ask("My brother is a ___.", "מה אחי?", ["baby", "father", "grandfather"]),
      ]],
      [["We are a big family.", "My brothers are Tom and Dan.", "The baby is Ben."], [
        ask("We are a ___ family.", "איזו משפחה אנחנו?", ["big", "small", "new"]),
        ask("My brothers are Tom and ___.", "מי האחים שלי?", ["Dan", "Yoni", "Adam"]),
        ask("The baby is ___.", "מה השם של התינוק?", ["Ben", "Tom", "Dan"]),
      ]],
    ],
    "vocab-body": [
      [["My eyes are blue.", "My hair is black.", "My nose is small."], [
        ask("My eyes are ___.", "באיזה צבע העיניים שלי?", ["blue", "black", "brown"]),
        ask("My ___ is black.", "מה שחור?", ["hair", "nose", "eye"]),
        ask("My nose is ___.", "איך האף שלי?", ["small", "big", "blue"]),
      ]],
      [["My hands are clean.", "My teeth are white.", "My legs are long."], [
        ask("My ___ are clean.", "מה נקי?", ["hands", "legs", "teeth"]),
        ask("My teeth are ___.", "באיזה צבע השיניים שלי?", ["white", "black", "yellow"]),
        ask("My legs are ___.", "איך הרגליים שלי?", ["long", "small", "clean"]),
      ]],
      [["My arm is long.", "My mouth is small.", "My ears are big."], [
        ask("My ___ is long.", "מה ארוך?", ["arm", "mouth", "ear"]),
        ask("My mouth is ___.", "איך הפה שלי?", ["small", "big", "long"]),
        ask("My ears are ___.", "איך האוזניים שלי?", ["big", "small", "long"]),
      ]],
    ],
    "vocab-school": [
      [["This is my bag.", "My pencil is in the bag.", "My book is in the bag."], [
        ask("This is my ___.", "מה זה?", ["bag", "book", "pencil"]),
        ask("My ___ is in the bag.", "מה בתיק?", ["pencil", "ruler", "clock"]),
        ask("My book is in the ___.", "איפה הספר שלי?", ["bag", "box", "car"]),
      ]],
      [["The ruler is long.", "The eraser is small.", "The scissors are red."], [
        ask("The ___ is long.", "מה ארוך?", ["ruler", "eraser", "pencil"]),
        ask("The eraser is ___.", "איך המחק?", ["small", "long", "red"]),
        ask("The scissors are ___.", "באיזה צבע המספריים?", ["red", "blue", "black"]),
      ]],
      [["The computer is new.", "The clock is on the wall.", "My notebook is blue."], [
        ask("The computer is ___.", "איך המחשב?", ["new", "old", "blue"]),
        ask("The ___ is on the wall.", "מה על הקיר?", ["clock", "computer", "notebook"]),
        ask("My notebook is ___.", "באיזה צבע המחברת שלי?", ["blue", "red", "green"]),
      ]],
    ],
    "vocab-feelings": [
      [["Tom is happy.", "Ben is sad.", "Dan is angry."], [
        ask("Tom is ___.", "איך תום מרגיש?", ["happy", "sad", "angry"]),
        ask("___ is sad.", "מי עצוב?", ["Ben", "Tom", "Dan"]),
        ask("Dan is ___.", "איך דן מרגיש?", ["angry", "happy", "tired"]),
      ]],
      [["I am tired.", "I am hungry.", "I am not sick."], [
        ask("I am ___.", "איך אני מרגיש?", ["tired", "sick", "angry"]),
        ask("Am I hungry?", "האם אני רעב?", ["Yes, I am.", "No, I am not.", "Yes, it is."]),
        ask("Am I sick?", "האם אני חולה?", ["No, I am not.", "Yes, I am.", "Yes, he is."]),
      ]],
      [["The dog is scared.", "The cat is surprised.", "The baby is happy."], [
        ask("The dog is ___.", "איך הכלב מרגיש?", ["scared", "happy", "hungry"]),
        ask("The ___ is surprised.", "מי מופתע?", ["cat", "dog", "baby"]),
        ask("The baby is ___.", "איך התינוק מרגיש?", ["happy", "sad", "scared"]),
      ]],
    ],
    "vocab-food": [
      [["The bread is on the table.", "The cheese is yellow.", "The milk is cold."], [
        ask("The ___ is on the table.", "מה על השולחן?", ["bread", "cheese", "milk"]),
        ask("The cheese is ___.", "באיזה צבע הגבינה?", ["yellow", "white", "red"]),
        ask("The milk is ___.", "איך החלב?", ["cold", "hot", "yellow"]),
      ]],
      [["The pizza is hot.", "The cake is big.", "The orange is small."], [
        ask("The pizza is ___.", "איך הפיצה?", ["hot", "cold", "small"]),
        ask("The ___ is big.", "מה גדול?", ["cake", "pizza", "orange"]),
        ask("The orange is ___.", "איך התפוז?", ["small", "big", "hot"]),
      ]],
      [["The eggs are white.", "The carrots are orange.", "The water is cold."], [
        ask("The eggs are ___.", "באיזה צבע הביצים?", ["white", "orange", "brown"]),
        ask("The ___ are orange.", "מה כתום?", ["carrots", "eggs", "apples"]),
        ask("The water is ___.", "איך המים?", ["cold", "hot", "white"]),
      ]],
    ],
    "vocab-kitchen": [
      [["The plate is white.", "The cup is blue.", "The spoon is on the plate."], [
        ask("The plate is ___.", "באיזה צבע הצלחת?", ["white", "blue", "black"]),
        ask("The ___ is blue.", "מה כחול?", ["cup", "plate", "spoon"]),
        ask("The spoon is on the ___.", "איפה הכף?", ["plate", "cup", "table"]),
      ]],
      [["The pot is big.", "The pan is hot.", "The knife is on the table."], [
        ask("The ___ is big.", "מה גדול?", ["pot", "pan", "knife"]),
        ask("The pan is ___.", "איך המחבת?", ["hot", "cold", "big"]),
        ask("The knife is on the ___.", "איפה הסכין?", ["table", "plate", "bed"]),
      ]],
      [["The milk is in the fridge.", "The cake is in the oven.", "The forks are on the table."], [
        ask("The milk is in the ___.", "איפה החלב?", ["fridge", "oven", "pot"]),
        ask("The cake is in the ___.", "איפה העוגה?", ["oven", "fridge", "cup"]),
        ask("The ___ are on the table.", "מה על השולחן?", ["forks", "cups", "plates"]),
      ]],
    ],
    "vocab-clothes": [
      [["My shirt is blue.", "My pants are black.", "My shoes are new."], [
        ask("My shirt is ___.", "באיזה צבע החולצה שלי?", ["blue", "black", "white"]),
        ask("My ___ are black.", "מה שחור?", ["pants", "shoes", "socks"]),
        ask("My shoes are ___.", "איך הנעליים שלי?", ["new", "old", "black"]),
      ]],
      [["My coat is warm.", "My hat is red.", "My gloves are green."], [
        ask("My ___ is warm.", "מה חם?", ["coat", "hat", "shirt"]),
        ask("My hat is ___.", "באיזה צבע הכובע שלי?", ["red", "green", "blue"]),
        ask("My gloves are ___.", "באיזה צבע הכפפות שלי?", ["green", "red", "black"]),
      ]],
      [["The socks are white.", "The scarf is long.", "The shoes are under the bed."], [
        ask("The socks are ___.", "באיזה צבע הגרביים?", ["white", "black", "red"]),
        ask("The ___ is long.", "מה ארוך?", ["scarf", "hat", "coat"]),
        ask("The shoes are under the ___.", "איפה הנעליים?", ["bed", "table", "chair"]),
      ]],
    ],
    "vocab-home": [
      [["This is my house.", "The door is red.", "The windows are big."], [
        ask("This is my ___.", "מה זה?", ["house", "door", "car"]),
        ask("The door is ___.", "באיזה צבע הדלת?", ["red", "blue", "white"]),
        ask("The ___ are big.", "מה גדול?", ["windows", "doors", "beds"]),
      ]],
      [["The bed is big.", "The lamp is on the table.", "The sofa is green."], [
        ask("The ___ is big.", "מה גדול?", ["bed", "lamp", "sofa"]),
        ask("The lamp is on the ___.", "איפה המנורה?", ["table", "bed", "sofa"]),
        ask("The sofa is ___.", "באיזה צבע הספה?", ["green", "red", "blue"]),
      ]],
      [["The TV is new.", "The bath is white.", "The chair is small."], [
        ask("The TV is ___.", "איך הטלוויזיה?", ["new", "old", "small"]),
        ask("The ___ is white.", "מה לבן?", ["bath", "TV", "chair"]),
        ask("The chair is ___.", "איך הכיסא?", ["small", "big", "white"]),
      ]],
    ],
    "vocab-places": [
      [["This is my school.", "The park is big.", "The library is small."], [
        ask("This is my ___.", "מה זה?", ["school", "park", "library"]),
        ask("The park is ___.", "איך הפארק?", ["big", "small", "new"]),
        ask("The ___ is small.", "מה קטן?", ["library", "park", "school"]),
      ]],
      [["The hospital is big.", "The bakery is small.", "The bread in the bakery is hot."], [
        ask("The ___ is big.", "מה גדול?", ["hospital", "bakery", "park"]),
        ask("The bakery is ___.", "איך המאפייה?", ["small", "big", "hot"]),
        ask("The bread in the bakery is ___.", "איך הלחם במאפייה?", ["hot", "cold", "small"]),
      ]],
      [["The bus stop is here.", "The supermarket is open.", "The restaurant is closed."], [
        ask("The ___ is here.", "מה נמצא כאן?", ["bus stop", "restaurant", "school"]),
        ask("The supermarket is ___.", "האם הסופרמרקט פתוח או סגור?", ["open", "closed", "small"]),
        ask("The restaurant is ___.", "האם המסעדה פתוחה או סגורה?", ["closed", "open", "big"]),
      ]],
    ],
    "vocab-transport": [
      [["The bus is yellow.", "The car is red.", "The bike is blue."], [
        ask("The bus is ___.", "באיזה צבע האוטובוס?", ["yellow", "red", "blue"]),
        ask("The ___ is red.", "מה אדום?", ["car", "bus", "bike"]),
        ask("The bike is ___.", "באיזה צבע האופניים?", ["blue", "yellow", "green"]),
      ]],
      [["The plane is in the sky.", "The boat is in the water.", "The train is long."], [
        ask("The plane is in the ___.", "איפה המטוס?", ["sky", "water", "street"]),
        ask("The ___ is in the water.", "מה במים?", ["boat", "plane", "train"]),
        ask("The train is ___.", "איך הרכבת?", ["long", "small", "blue"]),
      ]],
      [["The truck is big.", "The helicopter is black.", "The cars are fast."], [
        ask("The ___ is big.", "מה גדולה?", ["truck", "helicopter", "car"]),
        ask("The helicopter is ___.", "באיזה צבע המסוק?", ["black", "white", "red"]),
        ask("The cars are ___.", "איך המכוניות?", ["fast", "slow", "big"]),
      ]],
    ],
    "vocab-actions": [
      [["I run in the park.", "I jump on the bed.", "I swim in the sea."], [
        ask("I run in the ___.", "איפה אני רץ?", ["park", "sea", "house"]),
        ask("I jump on the ___.", "על מה אני קופץ?", ["bed", "table", "chair"]),
        ask("I ___ in the sea.", "מה אני עושה בים?", ["swim", "run", "sleep"]),
      ]],
      [["Dad cooks dinner.", "Tom reads a book.", "The baby sleeps."], [
        ask("Dad ___ dinner.", "מה אבא עושה?", ["cooks", "reads", "sleeps"]),
        ask("Tom reads a ___.", "מה תום קורא?", ["book", "pizza", "bed"]),
        ask("The baby ___.", "מה התינוק עושה?", ["sleeps", "cooks", "reads"]),
      ]],
      [["The birds sing.", "The monkey climbs a tree.", "The fish swim in the water."], [
        ask("The birds ___.", "מה הציפורים עושות?", ["sing", "swim", "climb"]),
        ask("The monkey climbs a ___.", "על מה הקוף מטפס?", ["tree", "house", "car"]),
        ask("The fish ___ in the water.", "מה הדגים עושים?", ["swim", "sing", "jump"]),
      ]],
    ],
    "vocab-hobbies": [
      [["Tom plays football.", "Ben plays chess.", "Dan plays the guitar."], [
        ask("Tom plays ___.", "במה תום משחק?", ["football", "chess", "tennis"]),
        ask("Ben plays ___.", "במה בן משחק?", ["chess", "football", "basketball"]),
        ask("Dan plays the ___.", "על מה דן מנגן?", ["guitar", "piano", "drums"]),
      ]],
      [["My hobby is painting.", "His hobby is fishing.", "Our hobby is skateboarding."], [
        ask("My hobby is ___.", "מה התחביב שלי?", ["painting", "fishing", "tennis"]),
        ask("His hobby is ___.", "מה התחביב שלו?", ["fishing", "painting", "chess"]),
        ask("Our hobby is ___.", "מה התחביב שלנו?", ["skateboarding", "fishing", "photography"]),
      ]],
      [["The piano is big.", "The drums are red.", "The basketball is orange."], [
        ask("The ___ is big.", "מה גדול?", ["piano", "guitar", "basketball"]),
        ask("The drums are ___.", "באיזה צבע התופים?", ["red", "blue", "orange"]),
        ask("The basketball is ___.", "באיזה צבע כדור הסל?", ["orange", "red", "white"]),
      ]],
    ],
    "vocab-jobs": [
      [["My father is a doctor.", "My grandfather is a farmer.", "My brother is a pilot."], [
        ask("My father is a ___.", "מה המקצוע של אבא שלי?", ["doctor", "farmer", "pilot"]),
        ask("My grandfather is a ___.", "מה המקצוע של סבא שלי?", ["farmer", "doctor", "chef"]),
        ask("My brother is a ___.", "מה המקצוע של אחי?", ["pilot", "doctor", "teacher"]),
      ]],
      [["The chef is in the restaurant.", "The vet is with the dog.", "The bus driver is on the bus."], [
        ask("The ___ is in the restaurant.", "מי במסעדה?", ["chef", "vet", "pilot"]),
        ask("The vet is with the ___.", "עם מי הווטרינר?", ["dog", "cat", "boy"]),
        ask("The ___ is on the bus.", "מי באוטובוס?", ["bus driver", "chef", "farmer"]),
      ]],
      [["The police officer is in the car.", "The firefighter is at the fire station.", "The teacher is at school."], [
        ask("The police officer is in the ___.", "איפה השוטר?", ["car", "school", "bus"]),
        ask("The ___ is at the fire station.", "מי בתחנת הכיבוי?", ["firefighter", "teacher", "doctor"]),
        ask("The teacher is at ___.", "איפה המורה?", ["school", "the fire station", "the hospital"]),
      ]],
    ],
    "vocab-nature": [
      [["The sun is hot.", "The clouds are white.", "The rain is cold."], [
        ask("The sun is ___.", "איך השמש?", ["hot", "cold", "white"]),
        ask("The clouds are ___.", "באיזה צבע העננים?", ["white", "black", "blue"]),
        ask("The rain is ___.", "איך הגשם?", ["cold", "hot", "white"]),
      ]],
      [["The snow is white.", "The wind is cold.", "The rainbow is in the sky."], [
        ask("The snow is ___.", "באיזה צבע השלג?", ["white", "blue", "black"]),
        ask("The ___ is cold.", "מה קר?", ["wind", "sun", "rainbow"]),
        ask("The rainbow is in the ___.", "איפה הקשת?", ["sky", "tree", "sea"]),
      ]],
      [["The moon is in the sky.", "The stars are small.", "The flowers are red."], [
        ask("The ___ is in the sky.", "מה בשמיים?", ["moon", "flower", "tree"]),
        ask("The stars are ___.", "איך הכוכבים?", ["small", "big", "red"]),
        ask("The flowers are ___.", "באיזה צבע הפרחים?", ["red", "white", "blue"]),
      ]],
    ],
    "vocab-opposites": [
      [["The elephant is big.", "The mouse is small.", "The soup is hot."], [
        ask("The elephant is ___.", "איך הפיל?", ["big", "small", "slow"]),
        ask("The mouse is ___.", "איך העכבר?", ["small", "big", "old"]),
        ask("The soup is ___.", "איך המרק?", ["hot", "cold", "empty"]),
      ]],
      [["The car is fast.", "The bus is slow.", "My bike is new."], [
        ask("The car is ___.", "איך המכונית?", ["fast", "slow", "old"]),
        ask("The ___ is slow.", "מה איטי?", ["bus", "car", "bike"]),
        ask("My bike is ___.", "איך האופניים שלי?", ["new", "old", "slow"]),
      ]],
      [["The cup is full.", "The box is empty.", "The door is open."], [
        ask("The cup is ___.", "איך הכוס?", ["full", "empty", "closed"]),
        ask("The box is ___.", "איך הקופסה?", ["empty", "full", "open"]),
        ask("The door is ___.", "האם הדלת פתוחה או סגורה?", ["open", "closed", "full"]),
      ]],
    ],
    "vocab-holidays": [
      [["The candles are white.", "The challah is on the table.", "The kiddush cup is big."], [
        ask("The candles are ___.", "באיזה צבע הנרות?", ["white", "red", "blue"]),
        ask("The ___ is on the table.", "מה על השולחן?", ["challah", "candles", "shofar"]),
        ask("The kiddush cup is ___.", "איך גביע הקידוש?", ["big", "small", "white"]),
      ]],
      [["The sukkah is big.", "The menorah is in the window.", "The dreidel is blue."], [
        ask("The ___ is big.", "מה גדולה?", ["sukkah", "menorah", "dreidel"]),
        ask("The menorah is in the ___.", "איפה החנוכייה?", ["window", "sukkah", "box"]),
        ask("The dreidel is ___.", "באיזה צבע הסביבון?", ["blue", "red", "green"]),
      ]],
      [["My mask is red.", "The matzah is on the plate.", "The shofar is long."], [
        ask("My mask is ___.", "באיזה צבע המסכה שלי?", ["red", "blue", "green"]),
        ask("The matzah is on the ___.", "איפה המצה?", ["plate", "table", "bed"]),
        ask("The ___ is long.", "מה ארוך?", ["shofar", "mask", "matzah"]),
      ]],
    ],
  };

  window.ENGLISH_LESSON_MINIS = MINIS;

  const lessonsOf = (topic) => topic.lessons || (topic.lesson ? [topic.lesson] : []);

  Object.entries(MINIS).forEach(([lessonId, texts]) => {
    const topic = TOPICS.find((tp) => lessonsOf(tp).includes(lessonId));
    if (!topic) return;
    const id = `${lessonId}--mini`;
    if ((topic.exercises || []).some((ex) => ex.id === id)) return;
    topic.exercises = topic.exercises || [];
    // Right after the topic's "קוראים ומוצאים" texts, else first: the
    // easiest level, ahead of the rest.
    let after = 0;
    topic.exercises.forEach((ex, i) => {
      if (ex.type === "word-hunt") after = i + 1;
    });
    topic.exercises.splice(after, 0, {
      id,
      type: "mini-read",
      level: 1,
      // Built here, not by the server: no AI-made items, the round restarts.
      derived: true,
      title: "3 משפטים ושאלות",
      titleEn: "3 sentences and questions",
      cardTitle: "3 משפטים ושאלות",
      cardTitleEn: "3 sentences and questions",
      instructions: "קוראים את 3 המשפטים ועונים על השאלות.",
      instructionsEn: "Read the 3 sentences and answer the questions.",
      questions: texts.flatMap(([sentences, questions], s) =>
        questions.map((q, i) => ({ ...q, key: `${id}-${s + 1}-${i + 1}`, story: s, sentences }))
      ),
    });
  });
})();
