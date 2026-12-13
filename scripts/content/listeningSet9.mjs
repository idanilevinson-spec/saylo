// Listening, set 9. Two A1 course units played clips about something else:
// A1-6 ("בגדים", articles) had "At the Supermarket" (where is the milk) and
// A1-9 ("אצל הרופא", question words) had "A Phone Call" (is your mother
// home). These two short clips are about the unit's topic and use its
// grammar: a / an / the in a clothes shop, and What / Which / When /
// How many at the doctor's. The old clips stay in the listening library.
// A is a woman's voice and B a man's (lib/speech/dialogue.ts).
// Original transcripts, short sentences for beginners; each dictation
// sentence appears in its transcript word for word, and in no question.
//
// Run: node scripts/generate-reading-listening.mjs ./content/listeningSet9.mjs 085_listening_a1_clothes_and_doctor.sql

export const READING = [];

export const LISTENING = [
  {
    level: "A1",
    title_en: "At the Clothes Shop",
    title_he: "בחנות הבגדים",
    transcript: `A: Hello! Can I help you?
B: Yes, please. I need a jacket and an umbrella.
A: The jackets are over there, next to the door.
B: I like the blue jacket. How much is it?
A: It is ninety shekels.
B: OK. And the umbrella?
A: The umbrellas are here. This red umbrella is twenty shekels.
B: Great. I want the blue jacket and the red umbrella, please.`,
    mcq: [
      ["What does the man need?", ["A shirt and a hat", "A jacket and an umbrella", "Shoes and a bag", "A coat and a scarf"], 1],
      ["Where are the jackets?", ["Next to the door", "Next to the window", "Upstairs", "At the back of the shop"], 0],
      ["How much is the umbrella?", ["Ten shekels", "Twenty shekels", "Ninety shekels", "Thirty shekels"], 1],
    ],
    dictation: "I like the blue jacket.",
  },
  {
    level: "A1",
    title_en: "At the Doctor's",
    title_he: "אצל הרופאה",
    transcript: `A: Good morning. What is the problem?
B: My ear hurts.
A: Which ear?
B: My left ear.
A: When did it start?
B: Two days ago.
A: Do you have a fever?
B: No, I don't.
A: OK. Take this medicine three times a day.
B: How many days?
A: Five days. And drink a lot of water.`,
    mcq: [
      ["What hurts?", ["His head", "His left ear", "His right ear", "His tooth"], 1],
      ["Does he have a fever?", ["Yes, a high fever", "Yes, a little", "No, he doesn't", "He doesn't know"], 2],
      ["How many times a day does he take the medicine?", ["Once", "Twice", "Three times", "Five times"], 2],
    ],
    dictation: "Take this medicine three times a day.",
  },
];
