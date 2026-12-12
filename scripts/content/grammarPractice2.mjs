// More practice for grammar topics that had only 4 exercises (3 fill-ins and
// 1 word-order), so a learner retrying a course step met the same questions
// and learned the answers, not the grammar. Each topic gets 4 fill-ins and 2
// word-order sentences. All content is original.
//
// fill: [sentence with one ___, correct answer, Hebrew hint, accepted answers?]
// The hint names the word or form, so the blank has one right answer.
// reorder: a sentence with one natural word order.
//
// Run: node scripts/generate-grammar-practice.mjs scripts/content/grammarPractice2.mjs 065_grammar_practice_a1_a2

export const GRAMMAR_PRACTICE = [
  // ---------- A1 ----------
  {
    slug: "verb-to-be",
    fill: [
      ["My brother ___ a nurse at Ichilov hospital.", "is", "be עם he/she/it"],
      ["We ___ in the same class this year.", "are", "be עם we"],
      ["I ___ not hungry, thanks.", "am", "be עם I"],
      ["___ your parents at home now?", "Are", "שאלה: be לפני הנושא, ברבים"],
    ],
    reorder: ["The keys are on the table", "Is your teacher from Haifa"],
  },
  {
    slug: "possessive-adjectives",
    fill: [
      ["Dana loves ___ new bike.", "her", "של Dana (היא)"],
      ["We can't find ___ car keys.", "our", "של we"],
      ["The children are with ___ grandmother today.", "their", "של they"],
      ["The tree loses ___ leaves in autumn.", "its", "של the tree (it)"],
    ],
    reorder: ["What is your phone number", "His sister lives in Eilat"],
  },
  {
    slug: "articles",
    fill: [
      ["I ate ___ apple after lunch.", "an", "תפוח אחד כלשהו, לפני צליל של תנועה"],
      ["She wants to be ___ doctor.", "a", "מקצוע, לפני צליל של עיצור"],
      ["Please close ___ door. It's cold.", "the", "הדלת שכולם יודעים עליה"],
      ["We waited for ___ hour at the station.", "an", "hour מתחיל בצליל של תנועה"],
    ],
    reorder: ["There is a cat in the garden", "The sun is very hot today"],
  },
  {
    slug: "plurals",
    fill: [
      ["I have two ___ and one sister.", "brothers", "brother ברבים"],
      ["Wash your ___ before dinner.", "hands", "hand ברבים"],
      ["There are three ___ in the box.", "boxes", "box ברבים: מוסיפים -es"],
      ["The ___ are playing in the park.", "children", "child ברבים: צורה לא רגילה"],
    ],
    reorder: ["These boxes are very heavy", "Two women are waiting outside"],
  },
  {
    slug: "present-simple",
    fill: [
      ["My father ___ coffee every morning.", "drinks", "drink עם he: מוסיפים s"],
      ["They ___ to school by bus.", "go", "go עם they: בלי s"],
      ["She ___ like spicy food.", "doesn't", "שלילה עם she", ["does not"]],
      ["___ you play the guitar?", "Do", "שאלה עם you"],
    ],
    reorder: ["He works in a big office", "Do you live near the beach"],
  },
  // ---------- A2 ----------
  {
    slug: "past-simple",
    fill: [
      ["Yesterday we ___ a great film at the cinema.", "saw", "see בעבר: צורה לא רגילה", ["watched"]],
      ["She ___ her grandmother last weekend.", "visited", "visit בעבר: פועל רגיל"],
      ["I ___ breakfast this morning, so I'm hungry.", "didn't eat", "שלילה: didn't + eat", ["did not eat"]],
      ["Where ___ you go on holiday last year?", "did", "שאלה בעבר"],
    ],
    reorder: ["We stayed at home last night", "Did you call your mother yesterday"],
  },
  {
    slug: "present-continuous",
    fill: [
      ["Be quiet, the baby ___ sleeping.", "is", "be + ing, עם the baby"],
      ["Look! It ___ raining.", "is", "קורה עכשיו, עם it"],
      ["I'm ___ for my keys. Have you seen them?", "looking", "look בצורת ing"],
      ["They aren't watching TV. They ___ playing outside.", "are", "be + ing, עם they"],
    ],
    reorder: ["She is talking on the phone", "Are you listening to me"],
  },
  {
    slug: "comparatives-superlatives",
    fill: [
      ["A plane is ___ than a train.", "faster", "fast בהשוואה בין שניים"],
      ["This is the ___ day of the year.", "hottest", "hot: הכי, מכפילים את t"],
      ["My new phone is ___ expensive than my old one.", "more", "מילה ארוכה: more + תואר"],
      ["She is the ___ student in our class.", "best", "good: הכי, צורה לא רגילה"],
    ],
    reorder: ["My bag is heavier than yours", "It was the worst day of my life"],
  },
  {
    slug: "modals-can-must-should",
    fill: [
      ["You ___ wear a seatbelt in the car. It's the law.", "must", "חובה לפי החוק", ["have to"]],
      ["My little sister ___ swim, but she can't ride a bike.", "can", "יכולת"],
      ["You look tired. You ___ go to bed early.", "should", "עצה"],
      ["You ___ smoke here. It's a hospital.", "mustn't", "אסור", ["must not"]],
    ],
    reorder: ["Can you help me with this", "You should drink more water"],
  },
  {
    slug: "countable-uncountable",
    fill: [
      ["How ___ money do you need?", "much", "money לא נספר"],
      ["How ___ eggs are in the fridge?", "many", "eggs נספר, ברבים"],
      ["There isn't ___ milk left.", "much", "שלילה עם דבר שלא נספר", ["any"]],
      ["I have a ___ friends in London.", "few", "כמה (נספר)"],
    ],
    reorder: ["Is there any sugar in the cupboard", "We need some bread for breakfast"],
  },
  {
    slug: "prepositions-time-place",
    fill: [
      ["The meeting is ___ Monday morning.", "on", "יום בשבוע"],
      ["I was born ___ 2010.", "in", "שנה"],
      ["Let's meet ___ 8 o'clock.", "at", "שעה מדויקת"],
      ["Your bag is ___ the chair, not on the floor.", "on", "על משטח"],
    ],
    reorder: ["My birthday is in July", "The shop opens at nine"],
  },
  {
    slug: "future-going-to",
    fill: [
      ["I'm ___ to visit my aunt next week.", "going", "תוכנית לעתיד: be going to"],
      ["Look at those clouds. It ___ going to rain.", "is", "be עם it"],
      ["We ___ going to buy a new car this year.", "are", "be עם we"],
      ["___ you going to watch the game tonight?", "Are", "שאלה: be לפני הנושא"],
    ],
    reorder: ["They are going to move to Haifa", "What are you going to cook"],
  },
];
