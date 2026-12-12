// Listening, set 4. Unit A2-2 ("מה קורה עכשיו") teaches the present
// continuous, and no A2 clip used it: its step played "At the Train
// Station", which has none. This clip is a phone call during a game, so the
// tense comes up in every turn, and it shares the unit's sports words.
// A is a woman's voice and B a man's (lib/speech/dialogue.ts), so Maya is A.
// Original transcript; the dictation sentence appears in it word for word.
//
// Run: node scripts/generate-reading-listening.mjs ./content/listeningSet4.mjs 067_listening_a2_present_continuous.sql

export const READING = [];

export const LISTENING = [
  {
    level: "A2",
    title_en: "A Call from the Game",
    title_he: "שיחה מהמשחק",
    transcript: `A: Hi Tom, it's Maya. What are you doing right now?
B: Hi Maya! I'm sitting in the stands at the basketball game. My brother is playing tonight.
A: Oh, nice! Is his team winning?
B: Yes, they're winning by six points. Everyone is standing up and shouting.
A: It sounds exciting. And what is your brother doing now?
B: He's running down the court with the ball. Wait... he's scoring! Two more points!
A: Great! Listen, I'm cooking pasta for dinner. Are you coming later?
B: Yes, I'm leaving at nine, after the game.
A: Perfect. I'm making enough for both of us.`,
    mcq: [
      ["Where is Tom right now?", ["At home", "At a basketball game", "At a restaurant", "At the gym"], 1],
      ["How many points is his brother's team winning by?", ["Two", "Four", "Six", "Nine"], 2],
      ["What is Maya doing?", ["Watching the game", "Playing basketball", "Cooking pasta", "Driving to Tom"], 2],
    ],
    dictation: "What are you doing right now?",
  },
];
