// Listening, set 5. Unit A2-4 ("במטבח") teaches countable and uncountable
// nouns (much / many / some / any / a few) and kitchen words, but its step
// played "Drive-Through Order": a fast-food order in fast connected speech,
// with two questions and no dictation. This clip is two people making
// pancakes, so "how much / how many" comes up in every turn, and it shares
// the unit's words (recipe, ingredient, pan, stir, fry, taste).
// A is a woman's voice and B a man's (lib/speech/dialogue.ts), so Noa is A.
// Original transcript; the dictation sentence appears in it word for word,
// and in no question (a question showing it would give the dictation away).
//
// Run: node scripts/generate-reading-listening.mjs ./content/listeningSet5.mjs 070_listening_a2_countable_kitchen.sql

export const READING = [];

export const LISTENING = [
  {
    level: "A2",
    title_en: "Making Pancakes",
    title_he: "מכינים פנקייקים",
    transcript: `A: Let's make pancakes. I have the recipe here.
B: Great. What ingredients do we need?
A: Flour, milk, eggs and a little sugar. How much flour do we have?
B: There isn't much flour. Maybe two cups.
A: That's enough. The recipe says one and a half cups. How many eggs are in the fridge?
B: Only three. Is that OK?
A: Yes, we need two. Can you put some milk in the bowl and stir it?
B: Sure. Is there any butter for the pan?
A: Yes, there's some next to the oven. Now we fry them, a few at a time.
B: This one is ready. Can I taste it?
A: Of course. How is it?
B: Delicious! We should make them every Saturday.`,
    mcq: [
      ["How much flour do they need for the recipe?", ["One cup", "One and a half cups", "Two cups", "Three cups"], 1],
      ["How many eggs are in the fridge?", ["Two", "Three", "Four", "None"], 1],
      ["Where is the butter?", ["In the fridge", "On the table", "Next to the oven", "There isn't any"], 2],
    ],
    dictation: "There isn't much flour.",
  },
];
