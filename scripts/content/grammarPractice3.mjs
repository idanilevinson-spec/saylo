// More practice for the B1-C2 grammar topics that had only 4 exercises
// (3 fill-ins and 1 word-order), the second round after grammarPractice2.
// Each topic gets 4 fill-ins and 2 word-order sentences. All content is
// original.
//
// fill: [sentence with one ___, correct answer, Hebrew hint, accepted answers?]
// The hint names what to form without giving the answer away.
// reorder: a sentence with one natural word order.
//
// Run: node scripts/generate-grammar-practice.mjs scripts/content/grammarPractice3.mjs 066_grammar_practice_b1_c2

export const GRAMMAR_PRACTICE = [
  // ---------- B1 ----------
  {
    slug: "present-perfect",
    fill: [
      ["We ___ known each other for ten years.", "have", "have/has עם we"],
      ["Has she ever ___ to London?", "been", "צורה שלישית של be"],
      ["I haven't seen him ___ last summer.", "since", "מנקודת זמן מסוימת"],
      ["They have lived in Haifa ___ six years.", "for", "משך זמן"],
    ],
    reorder: ["Have you ever been to Eilat", "She has just finished her homework"],
  },
  {
    slug: "past-continuous",
    fill: [
      ["It ___ raining when we left the house.", "was", "was/were עם it"],
      ["What ___ you doing at eight last night?", "were", "was/were עם you"],
      ["The children were ___ when the phone rang.", "sleeping", "sleep בצורת ing"],
      ["We ___ watching TV. We were reading.", "weren't", "שלילה עם we", ["were not"]],
    ],
    reorder: ["They were playing football at five", "What were you doing yesterday"],
  },
  {
    slug: "first-conditional",
    fill: [
      ["If you ___ now, you will catch the bus.", "leave", "פסוקית if בהווה פשוט: leave"],
      ["She ___ be angry if you forget her birthday.", "will", "תוצאה בעתיד"],
      ["If it ___ sunny tomorrow, we'll go to the beach.", "is", "be בהווה עם it"],
      ["I won't buy it if it ___ too much.", "costs", "cost בהווה עם it"],
    ],
    reorder: ["If you call me I will come", "We will be late if we miss the train"],
  },
  // ---------- B2 ----------
  {
    slug: "second-conditional",
    fill: [
      ["If I ___ a car, I would drive to work.", "had", "have בעבר, למצב דמיוני"],
      ["If we lived near the sea, we ___ swim every day.", "would", "תוצאה דמיונית"],
      ["If he ___ harder, he would get better grades.", "studied", "study בעבר"],
      ["Where would you live if you ___ choose any city?", "could", "יכולת, בצורת עבר"],
    ],
    reorder: ["If I won the lottery I would buy a house", "I would call her if I knew her number"],
  },
  {
    slug: "passive-voice",
    fill: [
      ["This bridge ___ built in 1950.", "was", "סביל בעבר, ביחיד"],
      ["Cars ___ made in this factory.", "are", "סביל בהווה, ברבים"],
      ["The letters were ___ yesterday morning.", "sent", "צורה שלישית של send"],
      ["The room ___ cleaned every day.", "is", "סביל בהווה, ביחיד"],
    ],
    reorder: ["The house was painted last year", "These photos were taken in Paris"],
  },
  {
    slug: "reported-speech",
    fill: [
      ['Dan: "I am busy." → Dan said he ___ busy.', "was", "am בדיבור עקיף"],
      ['Noa: "I will help you." → Noa said she ___ help me.', "would", "will בדיבור עקיף"],
      ['Tom: "I can swim." → Tom said he ___ swim.', "could", "can בדיבור עקיף"],
      ['"Do you like coffee?" → She asked if I ___ coffee.', "liked", "like בעבר"],
    ],
    reorder: ["He told me that he was hungry", "She asked me where I lived"],
  },
  {
    slug: "relative-clauses",
    fill: [
      ["The book ___ I bought yesterday is great.", "that", "מילת זיקה לדבר", ["which"]],
      ["She is the teacher ___ helped me with my essay.", "who", "מילת זיקה לאדם", ["that"]],
      ["That's the café ___ we first met.", "where", "מילת זיקה למקום"],
      ["Do you know the boy ___ bike was stolen?", "whose", "של מי"],
    ],
    reorder: ["The girl who lives next door is a singer", "This is the phone that I lost"],
  },
  {
    slug: "modals-of-deduction",
    fill: [
      ["He ___ be at home. The lights are on.", "must", "בטוחים שכן"],
      ["She ___ be hungry. She just ate a big lunch.", "can't", "בטוחים שלא", ["cannot"]],
      ["I'm not sure where Dan is. He ___ be at the gym.", "might", "אולי", ["may", "could"]],
      ["They ___ have left already. Their car is gone.", "must", "בטוחים שכן, על העבר"],
    ],
    reorder: ["It must be very late", "She might be at work"],
  },
  {
    slug: "past-perfect",
    fill: [
      ["The film ___ already started when we got to the cinema.", "had", "עבר שלפני עבר"],
      ["I had never ___ snow before I visited Canada.", "seen", "צורה שלישית של see"],
      ["By the time the police arrived, the thief had ___.", "escaped", "צורה שלישית של escape"],
      ["___ you ever flown before your trip to Rome?", "Had", "שאלה על עבר שלפני עבר"],
    ],
    reorder: ["The train had left before we arrived", "We had eaten before the guests came"],
  },
  {
    slug: "used-to-would",
    fill: [
      ["My father ___ to smoke, but he stopped.", "used", "הרגל בעבר שהפסיק"],
      ["I didn't ___ to like vegetables.", "use", "אחרי didn't: בלי d בסוף"],
      ["There ___ to be a cinema on this street.", "used", "מצב קבוע בעבר"],
      ["Every evening, my grandmother ___ tell us stories.", "would", "פעולה שחזרה בעבר", ["used to"]],
    ],
    reorder: ["We used to live near the sea", "Did you use to walk to school"],
  },
  // ---------- C1 ----------
  {
    slug: "third-conditional",
    fill: [
      ["If you had told me, I ___ have helped you.", "would", "תוצאה שלא קרתה"],
      ["If we ___ left earlier, we would have caught the train.", "had", "פסוקית if בעבר מושלם"],
      ["She would have come if she had ___ invited.", "been", "סביל בעבר מושלם"],
      ["If I hadn't overslept, I wouldn't have ___ the bus.", "missed", "צורה שלישית של miss"],
    ],
    reorder: ["If I had known I would have come", "We would have won if he had played"],
  },
  {
    slug: "inversion",
    fill: [
      ["Seldom ___ we see such talent.", "do", "פועל עזר בהווה, אחרי Seldom"],
      ["Hardly ___ I sat down when the phone rang.", "had", "פועל עזר של עבר מושלם"],
      ["Under no circumstances ___ you open this door.", "should", "מודאלי של איסור", ["must"]],
      ["Only then ___ I realize my mistake.", "did", "פועל עזר בעבר"],
    ],
    reorder: ["Never have I felt so tired", "Not once did he say sorry"],
  },
  {
    slug: "cleft-sentences",
    fill: [
      ["It was my sister ___ found the keys.", "who", "מילת זיקה לאדם", ["that"]],
      ["What I love about Haifa ___ the view.", "is", "be בהווה אחרי משפט What"],
      ["It ___ the noise that kept me awake.", "was", "be בעבר אחרי It"],
      ["All I want ___ a good night's sleep.", "is", "be בהווה אחרי All I want"],
    ],
    reorder: ["It was the price that surprised me", "What we need is more time"],
  },
  {
    slug: "advanced-modals-past",
    fill: [
      ["You ___ have told me earlier. Now it's too late.", "should", "ביקורת על משהו שלא נעשה"],
      ["She ___ have taken the bus. It doesn't run on Saturdays.", "can't", "בלתי אפשרי בעבר", ["couldn't", "cannot"]],
      ["I ___ have bought milk. There was plenty in the fridge.", "needn't", "לא היה בזה צורך"],
      ["He ___ have won if he had trained more.", "could", "אפשרות שלא התממשה", ["might", "would"]],
    ],
    reorder: ["You should have asked for help", "They might have missed the train"],
  },
  // ---------- C2 ----------
  {
    slug: "mixed-conditionals",
    fill: [
      ["If I had saved money, I ___ have a car now.", "would", "תוצאה בהווה של עבר שלא קרה"],
      ["If she ___ afraid of flying, she would have visited us.", "weren't", "תכונה קבועה, בשלילה", ["were not"]],
      ["If we had booked a table, we wouldn't ___ waiting now.", "be", "התוצאה קורית עכשיו"],
      ["If he spoke French, he ___ have got the job.", "would", "תוצאה בעבר של מצב קבוע"],
    ],
    reorder: ["If I had slept more I would feel better", "She would be here if she had caught the train"],
  },
  {
    slug: "subjunctive",
    fill: [
      ["The doctor recommended that she ___ more water. (drink)", "drink", "צורת בסיס אחרי recommend that"],
      ["It is vital that every student ___ on time. (be)", "be", "צורת בסיס אחרי It is vital that"],
      ["They insisted that he ___ the bill. (pay)", "pay", "צורת בסיס אחרי insist that"],
      ["I wish I ___ taller.", "were", "be אחרי wish, למצב דמיוני"],
    ],
    reorder: ["I insist that he leave now", "It is important that she be told"],
  },
  {
    slug: "gerunds-infinitives-meaning",
    fill: [
      ["I'll never forget ___ the sea for the first time. (see)", "seeing", "זיכרון של משהו שכבר קרה"],
      ["I regret ___ so rude to her yesterday. (be)", "being", "חרטה על משהו שכבר קרה"],
      ["She stopped ___ two years ago and feels much better. (smoke)", "smoking", "הפסיקה את ההרגל עצמו"],
      ["He went on ___ for an hour without a break. (talk)", "talking", "המשיך באותה פעולה"],
    ],
    reorder: ["I tried calling but nobody answered", "She stopped to buy some bread"],
  },
];
