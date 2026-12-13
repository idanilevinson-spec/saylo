// Listening, set 7. Unit B1-2 ("כשמשהו משתבש") teaches the past continuous
// (what was happening when something went wrong), but its step played
// "Missed the Bus": a connected-speech clip of slang ("that sucks", "they
// were like", "pretty chill") with two questions about the slang, no
// dictation and not one past continuous verb. That clip stays in the
// connected-speech library; this one is a traveller telling a friend about
// a train that stopped, so "was / were + ing ... when" comes up in every
// turn, and it shares the unit's scenario (a travel problem).
// A is a woman's voice and B a man's (lib/speech/dialogue.ts), so Maya is A.
// Original transcript; the dictation sentence appears in it word for word,
// and in no question (a question showing it would give the dictation away).
//
// Run: node scripts/generate-reading-listening.mjs ./content/listeningSet7.mjs 077_listening_b1_train_stopped.sql

export const READING = [];

export const LISTENING = [
  {
    level: "B1",
    title_en: "The Train That Stopped",
    title_he: "הרכבת שנעצרה",
    transcript: `A: Hi Eitan, you sound tired. How was the trip to Haifa?
B: Long. I was reading on the train when it suddenly stopped in the middle of nowhere.
A: Oh no. What was happening?
B: Nobody knew at first. People were standing up and looking out of the windows. Then the driver said there was a problem with the line.
A: How long were you waiting there?
B: Almost an hour. It was getting very hot, because the air conditioning wasn't working either.
A: That sounds awful. Did you miss your meeting?
B: Yes. While we were waiting, I called my manager and explained. She was very nice about it.
A: So how did you get to Haifa in the end?
B: A bus came and took everyone to the next station. I arrived just after two.
A: Next time, maybe take the early train.`,
    mcq: [
      ["What was Eitan doing when the train stopped?", ["Sleeping", "Reading", "Talking on the phone", "Eating lunch"], 1],
      ["Why was it getting hot on the train?", ["The windows were closed", "It was the middle of the day", "The air conditioning wasn't working", "There were too many people"], 2],
      ["How did Eitan get to Haifa in the end?", ["The train started again", "A friend drove him", "He took a taxi", "A bus took everyone to the next station"], 3],
    ],
    dictation: "People were standing up and looking out of the windows.",
  },
];
