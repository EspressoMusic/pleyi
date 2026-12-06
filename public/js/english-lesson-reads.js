/* Learn English — "קוראים ומוצאים" ("word-hunt"): for a lesson, a few short
   texts full of the lesson's own words. The text stays on top, a sentence a
   numbered line (like "3 sentences and questions"). First the student taps
   every one of the lesson's words in it: each one pops up big as a balloon,
   with what it means right there in the text, and floats away. Then
   questions about the text change under it (english-learning.js renders it).

   READS[<lesson id>] = { find, words, texts: [[sentences, questions], ...] }
   - find:      what to tap, after "לחצו בקטע על כל" ("מילות היחס").
   - words:     the lesson's words (lowercase) — none may stay unmarked.
   - sentences: a lesson word is {word|its meaning here}; in the meaning,
                *bold* is the Hebrew for the word itself ("*על* המיטה").
                Every other word of the lesson in the text must be marked too.
   - questions: ask(question, Hebrew, options) — options[0] is right.
   Very, very simple (2026-12-03, user): 5 short sentences of about five
   words, one lesson word in each, and easy questions. Only words and
   grammar the student already knows: the lesson's own and the topics
   before it on ENGLISH_PATH. Boys, animals and objects only.

   Loaded after english-more.js; the exercise goes first in its topic's
   practice (`lesson` set when the topic has a few lessons). */

(function () {
  const TOPICS = window.ENGLISH_TOPICS || [];
  const ask = (q, he, options) => ({ q, he, options, answer: options[0] });

  const READS = {
    /* ── Stage 2: a first sentence ── */
    "greetings-1": {
      find: "מילות הברכה",
      words: ["hello", "hi", "good morning", "good afternoon", "good evening", "good night", "goodbye", "bye", "see you tomorrow", "please", "thank you", "sorry", "excuse me"],
      texts: [
        [
          [
            "{Good morning|*בוקר טוב*}, Dad! {Hello|*שלום*}, Ben!",
            "Grandpa, {thank you|*תודה*}!",
            "Dan, Dan! {Sorry|*סליחה*}!",
            "Tom! Tom! {Goodbye|*להתראות*}, Tom!",
            "Good boy, Rex! {Good night|*לילה טוב*}, Rex!",
          ],
          [
            ask("___, Dad!", "מה אומרים לאבא בקטע?", ["Good morning", "Good night", "Sorry"]),
            ask("___, Grandpa!", "מה אומרים לסבא בקטע?", ["Thank you", "Hello", "Goodbye"]),
            ask("___, Tom!", "מה אומרים לתום בקטע?", ["Goodbye", "Please", "Good morning"]),
          ],
        ],
        [
          [
            "Tom! {Hi|*היי*}, Tom!",
            "{Please|*בבקשה*}, Dad, {please|*בבקשה*}!",
            "Grandpa, {excuse me|*סליחה*}!",
            "Ben! {Good night|*לילה טוב*}, Ben! {Good night|*לילה טוב*}, Grandpa!",
            "Good dog, Rex! {Bye|*ביי*}, Dan!",
          ],
          [
            ask("___, Tom!", "מה אומרים לתום בקטע?", ["Hi", "Bye", "Sorry"]),
            ask("___, Ben!", "מה אומרים לבן בקטע?", ["Good night", "Good morning", "Thank you"]),
            ask("___, Dan!", "מה אומרים לדן בקטע?", ["Bye", "Hello", "Please"]),
          ],
        ],
        [
          [
            "Teacher, teacher! {Good morning|*בוקר טוב*}, teacher!",
            "{Hello|*שלום*}, Yoni! {Hi|*היי*}, Omer!",
            "Adam, {thank you|*תודה*}!",
            "Omer, {sorry|*סליחה*}!",
            "Good game, Noam! {See you tomorrow|*נתראה מחר*}!",
          ],
          [
            ask("___, teacher!", "מה אומרים למורה בקטע?", ["Good morning", "Good night", "Bye"]),
            ask("___, Adam!", "מה אומרים לאדם בקטע?", ["Thank you", "Sorry", "Hello"]),
            ask("___, Noam!", "מה אומרים לנועם בקטע?", ["See you tomorrow", "Good morning", "Please"]),
          ],
        ],
      ],
    },
    "greetings-2": {
      lesson: "greetings-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים של ההיכרות",
      words: ["my name is", "what is your name", "how are you", "fine", "how old are you", "from", "where are you from", "nice to meet you"],
      // The lesson itself says "I am fine", "I am ten" and "Where are you from?".
      allow: ["tobe-1", "prepositions-1"],
      texts: [
        [
          [
            "Hello! {What is your name|*איך קוראים לך*}?",
            "Hi! {My name is|*קוראים לי*} Ben. I am ten.",
            "Ben, {how are you|*מה שלומך*}? {How old are you|*בן כמה אתה*}?",
            "I am {fine|*בסדר*}, thank you. {Nice to meet you|*נעים מאוד*}!",
            "My dog is Rex.",
          ],
          [
            ask("My name is ___.", "איך קוראים לילד?", ["Ben", "Tom", "Dan"]),
            ask("How is Ben?", "מה שלום בן?", ["fine", "ten", "sad"]),
            ask("___ is your name?", "איזו מילה חסרה?", ["What", "How", "Where"]),
          ],
        ],
        [
          [
            "Hi, Dan! {My name is|*קוראים לי*} Tom.",
            "I am {from|*מ*ישראל} Israel. {Where are you from|*מאיפה אתה*}?",
            "My dog is big.",
            "Dan, {how are you|*מה שלומך*}?",
            "I am {fine|*בסדר*}, thank you. {How old are you|*בן כמה אתה*}?",
          ],
          [
            ask("Tom is from ___.", "מאיפה תום?", ["Israel", "Haifa", "Eilat"]),
            ask("My name is ___.", "איך קוראים לחבר של דן?", ["Tom", "Dan", "Ben"]),
            ask("How is Dan?", "מה שלום דן?", ["fine", "ten", "tired"]),
          ],
        ],
        [
          [
            "{What is your name|*איך קוראים לך*}? {My name is|*קוראים לי*} Adam.",
            "Adam, {where are you from|*מאיפה אתה*}?",
            "I am {from|*מ*ירושלים} Jerusalem.",
            "My house is in Jerusalem.",
            "{Nice to meet you|*נעים מאוד*}! {How old are you|*בן כמה אתה*}?",
          ],
          [
            ask("My name is ___.", "איך קוראים לילד?", ["Adam", "Ben", "Tom"]),
            ask("I am from ___.", "מאיפה אדם?", ["Jerusalem", "Haifa", "Eilat"]),
            ask("___ are you from?", "איזו מילה חסרה?", ["Where", "What", "How"]),
          ],
        ],
      ],
    },
    "tobe-1": {
      find: "המילים am, is, are",
      words: ["am", "is", "are", "isn't", "aren't", "i'm", "he's", "it's", "they're", "we're", "you're"],
      texts: [
        [
          [
            "Hello! I {am|בא עם *I*} Tom.",
            "I {am|בא עם *I*} ten, and Dan {is|בא עם *Dan* – אחד} nine.",
            "Good morning, Dad!",
            "My dog {is|בא עם *my dog* – אחד} big, and the cats {are|בא עם *the cats* – הרבה} small.",
            "We {are|בא עם *we*} friends.",
          ],
          [
            ask("Is the dog big?", "האם הכלב גדול?", ["Yes, it is.", "No, it isn't.", "Yes, I am."]),
            ask("Tom is ___.", "בן כמה תום?", ["ten", "big", "small"]),
            ask("Are the cats small?", "האם החתולים קטנים?", ["Yes, they are.", "No, they aren't.", "Yes, it is."]),
          ],
        ],
        [
          [
            "Ben {is|בא עם *Ben* – אחד} happy today.",
            "{He's|*הוא* – he is} tall, and I {am|בא עם *I*} small.",
            "The ball {is|בא עם *the ball*} red.",
            "Hi, Dan! Hi, Yoni!",
            "You {are|בא עם *you*} my friends. They {are|בא עם *they*} at home.",
          ],
          [
            ask("Is Ben happy?", "האם בן שמח?", ["Yes, he is.", "No, he isn't.", "Yes, they are."]),
            ask("The ball is ___.", "באיזה צבע הכדור?", ["red", "blue", "tall"]),
            ask("Are they at home?", "האם הם בבית?", ["Yes, they are.", "No, they aren't.", "Yes, he is."]),
          ],
        ],
        [
          [
            "I {am|בא עם *I*} not tired.",
            "Dan {isn't|*לא* – is not} sad. {He's|*הוא* – he is} happy!",
            "Thank you, Dad!",
            "The dogs {are|בא עם *the dogs* – הרבה} hungry.",
            "The sun {is|בא עם *the sun*} hot. We {aren't|*לא* – are not} cold.",
          ],
          [
            ask("Is Dan sad?", "האם דן עצוב?", ["No, he isn't.", "Yes, he is.", "Yes, I am."]),
            ask("The dogs are ___.", "איך הכלבים מרגישים?", ["hungry", "cold", "tired"]),
            ask("Is the sun hot?", "האם השמש חמה?", ["Yes, it is.", "No, it isn't.", "Yes, we are."]),
          ],
        ],
      ],
    },
    "articles-1": {
      find: "המילים a, an, the",
      words: ["a", "an", "the", "this", "that", "these", "those"],
      texts: [
        [
          [
            "It is {a|כלב *(אחד)*} dog. {The|*ה*כלב} dog is big.",
            "My dog is happy.",
            "It is {an|תפוח *(אחד)*} apple, and {the|*ה*תפוח} apple is red.",
            "It is {an|ביצה *(אחת)*} egg.",
            "{The|*ה*ביצה} egg is white.",
          ],
          [
            ask("The dog is ___.", "איך הכלב?", ["big", "small", "red"]),
            ask("The apple is ___.", "באיזה צבע התפוח?", ["red", "green", "big"]),
            ask("It is ___ egg.", "איזו מילה באה לפני egg?", ["an", "a", "the"]),
          ],
        ],
        [
          [
            "{This|*זה* – קרוב} is my book, and {that|*זה* – רחוק} is my bag.",
            "Look! It is {a|עץ *(אחד)*} tree.",
            "{The|*ה*עץ} tree is tall.",
            "My shoes are new.",
            "{These|*אלה* – קרוב} are cats. {Those|*אלה* – רחוק} are birds.",
          ],
          [
            ask("___ is my book.", "איזו מילה חסרה?", ["This", "These", "Those"]),
            ask("The tree is ___.", "איך העץ?", ["tall", "small", "red"]),
            ask("Those are ___.", "מה רחוק?", ["birds", "shoes", "books"]),
          ],
        ],
        [
          [
            "It is {a|חתול *(אחד)*} cat.",
            "{The|*ה*חתול} cat is black, and it is my cat.",
            "It is {an|מטרייה *(אחת)*} umbrella. {The|*ה*מטרייה} umbrella is blue.",
            "It is hot today.",
            "{The|*ה*שמש} sun is in {the|*ה*שמיים} sky.",
          ],
          [
            ask("The cat is ___.", "באיזה צבע החתול?", ["black", "white", "blue"]),
            ask("The umbrella is ___.", "באיזה צבע המטרייה?", ["blue", "black", "red"]),
            ask("It is ___ umbrella.", "איזו מילה באה לפני umbrella?", ["an", "a", "the"]),
          ],
        ],
      ],
    },
    "plurals-1": {
      find: "המילים ברבים",
      words: ["cats", "boxes", "buses", "babies", "leaves", "children", "dogs", "apples", "books", "men", "toys", "keys", "sheep", "feet", "fish"],
      texts: [
        [
          [
            "My cat is big, and the {cats|*החתולים* – הרבה} are small.",
            "The box is red, and the {boxes|*הקופסאות* – הרבה} and the {books|*הספרים* – הרבה} are big.",
            "The {buses|*האוטובוסים* – הרבה} are yellow, and the {babies|*התינוקות* – הרבה} are happy.",
            "The tree is tall.",
            "Look! The {leaves|*העלים* – הרבה} are green.",
          ],
          [
            ask("The buses are ___.", "באיזה צבע האוטובוסים?", ["yellow", "green", "red"]),
            ask("The leaves are ___.", "באיזה צבע העלים?", ["green", "yellow", "small"]),
            ask("The ___ are big.", "מה גדול?", ["boxes", "box", "cats"]),
          ],
        ],
        [
          [
            "Today the {children|*הילדים* – הרבה} are in the park.",
            "My dog is happy, and the {dogs|*הכלבים* – הרבה} are hungry.",
            "The {apples|*התפוחים* – הרבה} are red, and the {books|*הספרים* – הרבה} are on the table.",
            "The book is blue.",
            "The {men|*הגברים* – הרבה} are tall, and the {toys|*הצעצועים* – הרבה} are new.",
          ],
          [
            ask("The children are in the ___.", "איפה הילדים?", ["park", "box", "bus"]),
            ask("The apples are ___.", "באיזה צבע התפוחים?", ["red", "blue", "tall"]),
            ask("The ___ are hungry.", "מי רעבים?", ["dogs", "dog", "men"]),
          ],
        ],
        [
          [
            "The {toys|*הצעצועים* – הרבה} are new, and the {keys|*המפתחות* – הרבה} are on the bed.",
            "The {sheep|*הכבשים* – הרבה} and the {cats|*החתולים* – הרבה} are white.",
            "My hand is hot, and my {feet|*כפות הרגליים* שלי} are cold.",
            "The cat is in the house.",
            "Look! The {fish|*הדגים* – הרבה} are in the water.",
          ],
          [
            ask("The sheep are ___.", "באיזה צבע הכבשים?", ["white", "black", "red"]),
            ask("The keys are on the ___.", "איפה המפתחות?", ["bed", "table", "box"]),
            ask("My ___ are cold.", "מה קר?", ["feet", "foots", "foot"]),
          ],
        ],
      ],
    },

    /* ── Stage 3: what I have and where ── */
    "possessives-1": {
      find: "מילות השייכות",
      words: ["my", "your", "his", "its", "our", "their", "whose", "tom's", "dad's", "dog's", "ben's"],
      texts: [
        [
          [
            "This is {my|הספר *שלי*} book, and that is {your|העט *שלך*} pen.",
            "He is a boy. {His|השם *שלו*} name is Tom.",
            "We are in class. {Our|הכיתה *שלנו*} class is big.",
            "They are happy.",
            "{Their|הכלב *שלהם*} dog is black, and {its|הכדור *שלו* – של הכלב} ball is red.",
          ],
          [
            ask("His name is ___.", "איך קוראים לו?", ["Tom", "Dan", "Ben"]),
            ask("Their dog is ___.", "באיזה צבע הכלב שלהם?", ["black", "white", "brown"]),
            ask("Our class is ___.", "איך הכיתה שלנו?", ["big", "small", "black"]),
          ],
        ],
        [
          [
            "This is {Tom's|הכדור *של תום*} ball. Tom is happy.",
            "{Dad's|המכונית *של אבא*} car is red, and {Ben's|האופניים *של בן*} bike is new.",
            "The dog is small.",
            "The {dog's|המיטה *של הכלב*} bed is small.",
            "{Whose|*של מי*} bag is this? It is {my|התיק *שלי*} bag.",
          ],
          [
            ask("Dad's car is ___.", "באיזה צבע המכונית של אבא?", ["red", "blue", "black"]),
            ask("Whose ball is it?", "של מי הכדור?", ["Tom's", "Dad's", "Ben's"]),
            ask("Ben's bike is ___.", "איך האופניים של בן?", ["new", "old", "small"]),
          ],
        ],
        [
          [
            "I am Dan. {My|הכלב *שלי*} dog is brown.",
            "It is big, and {its|הזנב *שלו* – של הכלב} tail is long.",
            "You are {my|החבר *שלי*} friend, and {your|התיק *שלך*} bag is blue.",
            "He is tall.",
            "{His|הכובע *שלו*} hat is red. {Our|הבית *שלנו*} house is small.",
          ],
          [
            ask("My dog is ___.", "באיזה צבע הכלב שלי?", ["brown", "black", "white"]),
            ask("Its tail is ___.", "איך הזנב שלו?", ["long", "short", "red"]),
            ask("Your bag is ___.", "באיזה צבע התיק שלך?", ["blue", "red", "brown"]),
          ],
        ],
      ],
    },
    "possessives-3": {
      lesson: "possessives-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים mine, yours, his, ours, theirs",
      words: ["mine", "yours", "his", "ours", "theirs"],
      texts: [
        [
          [
            "This is my book. The book is {mine|הספר *שלי*}.",
            "That is your bag. The bag is {yours|התיק *שלך*}.",
            "Is the bike {his|האופניים *שלו*}? Yes, the bike is {his|האופניים *שלו*}.",
            "Our house is big.",
            "The house is {ours|הבית *שלנו*}, and the dogs are {theirs|הכלבים *שלהם*}.",
          ],
          [
            ask("Whose book is this?", "של מי הספר?", ["It is mine.", "It is yours.", "It is his."]),
            ask("Whose bike is it?", "של מי האופניים?", ["It is his.", "It is ours.", "It is mine."]),
            ask("The house is ___.", "של מי הבית?", ["ours", "theirs", "yours"]),
          ],
        ],
        [
          [
            "This pen is {mine|העט *שלי*}, and that pen is {yours|העט *שלך*}.",
            "Your pen is blue.",
            "The red ball is {his|הכדור *שלו*}, and the green ball is {mine|הכדור *שלי*}.",
            "Our ball is blue. The blue ball is {ours|הכדור *שלנו*}.",
            "Their car is big. The big car is {theirs|המכונית *שלהם*}.",
          ],
          [
            ask("The red ball is ___.", "של מי הכדור האדום?", ["his", "ours", "mine"]),
            ask("Whose car is big?", "של מי המכונית הגדולה?", ["theirs", "mine", "his"]),
            ask("This pen is ___.", "של מי העט הזה?", ["mine", "yours", "theirs"]),
          ],
        ],
        [
          [
            "Is this hat {yours|הכובע *שלך*}? No, it is {his|הכובע *שלו*}.",
            "Your cat is white, and {mine|החתול *שלי*} is black.",
            "We are in our garden.",
            "The garden is {ours|הגינה *שלנו*}. Is the ball {yours|הכדור *שלך*}?",
            "Their trees are tall. The trees are {theirs|העצים *שלהם*}.",
          ],
          [
            ask("Whose hat is it?", "של מי הכובע?", ["It is his.", "It is mine.", "It is ours."]),
            ask("The black cat is ___.", "של מי החתול השחור?", ["mine", "his", "theirs"]),
            ask("The trees are ___.", "של מי העצים?", ["theirs", "ours", "yours"]),
          ],
        ],
      ],
    },
    "have-has-1": {
      find: "המילים have ו־has",
      words: ["have", "has", "don't have", "doesn't have", "do you have", "does he have"],
      // The lesson asks "Do you have…?" and answers "Yes, I do."
      allow: ["negation-1"],
      texts: [
        [
          [
            "I {have|*יש לי* כלב} a dog, and Tom {has|*יש לתום* כדור} a ball.",
            "The dog is happy.",
            "We {have|*יש לנו* בית} a big house, and it {has|*יש לו* – לבית} a garden.",
            "Look! The dog {has|*יש לכלב* עצם} a bone.",
            "My friends are here. They {have|*יש להם* חתולים} two cats.",
          ],
          [
            ask("Tom has a ___.", "מה יש לתום?", ["ball", "dog", "house"]),
            ask("The dog has a ___.", "מה יש לכלב?", ["bone", "ball", "cat"]),
            ask("They have two ___.", "מה יש להם?", ["cats", "dogs", "balls"]),
          ],
        ],
        [
          [
            "Ben {has|*יש לבן* אופניים} a bike, and I {don't have|*אין לי* אופניים} a bike.",
            "Ben's bike is red.",
            "Look, Dan {has|*יש לדן* אח} a brother!",
            "His brother is ten, and he {doesn't have|*אין לו* חיית מחמד} a pet.",
            "We {have|*יש לנו* מחשב} a computer, and Dan {has|*יש לדן* כדור} a ball.",
          ],
          [
            ask("Does Ben have a bike?", "האם יש לבן אופניים?", ["Yes, he does.", "No, he doesn't.", "Yes, I do."]),
            ask("Does Dan have a pet?", "האם יש לדן חיית מחמד?", ["No, he doesn't.", "Yes, he does.", "Yes, I do."]),
            ask("Dan has a ___.", "מה יש לדן?", ["brother", "pet", "bike"]),
          ],
        ],
        [
          [
            "{Do you have|*יש לך*? (שאלה)} a pet? Yes, I {have|*יש לי* חתול} a cat.",
            "My cat is black.",
            "It {has|*יש לו* – לחתול} a long tail.",
            "My friends {have|*יש לחברים* כלב} a dog. {Do you have|*יש לך*? (שאלה)} a dog?",
            "The dog {has|*יש לכלב* כדור} a ball. The ball is red.",
          ],
          [
            ask("The cat has a long ___.", "מה יש לחתול?", ["tail", "ball", "bed"]),
            ask("My friends have a ___.", "מה יש לחברים?", ["dog", "cat", "bike"]),
            ask("The ball is ___.", "באיזה צבע הכדור?", ["red", "blue", "green"]),
          ],
        ],
      ],
    },
    "there-is-1": {
      find: "There is ו־There are",
      words: ["there is", "there are", "there isn't", "there aren't", "is there", "are there", "there's"],
      texts: [
        [
          [
            "This is our garden. {There is|*יש* חתול} a cat in the garden.",
            "{There are|*יש* עצים} two trees, and {there is|*יש* כדור} a ball under the tree.",
            "It is a red ball.",
            "Look! {There are|*יש* כלבים} three dogs, and {there's|*יש* – there is} a bird.",
            "They are happy. {There isn't|*אין* מכונית} a car here.",
          ],
          [
            ask("Is there a cat in the garden?", "האם יש חתול בגינה?", ["Yes, there is.", "No, there isn't.", "Yes, there are."]),
            ask("How many dogs are there?", "כמה כלבים יש?", ["three", "two", "one"]),
            ask("Is there a car?", "האם יש מכונית?", ["No, there isn't.", "Yes, there is.", "Yes, there are."]),
          ],
        ],
        [
          [
            "This is my class. {There is|*יש* לוח} a board, and {there are|*יש* כיסאות} twenty chairs.",
            "The clock is big.",
            "{There is|*יש* שעון} a clock on the wall.",
            "{There are|*יש* ספרים} books on the table. {Are there|*האם יש*} pens?",
            "It is a nice class. {There aren't|*אין* חתולים} cats in the class.",
          ],
          [
            ask("How many chairs are there?", "כמה כיסאות יש?", ["twenty", "ten", "two"]),
            ask("There is a clock on the ___.", "איפה השעון?", ["wall", "table", "board"]),
            ask("Are there cats in the class?", "האם יש חתולים בכיתה?", ["No, there aren't.", "Yes, there are.", "Yes, there is."]),
          ],
        ],
        [
          [
            "This is my room. {There is|*יש* מיטה} a bed in my room.",
            "In my room {there are|*יש* מנורות} two lamps.",
            "{Is there|*האם יש*} a TV? No, {there isn't|*אין* טלוויזיה}.",
            "My room is small.",
            "Look! {There are|*יש* צעצועים} five toys, and {there's|*יש* – there is} a ball.",
          ],
          [
            ask("How many lamps are there?", "כמה מנורות יש?", ["two", "five", "one"]),
            ask("Is there a TV?", "האם יש טלוויזיה?", ["No, there isn't.", "Yes, there is.", "Yes, there are."]),
            ask("There are five ___.", "ממה יש חמישה?", ["toys", "lamps", "beds"]),
          ],
        ],
      ],
    },
    "prepositions-1": {
      find: "מילות היחס",
      words: ["in", "on", "under", "next to", "between", "behind", "in front of", "at"],
      texts: [
        [
          [
            "The cat is {on|*על* המיטה} the bed, and the dog is {under|*מתחת* למיטה} the bed.",
            "The cat is black.",
            "The ball is {in|*בתוך* הקופסה} the box.",
            "The box is {next to|*ליד* הדלת} the door, and the bag is {behind|*מאחורי* הדלת} the door.",
            "Dad is {at|*ב*בית} home.",
          ],
          [
            ask("Where is the dog?", "איפה הכלב?", ["under the bed", "on the bed", "in the box"]),
            ask("Where is the ball?", "איפה הכדור?", ["in the box", "on the bed", "behind the door"]),
            ask("What is on the bed?", "מה על המיטה?", ["the cat", "the dog", "the ball"]),
          ],
        ],
        [
          [
            "Tom is {in|*ב*כיתה} the class. His bag is {on|*על* הכיסא} the chair.",
            "Ben is {between|*בין* תום לדן} Tom and Dan.",
            "The class is big.",
            "The teacher is {in front of|*מול* הלוח} the board.",
            "The book is {under|*מתחת* לכיסא} the chair, and the pen is {next to|*ליד* הספר} the book.",
          ],
          [
            ask("Where is Tom?", "איפה תום?", ["in the class", "in the box", "on the chair"]),
            ask("Where is the bag?", "איפה התיק?", ["on the chair", "under the chair", "in the box"]),
            ask("Where is the book?", "איפה הספר?", ["under the chair", "on the chair", "in the bag"]),
          ],
        ],
        [
          [
            "The dog is {behind|*מאחורי* העץ} the tree, and the ball is {under|*מתחת* לעץ} the tree.",
            "The tree is tall.",
            "The cat is {on|*על* המכונית} the car.",
            "The bike is {next to|*ליד* המכונית} the car.",
            "Grandpa is {in|*ב*בית} the house, and Dad is {at|*ב*עבודה} work.",
          ],
          [
            ask("Where is the ball?", "איפה הכדור?", ["under the tree", "on the car", "in the house"]),
            ask("Where is the cat?", "איפה החתול?", ["on the car", "under the car", "behind the tree"]),
            ask("Where is Grandpa?", "איפה סבא?", ["in the house", "in the car", "under the tree"]),
          ],
        ],
      ],
    },

    /* ── Stage 4: what I do ── */
    "verbs-1": {
      find: "הפעלים",
      words: ["play", "plays", "eat", "eats", "read", "reads", "run", "runs", "drink", "drinks", "go", "goes", "sleep", "sleeps", "watch", "watches", "wash", "washes", "fly", "flies"],
      texts: [
        [
          [
            "I {play|אני *משחק* כדורגל} football, and Tom {eats|תום *אוכל* תפוח} an apple.",
            "Wow, a big park!",
            "In the park, the dog {runs|הכלב *רץ*} fast.",
            "We {read|אנחנו *קוראים* ספרים} books and {watch|אנחנו *צופים* בטלוויזיה} TV.",
            "Hot day! They {drink|הם *שותים* מים} water.",
          ],
          [
            ask("Tom eats an ___.", "מה תום אוכל?", ["apple", "egg", "orange"]),
            ask("The dog ___ in the park.", "מה הכלב עושה בפארק?", ["runs", "run", "reads"]),
            ask("They drink ___.", "מה הם שותים?", ["water", "milk", "juice"]),
          ],
        ],
        [
          [
            "Every day Ben {goes|בן *הולך* לבית הספר} to school.",
            "At night he {sleeps|הוא *ישן*}, and I {watch|אני *צופה* בטלוויזיה} TV.",
            "A big red car!",
            "Dad {washes|אבא *שוטף* את המכונית} the car, and the dog {runs|הכלב *רץ*} to him.",
            "Look up! The bird {flies|הציפור *עפה*} high.",
          ],
          [
            ask("Ben goes to ___.", "לאן בן הולך?", ["school", "the park", "the sea"]),
            ask("Dad washes the ___.", "מה אבא שוטף?", ["car", "dog", "door"]),
            ask("The bird ___ high.", "מה הציפור עושה?", ["flies", "fly", "runs"]),
          ],
        ],
        [
          [
            "We {eat|אנחנו *אוכלים* ארוחת צהריים} lunch at home.",
            "After lunch, Dan {plays|דן *משחק*} with a ball.",
            "The cat {sleeps|החתול *ישן*} on the bed, and I {drink|אני *שותה* חלב} milk.",
            "Good night, cat!",
            "My friends {run|החברים שלי *רצים*} fast, and they {go|הם *הולכים* לפארק} to the park.",
          ],
          [
            ask("The cat sleeps on the ___.", "איפה החתול ישן?", ["bed", "table", "car"]),
            ask("I drink ___.", "מה אני שותה?", ["milk", "water", "juice"]),
            ask("Dan ___ with a ball.", "מה דן עושה עם כדור?", ["plays", "play", "eats"]),
          ],
        ],
      ],
    },
    "verbs-3": {
      lesson: "verbs-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים enjoy, finish, stop, want to, need to",
      words: ["enjoy", "enjoys", "finish", "finishes", "stop", "stops", "want to", "wants to", "need to", "needs to"],
      texts: [
        [
          [
            "I {enjoy|אני *נהנה* לשחות} swimming in the sea.",
            "Tom wants a ball. He {wants to|הוא *רוצה* לשחק} play football.",
            "It is late. He {needs to|הוא *צריך* לישון} sleep, and we {finish|אנחנו *מסיימים* לאכול} eating.",
            "I need a big bed!",
            "The dog {stops|הכלב *מפסיק* לרוץ} running, and it {stops|הוא *מפסיק* לנבוח} barking.",
          ],
          [
            ask("Tom wants to play ___.", "מה תום רוצה לשחק?", ["football", "chess", "tennis"]),
            ask("I enjoy ___.", "ממה אני נהנה?", ["swimming", "running", "reading"]),
            ask("He needs to ___.", "מה הוא צריך?", ["sleep", "eat", "run"]),
          ],
        ],
        [
          [
            "Ben {enjoys|בן *נהנה* לקרוא} reading books.",
            "I am tired. I {want to|אני *רוצה* ללכת} go home.",
            "I want a cake!",
            "We {need to|אנחנו *צריכים* ללמוד} study, and Dan {finishes|דן *מסיים* לכתוב} writing.",
            "The baby {stops|התינוק *מפסיק* לבכות} crying and {enjoys|הוא *נהנה* לשחק} playing.",
          ],
          [
            ask("Ben enjoys ___.", "ממה בן נהנה?", ["reading", "swimming", "eating"]),
            ask("I want to go ___.", "לאן אני רוצה ללכת?", ["home", "to school", "to the park"]),
            ask("We need to ___.", "מה אנחנו צריכים לעשות?", ["study", "sleep", "play"]),
          ],
        ],
        [
          [
            "My dog {enjoys|הכלב שלי *נהנה* לרוץ} running in the park.",
            "He {wants to|הוא *רוצה* לאכול} eat, and I {need to|אני *צריך* לשתות} drink water.",
            "I need a cup.",
            "They {stop|הם *מפסיקים* לדבר} talking.",
            "We {enjoy|אנחנו *נהנים* לשיר} singing, and we {finish|אנחנו *מסיימים* את השיר} the song.",
          ],
          [
            ask("My dog enjoys ___.", "ממה הכלב נהנה?", ["running", "singing", "reading"]),
            ask("I need to drink ___.", "מה אני צריך לשתות?", ["water", "milk", "juice"]),
            ask("We enjoy ___.", "ממה אנחנו נהנים?", ["singing", "talking", "eating"]),
          ],
        ],
      ],
    },
    "object-pronouns-1": {
      find: "המילים me, him, us, them, it",
      words: ["me", "him", "us", "them", "it"],
      texts: [
        [
          [
            "Dan helps {me|דן עוזר *לי*}, and I help {him|אני עוזר *לו*}.",
            "We are friends.",
            "Dad calls {us|אבא קורא *לנו*}, and we run to {him|רצים *אליו*}.",
            "The dogs are in the park. We see {them|אנחנו רואים *אותם*}.",
            "I have a new ball. I like {it|אני אוהב *אותו*}.",
          ],
          [
            ask("___ helps me.", "מי עוזר לי?", ["Dan", "Dad", "Ben"]),
            ask("Dad calls ___.", "למי אבא קורא?", ["us", "we", "our"]),
            ask("We see ___.", "את מי אנחנו רואים?", ["them", "they", "their"]),
          ],
        ],
        [
          [
            "Come with {me|בוא *איתי*} and see {it|לראות *אותו*}!",
            "Tom is here. Ben plays with {him|בן משחק *איתו*}.",
            "They are my friends. I talk to {them|אני מדבר *איתם*} every day.",
            "He is happy.",
            "This cake is for {us|העוגה *בשבילנו*}, and the ball is for {him|הכדור *בשבילו*}.",
          ],
          [
            ask("Ben plays with ___.", "עם מי בן משחק?", ["him", "he", "his"]),
            ask("I talk to ___.", "עם מי אני מדבר?", ["them", "they", "their"]),
            ask("The ball is for ___.", "בשביל מי הכדור?", ["him", "he", "his"]),
          ],
        ],
        [
          [
            "Grandpa loves {us|סבא אוהב *אותנו*}, and we visit {him|אנחנו מבקרים *אותו*}.",
            "He is very nice.",
            "He gives {me|הוא נותן *לי*} a book.",
            "At night I read {it|אני קורא *אותו*} in bed.",
            "My friends come with {me|באים *איתי*}, and Grandpa gives {them|נותן *להם*} cake.",
          ],
          [
            ask("Grandpa loves ___.", "את מי סבא אוהב?", ["us", "we", "our"]),
            ask("He gives me a ___.", "מה הוא נותן לי?", ["book", "ball", "pen"]),
            ask("I read it at ___.", "מתי אני קורא?", ["night", "school", "home"]),
          ],
        ],
      ],
    },
    "object-pronouns-3": {
      lesson: "object-pronouns-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים myself, himself, ourselves",
      words: ["myself", "yourself", "himself", "itself", "ourselves", "themselves"],
      texts: [
        [
          [
            "In the mirror I see {myself|אני רואה *את עצמי*}, and Dad sees me.",
            "Dan makes {himself|דן מכין *לעצמו*} a sandwich.",
            "We help {ourselves|אנחנו עוזרים *לעצמנו*}, and they build it by {themselves|הם בונים *בעצמם*}.",
            "The cat is small.",
            "The cat washes {itself|החתול רוחץ *את עצמו*}, and you wash {yourself|אתה רוחץ *את עצמך*}.",
          ],
          [
            ask("I see myself in the ___.", "איפה אני רואה את עצמי?", ["mirror", "window", "water"]),
            ask("Dan makes himself a ___.", "מה דן מכין לעצמו?", ["sandwich", "cake", "pizza"]),
            ask("The cat washes ___.", "את מי החתול רוחץ?", ["itself", "himself", "myself"]),
          ],
        ],
        [
          [
            "I clean my room by {myself|אני מנקה *לבד* – בעצמי}.",
            "Ben cooks for {himself|בן מבשל *לעצמו*}, and we play by {ourselves|אנחנו משחקים *לבד* – בעצמנו}.",
            "Dad helps us.",
            "You draw {yourself|אתה מצייר *את עצמך*} in the picture.",
            "They make {themselves|הם מכינים *לעצמם*} lunch, and the dog eats by {itself|הכלב אוכל *לבד* – בעצמו}.",
          ],
          [
            ask("Ben cooks for ___.", "בשביל מי בן מבשל?", ["himself", "myself", "ourselves"]),
            ask("They make themselves ___.", "מה הם מכינים לעצמם?", ["lunch", "a cake", "tea"]),
            ask("I clean my ___ by myself.", "מה אני מנקה לבד?", ["room", "car", "bag"]),
          ],
        ],
        [
          [
            "Tom looks at {himself|תום מסתכל *על עצמו*}, and I make {myself|אני מכין *לעצמי*} tea.",
            "The water is cold.",
            "The dog sees {itself|הכלב רואה *את עצמו*} in the water.",
            "At the park we enjoy {ourselves|אנחנו *נהנים* – את עצמנו}.",
            "They paint it by {themselves|הם צובעים *בעצמם*}, and you paint by {yourself|אתה צובע *בעצמך*}.",
          ],
          [
            ask("I make myself ___.", "מה אני מכין לעצמי?", ["tea", "milk", "lunch"]),
            ask("The dog sees itself in the ___.", "איפה הכלב רואה את עצמו?", ["water", "mirror", "park"]),
            ask("We enjoy ourselves at the ___.", "איפה אנחנו נהנים?", ["park", "school", "sea"]),
          ],
        ],
      ],
    },
    "negation-1": {
      find: "המילים don't, doesn't, Do, Does",
      words: ["don't", "doesn't", "do", "does"],
      texts: [
        [
          [
            "I {don't|אני *לא* אוהב} like fish, and Tom {doesn't|תום *לא* שוחה} swim.",
            "I am not hungry.",
            "We {don't|אנחנו *לא* משחקים} play here. {Do|*האם* (שאלה)} you play here?",
            "The cat {doesn't|החתול *לא* אוכל} eat bread. It eats fish.",
            "Dan, {do|*האם* (שאלה)} you like pizza?",
          ],
          [
            ask("Does Tom swim?", "האם תום שוחה?", ["No, he doesn't.", "Yes, he does.", "Yes, I do."]),
            ask("Does the cat eat bread?", "האם החתול אוכל לחם?", ["No, it doesn't.", "Yes, it does.", "No, I don't."]),
            ask("I don't like ___.", "מה אני לא אוהב?", ["fish", "pizza", "bread"]),
          ],
        ],
        [
          [
            "Dan {doesn't|דן *לא* אוהב} like milk, and he {doesn't|הוא *לא* שותה} drink tea.",
            "The tea is not hot.",
            "My dogs {don't|הכלבים שלי *לא* רצים} run fast, and my cat {doesn't|החתול שלי *לא* רץ} run at all.",
            "{Does|*האם* (שאלה)} Dan like juice?",
            "Yes, he {does|כן, *הוא אוהב*}. He likes juice a lot.",
          ],
          [
            ask("Does Dan like milk?", "האם דן אוהב חלב?", ["No, he doesn't.", "Yes, he does.", "Yes, I do."]),
            ask("Does Dan like juice?", "האם דן אוהב מיץ?", ["Yes, he does.", "No, he doesn't.", "No, I don't."]),
            ask("He doesn't drink ___.", "מה הוא לא שותה?", ["tea", "juice", "water"]),
          ],
        ],
        [
          [
            "{Do|*האם* (שאלה)} you play football? No, I {don't|*לא*, אני לא משחק}.",
            "I {don't|אני *לא* רץ} run fast.",
            "My brother {doesn't|אחי *לא* קורא} read books.",
            "He is not tired.",
            "{Does|*האם* (שאלה)} he like games? Yes, he {does|כן, *הוא אוהב*}.",
          ],
          [
            ask("Do you play football?", "האם אתה משחק כדורגל?", ["No, I don't.", "Yes, I do.", "Yes, he does."]),
            ask("My brother doesn't read ___.", "מה אחי לא קורא?", ["books", "games", "football"]),
            ask("I don't run ___.", "איך אני לא רץ?", ["fast", "slow", "home"]),
          ],
        ],
      ],
    },
    "imperatives-1": {
      find: "המילים שאומרות מה לעשות",
      words: ["sit down", "stand up", "open", "close", "listen", "don't", "let's", "wash", "come", "look"],
      texts: [
        [
          [
            "Good morning, children! {Sit down|*שבו*}, please.",
            "{Open|*פתחו* את הספר} your book and {listen|*הקשיבו*} to the teacher.",
            "Tom is fast.",
            "Tom, {don't|*אל* תרוץ} run in the class!",
            "Now {let's|*בואו* נקרא} read a story. {Look|*הסתכלו*} at the picture!",
          ],
          [
            ask("___ your book.", "מה עושים עם הספר?", ["Open", "Close", "Sit"]),
            ask("Don't run in the ___.", "איפה אסור לרוץ?", ["class", "park", "garden"]),
            ask("Let's read a ___.", "מה נקרא?", ["story", "song", "game"]),
          ],
        ],
        [
          [
            "Tom, {stand up|*קום*} and {close|*סגור* את הדלת} the door, please.",
            "It is cold in the room.",
            "Ben eats in bed. Ben, {don't|*אל* תאכל} eat in bed!",
            "Your hands are dirty. {Wash|*רחץ* את הידיים} your hands.",
            "It is a nice day. {Let's|*בואו* נלך} go to the park! {Come|*בוא*}, Ben!",
          ],
          [
            ask("___ the door.", "מה עושים עם הדלת?", ["Close", "Open", "Sit"]),
            ask("Don't eat in ___.", "איפה אסור לאכול?", ["bed", "class", "school"]),
            ask("Wash your ___.", "מה רוחצים?", ["hands", "book", "door"]),
          ],
        ],
        [
          [
            "Ben, {come|*בוא*} with me! {Look|*תסתכל* על הציפור} at the bird.",
            "The bird is small and blue.",
            "The dog is angry. {Don't|*אל* תיגע} touch the dog!",
            "Here is a ball. {Let's|*בואו* נשחק} play football.",
            "After the game, {let's|*בואו* נשיר} sing a song. {Listen|*הקשב*}!",
          ],
          [
            ask("Look at the ___.", "על מה מסתכלים?", ["bird", "dog", "ball"]),
            ask("Don't touch the ___.", "במה לא נוגעים?", ["dog", "bird", "ball"]),
            ask("Let's play ___.", "במה נשחק?", ["football", "chess", "tennis"]),
          ],
        ],
      ],
    },
    "questions-1": {
      find: "מילות השאלה",
      words: ["what", "who", "where", "when", "why", "how", "how many", "how old"],
      texts: [
        [
          [
            "{What|*מה* זה?} is this? It is a ball.",
            "{Who|*מי* הוא?} is he, and {where|*איפה* הוא?} is he?",
            "He is Tom. He is at school.",
            "Tom, {when|*מתי* אתה ישן?} do you sleep? At night.",
            "Tom, {how|*מה* שלומך?} are you? {How many|*כמה* כדורים?} balls do you have?",
          ],
          [
            ask("What is it?", "מה זה?", ["a ball", "a book", "a dog"]),
            ask("Where is Tom?", "איפה תום?", ["at school", "at home", "in the park"]),
            ask("When do you sleep?", "מתי אתה ישן?", ["at night", "at school", "in the park"]),
          ],
        ],
        [
          [
            "Hi! {What|*מה* השם שלך?} is your name, and {how old|*בן כמה* אתה?} are you?",
            "My name is Dan. I am ten.",
            "Dan, {where|*איפה* אתה גר?} do you live? In Haifa.",
            "{Who|*מי* החבר שלך?} is your friend? Ben.",
            "{How many|*כמה* חתולים?} cats do you have? Two. {What|*מה* השמות שלהם?} are their names?",
          ],
          [
            ask("Where does Dan live?", "איפה דן גר?", ["in Haifa", "in Eilat", "at school"]),
            ask("How many cats does Dan have?", "כמה חתולים יש לדן?", ["two", "three", "ten"]),
            ask("How old is Dan?", "בן כמה דן?", ["ten", "two", "nine"]),
          ],
        ],
        [
          [
            "{Why|*למה* בן עצוב?} is Ben sad? He is sick.",
            "{Where|*איפה* התיק שלי?} is my bag, and {what|*מה* יש בו?} is in it?",
            "It is on the chair. A book is in it.",
            "{When|*מתי* אוכלים?} do we eat lunch? At twelve. {How|*איך* האוכל?} is the food? Good!",
            "Knock, knock! {Who|*מי* בדלת?} is at the door? It is Grandpa!",
          ],
          [
            ask("Why is Ben sad?", "למה בן עצוב?", ["He is sick.", "He is hungry.", "He is tired."]),
            ask("Where is the bag?", "איפה התיק?", ["on the chair", "on the bed", "in the box"]),
            ask("Who is at the door?", "מי בדלת?", ["Grandpa", "Dad", "Ben"]),
          ],
        ],
      ],
    },
    "frequency": {
      find: "המילים always, usually, often, sometimes, never",
      words: ["always", "usually", "often", "sometimes", "never", "how often"],
      texts: [
        [
          [
            "I {always|אני *תמיד* אוכל} eat breakfast at home.",
            "Tom {usually|תום *בדרך כלל* הולך} walks to school, and he {sometimes|הוא *לפעמים* רץ} runs.",
            "On Friday he plays chess.",
            "We {often|אנחנו *הרבה פעמים* קוראים} read books, and I {always|אני *תמיד* קורא} read at night.",
            "Coffee? No! I {never|אני *אף פעם לא* שותה} drink coffee.",
          ],
          [
            ask("I always eat ___.", "מה אני תמיד אוכל?", ["breakfast", "pizza", "cake"]),
            ask("Tom usually ___ to school.", "איך תום הולך לבית הספר?", ["walks", "runs", "swims"]),
            ask("How often do I drink coffee?", "כמה פעמים אני שותה קפה?", ["never", "always", "sometimes"]),
          ],
        ],
        [
          [
            "My dog is {always|הכלב שלי *תמיד* שמח} happy.",
            "Dan {never|דן *אף פעם לא* ישן} sleeps late, and I {usually|אני *בדרך כלל* קורא} read at night.",
            "It is hot in summer.",
            "In summer we {sometimes|אנחנו *לפעמים* שוחים} swim in the sea.",
            "Ben {often|בן *הרבה פעמים* עוזר} helps Dad, and Dad {always|אבא *תמיד* אומר} says thank you.",
          ],
          [
            ask("My dog is always ___.", "איך הכלב שלי תמיד?", ["happy", "sad", "hungry"]),
            ask("We sometimes swim in the ___.", "איפה אנחנו שוחים לפעמים?", ["sea", "park", "class"]),
            ask("___ often helps Dad.", "מי עוזר לאבא הרבה פעמים?", ["Ben", "Dan", "Tom"]),
          ],
        ],
        [
          [
            "I {always|אני *תמיד* מצחצח} brush my teeth, and Tom {never|תום *אף פעם לא* אוכל} eats meat.",
            "After school, we {usually|אנחנו *בדרך כלל* משחקים} play in the park.",
            "My cat is black and white.",
            "It {often|הוא *הרבה פעמים* ישן} sleeps on my bed.",
            "{How often|*כמה פעמים*} do you cook? I {sometimes|אני *לפעמים* מבשל} cook with Grandpa.",
          ],
          [
            ask("Tom never eats ___.", "מה תום אף פעם לא אוכל?", ["meat", "bread", "fish"]),
            ask("We usually play in the ___.", "איפה אנחנו בדרך כלל משחקים?", ["park", "class", "sea"]),
            ask("I sometimes cook with ___.", "עם מי אני לפעמים מבשל?", ["Grandpa", "Dad", "Tom"]),
          ],
        ],
      ],
    },
    "calendar-1": {
      find: "הימים, החודשים והעונות",
      words: ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december", "winter", "spring", "summer", "autumn"],
      texts: [
        [
          [
            "Today is {Sunday|היום *יום ראשון*}, and tomorrow is {Monday|מחר *יום שני*}.",
            "I play football every week.",
            "Dan swims on {Tuesday|*ביום שלישי*}.",
            "On {Friday|*ביום שישי*} we eat challah.",
            "We rest on {Saturday|*בשבת*}, and on {Sunday|*ביום ראשון*} we go to school.",
          ],
          [
            ask("What day is it today?", "איזה יום היום?", ["Sunday", "Monday", "Friday"]),
            ask("When do we rest?", "מתי אנחנו נחים?", ["on Saturday", "on Sunday", "on Tuesday"]),
            ask("Dan swims on ___.", "מתי דן שוחה?", ["Tuesday", "Monday", "Friday"]),
          ],
        ],
        [
          [
            "My birthday is in {May|*במאי*}.",
            "It is cold in {January|*בינואר*} and hot in {July|*ביולי*}.",
            "I like the holidays.",
            "School starts in {September|*בספטמבר*}.",
            "In {December|*בדצמבר*} we light candles, and in {April|*באפריל*} we eat matzah.",
          ],
          [
            ask("When is my birthday?", "מתי יום ההולדת שלי?", ["in May", "in July", "in January"]),
            ask("It is hot in ___.", "מתי חם?", ["July", "January", "December"]),
            ask("When does school start?", "מתי מתחיל בית הספר?", ["in September", "in May", "in December"]),
          ],
        ],
        [
          [
            "It rains in {winter|*בחורף*}.",
            "In {spring|*באביב*} flowers grow, and in {summer|*בקיץ*} we swim.",
            "The sea is blue and warm.",
            "Leaves fall in {autumn|*בסתיו*}.",
            "I love {summer|אני אוהב את *הקיץ*}, and Dan loves {winter|דן אוהב את *החורף*}.",
          ],
          [
            ask("When do we swim?", "מתי אנחנו שוחים?", ["in summer", "in winter", "in autumn"]),
            ask("It rains in ___.", "מתי יורד גשם?", ["winter", "summer", "spring"]),
            ask("Flowers grow in ___.", "מתי פרחים גדלים?", ["spring", "autumn", "winter"]),
          ],
        ],
      ],
    },
    "ordinals-1": {
      find: "המספרים הסודרים",
      words: ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"],
      texts: [
        [
          [
            "Five boys run in a race.",
            "Dan is the {first|דן *הראשון*}, and Tom is the {second|תום *השני*}.",
            "Ben is the {third|בן *השלישי*}, and Adam is the {fourth|אדם *הרביעי*}.",
            "Adam has two dogs.",
            "I am the {fifth|אני *החמישי*}. It is my {first|המרוץ *הראשון*} race!",
          ],
          [
            ask("Who is first?", "מי ראשון?", ["Dan", "Tom", "Ben"]),
            ask("Ben is the ___.", "במקום כמה בן?", ["third", "second", "fifth"]),
            ask("I am the ___.", "במקום כמה אני?", ["fifth", "fourth", "first"]),
          ],
        ],
        [
          [
            "I am ten, and I am in the {fifth|כיתה *ה׳* (החמישית)} grade.",
            "We live on the {third|הקומה *השלישית*} floor, behind the {second|הדלת *השנייה*} door.",
            "Our school has six classes.",
            "The {first|השיעור *הראשון*} lesson is English, and the {second|השיעור *השני*} lesson is math.",
            "Today is my {tenth|יום ההולדת *העשירי*} birthday!",
          ],
          [
            ask("I am in the ___ grade.", "באיזו כיתה אני?", ["fifth", "third", "tenth"]),
            ask("We live on the ___ floor.", "באיזו קומה אנחנו גרים?", ["third", "second", "first"]),
            ask("The first lesson is ___.", "מה השיעור הראשון?", ["English", "math", "art"]),
          ],
        ],
        [
          [
            "The {first|היום *הראשון*} day is Sunday, and the {second|היום *השני*} day is Monday.",
            "There are seven days in a week.",
            "Ben is in the {sixth|כיתה *ו׳* (השישית)} grade.",
            "Tom lives on the {ninth|הקומה *התשיעית*} floor, and Dan lives on the {fourth|הקומה *הרביעית*} floor.",
            "Our house is the {third|הבית *השלישי*} house.",
          ],
          [
            ask("The second day is ___.", "מה היום השני?", ["Monday", "Sunday", "Friday"]),
            ask("Ben is in the ___ grade.", "באיזו כיתה בן?", ["sixth", "ninth", "third"]),
            ask("Tom lives on the ___ floor.", "באיזו קומה תום גר?", ["ninth", "sixth", "first"]),
          ],
        ],
      ],
    },
    "telling-time": {
      find: "השעות",
      words: ["o'clock", "half past", "quarter past", "quarter to", "what time is it", "seven o'clock", "half past seven", "eight o'clock", "ten o'clock", "one o'clock", "four o'clock", "quarter past four", "half past five", "quarter to nine", "six o'clock", "quarter past six", "quarter to eight", "half past eight"],
      texts: [
        [
          [
            "I am seven, and I wake up at {seven o'clock|*שבע* בדיוק}.",
            "I eat breakfast at {half past seven|*שבע וחצי*}.",
            "I have two eggs and one apple.",
            "School starts at {eight o'clock|*שמונה* בדיוק}, and we play at {ten o'clock|*עשר* בדיוק}.",
            "At {one o'clock|*אחת* בדיוק} I go home, and at {quarter past four|*ארבע ורבע*} I play football.",
          ],
          [
            ask("When do I wake up?", "מתי אני מתעורר?", ["at seven o'clock", "at eight o'clock", "at ten o'clock"]),
            ask("School starts at ___.", "מתי מתחיל בית הספר?", ["eight o'clock", "seven o'clock", "one o'clock"]),
            ask("When do I eat breakfast?", "מתי אני אוכל ארוחת בוקר?", ["at half past seven", "at seven o'clock", "at ten o'clock"]),
          ],
        ],
        [
          [
            "{What time is it|*מה השעה*}? It is {four o'clock|*ארבע* בדיוק}.",
            "Dan has four books.",
            "He eats at {quarter past four|*ארבע ורבע*}.",
            "At {half past five|*חמש וחצי*} he reads one book.",
            "He sleeps at {quarter to nine|*רבע לתשע*}, and Dad sleeps at {ten o'clock|*עשר* בדיוק}.",
          ],
          [
            ask("What time is it?", "מה השעה?", ["four o'clock", "five o'clock", "nine o'clock"]),
            ask("When does Dan read?", "מתי דן קורא?", ["at half past five", "at quarter past four", "at quarter to nine"]),
            ask("When does Dan sleep?", "מתי דן ישן?", ["at quarter to nine", "at half past five", "at four o'clock"]),
          ],
        ],
        [
          [
            "{What time is it|*מה השעה*}? It is {six o'clock|*שש* בדיוק}.",
            "Dad cooks at {quarter past six|*שש ורבע*}.",
            "We are six at the table.",
            "We eat at {seven o'clock|*שבע* בדיוק}, and Ben reads at {quarter to eight|*רבע לשמונה*}.",
            "At {half past eight|*שמונה וחצי*} I sleep.",
          ],
          [
            ask("When does Dad cook?", "מתי אבא מבשל?", ["at quarter past six", "at six o'clock", "at seven o'clock"]),
            ask("We eat at ___.", "מתי אנחנו אוכלים?", ["seven o'clock", "six o'clock", "eight o'clock"]),
            ask("When do I sleep?", "מתי אני ישן?", ["at half past eight", "at quarter to eight", "at seven o'clock"]),
          ],
        ],
      ],
    },
    "time-prepositions-1": {
      find: "המילים at, on, in",
      words: ["at", "on", "in"],
      texts: [
        [
          [
            "I wake up {at|*ב*שבע} seven, and we go to school {on|*ב*יום ראשון} Sunday.",
            "My birthday is {in|*ב*מאי} May.",
            "I love my birthday!",
            "{In|*ב*קיץ} summer we swim.",
            "I sleep {at|*ב*לילה} night, and I read {in|*ב*ערב} the evening.",
          ],
          [
            ask("When do I wake up?", "מתי אני מתעורר?", ["at seven", "on Sunday", "in May"]),
            ask("When is my birthday?", "מתי יום ההולדת שלי?", ["in May", "in summer", "at night"]),
            ask("When do we swim?", "מתי אנחנו שוחים?", ["in summer", "at seven", "on Sunday"]),
          ],
        ],
        [
          [
            "{In|*ב*בוקר} the morning I eat breakfast.",
            "We play football {on|*ב*יום שני} Monday, and Dan reads {in|*ב*ערב} the evening.",
            "Dan likes books.",
            "It snows {in|*ב*חורף} winter.",
            "We rest {on|*ב*שבת} Saturday, and we go to bed {at|*ב*תשע} nine.",
          ],
          [
            ask("When do I eat breakfast?", "מתי אני אוכל ארוחת בוקר?", ["in the morning", "in the evening", "at night"]),
            ask("When do we play football?", "מתי אנחנו משחקים כדורגל?", ["on Monday", "on Saturday", "in winter"]),
            ask("Dan reads in the ___.", "מתי דן קורא?", ["evening", "morning", "winter"]),
          ],
        ],
        [
          [
            "School starts {at|*ב*שמונה} eight, and we eat lunch {at|*ב*אחת} one.",
            "Ben visits Grandpa {on|*ב*יום שישי} Friday.",
            "Grandpa makes a cake for him.",
            "We light candles {in|*ב*דצמבר} December.",
            "Flowers grow {in|*ב*אביב} spring, and birds sing {in|*ב*בוקר} the morning.",
          ],
          [
            ask("When does school start?", "מתי מתחיל בית הספר?", ["at eight", "at one", "on Friday"]),
            ask("Ben visits Grandpa on ___.", "מתי בן מבקר את סבא?", ["Friday", "Sunday", "Monday"]),
            ask("When do flowers grow?", "מתי פרחים גדלים?", ["in spring", "in December", "at eight"]),
          ],
        ],
      ],
    },

    /* ── Stage 5: now, yesterday and tomorrow ── */
    "present-simple-1": {
      find: "הפעלים",
      words: ["reads", "goes", "sleeps", "washes", "studies", "play", "plays", "like", "flies", "watches", "has", "drinks", "feeds"],
      texts: [
        [
          [
            "Dan {reads|דן *קורא*} a book every day, and he {goes|הוא *הולך*} to school.",
            "A big dog with long ears!",
            "His dog {sleeps|הכלב שלו *ישן*} a lot.",
            "On Friday, Dad {washes|אבא *שוטף*} the car.",
            "Tom {studies|תום *לומד*} English, and he {has|*יש לו*} many books.",
          ],
          [
            ask("Dan reads a ___ every day.", "מה דן קורא כל יום?", ["book", "story", "letter"]),
            ask("___ washes the car.", "מי שוטף את המכונית?", ["Dad", "Dan", "Tom"]),
            ask("Tom ___ English.", "מה תום עושה?", ["studies", "study", "studys"]),
          ],
        ],
        [
          [
            "I {play|אני *משחק*} in the park, and my brother {plays|אחי *משחק*} with me.",
            "Two cats and three birds!",
            "Cats {like|חתולים *אוהבים*} milk.",
            "The bird {flies|הציפור *עפה*} to the tree.",
            "At night Ben {watches|בן *צופה*} TV, and his dog {sleeps|הכלב שלו *ישן*}.",
          ],
          [
            ask("Cats like ___.", "מה חתולים אוהבים?", ["milk", "water", "bread"]),
            ask("The bird flies to the ___.", "לאן הציפור עפה?", ["tree", "house", "park"]),
            ask("Ben ___ TV at night.", "מה בן עושה בלילה?", ["watches", "watch", "watchs"]),
          ],
        ],
        [
          [
            "Omer {has|לעומר *יש*} a cat. The cat {drinks|החתול *שותה*} milk.",
            "A small cat with white legs.",
            "Every day Omer {feeds|עומר *מאכיל*} it.",
            "The cat {plays|החתול *משחק*} with balls and boxes.",
            "At night, it {sleeps|הוא *ישן*} on the sofa, and Omer {reads|עומר *קורא*} a book.",
          ],
          [
            ask("Omer has a ___.", "מה יש לעומר?", ["cat", "dog", "bird"]),
            ask("The cat drinks ___.", "מה החתול שותה?", ["milk", "water", "juice"]),
            ask("At night, the cat sleeps on the ___.", "איפה החתול ישן?", ["sofa", "bed", "box"]),
          ],
        ],
      ],
    },
    "present-simple-3": {
      lesson: "present-simple-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים don't, doesn't, Do, Does",
      words: ["don't", "doesn't", "do", "does"],
      texts: [
        [
          [
            "Tom {doesn't|תום *לא* אוכל} eat meat, and he {doesn't|הוא *לא* שותה} drink coffee.",
            "Tom is not hungry.",
            "On Saturday we {don't|אנחנו *לא* הולכים} go to school.",
            "{Do|*האם* (שאלה)} you swim, Tom?",
            "Yes, I {do|כן, *אני שוחה*}. My dog {doesn't|הכלב שלי *לא* שוחה} swim.",
          ],
          [
            ask("Does Tom eat meat?", "האם תום אוכל בשר?", ["No, he doesn't.", "Yes, he does.", "Yes, I do."]),
            ask("Do we go to school on Saturday?", "האם אנחנו הולכים לבית הספר בשבת?", ["No, we don't.", "Yes, we do.", "Yes, he does."]),
            ask("He doesn't drink ___.", "מה הוא לא שותה?", ["coffee", "milk", "water"]),
          ],
        ],
        [
          [
            "{Does|*האם* (שאלה)} the bus stop here? No, it {doesn't|*לא*, הוא לא עוצר}.",
            "The bus is not here.",
            "The cats {don't|החתולים *לא* שוחים} swim.",
            "My dog {doesn't|הכלב שלי *לא* אוהב} like cats.",
            "Dan, {do|*האם* (שאלה)} you like dogs? I {do|*כן* – אני אוהב}!",
          ],
          [
            ask("Does the bus stop here?", "האם האוטובוס עוצר כאן?", ["No, it doesn't.", "Yes, it does.", "Yes, I do."]),
            ask("My dog doesn't like ___.", "את מי הכלב שלי לא אוהב?", ["cats", "dogs", "birds"]),
            ask("The cats don't ___.", "מה החתולים לא עושים?", ["swim", "eat", "sleep"]),
          ],
        ],
        [
          [
            "{Does|*האם* (שאלה)} Ben play chess? Yes, he {does|כן, *הוא משחק*}.",
            "But he {doesn't|הוא *לא* משחק} play football.",
            "Ben is not a football player.",
            "I {don't|אני *לא* משחק} play chess.",
            "We {don't|אנחנו *לא* משחקים} play together, and Ben {doesn't|בן *לא* אוהב} like it.",
          ],
          [
            ask("Does Ben play chess?", "האם בן משחק שחמט?", ["Yes, he does.", "No, he doesn't.", "No, I don't."]),
            ask("Does Ben play football?", "האם בן משחק כדורגל?", ["No, he doesn't.", "Yes, he does.", "Yes, I do."]),
            ask("I don't play ___.", "במה אני לא משחק?", ["chess", "football", "tennis"]),
          ],
        ],
      ],
    },
    "progressive-1": {
      find: "הפעלים עם ing",
      words: ["is playing", "am reading", "is eating", "are watching", "are singing", "is cooking", "is helping", "am not sleeping", "is crying", "are you listening", "is raining", "are running", "is swimming", "am drinking", "is sleeping"],
      texts: [
        [
          [
            "Good morning! Tom {is playing|תום *משחק* עכשיו} football now.",
            "I {am reading|אני *קורא* עכשיו} a book, and the dog {is eating|הכלב *אוכל* עכשיו}.",
            "The dog is happy in the morning.",
            "We {are watching|אנחנו *צופים* עכשיו} TV, and Dad {is cooking|אבא *מבשל* עכשיו}.",
            "Listen! The birds {are singing|הציפורים *שרות* עכשיו} a nice song.",
          ],
          [
            ask("What is Tom playing?", "במה תום משחק עכשיו?", ["football", "chess", "tennis"]),
            ask("What am I reading?", "מה אני קורא עכשיו?", ["a book", "a story", "a letter"]),
            ask("Is the dog eating?", "האם הכלב אוכל עכשיו?", ["Yes, it is.", "No, it isn't.", "Yes, I am."]),
          ],
        ],
        [
          [
            "Dad {is cooking|אבא *מבשל* עכשיו} dinner, and Ben {is helping|בן *עוזר* עכשיו} him.",
            "The kitchen is warm this evening.",
            "I {am not sleeping|אני *לא ישן* עכשיו}.",
            "The baby {is crying|התינוק *בוכה* עכשיו}. He is hungry.",
            "Dan, {are you listening|*האם אתה מקשיב* עכשיו}? The baby {is crying|התינוק *בוכה* עכשיו}!",
          ],
          [
            ask("What is Dad cooking?", "מה אבא מבשל?", ["dinner", "lunch", "breakfast"]),
            ask("Who is helping Dad?", "מי עוזר לאבא?", ["Ben", "Tom", "the baby"]),
            ask("Is the baby sleeping?", "האם התינוק ישן?", ["No, he is crying.", "Yes, he is.", "Yes, I am."]),
          ],
        ],
        [
          [
            "Look! It {is raining|*יורד גשם* עכשיו} now.",
            "The children {are running|הילדים *רצים* עכשיו} home, and Dan {is swimming|דן *שוחה* עכשיו} in the pool.",
            "It is a cold morning.",
            "I {am drinking|אני *שותה* עכשיו} hot tea.",
            "My cat {is sleeping|החתול שלי *ישן* עכשיו} on my bed, and I {am reading|אני *קורא* עכשיו}.",
          ],
          [
            ask("Is it raining?", "האם יורד גשם?", ["Yes, it is.", "No, it isn't.", "Yes, they are."]),
            ask("Where is Dan swimming?", "איפה דן שוחה?", ["in the pool", "in the sea", "in the river"]),
            ask("What am I drinking?", "מה אני שותה?", ["hot tea", "cold milk", "juice"]),
          ],
        ],
      ],
    },
    "past-simple-1": {
      find: "הפעלים בעבר",
      words: ["played", "cleaned", "cooked", "watched", "liked", "went", "swam", "saw", "ate", "had", "came", "baked", "did", "stayed"],
      texts: [
        [
          [
            "Every day I play chess. Yesterday I {played|*שיחקתי*} football.",
            "I {cleaned|*ניקיתי*} my room, and Dad {cooked|אבא *בישל*} pasta.",
            "My bed is red.",
            "In the evening we {watched|*צפינו*} a movie.",
            "I {liked|*אהבתי*} it, and Dad {liked|אבא *אהב*} it too.",
          ],
          [
            ask("Yesterday I played ___.", "במה שיחקתי אתמול?", ["football", "chess", "tennis"]),
            ask("Dad cooked ___.", "מה אבא בישל?", ["pasta", "pizza", "soup"]),
            ask("We ___ a movie.", "מה עשינו עם הסרט?", ["watched", "watch", "watches"]),
          ],
        ],
        [
          [
            "Last week we {went|*הלכנו*} to the beach and {swam|*שחינו*} in the sea.",
            "The sea is big and blue.",
            "In the water, Ben {saw|בן *ראה*} a big fish.",
            "We {ate|*אכלנו*} ice cream.",
            "We {had|*היה לנו*} a great day, and we {came|*חזרנו* (באנו)} home late.",
          ],
          [
            ask("We went to the ___.", "לאן הלכנו?", ["beach", "park", "school"]),
            ask("Ben saw a big ___.", "מה בן ראה?", ["fish", "dog", "boat"]),
            ask("We ate ___.", "מה אכלנו?", ["ice cream", "pizza", "cake"]),
          ],
        ],
        [
          [
            "Grandpa {came|סבא *בא*} yesterday, and he {played|הוא *שיחק*} with me.",
            "Grandpa has a red hat.",
            "Together we {baked|*אפינו*} a cake.",
            "Then I {did|*עשיתי*} my homework.",
            "Grandpa {stayed|סבא *נשאר*} for dinner, and we {ate|*אכלנו*} the cake.",
          ],
          [
            ask("___ came yesterday.", "מי בא אתמול?", ["Grandpa", "Dad", "Ben"]),
            ask("We baked a ___.", "מה אפינו?", ["cake", "pizza", "bread"]),
            ask("Grandpa stayed for ___.", "לאיזו ארוחה סבא נשאר?", ["dinner", "lunch", "breakfast"]),
          ],
        ],
      ],
    },
    "past-simple-3": {
      lesson: "past-simple-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים didn't ו־Did",
      words: ["didn't", "did"],
      texts: [
        [
          [
            "Yesterday I {didn't|*לא* הלכתי} go to school. I {didn't|*לא* הרגשתי} feel well.",
            "I don't like to be sick!",
            "Dad asked: {Did|*האם* (שאלה)} you eat lunch?",
            "No, I {didn't|*לא*, לא אכלתי}.",
            "That day Dad {didn't|אבא *לא* הלך} go to work, and he {did|*עשה*} all the cooking.",
          ],
          [
            ask("Did I go to school yesterday?", "האם הלכתי לבית הספר אתמול?", ["No, I didn't.", "Yes, I did.", "Yes, he did."]),
            ask("Did I eat lunch?", "האם אכלתי ארוחת צהריים?", ["No, I didn't.", "Yes, I did.", "No, he didn't."]),
            ask("Dad didn't go to ___.", "לאן אבא לא הלך?", ["work", "school", "the park"]),
          ],
        ],
        [
          [
            "{Did|*האם* (שאלה)} you see the game? Yes, I {did|כן, *ראיתי*}.",
            "I don't watch every game.",
            "Our team {didn't|הקבוצה שלנו *לא* ניצחה} win, and we {didn't|*לא* הרגשנו} feel happy.",
            "{Did|*האם* (שאלה)} Tom play?",
            "No, he {didn't|*לא*, הוא לא שיחק}. He doesn't feel well.",
          ],
          [
            ask("Did I see the game?", "האם ראיתי את המשחק?", ["Yes, I did.", "No, I didn't.", "Yes, he does."]),
            ask("Did our team win?", "האם הקבוצה ניצחה?", ["No, it didn't.", "Yes, it did.", "Yes, I did."]),
            ask("Did Tom play?", "האם תום שיחק?", ["No, he didn't.", "Yes, he did.", "Yes, I did."]),
          ],
        ],
        [
          [
            "Ben {didn't|בן *לא* ישן} sleep well, and he {didn't|הוא *לא* אכל} eat breakfast.",
            "He doesn't like to be tired.",
            "Dad asked: {Did|*האם* (שאלה)} you feel sick?",
            "Yes, I {did|כן, *הרגשתי*}.",
            "So Ben {didn't|הוא *לא* הלך} go to class, and he {did|*עשה*} his homework at home.",
          ],
          [
            ask("Did Ben sleep well?", "האם בן ישן טוב?", ["No, he didn't.", "Yes, he did.", "Yes, I do."]),
            ask("Did Ben eat breakfast?", "האם בן אכל ארוחת בוקר?", ["No, he didn't.", "Yes, he did.", "No, I don't."]),
            ask("Did he go to class?", "האם הוא הלך לשיעור?", ["No, he didn't.", "Yes, he did.", "Yes, he does."]),
          ],
        ],
      ],
    },
    "irregular-verbs-1": {
      find: "הפעלים החשובים",
      words: ["went", "ate", "saw", "had", "came", "took", "can", "can't", "could", "couldn't"],
      texts: [
        [
          [
            "I {can|אני *יכול* לשחות} swim, and my dog {can|הכלב שלי *יכול* לרוץ} run fast.",
            "Fish swim in the sea.",
            "But fish {can't|דגים *לא יכולים* ללכת} walk!",
            "Dad, {can|*האם אתה יכול*} you help me?",
            "Yes, I {can|כן, *אני יכול*}. I {had|*היה לי*} a lot of time today.",
          ],
          [
            ask("Can I swim?", "האם אני יכול לשחות?", ["Yes, I can.", "No, I can't.", "Yes, I do."]),
            ask("Can fish walk?", "האם דגים יכולים ללכת?", ["No, they can't.", "Yes, they can.", "Yes, it is."]),
            ask("My dog can run ___.", "איך הכלב שלי יכול לרוץ?", ["fast", "slow", "high"]),
          ],
        ],
        [
          [
            "Yesterday I {went|*הלכתי*} to the zoo, and I {saw|*ראיתי*} a big lion.",
            "Lions eat meat.",
            "I {took|*צילמתי* (לקחתי)} a photo of it.",
            "At noon we {ate|*אכלנו*} sandwiches.",
            "We {came|*חזרנו* (באנו)} home late, and I {couldn't|*לא יכולתי*} sleep.",
          ],
          [
            ask("I went to the ___.", "לאן הלכתי?", ["zoo", "sea", "park"]),
            ask("I saw a big ___.", "מה ראיתי?", ["lion", "dog", "fish"]),
            ask("We ate ___.", "מה אכלנו?", ["sandwiches", "pizza", "ice cream"]),
          ],
        ],
        [
          [
            "At five, I {could|*יכולתי*} read, and I {couldn't|*לא יכולתי*} ride a bike.",
            "Now I {can|עכשיו אני *יכול*} ride a bike.",
            "I ride every day.",
            "My brother {had|לאחי *היו*} a red bike.",
            "He {can't|הוא *לא יכול*} find it now. {Can|*האם אתה יכול*} you see it?",
          ],
          [
            ask("At five, could I read?", "בגיל חמש, יכולתי לקרוא?", ["Yes, I could.", "No, I couldn't.", "Yes, I can."]),
            ask("Can I ride a bike now?", "האם עכשיו אני יכול לרכוב?", ["Yes, I can.", "No, I can't.", "No, I couldn't."]),
            ask("My brother had a ___ bike.", "באיזה צבע היו האופניים?", ["red", "blue", "green"]),
          ],
        ],
      ],
    },
    "past-progressive-1": {
      find: "הפעלים עם was / were",
      words: ["was reading", "was cooking", "were playing", "was sleeping", "were waiting", "was walking", "was raining", "was sitting", "was looking", "was holding", "were eating", "was talking", "was drinking", "were barking"],
      texts: [
        [
          [
            "At eight, I {was reading|*קראתי* – באותו זמן} a book.",
            "Dad {was cooking|אבא *בישל* – באותו זמן}, and my brothers {were playing|האחים שלי *שיחקו* – באותו זמן}.",
            "It was a cold evening.",
            "The cat {was sleeping|החתול *ישן* – באותו זמן} on the sofa.",
            "We {were waiting|*חיכינו* – באותו זמן} for dinner, and Dan {was talking|דן *דיבר* – באותו זמן}.",
          ],
          [
            ask("What was I doing at eight?", "מה עשיתי בשמונה?", ["reading", "cooking", "sleeping"]),
            ask("Was Dad cooking?", "האם אבא בישל?", ["Yes, he was.", "No, he wasn't.", "Yes, he is."]),
            ask("Was the cat playing?", "האם החתול שיחק?", ["No, it wasn't.", "Yes, it was.", "No, it isn't."]),
          ],
        ],
        [
          [
            "I {was walking|*הלכתי* – באותו זמן} home, and it {was raining|*ירד גשם* – באותו זמן}.",
            "The street was wet.",
            "Under a tree, a dog {was sitting|כלב *ישב* – באותו זמן}.",
            "It {was looking|הוא *הסתכל* – באותו זמן} at me.",
            "I {was holding|*החזקתי* – באותו זמן} an umbrella, and the dog {was looking|הכלב *הסתכל* – באותו זמן} at it.",
          ],
          [
            ask("Was it raining?", "האם ירד גשם?", ["Yes, it was.", "No, it wasn't.", "Yes, it is."]),
            ask("Where was the dog sitting?", "איפה הכלב ישב?", ["under a tree", "on a car", "in the house"]),
            ask("I was holding an ___.", "מה החזקתי?", ["umbrella", "apple", "egg"]),
          ],
        ],
        [
          [
            "We {were eating|*אכלנו* – באותו זמן} dinner, and Ben {was talking|בן *דיבר* – באותו זמן} to Dad.",
            "The food was very good.",
            "I {was drinking|*שתיתי* – באותו זמן} juice, and Grandpa {was cooking|סבא *בישל* – באותו זמן}.",
            "In the next room, the baby {was sleeping|התינוק *ישן* – באותו זמן}.",
            "Outside, the dogs {were barking|הכלבים *נבחו* – באותו זמן}.",
          ],
          [
            ask("What were we eating?", "מה אכלנו?", ["dinner", "lunch", "breakfast"]),
            ask("Who was Ben talking to?", "עם מי בן דיבר?", ["Dad", "Grandpa", "me"]),
            ask("Was the baby sleeping?", "האם התינוק ישן?", ["Yes, he was.", "No, he wasn't.", "Yes, he is."]),
          ],
        ],
      ],
    },
    "used-to-1": {
      find: "המילים used to",
      words: ["used to", "didn't use to", "did you use to"],
      texts: [
        [
          [
            "I {used to|*פעם* גרתי – היום לא} live in Haifa, and I {used to|*פעם* הלכתי} walk to school.",
            "Now I usually go by bus.",
            "My dog {used to|הכלב שלי *פעם* ישן} sleep on my bed.",
            "We {used to|*פעם* היה לנו} have a small car.",
            "Grandpa {used to|סבא *פעם* עבד} work on a farm, and he {used to|הוא *פעם* קם} get up early.",
          ],
          [
            ask("Where did I use to live?", "איפה גרתי פעם?", ["in Haifa", "in Eilat", "on a farm"]),
            ask("Where did Grandpa use to work?", "איפה סבא עבד פעם?", ["on a farm", "in a shop", "at school"]),
            ask("We used to have a small ___.", "מה היה לנו פעם?", ["car", "dog", "house"]),
          ],
        ],
        [
          [
            "Ben {used to|בן *פעם* היה} be small, and he {used to|הוא *פעם* שתה} drink milk.",
            "Now he is tall, and he uses a big cup.",
            "He {didn't use to|הוא *פעם לא* אהב} like fish.",
            "Ben, {did you use to|*האם פעם* שיחקת?} play here?",
            "Yes, I {used to|כן, *פעם* שיחקתי} play here, and I {used to|*פעם* רצתי} run here.",
          ],
          [
            ask("Ben used to be ___.", "איך בן היה פעם?", ["small", "tall", "old"]),
            ask("What did Ben use to drink?", "מה בן שתה פעם?", ["milk", "juice", "tea"]),
            ask("Did Ben use to like fish?", "האם בן אהב פעם דגים?", ["No, he didn't.", "Yes, he did.", "Yes, he does."]),
          ],
        ],
        [
          [
            "This park {used to|*פעם* היה} be a shop. {Did you use to|*האם פעם* באת?} come here?",
            "Children {used to|ילדים *פעם* קנו} buy toys here, and they {used to|*פעם* שיחקו} play inside.",
            "Now they play here.",
            "We {used to|*פעם* באנו} come every summer.",
            "I usually buy ice cream now, and I {used to|*פעם* קניתי} buy candy here.",
          ],
          [
            ask("The park used to be a ___.", "מה היה פעם הפארק?", ["shop", "school", "house"]),
            ask("What do children do here now?", "מה ילדים עושים כאן עכשיו?", ["They play.", "They buy toys.", "They sleep."]),
            ask("When did we use to come?", "מתי היינו באים?", ["every summer", "every winter", "every day"]),
          ],
        ],
      ],
    },
    "future-simple-1": {
      find: "המילים will ו־won't",
      words: ["will", "won't", "i'll", "he'll", "we'll"],
      texts: [
        [
          [
            "Tomorrow I {will|אני *אבקר* – עתיד} visit Grandpa.",
            "We {will|*נאכל* – עתיד} eat lunch together.",
            "It {will|*ירד* גשם – עתיד} rain in the evening.",
            "I {won't|*לא* אשחק – עתיד} play outside.",
            "{Will|*האם* תבוא? – עתיד} you come with me?",
          ],
          [
            ask("Who will I visit tomorrow?", "את מי אבקר מחר?", ["Grandpa", "Dad", "Ben"]),
            ask("Will it rain?", "האם ירד גשם?", ["Yes, it will.", "No, it won't.", "Yes, it is."]),
            ask("Will I play outside?", "האם אשחק בחוץ?", ["No, I won't.", "Yes, I will.", "No, I don't."]),
          ],
        ],
        [
          [
            "Next week, Ben {will|בן *יהיה* – עתיד} be ten.",
            "He {will|*תהיה* לו – עתיד} have a party.",
            "His friends {will|החברים שלו *יבואו* – עתיד} come.",
            "They {will|הם *יאכלו* – עתיד} eat cake.",
            "I {will|*אתן* – עתיד} give him a ball.",
          ],
          [
            ask("How old will Ben be?", "בן כמה בן יהיה?", ["ten", "nine", "eleven"]),
            ask("What will they eat?", "מה הם יאכלו?", ["cake", "pizza", "bread"]),
            ask("What will I give Ben?", "מה אתן לבן?", ["a ball", "a book", "a cake"]),
          ],
        ],
        [
          [
            "{I'll|*אני אעזור* – עתיד} help you, Dad.",
            "I {will|*אנקה* – עתיד} clean the table.",
            "Tom {won't|תום *לא* יאחר – עתיד} be late.",
            "{Will|*האם* הוא יבוא? – עתיד} he come soon?",
            "Yes, he {will|כן, *הוא יבוא*}.",
          ],
          [
            ask("I will clean the ___.", "מה אנקה?", ["table", "car", "room"]),
            ask("Will Tom be late?", "האם תום יאחר?", ["No, he won't.", "Yes, he will.", "No, he isn't."]),
            ask("Will Tom come soon?", "האם תום יבוא בקרוב?", ["Yes, he will.", "No, he won't.", "Yes, he does."]),
          ],
        ],
      ],
    },
    "going-to": {
      find: "המילים going to",
      words: ["am going to", "is going to", "are going to", "am not going to", "are you going to"],
      texts: [
        [
          [
            "I {am going to|אני *עומד* לשחק} play football.",
            "Tom {is going to|תום *עומד* לבקר} visit his grandpa.",
            "We {are going to|אנחנו *עומדים* לאכול} eat pizza.",
            "Look at the clouds!",
            "It {is going to|*עומד* לרדת גשם} rain.",
          ],
          [
            ask("Who is Tom going to visit?", "את מי תום הולך לבקר?", ["his grandpa", "his dad", "his friend"]),
            ask("What are we going to eat?", "מה אנחנו הולכים לאכול?", ["pizza", "cake", "fish"]),
            ask("Is it going to rain?", "האם עומד לרדת גשם?", ["Yes, it is.", "No, it isn't.", "Yes, it does."]),
          ],
        ],
        [
          [
            "Ben {is going to|בן *עומד* ללמוד} study tonight.",
            "He {is going to|הוא *עומד* לקרוא} read a book.",
            "I {am not going to|אני *לא עומד* לצפות} watch TV.",
            "{Are you going to|*האם אתה עומד* לבוא} come?",
            "My friends {are going to|החברים שלי *עומדים* לבוא} come at six.",
          ],
          [
            ask("What is Ben going to do tonight?", "מה בן יעשה הערב?", ["study", "play", "swim"]),
            ask("Am I going to watch TV?", "האם אני הולך לצפות בטלוויזיה?", ["No, I am not.", "Yes, I am.", "No, I won't."]),
            ask("When are my friends going to come?", "מתי החברים שלי יבואו?", ["at six", "at ten", "at night"]),
          ],
        ],
        [
          [
            "Dad {is going to|אבא *עומד* לצבוע} paint the room.",
            "We {are going to|אנחנו *עומדים* לעזור} help him.",
            "The room {is going to|החדר *עומד* להיות} be blue.",
            "Grandpa {is going to|סבא *עומד* לבוא} come tomorrow.",
            "I {am going to|אני *עומד* להראות} show him my room.",
          ],
          [
            ask("What is Dad going to paint?", "מה אבא עומד לצבוע?", ["the room", "the car", "the door"]),
            ask("The room is going to be ___.", "באיזה צבע יהיה החדר?", ["blue", "red", "green"]),
            ask("Who is going to come tomorrow?", "מי יבוא מחר?", ["Grandpa", "Ben", "Dad"]),
          ],
        ],
      ],
    },
    "tenses-1": {
      find: "המילים בעבר",
      words: ["was", "were", "wasn't", "weren't", "watched", "walked", "played", "stayed", "called"],
      texts: [
        [
          [
            "Yesterday I {was|*הייתי*} at home.",
            "It {was|*היה*} cold.",
            "My friends {were|החברים שלי *היו*} at school.",
            "I {watched|*צפיתי*} TV.",
            "I {wasn't|*לא הייתי*} happy.",
          ],
          [
            ask("Where was I yesterday?", "איפה הייתי אתמול?", ["at home", "at school", "in the park"]),
            ask("Was it hot?", "האם היה חם?", ["No, it wasn't.", "Yes, it was.", "No, it isn't."]),
            ask("Where were my friends?", "איפה היו החברים שלי?", ["at school", "at home", "in the park"]),
          ],
        ],
        [
          [
            "Last week we {were|*היינו*} in Eilat.",
            "The sea {was|הים *היה*} blue.",
            "We {walked|*הלכנו*} on the beach.",
            "Dad {played|אבא *שיחק*} with us.",
            "We {weren't|*לא היינו*} tired.",
          ],
          [
            ask("Where were we last week?", "איפה היינו בשבוע שעבר?", ["in Eilat", "in Haifa", "at home"]),
            ask("The sea was ___.", "באיזה צבע היה הים?", ["blue", "green", "red"]),
            ask("Were we tired?", "האם היינו עייפים?", ["No, we weren't.", "Yes, we were.", "No, we aren't."]),
          ],
        ],
        [
          [
            "{Was|*האם* היית?} you sick yesterday?",
            "Yes, I {was|כן, *הייתי*}.",
            "I {stayed|*נשארתי*} in bed.",
            "Grandpa {called|סבא *התקשר*} me.",
            "He {was|הוא *היה*} very nice.",
          ],
          [
            ask("Was I sick yesterday?", "האם הייתי חולה אתמול?", ["Yes, I was.", "No, I wasn't.", "Yes, I am."]),
            ask("I stayed in ___.", "איפה נשארתי?", ["bed", "school", "the park"]),
            ask("Who called me?", "מי התקשר אליי?", ["Grandpa", "Dad", "Ben"]),
          ],
        ],
      ],
    },
    "tenses-3": {
      lesson: "tenses-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "מילות הזמן ו־didn't / Did",
      words: ["every day", "yesterday", "tomorrow", "now", "didn't", "did"],
      texts: [
        [
          [
            "I walk to school {every day|*כל יום* – הווה}.",
            "{Yesterday|*אתמול* – עבר}, I walked with Ben.",
            "{Tomorrow|*מחר* – עתיד}, I will ride my bike.",
            "Tom {didn't|תום *לא* בא} come today.",
            "{Did|*האם* הוא הרגיש חולה?} he feel sick?",
          ],
          [
            ask("How do I go to school every day?", "איך אני הולך לבית הספר כל יום?", ["I walk.", "I ride.", "I run."]),
            ask("Who did I walk with yesterday?", "עם מי הלכתי אתמול?", ["Ben", "Tom", "Dad"]),
            ask("What will I ride tomorrow?", "על מה ארכב מחר?", ["my bike", "a horse", "the bus"]),
          ],
        ],
        [
          [
            "I play football {every day|*כל יום* – הווה}.",
            "{Yesterday|*אתמול* – עבר}, I {didn't|*לא* שיחקתי} play.",
            "It rained a lot.",
            "{Tomorrow|*מחר* – עתיד}, I will play again.",
            "{Now|*עכשיו*}, I am doing my homework.",
          ],
          [
            ask("Did I play yesterday?", "האם שיחקתי אתמול?", ["No, I didn't.", "Yes, I did.", "Yes, I will."]),
            ask("Why didn't I play yesterday?", "למה לא שיחקתי אתמול?", ["It rained.", "I was sick.", "I was tired."]),
            ask("What am I doing now?", "מה אני עושה עכשיו?", ["my homework", "football", "lunch"]),
          ],
        ],
        [
          [
            "{Did|*האם* ראית?} you see Dan {yesterday|*אתמול* – עבר}?",
            "No, I {didn't|*לא*, לא ראיתי}.",
            "He visits us {every day|*כל יום* – הווה}.",
            "He will come {tomorrow|*מחר* – עתיד}.",
            "{Now|*עכשיו*} he is at home.",
          ],
          [
            ask("Did I see Dan yesterday?", "האם ראיתי את דן אתמול?", ["No, I didn't.", "Yes, I did.", "Yes, I will."]),
            ask("When will Dan come?", "מתי דן יבוא?", ["tomorrow", "yesterday", "now"]),
            ask("Where is Dan now?", "איפה דן עכשיו?", ["at home", "at school", "in the park"]),
          ],
        ],
      ],
    },
    "modals-1": {
      find: "המילים must, should, have to",
      words: ["must", "mustn't", "should", "shouldn't", "have to", "has to"],
      texts: [
        [
          [
            "You {must|*חייבים*} wear a helmet.",
            "You {mustn't|*אסור*} run here.",
            "We {must|*חייבים*} stop at a red light.",
            "You {mustn't|*אסור*} cross on red.",
            "We {must|*חייבים*} listen to the teacher.",
          ],
          [
            ask("What must you wear?", "מה חייבים לחבוש?", ["a helmet", "a hat", "a coat"]),
            ask("Can you run here?", "האם מותר לרוץ כאן?", ["No, you can't.", "Yes, you can.", "Yes, you must."]),
            ask("We must stop at a ___ light.", "באיזה רמזור עוצרים?", ["red", "green", "blue"]),
          ],
        ],
        [
          [
            "You {should|*כדאי לך*} sleep early.",
            "You {should|*כדאי לך*} drink water.",
            "You {shouldn't|*לא כדאי לך*} eat candy at night.",
            "You {should|*כדאי לך*} play outside.",
            "You {shouldn't|*לא כדאי לך*} watch TV all day.",
          ],
          [
            ask("What should you drink?", "מה כדאי לשתות?", ["water", "juice", "coffee"]),
            ask("When shouldn't you eat candy?", "מתי לא כדאי לאכול ממתקים?", ["at night", "in the morning", "at school"]),
            ask("Where should you play?", "איפה כדאי לשחק?", ["outside", "in bed", "in the car"]),
          ],
        ],
        [
          [
            "I {have to|אני *צריך*} study today.",
            "Ben {has to|בן *צריך*} clean his room.",
            "We {have to|אנחנו *צריכים*} go now.",
            "Dad {has to|אבא *צריך*} work late.",
            "I {must|*אני חייב*} finish my homework.",
          ],
          [
            ask("What does Ben have to clean?", "מה בן צריך לנקות?", ["his room", "the car", "the table"]),
            ask("Dad has to work ___.", "עד מתי אבא צריך לעבוד?", ["late", "early", "now"]),
            ask("What must I finish?", "מה אני חייב לסיים?", ["my homework", "my lunch", "my book"]),
          ],
        ],
      ],
    },
    "modals-3": {
      lesson: "modals-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים might ו־may",
      words: ["might", "may", "might not", "may i"],
      texts: [
        [
          [
            "It {might|*אולי* ירד גשם} rain today.",
            "I {might|*אולי* אלך} go to the park.",
            "Tom {may|תום *אולי* יאחר} be late.",
            "We {might not|*אולי לא* נשחק} play outside.",
            "{May I|*אפשר*} take my umbrella?",
          ],
          [
            ask("It might ___ today.", "מה אולי יקרה היום?", ["rain", "snow", "fly"]),
            ask("Who may be late?", "מי אולי יאחר?", ["Tom", "Dan", "Ben"]),
            ask("What might I do?", "מה אולי אעשה?", ["go to the park", "go to school", "sleep"]),
          ],
        ],
        [
          [
            "{May I|*אפשר*} go out, Dad?",
            "Yes, you {may|כן, *מותר* לך}.",
            "My friends {might|החברים שלי *אולי* יבואו} come.",
            "We {might|*אולי* נשחק} play football.",
            "Ben {might not|בן *אולי לא* יבוא} come.",
          ],
          [
            ask("May I go out?", "האם מותר לי לצאת?", ["Yes, you may.", "No, you may not.", "Yes, I might."]),
            ask("What might we play?", "במה אולי נשחק?", ["football", "chess", "tennis"]),
            ask("Who might not come?", "מי אולי לא יבוא?", ["Ben", "Tom", "Dad"]),
          ],
        ],
        [
          [
            "Grandpa {might|סבא *אולי* יבקר} visit us.",
            "He {may|הוא *אולי* יביא} bring a cake.",
            "{May I|*אפשר* לעזור?} help you, Grandpa?",
            "We {might|*אולי* נאכל} eat in the garden.",
            "It {might not|*אולי לא* יהיה קר} be cold.",
          ],
          [
            ask("Who might visit us?", "מי אולי יבקר אותנו?", ["Grandpa", "Ben", "Tom"]),
            ask("What may Grandpa bring?", "מה סבא אולי יביא?", ["a cake", "a ball", "a book"]),
            ask("Where might we eat?", "איפה אולי נאכל?", ["in the garden", "in the car", "at school"]),
          ],
        ],
      ],
    },

    /* ── Stage 6: longer sentences ── */
    "connectors-1": {
      find: "מילות הקישור",
      words: ["and", "but", "because", "or", "so", "before", "after", "first", "then"],
      texts: [
        [
          [
            "I like apples {and|*ו*בננות} bananas.",
            "I am tired, {but|*אבל* אני שמח} I am happy.",
            "I am happy {because|*כי* היום יום שישי} it is Friday.",
            "Do you want tea {or|*או* מיץ} juice?",
            "I was hungry, {so|*אז* אכלתי} I ate.",
          ],
          [
            ask("What do I like?", "מה אני אוהב?", ["apples and bananas", "tea and juice", "cake"]),
            ask("Why am I happy?", "למה אני שמח?", ["It is Friday.", "I am tired.", "I ate."]),
            ask("I was hungry, so I ___.", "מה עשיתי כי הייתי רעב?", ["ate", "slept", "ran"]),
          ],
        ],
        [
          [
            "I wash my hands {before|*לפני* ארוחת הצהריים} lunch.",
            "We play {after|*אחרי* בית הספר} school.",
            "{First|*קודם* אני אוכל} I eat, {then|*ואז* אני משחק} I play.",
            "It is cold, {so|*לכן* אני לובש מעיל} I wear a coat.",
            "Ben is sad {because|*כי* הכלב שלו חולה} his dog is sick.",
          ],
          [
            ask("When do I wash my hands?", "מתי אני שוטף ידיים?", ["before lunch", "after school", "at night"]),
            ask("When do we play?", "מתי אנחנו משחקים?", ["after school", "before lunch", "at night"]),
            ask("Why is Ben sad?", "למה בן עצוב?", ["His dog is sick.", "It is cold.", "He is hungry."]),
          ],
        ],
        [
          [
            "Tom runs {and|*ו*קופץ} jumps.",
            "He is small, {but|*אבל* הוא מהיר} he is fast.",
            "Do you want a cat {or|*או* כלב} a dog?",
            "I want a dog {because|*כי* כלבים כיפיים} dogs are fun.",
            "It rained, {so|*אז* נשארנו בבית} we stayed home.",
          ],
          [
            ask("Tom runs and ___.", "מה תום עושה?", ["jumps", "sleeps", "eats"]),
            ask("Is Tom big?", "האם תום גדול?", ["No, he is small.", "Yes, he is.", "Yes, he is tall."]),
            ask("Why do I want a dog?", "למה אני רוצה כלב?", ["Dogs are fun.", "Dogs are big.", "Dogs eat a lot."]),
          ],
        ],
      ],
    },
    "comparatives-1": {
      find: "מילות ההשוואה",
      words: ["taller than", "faster than", "the tallest", "bigger than", "the fastest", "better than", "best", "more interesting", "the most beautiful", "colder than", "smaller than", "older than", "the oldest", "the biggest", "the smallest"],
      texts: [
        [
          [
            "Tom is {taller than|תום *גבוה יותר* מבן} Ben.",
            "Ben is {faster than|בן *מהיר יותר* מתום} Tom.",
            "Dan is {the tallest|דן *הכי גבוה*} in the class.",
            "A car is {bigger than|מכונית *גדולה יותר* מאופניים} a bike.",
            "A plane is {the fastest|מטוס *הכי מהיר*}.",
          ],
          [
            ask("Who is taller, Tom or Ben?", "מי יותר גבוה?", ["Tom", "Ben", "Dan"]),
            ask("Who is the tallest in the class?", "מי הכי גבוה בכיתה?", ["Dan", "Tom", "Ben"]),
            ask("A car is ___ than a bike.", "מה נכון?", ["bigger", "big", "biggest"]),
          ],
        ],
        [
          [
            "Pizza is {better than|פיצה *טובה יותר* ממרק} soup.",
            "Ben is my {best|החבר *הכי טוב* שלי} friend.",
            "This book is {more interesting|הספר הזה *מעניין יותר*}.",
            "It is {the most beautiful|*הכי יפה*} park.",
            "Winter is {colder than|החורף *קר יותר* מהקיץ} summer.",
          ],
          [
            ask("Pizza is better than ___.", "ממה פיצה טובה יותר?", ["soup", "cake", "bread"]),
            ask("Who is my best friend?", "מי החבר הכי טוב שלי?", ["Ben", "Tom", "Dan"]),
            ask("Winter is ___ than summer.", "מה נכון?", ["colder", "hotter", "cold"]),
          ],
        ],
        [
          [
            "My dog is {smaller than|הכלב שלי *קטן יותר* מהחתול} my cat.",
            "My cat is {older than|החתול שלי *מבוגר יותר* מהכלב} my dog.",
            "Grandpa is {the oldest|סבא *הכי מבוגר*} in our family.",
            "An elephant is {the biggest|הפיל *הכי גדול*} animal here.",
            "A mouse is {the smallest|העכבר *הכי קטן*}.",
          ],
          [
            ask("Which is smaller, my dog or my cat?", "מי יותר קטן?", ["my dog", "my cat", "the mouse"]),
            ask("Who is the oldest in our family?", "מי הכי מבוגר במשפחה?", ["Grandpa", "Dad", "my cat"]),
            ask("A mouse is the ___.", "מה נכון?", ["smallest", "smaller", "small"]),
          ],
        ],
      ],
    },
    "quantifiers-1": {
      find: "מילות הכמות",
      words: ["some", "any", "many", "much", "a lot of", "how many", "how much"],
      texts: [
        [
          [
            "I have {some|*כמה* תפוחים} apples.",
            "We need {some|*קצת* חלב} milk.",
            "I don't have {any|אין לי *בכלל* לחם} bread.",
            "Do you have {any|יש לך *בכלל* ביצים?} eggs?",
            "I have {a lot of|*הרבה* חברים} friends.",
          ],
          [
            ask("What do I have?", "מה יש לי?", ["some apples", "some bread", "some eggs"]),
            ask("Do I have any bread?", "האם יש לי לחם?", ["No, I don't.", "Yes, I do.", "Yes, a lot."]),
            ask("What do we need?", "מה אנחנו צריכים?", ["some milk", "some apples", "some bread"]),
          ],
        ],
        [
          [
            "There isn't {much|אין *הרבה* מים} water.",
            "I don't have {many|אין לי *הרבה* ספרים} books.",
            "{How many|*כמה* עטים} pens do you have?",
            "{How much|*כמה* חלב} milk is there?",
            "He drinks {a lot of|*הרבה* מים} water.",
          ],
          [
            ask("Is there much water?", "האם יש הרבה מים?", ["No, there isn't.", "Yes, there is.", "Yes, a lot."]),
            ask("Do I have many books?", "האם יש לי הרבה ספרים?", ["No, I don't.", "Yes, I do.", "Yes, a lot."]),
            ask("He drinks a lot of ___.", "ממה הוא שותה הרבה?", ["water", "milk", "juice"]),
          ],
        ],
        [
          [
            "We have {some|*כמה* עוגיות} cookies.",
            "Ben eats {a lot of|*הרבה* עוגיות} cookies.",
            "There aren't {many|אין *הרבה* עוגיות} cookies now.",
            "Is there {any|יש *בכלל* מיץ?} juice?",
            "Yes, there is {some|*קצת* מיץ} juice.",
          ],
          [
            ask("Who eats a lot of cookies?", "מי אוכל הרבה עוגיות?", ["Ben", "Tom", "Dad"]),
            ask("Are there many cookies now?", "האם יש הרבה עוגיות עכשיו?", ["No, there aren't.", "Yes, there are.", "Yes, a lot."]),
            ask("Is there any juice?", "האם יש מיץ?", ["Yes, there is.", "No, there isn't.", "No, there aren't."]),
          ],
        ],
      ],
    },
    "quantifiers-3": {
      lesson: "quantifiers-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים too ו־enough",
      words: ["too", "too many", "too much", "enough"],
      texts: [
        [
          [
            "The tea is {too|חם *מדי*} hot.",
            "The bag is {too|כבד *מדי*} heavy.",
            "I have {too many|*יותר מדי* צעצועים} toys.",
            "He is tall {enough|גבוה *מספיק*}.",
            "We have {enough|*מספיק* כיסאות} chairs.",
          ],
          [
            ask("The tea is too ___.", "איך התה?", ["hot", "cold", "heavy"]),
            ask("Is the bag heavy?", "האם התיק כבד?", ["Yes, it is too heavy.", "No, it isn't.", "No, it is too small."]),
            ask("Do we have enough chairs?", "האם יש לנו מספיק כיסאות?", ["Yes, we do.", "No, we don't.", "No, too many."]),
          ],
        ],
        [
          [
            "The water is not warm {enough|לא חם *מספיק*}.",
            "It is {too|קר *מדי*} cold to swim.",
            "There is {too much|*יותר מדי* רוח} wind.",
            "We don't have {enough|*מספיק* זמן} time.",
            "Let's go home. It is {too|מאוחר *מדי*} late.",
          ],
          [
            ask("Is the water warm enough?", "האם המים חמים מספיק?", ["No, it isn't.", "Yes, it is.", "Yes, too warm."]),
            ask("There is too much ___.", "ממה יש יותר מדי?", ["wind", "sun", "rain"]),
            ask("It is too ___.", "מה נכון בשורה 5?", ["late", "early", "hot"]),
          ],
        ],
        [
          [
            "Ben eats {too much|*יותר מדי* ממתקים} candy.",
            "He doesn't sleep {enough|לא ישן *מספיק*}.",
            "He is {too|עייף *מדי*} tired.",
            "He has {too many|*יותר מדי* משחקים} games.",
            "He is old {enough|גדול *מספיק*} to help.",
          ],
          [
            ask("Ben eats too much ___.", "ממה בן אוכל יותר מדי?", ["candy", "bread", "fish"]),
            ask("Does Ben sleep enough?", "האם בן ישן מספיק?", ["No, he doesn't.", "Yes, he does.", "Yes, too much."]),
            ask("Ben is too ___.", "איך בן מרגיש?", ["tired", "happy", "hungry"]),
          ],
        ],
      ],
    },
    "word-building-1": {
      find: "המילים החדשות",
      words: ["unhappy", "dislikes", "dislike", "rewrite", "teacher", "slowly", "player", "quickly", "helpful", "careful", "painter", "useless", "careless", "colorful", "redo", "unkind"],
      texts: [
        [
          [
            "Dan is {unhappy|דן *לא שמח*} today.",
            "He {dislikes|הוא *לא אוהב*} the rain.",
            "He has to {rewrite|*לכתוב שוב*} his story.",
            "His {teacher|*המורה* – מי שמלמד} is kind.",
            "He writes {slowly|הוא כותב *לאט*}.",
          ],
          [
            ask("How is Dan today?", "איך דן היום?", ["unhappy", "happy", "kind"]),
            ask("What does Dan dislike?", "מה דן לא אוהב?", ["the rain", "his teacher", "his story"]),
            ask("How does he write?", "איך הוא כותב?", ["slowly", "quickly", "well"]),
          ],
        ],
        [
          [
            "Tom is a good {player|*שחקן* – מי שמשחק}.",
            "He runs {quickly|הוא רץ *מהר*}.",
            "He is {helpful|הוא *עוזר הרבה*} to his team.",
            "He is {careful|הוא *זהיר*} with the ball.",
            "Ben is a {painter|*צייר* – מי שמצייר}.",
          ],
          [
            ask("Tom is a good ___.", "מה תום?", ["player", "painter", "teacher"]),
            ask("How does Tom run?", "איך תום רץ?", ["quickly", "slowly", "carefully"]),
            ask("Ben is a ___.", "מה בן?", ["painter", "player", "teacher"]),
          ],
        ],
        [
          [
            "This old pen is {useless|העט הזה *חסר תועלת*}.",
            "I {dislike|אני *לא אוהב*} broken pens.",
            "The boy is {careless|הילד *לא זהיר*} with his toys.",
            "His room is {colorful|החדר שלו *צבעוני*}.",
            "Let's {redo|*לעשות שוב*} the puzzle.",
          ],
          [
            ask("The old pen is ___.", "איך העט הישן?", ["useless", "helpful", "colorful"]),
            ask("The boy is careless with his ___.", "עם מה הילד לא זהיר?", ["toys", "pens", "room"]),
            ask("His room is ___.", "איך החדר שלו?", ["colorful", "useless", "careless"]),
          ],
        ],
      ],
    },

    /* ── Stage 7: advanced sentences ── */
    "present-perfect-1": {
      find: "הפעלים עם have / has",
      words: ["have finished", "has washed", "have eaten", "has lost", "hasn't found", "have you ever been", "have been", "have you ever seen", "have never seen", "has seen", "has never flown", "has been", "has never seen"],
      texts: [
        [
          [
            "I {have finished|*סיימתי* – כבר} my homework.",
            "Dad {has washed|אבא *שטף* – כבר} the car.",
            "We {have eaten|*אכלנו* – כבר} lunch.",
            "Tom {has lost|תום *איבד*} his key.",
            "He {hasn't found|הוא *לא מצא* – עדיין} it.",
          ],
          [
            ask("Have I finished my homework?", "האם סיימתי את שיעורי הבית?", ["Yes, I have.", "No, I haven't.", "Yes, I am."]),
            ask("What has Tom lost?", "מה תום איבד?", ["his key", "his bag", "his ball"]),
            ask("Has Tom found it?", "האם תום מצא אותו?", ["No, he hasn't.", "Yes, he has.", "Yes, he is."]),
          ],
        ],
        [
          [
            "{Have you ever been|*היית פעם*} to Eilat?",
            "Yes, I {have been|*הייתי*} there.",
            "{Have you ever seen|*ראית פעם*} snow?",
            "No, I {have never seen|*אף פעם לא ראיתי*} snow.",
            "Dan {has seen|דן *ראה*} snow.",
          ],
          [
            ask("Have I been to Eilat?", "האם הייתי באילת?", ["Yes, I have.", "No, I haven't.", "Yes, I am."]),
            ask("Have I ever seen snow?", "האם ראיתי פעם שלג?", ["No, I haven't.", "Yes, I have.", "No, I am not."]),
            ask("Who has seen snow?", "מי ראה שלג?", ["Dan", "Tom", "Ben"]),
          ],
        ],
        [
          [
            "Ben {has never flown|בן *אף פעם לא טס*} in a plane.",
            "He {has been|הוא *היה*} to Jerusalem.",
            "He {has seen|הוא *ראה*} the Western Wall.",
            "He {has never seen|הוא *אף פעם לא ראה*} the sea.",
            "{Have you ever seen|*ראית פעם*} the sea?",
          ],
          [
            ask("Has Ben flown in a plane?", "האם בן טס במטוס?", ["No, he hasn't.", "Yes, he has.", "Yes, he is."]),
            ask("Where has Ben been?", "איפה בן היה?", ["Jerusalem", "Eilat", "London"]),
            ask("Has Ben seen the sea?", "האם בן ראה את הים?", ["No, he hasn't.", "Yes, he has.", "Yes, he is."]),
          ],
        ],
      ],
    },
    "present-perfect-3": {
      lesson: "present-perfect-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים for, since, How long",
      words: ["for", "since", "how long"],
      texts: [
        [
          [
            "I have lived here {for|*כבר* שנתיים – כמה זמן} two years.",
            "Dan has been sick {since|*מאז* יום שני} Monday.",
            "I have known Ben {for|*כבר* שבועיים} two weeks.",
            "{How long|*כמה זמן*} have you lived here?",
            "{Since|*מאז* 2020} 2020.",
          ],
          [
            ask("How long have I lived here?", "כמה זמן אני גר כאן?", ["two years", "two weeks", "since Monday"]),
            ask("Since when has Dan been sick?", "ממתי דן חולה?", ["since Monday", "since 2020", "two years"]),
            ask("How long have I known Ben?", "כמה זמן אני מכיר את בן?", ["two weeks", "two years", "since Monday"]),
          ],
        ],
        [
          [
            "We have had our dog {for|*כבר* חמש שנים} five years.",
            "Grandpa has lived in Haifa {since|*מאז* 1990} 1990.",
            "{How long|*כמה זמן*} have you been here?",
            "I have been here {since|*מאז* שמונה} eight o'clock.",
            "I have waited {for|*כבר* עשר דקות} ten minutes.",
          ],
          [
            ask("How long have we had our dog?", "כמה זמן יש לנו את הכלב?", ["five years", "ten minutes", "since 1990"]),
            ask("Since when has Grandpa lived in Haifa?", "ממתי סבא גר בחיפה?", ["since 1990", "since eight o'clock", "five years"]),
            ask("I have been here since ___.", "ממתי אני כאן?", ["eight o'clock", "1990", "Monday"]),
          ],
        ],
        [
          [
            "Tom has played the piano {for|*כבר* שלוש שנים} three years.",
            "He has been in the band {since|*מאז* ספטמבר} September.",
            "{How long|*כמה זמן*} has he known you?",
            "He has known me {for|*כבר* הרבה זמן} a long time.",
            "We have been friends {since|*מאז* כיתה א׳} first grade.",
          ],
          [
            ask("How long has Tom played the piano?", "כמה זמן תום מנגן בפסנתר?", ["three years", "since September", "a long time"]),
            ask("Since when has Tom been in the band?", "ממתי תום בלהקה?", ["since September", "since first grade", "three years"]),
            ask("We have been friends since ___.", "ממתי אנחנו חברים?", ["first grade", "September", "three years"]),
          ],
        ],
      ],
    },
    "conditionals-1": {
      find: "המילה if",
      words: ["if"],
      texts: [
        [
          [
            "{If|*אם* יורד גשם} it rains, I will stay home.",
            "{If|*אם* הוא יבוא} he comes, we will play.",
            "{If|*אם* חם} it is hot, we will swim.",
            "{If|*אם* אתה לומד} you study, you will pass.",
            "{If|*אם* אני רעב} I am hungry, I eat.",
          ],
          [
            ask("What will I do if it rains?", "מה אעשה אם ירד גשם?", ["stay home", "swim", "play"]),
            ask("What will we do if it is hot?", "מה נעשה אם חם?", ["swim", "stay home", "study"]),
            ask("If I am hungry, I ___.", "מה אני עושה כשאני רעב?", ["eat", "sleep", "swim"]),
          ],
        ],
        [
          [
            "{If|*אם* מחממים קרח} you heat ice, it melts.",
            "{If|*אם* מים מתקררים מאוד} water gets very cold, it freezes.",
            "{If|*אם* הכלב שלי רעב} my dog is hungry, he barks.",
            "{If|*אם* אני עייף} I am tired, I sleep.",
            "{If|*אם* יש שמש} it is sunny, I wear a hat.",
          ],
          [
            ask("What happens if you heat ice?", "מה קורה אם מחממים קרח?", ["It melts.", "It freezes.", "It grows."]),
            ask("If water gets very cold, it ___.", "מה קורה למים קרים מאוד?", ["freezes", "melts", "sleeps"]),
            ask("What does my dog do if he is hungry?", "מה הכלב עושה כשהוא רעב?", ["He barks.", "He sleeps.", "He runs."]),
          ],
        ],
        [
          [
            "{If|*אם* תבוא} you come, we will play.",
            "{If|*אם* יירד שלג} it snows, we will build a snowman.",
            "{If|*אם* אני מאחר} I am late, Dad is angry.",
            "{If|*אם* תעזור לי} you help me, I will help you.",
            "{If|*אם* לחתול קר} the cat is cold, it hides.",
          ],
          [
            ask("What will we build if it snows?", "מה נבנה אם יירד שלג?", ["a snowman", "a house", "a car"]),
            ask("If I am late, Dad is ___.", "איך אבא מרגיש אם אני מאחר?", ["angry", "happy", "tired"]),
            ask("If you help me, I will ___.", "מה אעשה אם תעזור לי?", ["help you", "play", "eat"]),
          ],
        ],
      ],
    },
    "conditionals-3": {
      lesson: "conditionals-1",
      title: "קוראים ומוצאים 2",
      titleEn: "Read and find 2",
      find: "המילים would ו־If I were / had",
      words: ["would", "if i were", "if i had", "if i knew", "if he were", "if we had"],
      texts: [
        [
          [
            "{If I had|*אילו היו לי*} a bike, I {would|*הייתי* רוכב} ride.",
            "{If I were|*אילו הייתי*} a bird, I {would|*הייתי* עף} fly.",
            "{If I were|*אילו הייתי*} rich, I {would|*הייתי* קונה} buy toys.",
            "{If I knew|*אילו ידעתי*}, I {would|*הייתי* אומר} tell you.",
            "I {would|*הייתי* עוזר} help you.",
          ],
          [
            ask("What would I do if I were a bird?", "מה הייתי עושה אילו הייתי ציפור?", ["fly", "swim", "run"]),
            ask("What would I buy if I were rich?", "מה הייתי קונה אילו הייתי עשיר?", ["toys", "a bike", "a book"]),
            ask("If I had a bike, I would ___.", "מה הייתי עושה עם אופניים?", ["ride", "fly", "swim"]),
          ],
        ],
        [
          [
            "{If he were|*אילו הוא היה*} tall, he {would|*היה* משחק} play basketball.",
            "{If we had|*אילו היתה לנו*} a pool, we {would|*היינו* שוחים} swim.",
            "{If I were|*אילו הייתי*} you, I {would|*הייתי* שואל} ask.",
            "{If I had|*אילו היה לי*} a dog, I {would|*הייתי* משחק} play.",
            "He {would|הוא *היה* שמח} be happy.",
          ],
          [
            ask("What would he play if he were tall?", "במה הוא היה משחק אילו היה גבוה?", ["basketball", "football", "chess"]),
            ask("What would we do if we had a pool?", "מה היינו עושים אילו הייתה לנו בריכה?", ["swim", "fly", "ride"]),
            ask("If I were you, I would ___.", "מה הייתי עושה במקומך?", ["ask", "run", "sleep"]),
          ],
        ],
        [
          [
            "{If I had|*אילו היו לי*} wings, I {would|*הייתי* עף} fly.",
            "I {would|*הייתי* עף} fly to the moon.",
            "{If I were|*אילו הייתי*} a fish, I {would|*הייתי* שוחה} swim.",
            "{If I knew|*אילו ידעתי*} the way, I {would|*הייתי* הולך} go.",
            "{If I were|*אילו הייתי*} king, I {would|*הייתי* עוזר} help everyone.",
          ],
          [
            ask("Where would I fly?", "לאן הייתי עף?", ["to the moon", "to the sea", "to school"]),
            ask("If I were a fish, I would ___.", "מה הייתי עושה אילו הייתי דג?", ["swim", "fly", "run"]),
            ask("If I were a king, I would help ___.", "את מי הייתי עוזר?", ["everyone", "no one", "the fish"]),
          ],
        ],
      ],
    },
    "passive-1": {
      find: "הפעלים בסביל",
      words: ["is cleaned", "are closed", "is made of", "are grown", "is spoken", "was built", "was broken", "was fixed", "were eaten", "was made", "was written", "were painted", "are made of", "is baked", "are sent"],
      texts: [
        [
          [
            "The room {is cleaned|החדר *מנוקה*} every day.",
            "The shops {are closed|החנויות *סגורות*} on Shabbat.",
            "The table {is made of|השולחן *עשוי מ*עץ} wood.",
            "Oranges {are grown|תפוזים *מגדלים* בישראל} in Israel.",
            "English {is spoken|אנגלית *מדוברת*} in many countries.",
          ],
          [
            ask("What is the table made of?", "ממה עשוי השולחן?", ["wood", "glass", "paper"]),
            ask("Where are oranges grown?", "איפה מגדלים תפוזים?", ["in Israel", "in the sea", "in the class"]),
            ask("When is the room cleaned?", "מתי מנקים את החדר?", ["every day", "on Shabbat", "every year"]),
          ],
        ],
        [
          [
            "This house {was built|הבית הזה *נבנה*} in 1950.",
            "The window {was broken|החלון *נשבר*} yesterday.",
            "It {was fixed|הוא *תוקן*} today.",
            "The cookies {were eaten|העוגיות *נאכלו*} by Ben.",
            "The cake {was made|העוגה *הוכנה*} by Grandpa.",
          ],
          [
            ask("When was the house built?", "מתי נבנה הבית?", ["in 1950", "yesterday", "today"]),
            ask("Who ate the cookies?", "מי אכל את העוגיות?", ["Ben", "Grandpa", "Dad"]),
            ask("Who made the cake?", "מי הכין את העוגה?", ["Grandpa", "Ben", "Dad"]),
          ],
        ],
        [
          [
            "This book {was written|הספר הזה *נכתב*} by Dan.",
            "The pictures {were painted|התמונות *צוירו*} by Tom.",
            "The cups {are made of|הכוסות *עשויות מ*זכוכית} glass.",
            "The bread {is baked|הלחם *נאפה*} every morning.",
            "The letters {are sent|המכתבים *נשלחים*} on Monday.",
          ],
          [
            ask("Who wrote the book?", "מי כתב את הספר?", ["Dan", "Tom", "Ben"]),
            ask("What are the cups made of?", "ממה עשויות הכוסות?", ["glass", "wood", "paper"]),
            ask("When is the bread baked?", "מתי אופים את הלחם?", ["every morning", "on Monday", "at night"]),
          ],
        ],
      ],
    },
    "reported-speech-1": {
      find: "המילים said, told, asked",
      words: ["said that", "told me to", "told us to", "told me not to", "told us not to", "asked me if", "asked me where"],
      texts: [
        [
          [
            "Dan {said that|דן *אמר ש*הוא עייף} he was tired.",
            "Tom {said that|תום *אמר ש*הוא רעב} he was hungry.",
            "Ben {said that|בן *אמר ש*הוא אוהב} he liked football.",
            "Dad {said that|אבא *אמר ש*יעזור לי} he would help me.",
            "Grandpa {told me to|סבא *אמר לי* ללבוש} wear a coat.",
          ],
          [
            ask("What did Dan say?", "מה דן אמר?", ["He was tired.", "He was hungry.", "He liked football."]),
            ask("What did Ben like?", "מה בן אהב?", ["football", "pizza", "chess"]),
            ask("What did Grandpa tell me to wear?", "מה סבא אמר לי ללבוש?", ["a coat", "a hat", "shoes"]),
          ],
        ],
        [
          [
            "The teacher {told us to|המורה *אמר לנו* לפתוח} open our books.",
            "He {told me to|הוא *אמר לי* לשבת} sit down.",
            "Dad {told me not to|אבא *אמר לי לא* לרוץ} run.",
            "Grandpa {told us not to|סבא *אמר לנו לא* לגעת} touch the oven.",
            "Tom {said that|תום *אמר ש*הוא מוכן} he was ready.",
          ],
          [
            ask("What did the teacher tell us to open?", "מה המורה אמר לנו לפתוח?", ["our books", "the door", "the window"]),
            ask("What did Dad tell me not to do?", "מה אבא אמר לי לא לעשות?", ["run", "sit down", "eat"]),
            ask("What did Grandpa tell us not to touch?", "במה סבא אמר לנו לא לגעת?", ["the oven", "the dog", "the books"]),
          ],
        ],
        [
          [
            "Ben {asked me if|בן *שאל אותי אם*} I was hungry.",
            "Tom {asked me where|תום *שאל אותי איפה*} I lived.",
            "I {said that|*אמרתי ש*אני גר} I lived in Haifa.",
            "He {asked me if|הוא *שאל אותי אם*} I had a dog.",
            "I {said that|*אמרתי ש*יש לי} I had a cat.",
          ],
          [
            ask("What did Tom ask me?", "מה תום שאל אותי?", ["where I lived", "if I was hungry", "if I had a dog"]),
            ask("Where did I live?", "איפה גרתי?", ["in Haifa", "in Eilat", "in Tel Aviv"]),
            ask("What did I have?", "מה היה לי?", ["a cat", "a dog", "a bird"]),
          ],
        ],
      ],
    },
    "relative-clauses-1": {
      find: "המילים who, which, that",
      words: ["who", "which", "that"],
      texts: [
        [
          [
            "I have a friend {who|חבר *ש*גר בחיפה} lives in Haifa.",
            "He has a dog {which|כלב *ש*רץ מהר} runs fast.",
            "The man {who|האיש *ש*גר כאן} lives here is a doctor.",
            "This is the bus {that|האוטובוס *ש*נוסע לחיפה} goes to Haifa.",
            "I know a boy {who|ילד *ש*יודע לשחות} can swim.",
          ],
          [
            ask("Where does my friend live?", "איפה החבר שלי גר?", ["in Haifa", "in Eilat", "here"]),
            ask("What is the man who lives here?", "מה האיש שגר כאן?", ["a doctor", "a teacher", "a driver"]),
            ask("Where does the bus go?", "לאן האוטובוס נוסע?", ["to Haifa", "to Eilat", "to school"]),
          ],
        ],
        [
          [
            "This is the book {which|הספר *ש*קראתי} I read.",
            "It is about a boy {who|ילד *ש*אוהב חיות} loves animals.",
            "He has a cat {that|חתול *ש*ישן הרבה} sleeps a lot.",
            "The boy {that|הילד *ש*שר} sings is Ben.",
            "I like stories {which|סיפורים *ש*מצחיקים} are funny.",
          ],
          [
            ask("The book is about a boy who loves ___.", "את מה הילד בספר אוהב?", ["animals", "books", "cars"]),
            ask("Who is the boy that sings?", "מי הילד ששר?", ["Ben", "Tom", "Dan"]),
            ask("I like stories which are ___.", "אילו סיפורים אני אוהב?", ["funny", "sad", "long"]),
          ],
        ],
        [
          [
            "Dad has a car {which|מכונית *ש*היא אדומה} is red.",
            "We have a teacher {who|מורה *ש*עוזר לנו} helps us.",
            "I have a bike {that|אופניים *ש*נוסעים מהר} goes fast.",
            "The boys {who|הבנים *ש*משחקים כדורגל} play football are my friends.",
            "This is the park {that|הפארק *ש*אני אוהב} I love.",
          ],
          [
            ask("What color is Dad's car?", "באיזה צבע המכונית של אבא?", ["red", "blue", "black"]),
            ask("Who helps us?", "מי עוזר לנו?", ["our teacher", "Dad", "the boys"]),
            ask("The boys who play football are my ___.", "מי הבנים שמשחקים כדורגל?", ["friends", "brothers", "teachers"]),
          ],
        ],
      ],
    },

    /* ── Vocabulary: the topic's words are the ones to find ── */
    "vocabulary": {
      find: "המילים מהשיעור",
      words: ["cat", "dog", "fish", "bird", "apple", "banana", "ice cream", "book", "pencil", "cup", "clock", "ball", "house", "car", "umbrella", "tree", "flower", "sun", "moon", "star"],
      texts: [
        [
          [
            "I have a {cat|*חתול*}.",
            "The {dog|*הכלב*} is big.",
            "I see a {bird|*ציפור*}.",
            "The {fish|*הדג*} is in the water.",
            "I like {ice cream|*גלידה*}.",
          ],
          [
            ask("The dog is ___.", "איך הכלב?", ["big", "small", "red"]),
            ask("Where is the fish?", "איפה הדג?", ["in the water", "in the tree", "on the bed"]),
            ask("I like ___.", "מה אני אוהב?", ["ice cream", "milk", "bread"]),
          ],
        ],
        [
          [
            "This is my {book|*הספר* שלי}.",
            "I have a red {pencil|*עיפרון*}.",
            "The {cup|*הכוס*} is on the table.",
            "The {clock|*השעון*} is on the wall.",
            "I play with a {ball|*כדור*}.",
          ],
          [
            ask("My pencil is ___.", "באיזה צבע העיפרון שלי?", ["red", "blue", "green"]),
            ask("Where is the cup?", "איפה הכוס?", ["on the table", "on the wall", "in the bag"]),
            ask("Where is the clock?", "איפה השעון?", ["on the wall", "on the table", "in the bag"]),
          ],
        ],
        [
          [
            "The {sun|*השמש*} is hot.",
            "I see a big {tree|*עץ*}.",
            "The {flower|*הפרח*} is yellow.",
            "At night, I see the {moon|*הירח*}.",
            "There is a {star|*כוכב*} in the sky.",
          ],
          [
            ask("The sun is ___.", "איך השמש?", ["hot", "cold", "blue"]),
            ask("The flower is ___.", "באיזה צבע הפרח?", ["yellow", "red", "blue"]),
            ask("What do I see at night?", "מה אני רואה בלילה?", ["the moon", "the sun", "a tree"]),
          ],
        ],
      ],
    },
    "vocab-animals": {
      find: "שמות החיות",
      words: ["cat", "dog", "fish", "bird", "cow", "horse", "pig", "duck", "rabbit", "lion", "elephant", "monkey"],
      texts: [
        [
          [
            "The {cow|*הפרה*} gives milk.",
            "The {horse|*הסוס*} runs fast.",
            "The {duck|*הברווז*} swims.",
            "The {rabbit|*הארנב*} eats a carrot.",
            "The {dog|*הכלב*} sleeps.",
          ],
          [
            ask("What does the cow give?", "מה הפרה נותנת?", ["milk", "eggs", "water"]),
            ask("The horse runs ___.", "איך הסוס רץ?", ["fast", "slow", "home"]),
            ask("The rabbit eats a ___.", "מה הארנב אוכל?", ["carrot", "cake", "banana"]),
          ],
        ],
        [
          [
            "The {lion|*האריה*} is big.",
            "The {elephant|*הפיל*} has a long nose.",
            "The {monkey|*הקוף*} eats a banana.",
            "The {bird|*הציפור*} sings.",
            "The {fish|*הדג*} swims.",
          ],
          [
            ask("The monkey eats a ___.", "מה הקוף אוכל?", ["banana", "carrot", "cake"]),
            ask("The elephant has a long ___.", "מה ארוך לפיל?", ["nose", "tail", "leg"]),
            ask("The lion is ___.", "איך האריה?", ["big", "small", "pink"]),
          ],
        ],
        [
          [
            "I have a {cat|*חתול*}.",
            "My {dog|*הכלב* שלי} is brown.",
            "My {bird|*הציפור* שלי} is yellow.",
            "My {fish|*הדג* שלי} is orange.",
            "My {rabbit|*הארנב* שלי} is white.",
          ],
          [
            ask("My bird is ___.", "באיזה צבע הציפור שלי?", ["yellow", "orange", "white"]),
            ask("My fish is ___.", "באיזה צבע הדג שלי?", ["orange", "yellow", "white"]),
            ask("My rabbit is ___.", "באיזה צבע הארנב שלי?", ["white", "yellow", "orange"]),
          ],
        ],
      ],
    },
    "vocab-food": {
      find: "המאכלים",
      words: ["apple", "banana", "orange", "oranges", "carrot", "bread", "cheese", "egg", "milk", "water", "pizza", "cake", "ice cream"],
      texts: [
        [
          [
            "I eat {bread|*לחם*} in the morning.",
            "I like white {cheese|*גבינה*}.",
            "I eat an {egg|*ביצה*}.",
            "I drink {milk|*חלב*}.",
            "Dad drinks {water|*מים*}.",
          ],
          [
            ask("What do I drink?", "מה אני שותה?", ["milk", "water", "juice"]),
            ask("What does Dad drink?", "מה אבא שותה?", ["water", "milk", "tea"]),
            ask("I eat an ___.", "מה אני אוכל?", ["egg", "apple", "orange"]),
          ],
        ],
        [
          [
            "The {apple|*התפוח*} is red.",
            "The {banana|*הבננה*} is yellow.",
            "I like {oranges|*תפוזים*}.",
            "The rabbit eats a {carrot|*גזר*}.",
            "I eat a {banana|*בננה*} every day.",
          ],
          [
            ask("The apple is ___.", "באיזה צבע התפוח?", ["red", "yellow", "blue"]),
            ask("What does the rabbit eat?", "מה הארנב אוכל?", ["a carrot", "an apple", "a cake"]),
            ask("The banana is ___.", "באיזה צבע הבננה?", ["yellow", "red", "green"]),
          ],
        ],
        [
          [
            "We have a big {cake|*עוגה*}.",
            "We eat {pizza|*פיצה*}.",
            "I like {ice cream|*גלידה*}.",
            "Ben drinks {water|*מים*}.",
            "Tom eats a lot of {cake|*עוגה*}.",
          ],
          [
            ask("We have a big ___.", "מה גדול?", ["cake", "pizza", "cheese"]),
            ask("What does Ben drink?", "מה בן שותה?", ["water", "milk", "juice"]),
            ask("I like ___.", "מה אני אוהב?", ["ice cream", "cheese", "bread"]),
          ],
        ],
      ],
    },
    "vocab-colors": {
      find: "הצבעים",
      words: ["red", "blue", "green", "yellow", "orange", "purple", "pink", "brown", "black", "white"],
      texts: [
        [
          [
            "The sky is {blue|*כחולים*}.",
            "The grass is {green|*ירוק*}.",
            "The sun is {yellow|*צהובה*}.",
            "The apple is {red|*אדום*}.",
            "My dog is {brown|*חום*}.",
          ],
          [
            ask("The grass is ___.", "באיזה צבע הדשא?", ["green", "blue", "red"]),
            ask("The apple is ___.", "באיזה צבע התפוח?", ["red", "yellow", "green"]),
            ask("My dog is ___.", "באיזה צבע הכלב שלי?", ["brown", "black", "white"]),
          ],
        ],
        [
          [
            "I have a {black|*שחור*} cat.",
            "Snow is {white|*לבן*}.",
            "My bag is {purple|*סגול*}.",
            "The flower is {pink|*ורוד*}.",
            "The carrot is {orange|*כתום*}.",
          ],
          [
            ask("Snow is ___.", "באיזה צבע השלג?", ["white", "black", "pink"]),
            ask("My bag is ___.", "באיזה צבע התיק שלי?", ["purple", "pink", "orange"]),
            ask("The carrot is ___.", "באיזה צבע הגזר?", ["orange", "purple", "white"]),
          ],
        ],
        [
          [
            "Tom has a {red|*אדומה*} car.",
            "Ben has a {blue|*כחולים*} bike.",
            "The bus is {yellow|*צהוב*}.",
            "The leaves are {green|*ירוקים*}.",
            "The night is {black|*שחור*}.",
          ],
          [
            ask("Tom's car is ___.", "באיזה צבע המכונית של תום?", ["red", "blue", "yellow"]),
            ask("The bus is ___.", "באיזה צבע האוטובוס?", ["yellow", "green", "black"]),
            ask("Ben has a ___ bike.", "באיזה צבע האופניים של בן?", ["blue", "red", "green"]),
          ],
        ],
      ],
    },
    "vocab-numbers": {
      find: "המספרים",
      words: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
      texts: [
        [
          [
            "I have {one|*אחד*} dog.",
            "I have {two|*שני*} cats.",
            "Ben has {three|*שלושה*} fish.",
            "Tom has {four|*ארבע*} birds.",
            "Dan has {five|*חמישה*} rabbits.",
          ],
          [
            ask("How many cats do I have?", "כמה חתולים יש לי?", ["two", "one", "three"]),
            ask("How many birds does Tom have?", "כמה ציפורים יש לתום?", ["four", "five", "three"]),
            ask("How many rabbits does Dan have?", "כמה ארנבים יש לדן?", ["five", "four", "two"]),
          ],
        ],
        [
          [
            "There are {six|*שישה*} chairs.",
            "There are {seven|*שבעה*} books.",
            "There are {eight|*שמונה*} pens.",
            "There are {nine|*תשע*} cups.",
            "There are {ten|*עשרה*} boys.",
          ],
          [
            ask("How many books are there?", "כמה ספרים יש?", ["seven", "six", "eight"]),
            ask("How many cups are there?", "כמה כוסות יש?", ["nine", "ten", "eight"]),
            ask("How many boys are there?", "כמה בנים יש?", ["ten", "nine", "six"]),
          ],
        ],
        [
          [
            "I am {ten|*עשר*} years old.",
            "My brother is {six|*שש*}.",
            "The baby is {one|*אחת* – בן שנה}.",
            "Grandpa has {two|*שני*} dogs.",
            "We have {three|*שלוש*} cars.",
          ],
          [
            ask("How old am I?", "בן כמה אני?", ["ten", "six", "one"]),
            ask("How old is my brother?", "בן כמה אחי?", ["six", "ten", "two"]),
            ask("How many dogs does Grandpa have?", "כמה כלבים יש לסבא?", ["two", "three", "one"]),
          ],
        ],
      ],
    },
    "vocab-body": {
      find: "חלקי הגוף",
      words: ["head", "hair", "eye", "eyes", "ear", "ears", "nose", "mouth", "tooth", "teeth", "hand", "hands", "arm", "arms", "leg", "legs", "foot", "feet"],
      texts: [
        [
          [
            "I have two {eyes|*עיניים*}.",
            "I have two {ears|*אוזניים*}.",
            "I have one {nose|*אף*}.",
            "I have one {mouth|*פה*}.",
            "My {hair|*השיער* שלי} is black.",
          ],
          [
            ask("How many ears do I have?", "כמה אוזניים יש לי?", ["two", "one", "three"]),
            ask("My hair is ___.", "באיזה צבע השיער שלי?", ["black", "red", "white"]),
            ask("How many noses do I have?", "כמה אפים יש לי?", ["one", "two", "three"]),
          ],
        ],
        [
          [
            "I write with my {hand|*יד*}.",
            "I run with my {legs|*רגליים*}.",
            "I eat with my {mouth|*פה*}.",
            "I see with my {eyes|*עיניים*}.",
            "I hear with my {ears|*אוזניים*}.",
          ],
          [
            ask("I write with my ___.", "במה אני כותב?", ["hand", "leg", "mouth"]),
            ask("I hear with my ___.", "במה אני שומע?", ["ears", "eyes", "hand"]),
            ask("I run with my ___.", "במה אני רץ?", ["legs", "ears", "eyes"]),
          ],
        ],
        [
          [
            "Tom has a hat on his {head|*ראש*}.",
            "He has a ball in his {hand|*יד*}.",
            "He kicks it with his {foot|*כף הרגל*}.",
            "He brushes his {teeth|*שיניים*}.",
            "His {arm|*הזרוע* שלו} is strong.",
          ],
          [
            ask("Where is Tom's hat?", "איפה הכובע של תום?", ["on his head", "on his foot", "in his hand"]),
            ask("What does he kick the ball with?", "במה הוא בועט בכדור?", ["his foot", "his hand", "his head"]),
            ask("What does he brush?", "מה הוא מצחצח?", ["his teeth", "his hair", "his arm"]),
          ],
        ],
      ],
    },
    "vocab-clothes": {
      find: "הבגדים",
      words: ["shirt", "pants", "coat", "hat", "shoes", "socks", "scarf", "gloves"],
      texts: [
        [
          [
            "It is cold. I wear a {coat|*מעיל*}.",
            "I wear a {hat|*כובע*}.",
            "I wear a {scarf|*צעיף*}.",
            "I wear {gloves|*כפפות*}.",
            "I wear warm {socks|*גרביים*}.",
          ],
          [
            ask("Is it hot?", "האם חם?", ["No, it is cold.", "Yes, it is.", "Yes, it is hot."]),
            ask("I wear warm ___.", "מה חם?", ["socks", "shoes", "shirts"]),
            ask("I wear a ___ on my head.", "מה אני חובש על הראש?", ["hat", "scarf", "coat"]),
          ],
        ],
        [
          [
            "It is hot. I wear a {shirt|*חולצה*}.",
            "I wear short {pants|*מכנסיים*}.",
            "My {shoes|*הנעליים* שלי} are white.",
            "I don't wear {socks|*גרביים*}.",
            "I wear a {hat|*כובע*} in the sun.",
          ],
          [
            ask("My shoes are ___.", "באיזה צבע הנעליים שלי?", ["white", "black", "red"]),
            ask("Do I wear socks?", "האם אני לובש גרביים?", ["No, I don't.", "Yes, I do.", "Yes, I am."]),
            ask("Where do I wear a hat?", "איפה אני חובש כובע?", ["in the sun", "in bed", "in the bath"]),
          ],
        ],
        [
          [
            "Ben has a blue {shirt|*חולצה*}.",
            "His {pants|*המכנסיים* שלו} are black.",
            "His {shoes|*הנעליים* שלו} are new.",
            "His {coat|*המעיל* שלו} is green.",
            "His {socks|*הגרביים* שלו} are red.",
          ],
          [
            ask("Ben's shirt is ___.", "באיזה צבע החולצה של בן?", ["blue", "black", "green"]),
            ask("His coat is ___.", "באיזה צבע המעיל שלו?", ["green", "red", "blue"]),
            ask("His shoes are ___.", "איך הנעליים שלו?", ["new", "old", "red"]),
          ],
        ],
      ],
    },
    "vocab-family": {
      find: "בני המשפחה",
      words: ["family", "father", "brother", "brothers", "baby", "grandfather"],
      texts: [
        [
          [
            "This is my {family|*המשפחה* שלי}.",
            "My {father|*אבא* שלי} is tall.",
            "My {brother|*אחי*} is ten.",
            "The {baby|*התינוק*} is small.",
            "My {grandfather|*סבא* שלי} is old.",
          ],
          [
            ask("My father is ___.", "איך אבא שלי?", ["tall", "small", "old"]),
            ask("How old is my brother?", "בן כמה אחי?", ["ten", "two", "five"]),
            ask("The baby is ___.", "איך התינוק?", ["small", "tall", "old"]),
          ],
        ],
        [
          [
            "My {grandfather|*סבא* שלי} has a garden.",
            "My {father|*אבא* שלי} helps him.",
            "My {brother|*אחי*} plays there.",
            "The {baby|*התינוק*} sleeps.",
            "My {family|*המשפחה* שלי} is happy.",
          ],
          [
            ask("Who has a garden?", "למי יש גינה?", ["my grandfather", "my father", "my brother"]),
            ask("Who sleeps?", "מי ישן?", ["the baby", "my brother", "my father"]),
            ask("Who helps Grandfather?", "מי עוזר לסבא?", ["my father", "my brother", "the baby"]),
          ],
        ],
        [
          [
            "We are a big {family|*משפחה*}.",
            "I have two {brothers|*אחים*}.",
            "My {father|*אבא* שלי} is a doctor.",
            "My {grandfather|*סבא* שלי} lives with us.",
            "We have a new {baby|*תינוק*}.",
          ],
          [
            ask("How many brothers do I have?", "כמה אחים יש לי?", ["two", "one", "three"]),
            ask("What is my father?", "מה העבודה של אבא שלי?", ["a doctor", "a teacher", "a driver"]),
            ask("Who lives with us?", "מי גר איתנו?", ["my grandfather", "my brother", "the doctor"]),
          ],
        ],
      ],
    },
    "vocab-school": {
      find: "כלי בית הספר",
      words: ["book", "notebook", "pencil", "pen", "eraser", "ruler", "scissors", "bag", "computer", "clock"],
      texts: [
        [
          [
            "I have a big {bag|*תיק*}.",
            "In my {bag|*התיק* שלי}, there is a {book|*ספר*}.",
            "There is a {notebook|*מחברת*} too.",
            "There is a {pencil|*עיפרון*}.",
            "There is an {eraser|*מחק*}.",
          ],
          [
            ask("Is my bag big?", "האם התיק שלי גדול?", ["Yes, it is.", "No, it isn't.", "Yes, I do."]),
            ask("What is in my bag?", "מה יש בתיק שלי?", ["a book", "a computer", "a clock"]),
            ask("There is an ___.", "מה עוד יש בתיק?", ["eraser", "pencil", "book"]),
          ],
        ],
        [
          [
            "I write with a {pen|*עט*}.",
            "I cut with {scissors|*מספריים*}.",
            "I draw lines with a {ruler|*סרגל*}.",
            "The {clock|*השעון*} is on the wall.",
            "The {computer|*המחשב*} is on the desk.",
          ],
          [
            ask("I cut with ___.", "במה אני גוזר?", ["scissors", "a pen", "a ruler"]),
            ask("Where is the clock?", "איפה השעון?", ["on the wall", "on the desk", "in the bag"]),
            ask("I write with a ___.", "במה אני כותב?", ["pen", "ruler", "clock"]),
          ],
        ],
        [
          [
            "Tom has a red {pencil|*עיפרון*}.",
            "Ben has a blue {pen|*עט*}.",
            "Dan has a long {ruler|*סרגל*}.",
            "My {notebook|*המחברת* שלי} is green.",
            "My {book|*הספר* שלי} is new.",
          ],
          [
            ask("Tom has a red ___.", "מה יש לתום?", ["pencil", "pen", "ruler"]),
            ask("Who has a long ruler?", "למי יש סרגל ארוך?", ["Dan", "Ben", "Tom"]),
            ask("My notebook is ___.", "באיזה צבע המחברת שלי?", ["green", "red", "blue"]),
          ],
        ],
      ],
    },
    "vocab-home": {
      find: "הדברים בבית",
      words: ["house", "door", "window", "windows", "bed", "table", "chair", "sofa", "lamp", "bath", "tv"],
      texts: [
        [
          [
            "This is my {house|*הבית* שלי}.",
            "It has a red {door|*דלת*}.",
            "It has big {windows|*חלונות*}.",
            "In my room, there is a {bed|*מיטה*}.",
            "There is a {lamp|*מנורה*} too.",
          ],
          [
            ask("The door is ___.", "באיזה צבע הדלת?", ["red", "blue", "white"]),
            ask("The windows are ___.", "איך החלונות?", ["big", "small", "red"]),
            ask("What is in my room?", "מה יש בחדר שלי?", ["a bed", "a bath", "a sofa"]),
          ],
        ],
        [
          [
            "We eat at the {table|*השולחן*}.",
            "I sit on a {chair|*כיסא*}.",
            "Dad sits on the {sofa|*הספה*}.",
            "We watch {TV|*טלוויזיה*}.",
            "The baby is in the {bath|*אמבטיה*}.",
          ],
          [
            ask("Where does Dad sit?", "איפה אבא יושב?", ["on the sofa", "on a chair", "on the bed"]),
            ask("Where is the baby?", "איפה התינוק?", ["in the bath", "on the sofa", "at the table"]),
            ask("We eat at the ___.", "איפה אנחנו אוכלים?", ["table", "sofa", "door"]),
          ],
        ],
        [
          [
            "My cat sleeps on my {bed|*המיטה*}.",
            "My dog sleeps near the {door|*הדלת*}.",
            "The bird looks out the {window|*החלון*}.",
            "My ball is under the {chair|*הכיסא*}.",
            "The {lamp|*המנורה*} is on.",
          ],
          [
            ask("Where does my cat sleep?", "איפה החתול שלי ישן?", ["on my bed", "near the door", "on the sofa"]),
            ask("Where is my ball?", "איפה הכדור שלי?", ["under the chair", "on the bed", "near the door"]),
            ask("Where does my dog sleep?", "איפה הכלב שלי ישן?", ["near the door", "on my bed", "under the chair"]),
          ],
        ],
      ],
    },
    "vocab-kitchen": {
      find: "כלי המטבח",
      words: ["plate", "plates", "cup", "glass", "bowl", "fork", "forks", "spoon", "knife", "pot", "pan", "kettle", "oven", "fridge"],
      texts: [
        [
          [
            "The milk is in the {fridge|*המקרר*}.",
            "The cake is in the {oven|*התנור*}.",
            "The soup is in the {pot|*הסיר*}.",
            "The egg is in the {pan|*המחבת*}.",
            "The water is in the {kettle|*הקומקום*}.",
          ],
          [
            ask("Where is the milk?", "איפה החלב?", ["in the fridge", "in the oven", "in the pot"]),
            ask("Where is the cake?", "איפה העוגה?", ["in the oven", "in the fridge", "in the pan"]),
            ask("Where is the soup?", "איפה המרק?", ["in the pot", "in the kettle", "in the oven"]),
          ],
        ],
        [
          [
            "I eat soup with a {spoon|*כף*}.",
            "I eat rice with a {fork|*מזלג*}.",
            "I cut bread with a {knife|*סכין*}.",
            "The food is on my {plate|*הצלחת*}.",
            "The salad is in a {bowl|*קערה*}.",
          ],
          [
            ask("I eat soup with a ___.", "במה אני אוכל מרק?", ["spoon", "fork", "knife"]),
            ask("I cut bread with a ___.", "במה אני חותך לחם?", ["knife", "spoon", "fork"]),
            ask("Where is the food?", "איפה האוכל?", ["on my plate", "in a cup", "in the oven"]),
          ],
        ],
        [
          [
            "I drink tea from a {cup|*כוס*}.",
            "I drink water from a {glass|*כוס זכוכית*}.",
            "Dad washes the {plates|*הצלחות*}.",
            "Ben puts the {forks|*המזלגות*} on the table.",
            "The {kettle|*הקומקום*} is hot.",
          ],
          [
            ask("What do I drink from a cup?", "מה אני שותה מכוס?", ["tea", "water", "milk"]),
            ask("Who washes the plates?", "מי שוטף את הצלחות?", ["Dad", "Ben", "Tom"]),
            ask("The kettle is ___.", "איך הקומקום?", ["hot", "cold", "new"]),
          ],
        ],
      ],
    },
    "vocab-nature": {
      find: "הדברים בטבע",
      words: ["sun", "cloud", "rain", "snow", "wind", "rainbow", "moon", "star", "stars", "tree", "flower", "flowers"],
      texts: [
        [
          [
            "The {sun|*השמש*} is hot today.",
            "There is a white {cloud|*ענן*}.",
            "Now there is {rain|*גשם*}.",
            "After the {rain|*הגשם*}, I see a {rainbow|*קשת*}.",
            "The {wind|*הרוח*} is strong.",
          ],
          [
            ask("The cloud is ___.", "באיזה צבע הענן?", ["white", "black", "blue"]),
            ask("What do I see after the rain?", "מה אני רואה אחרי הגשם?", ["a rainbow", "the moon", "snow"]),
            ask("Is the sun hot?", "האם השמש חמה?", ["Yes, it is.", "No, it isn't.", "Yes, I am."]),
          ],
        ],
        [
          [
            "At night, I see the {moon|*הירח*}.",
            "I see a lot of {stars|*כוכבים*}.",
            "The {tree|*העץ*} is tall.",
            "The {flowers|*הפרחים*} are red.",
            "There is {snow|*שלג*} on the mountain.",
          ],
          [
            ask("What do I see at night?", "מה אני רואה בלילה?", ["the moon", "the sun", "a rainbow"]),
            ask("The flowers are ___.", "באיזה צבע הפרחים?", ["red", "white", "blue"]),
            ask("Where is the snow?", "איפה השלג?", ["on the mountain", "on the tree", "on the moon"]),
          ],
        ],
        [
          [
            "I sit under a big {tree|*עץ*}.",
            "I smell a {flower|*פרח*}.",
            "The {sun|*השמש*} is yellow.",
            "There is no {wind|*רוח*} today.",
            "There is no {cloud|*ענן*} in the sky.",
          ],
          [
            ask("Where do I sit?", "איפה אני יושב?", ["under a big tree", "on a flower", "in the sun"]),
            ask("The sun is ___.", "באיזה צבע השמש?", ["yellow", "red", "white"]),
            ask("Is there wind today?", "האם יש רוח היום?", ["No, there isn't.", "Yes, there is.", "Yes, it is."]),
          ],
        ],
      ],
    },
    "vocab-transport": {
      find: "כלי התחבורה",
      words: ["car", "cars", "bus", "truck", "train", "plane", "boat", "boats", "bike", "helicopter"],
      texts: [
        [
          [
            "I go to school by {bus|*אוטובוס*}.",
            "Dad goes to work by {car|*מכונית*}.",
            "Ben rides his {bike|*אופניים*}.",
            "Grandpa goes by {train|*רכבת*}.",
            "The {truck|*המשאית*} is very big.",
          ],
          [
            ask("How do I go to school?", "איך אני נוסע לבית הספר?", ["by bus", "by car", "by train"]),
            ask("How does Grandpa go?", "איך סבא נוסע?", ["by train", "by bus", "by bike"]),
            ask("The truck is very ___.", "איך המשאית?", ["big", "small", "fast"]),
          ],
        ],
        [
          [
            "The {plane|*המטוס*} flies in the sky.",
            "The {boat|*הסירה*} is on the sea.",
            "The {helicopter|*המסוק*} is red.",
            "The {train|*הרכבת*} is long.",
            "My {bike|*האופניים* שלי} is new.",
          ],
          [
            ask("Where is the boat?", "איפה הסירה?", ["on the sea", "in the sky", "on the road"]),
            ask("The helicopter is ___.", "באיזה צבע המסוק?", ["red", "blue", "green"]),
            ask("The train is ___.", "איך הרכבת?", ["long", "red", "new"]),
          ],
        ],
        [
          [
            "There are many {cars|*מכוניות*} on the road.",
            "A {bus|*אוטובוס*} stops here.",
            "A {truck|*משאית*} brings food.",
            "We fly in a {plane|*מטוס*} to Eilat.",
            "I like {boats|*סירות*}.",
          ],
          [
            ask("What stops here?", "מה עוצר כאן?", ["a bus", "a truck", "a plane"]),
            ask("What brings food?", "מה מביא אוכל?", ["a truck", "a bus", "a boat"]),
            ask("How do we go to Eilat?", "איך אנחנו נוסעים לאילת?", ["by plane", "by boat", "by bike"]),
          ],
        ],
      ],
    },
    "vocab-feelings": {
      find: "מילות הרגשות",
      words: ["happy", "sad", "angry", "scared", "tired", "surprised", "hungry", "sick"],
      texts: [
        [
          [
            "Today is my birthday. I am {happy|*שמח*}.",
            "Tom is {sad|*עצוב*} today.",
            "Dan is {tired|*עייף*}.",
            "Ben is {hungry|*רעב*}.",
            "The baby is {sick|*חולה*}.",
          ],
          [
            ask("Why am I happy?", "למה אני שמח?", ["It is my birthday.", "I am sick.", "I am tired."]),
            ask("Who is hungry?", "מי רעב?", ["Ben", "Dan", "Tom"]),
            ask("The baby is ___.", "איך התינוק?", ["sick", "happy", "angry"]),
          ],
        ],
        [
          [
            "The dog is {scared|*מפחד*} of the cat.",
            "The cat is {angry|*כועס*}.",
            "Dad is {surprised|*מופתע*}.",
            "I am {happy|*שמח*} to see you.",
            "My brother is {tired|*עייף*} at night.",
          ],
          [
            ask("The dog is scared of the ___.", "ממי הכלב מפחד?", ["cat", "baby", "dad"]),
            ask("How is the cat?", "איך החתול?", ["angry", "scared", "tired"]),
            ask("How is Dad?", "איך אבא?", ["surprised", "angry", "sick"]),
          ],
        ],
        [
          [
            "Ben is {sick|*חולה*} today.",
            "He is {sad|*עצוב*}.",
            "He is not {hungry|*רעב*}.",
            "He is very {tired|*עייף*}.",
            "He gets a gift. He is {surprised|*מופתע*}.",
          ],
          [
            ask("Is Ben sick?", "האם בן חולה?", ["Yes, he is.", "No, he isn't.", "Yes, I am."]),
            ask("Is Ben hungry?", "האם בן רעב?", ["No, he isn't.", "Yes, he is.", "No, I am not."]),
            ask("How is Ben when he gets a gift?", "איך בן מרגיש כשהוא מקבל מתנה?", ["surprised", "sad", "angry"]),
          ],
        ],
      ],
    },
    "vocab-opposites": {
      find: "ההפכים",
      words: ["big", "small", "hot", "cold", "fast", "slow", "old", "new", "full", "empty", "open", "closed"],
      texts: [
        [
          [
            "The elephant is {big|*גדול*}.",
            "The mouse is {small|*קטן*}.",
            "The sun is {hot|*חמה*}.",
            "The ice is {cold|*קר*}.",
            "The car is {fast|*מהירה*}.",
          ],
          [
            ask("The mouse is ___.", "איך העכבר?", ["small", "big", "fast"]),
            ask("The ice is ___.", "איך הקרח?", ["cold", "hot", "big"]),
            ask("The car is ___.", "איך המכונית?", ["fast", "slow", "cold"]),
          ],
        ],
        [
          [
            "My bike is {old|*ישנים*}.",
            "Ben's bike is {new|*חדשים*}.",
            "The turtle is {slow|*איטי*}.",
            "The cup is {full|*מלאה*}.",
            "The box is {empty|*ריקה*}.",
          ],
          [
            ask("Is my bike new?", "האם האופניים שלי חדשים?", ["No, it is old.", "Yes, it is.", "Yes, it is new."]),
            ask("The cup is ___.", "איך הכוס?", ["full", "empty", "old"]),
            ask("The box is ___.", "איך הקופסה?", ["empty", "full", "new"]),
          ],
        ],
        [
          [
            "The door is {open|*פתוחה*}.",
            "The window is {closed|*סגור*}.",
            "The tea is {hot|*חם*}.",
            "The milk is {cold|*קר*}.",
            "The cake is {big|*גדולה*}.",
          ],
          [
            ask("Is the door closed?", "האם הדלת סגורה?", ["No, it is open.", "Yes, it is.", "Yes, it is closed."]),
            ask("The milk is ___.", "איך החלב?", ["cold", "hot", "open"]),
            ask("The window is ___.", "איך החלון?", ["closed", "open", "empty"]),
          ],
        ],
      ],
    },
    "vocab-actions": {
      find: "הפעלים",
      words: ["run", "jump", "swim", "eat", "drink", "sleep", "read", "reads", "write", "sing", "climb", "cook", "cooks", "play"],
      texts: [
        [
          [
            "I {run|*רץ*} in the park.",
            "I {jump|*קופץ*} high.",
            "I {swim|*שוחה*} in the sea.",
            "I {climb|*מטפס*} a tree.",
            "I {play|*משחק*} with my dog.",
          ],
          [
            ask("Where do I swim?", "איפה אני שוחה?", ["in the sea", "in the park", "in a tree"]),
            ask("What do I climb?", "על מה אני מטפס?", ["a tree", "a wall", "a car"]),
            ask("Who do I play with?", "עם מי אני משחק?", ["my dog", "my cat", "my dad"]),
          ],
        ],
        [
          [
            "Dad {cooks|אבא *מבשל*} dinner.",
            "We {eat|*אוכלים*} together.",
            "I {drink|*שותה*} juice.",
            "Ben {reads|בן *קורא*} a book.",
            "At night, we {sleep|*ישנים*}.",
          ],
          [
            ask("Who cooks dinner?", "מי מבשל ארוחת ערב?", ["Dad", "Ben", "I"]),
            ask("What do I drink?", "מה אני שותה?", ["juice", "milk", "water"]),
            ask("What does Ben read?", "מה בן קורא?", ["a book", "a letter", "a story"]),
          ],
        ],
        [
          [
            "In class, we {read|*קוראים*} stories.",
            "We {write|*כותבים*} in our notebooks.",
            "We {sing|*שרים*} songs.",
            "At break, we {run|*רצים*} outside.",
            "We {play|*משחקים*} football.",
          ],
          [
            ask("What do we sing?", "מה אנחנו שרים?", ["songs", "stories", "football"]),
            ask("Where do we write?", "איפה אנחנו כותבים?", ["in our notebooks", "on the wall", "on the table"]),
            ask("What do we play?", "במה אנחנו משחקים?", ["football", "chess", "tennis"]),
          ],
        ],
      ],
    },
    "vocab-places": {
      find: "המקומות",
      words: ["school", "hospital", "synagogue", "library", "supermarket", "park", "post office", "police station", "fire station", "restaurant", "bakery", "bus stop"],
      texts: [
        [
          [
            "I learn at {school|*בית הספר*}.",
            "I read books at the {library|*הספרייה*}.",
            "We buy food at the {supermarket|*הסופרמרקט*}.",
            "We play in the {park|*הפארק*}.",
            "We pray at the {synagogue|*בית הכנסת*}.",
          ],
          [
            ask("Where do I read books?", "איפה אני קורא ספרים?", ["at the library", "at the park", "at the bakery"]),
            ask("Where do we buy food?", "איפה אנחנו קונים אוכל?", ["at the supermarket", "at school", "at the hospital"]),
            ask("Where do we play?", "איפה אנחנו משחקים?", ["in the park", "in the library", "in the hospital"]),
          ],
        ],
        [
          [
            "Doctors work at the {hospital|*בית החולים*}.",
            "We buy bread at the {bakery|*המאפייה*}.",
            "We eat at a {restaurant|*מסעדה*}.",
            "I wait at the {bus stop|*תחנת האוטובוס*}.",
            "I send a letter at the {post office|*סניף הדואר*}.",
          ],
          [
            ask("Where do doctors work?", "איפה רופאים עובדים?", ["at the hospital", "at the bakery", "at the bus stop"]),
            ask("Where do we buy bread?", "איפה אנחנו קונים לחם?", ["at the bakery", "at the restaurant", "at the post office"]),
            ask("Where do I wait?", "איפה אני מחכה?", ["at the bus stop", "at the hospital", "at school"]),
          ],
        ],
        [
          [
            "The {fire station|*תחנת הכיבוי*} is near my house.",
            "The {police station|*תחנת המשטרה*} is next to it.",
            "My {school|*בית הספר* שלי} is big.",
            "The {park|*הפארק*} is green.",
            "The {library|*הספרייה*} is open.",
          ],
          [
            ask("What is near my house?", "מה קרוב לבית שלי?", ["the fire station", "the hospital", "the bakery"]),
            ask("My school is ___.", "איך בית הספר שלי?", ["big", "green", "small"]),
            ask("The park is ___.", "איך הפארק?", ["green", "big", "closed"]),
          ],
        ],
      ],
    },
    "vocab-jobs": {
      find: "המקצועות",
      words: ["doctor", "teacher", "farmer", "police officer", "firefighter", "chef", "pilot", "bus driver", "builder", "mail carrier", "dentist", "vet"],
      texts: [
        [
          [
            "Dad is a {doctor|*רופא*}.",
            "Grandpa is a {farmer|*חקלאי*}.",
            "Tom's dad is a {pilot|*טייס*}.",
            "Ben's dad is a {chef|*שף*}.",
            "Dan's dad is a {teacher|*מורה*}.",
          ],
          [
            ask("What is Grandpa?", "מה המקצוע של סבא?", ["a farmer", "a pilot", "a chef"]),
            ask("Who is a pilot?", "מי טייס?", ["Tom's dad", "Ben's dad", "Dan's dad"]),
            ask("What is Ben's dad?", "מה המקצוע של אבא של בן?", ["a chef", "a doctor", "a farmer"]),
          ],
        ],
        [
          [
            "A {vet|*וטרינר*} helps sick animals.",
            "A {dentist|*רופא שיניים*} looks at your teeth.",
            "A {firefighter|*כבאי*} puts out fires.",
            "A {builder|*פועל בניין*} builds houses.",
            "A {bus driver|*נהג אוטובוס*} drives a bus.",
          ],
          [
            ask("Who helps sick animals?", "מי עוזר לחיות חולות?", ["a vet", "a dentist", "a builder"]),
            ask("Who builds houses?", "מי בונה בתים?", ["a builder", "a firefighter", "a vet"]),
            ask("Who looks at your teeth?", "מי בודק את השיניים?", ["a dentist", "a vet", "a bus driver"]),
          ],
        ],
        [
          [
            "The {police officer|*השוטר*} stops the cars.",
            "The {mail carrier|*הדוור*} brings letters.",
            "The {teacher|*המורה*} reads a story.",
            "The {doctor|*הרופא*} helps Ben.",
            "The {chef|*השף*} makes pizza.",
          ],
          [
            ask("Who brings letters?", "מי מביא מכתבים?", ["the mail carrier", "the chef", "the police officer"]),
            ask("What does the chef make?", "מה השף מכין?", ["pizza", "a story", "letters"]),
            ask("Who helps Ben?", "מי עוזר לבן?", ["the doctor", "the police officer", "the chef"]),
          ],
        ],
      ],
    },
    "vocab-hobbies": {
      find: "התחביבים",
      words: ["football", "basketball", "tennis", "ping-pong", "chess", "guitar", "drums", "piano", "painting", "photography", "skateboarding", "fishing"],
      texts: [
        [
          [
            "Tom plays {football|*כדורגל*}.",
            "Ben plays {basketball|*כדורסל*}.",
            "Dan plays {tennis|*טניס*}.",
            "I play {chess|*שחמט*} with Grandpa.",
            "We play {ping-pong|*טניס שולחן*} at school.",
          ],
          [
            ask("What does Ben play?", "במה בן משחק?", ["basketball", "football", "tennis"]),
            ask("Who do I play chess with?", "עם מי אני משחק שחמט?", ["Grandpa", "Tom", "Dad"]),
            ask("Where do we play ping-pong?", "איפה אנחנו משחקים טניס שולחן?", ["at school", "at home", "in the park"]),
          ],
        ],
        [
          [
            "Adam plays the {guitar|*גיטרה*}.",
            "Omer plays the {drums|*תופים*}.",
            "I play the {piano|*פסנתר*}.",
            "Noam likes {painting|*ציור*}.",
            "Guy likes {photography|*צילום*}.",
          ],
          [
            ask("What does Omer play?", "על מה עומר מנגן?", ["the drums", "the guitar", "the piano"]),
            ask("What do I play?", "על מה אני מנגן?", ["the piano", "the drums", "the guitar"]),
            ask("What does Noam like?", "מה נועם אוהב?", ["painting", "photography", "fishing"]),
          ],
        ],
        [
          [
            "On Friday, Dad and I go {fishing|*לדוג*}.",
            "Tom loves {skateboarding|*סקייטבורד*}.",
            "Ben loves {football|*כדורגל*}.",
            "Dan takes pictures. He loves {photography|*צילום*}.",
            "I love {chess|*שחמט*}.",
          ],
          [
            ask("What do Dad and I do on Friday?", "מה אבא ואני עושים ביום שישי?", ["go fishing", "play chess", "play football"]),
            ask("What does Tom love?", "מה תום אוהב?", ["skateboarding", "fishing", "chess"]),
            ask("What does Dan love?", "מה דן אוהב?", ["photography", "painting", "football"]),
          ],
        ],
      ],
    },
    "vocab-holidays": {
      find: "הדברים של החגים",
      words: ["candles", "challah", "kiddush cup", "apple and honey", "shofar", "sukkah", "menorah", "dreidel", "mask", "matzah", "torah", "flag"],
      texts: [
        [
          [
            "On Friday, we light {candles|*נרות*}.",
            "We eat {challah|*חלה*}.",
            "Dad holds the {kiddush cup|*גביע הקידוש*}.",
            "On Rosh Hashanah, we eat {apple and honey|*תפוח בדבש*}.",
            "We hear the {shofar|*השופר*}.",
          ],
          [
            ask("What do we light on Friday?", "מה מדליקים ביום שישי?", ["candles", "the menorah", "a fire"]),
            ask("What does Dad hold?", "מה אבא מחזיק?", ["the kiddush cup", "the challah", "the shofar"]),
            ask("What do we hear?", "מה אנחנו שומעים?", ["the shofar", "the drums", "the guitar"]),
          ],
        ],
        [
          [
            "On Sukkot, we build a {sukkah|*סוכה*}.",
            "On Hanukkah, we light the {menorah|*החנוכייה*}.",
            "We play with a {dreidel|*סביבון*}.",
            "On Purim, I wear a {mask|*מסכה*}.",
            "On Passover, we eat {matzah|*מצה*}.",
          ],
          [
            ask("What do we build on Sukkot?", "מה בונים בסוכות?", ["a sukkah", "a menorah", "a dreidel"]),
            ask("What do I wear on Purim?", "מה אני שם בפורים?", ["a mask", "a hat", "a coat"]),
            ask("What do we eat on Passover?", "מה אוכלים בפסח?", ["matzah", "challah", "cake"]),
          ],
        ],
        [
          [
            "In the synagogue, there is a {Torah|*ספר תורה*}.",
            "On Independence Day, we have a {flag|*דגל*}.",
            "The {flag|*הדגל*} is blue and white.",
            "My {dreidel|*הסביבון* שלי} is red.",
            "My {mask|*המסכה* שלי} is a lion.",
          ],
          [
            ask("What is in the synagogue?", "מה יש בבית הכנסת?", ["a Torah", "a flag", "a mask"]),
            ask("The flag is ___.", "באיזה צבע הדגל?", ["blue and white", "red and white", "green"]),
            ask("My dreidel is ___.", "באיזה צבע הסביבון שלי?", ["red", "blue", "white"]),
          ],
        ],
      ],
    },
  };

  window.ENGLISH_LESSON_READS = READS;

  const lessonsOf = (topic) => topic.lessons || (topic.lesson ? [topic.lesson] : []);

  // A topic has one lesson now (2026-12-03): the text of a lesson that was
  // merged into it names that lesson (`lesson`) and has its own title.
  Object.entries(READS).forEach(([lessonId, read]) => {
    const topic = TOPICS.find((tp) => lessonsOf(tp).includes(read.lesson || lessonId));
    if (!topic) return;
    const id = `${lessonId}--read`;
    if ((topic.exercises || []).some((ex) => ex.id === id)) return;
    const questions = read.texts.flatMap(([sentences, asks], s) => [
      { kind: "find", key: `${id}-${s + 1}-find`, story: s, sentences },
      ...asks.map((q, i) => ({ ...q, key: `${id}-${s + 1}-${i + 1}`, story: s, sentences })),
    ]);
    topic.exercises = topic.exercises || [];
    // First in the topic's practice: the easiest level, ahead of the rest;
    // a merged lesson's text right after the lesson's own.
    const after = read.lesson ? topic.exercises.findIndex((ex) => ex.id === `${read.lesson}--read`) + 1 : 0;
    topic.exercises.splice(after, 0, {
      id,
      type: "word-hunt",
      level: 1,
      // Built here, not by the server: no AI-made items, the round restarts.
      derived: true,
      ...(lessonsOf(topic).length > 1 ? { lesson: lessonId } : {}),
      title: read.title || "קוראים ומוצאים",
      titleEn: read.titleEn || "Read and find",
      find: read.find,
      // Hebrew at both ends: an English word last, before the period, would
      // jump to the line's other side.
      instructions: `קוראים את הקטע, לוחצים על כל ${read.find} ועונים על השאלות.`,
      instructionsEn: "Read the text and click every word of the lesson. Then answer the questions.",
      questions,
    });
  });
})();
