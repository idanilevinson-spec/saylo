import type { CefrLevel } from "@/types/database";

// The questions of the quick level check on the public level-test page.
// Written for it, and different from the full test's bank on purpose:
// whoever signs up and takes the full test meets questions they haven't
// just seen, so its result stays right.
export interface LevelCheckQuestion {
  kind: "vocabulary" | "grammar";
  // English, except where the question itself asks about a word.
  prompt: string;
  options: [string, string, string, string];
  correct: number;
}

export const QUESTIONS_PER_LEVEL = 3;

export const LEVEL_CHECK_QUESTIONS: Record<CefrLevel, LevelCheckQuestion[]> = {
  A1: [
    { kind: "grammar", prompt: "My brother ___ to school every day.", options: ["go", "goes", "going", "gone"], correct: 1 },
    { kind: "vocabulary", prompt: "Breakfast is the meal we eat in the ___.", options: ["evening", "afternoon", "morning", "night"], correct: 2 },
    { kind: "grammar", prompt: "There ___ two books on the table.", options: ["are", "is", "am", "be"], correct: 0 },
  ],
  A2: [
    { kind: "grammar", prompt: "This bag is ___ than that one.", options: ["cheap", "cheapest", "more cheap", "cheaper"], correct: 3 },
    { kind: "vocabulary", prompt: "It's raining. Don't forget your ___.", options: ["pillow", "umbrella", "spoon", "sunglasses"], correct: 1 },
    { kind: "grammar", prompt: "What ___ you doing when I called?", options: ["did", "are", "were", "was"], correct: 2 },
  ],
  B1: [
    { kind: "grammar", prompt: "I'll call you as soon as I ___ home.", options: ["get", "will get", "got", "getting"], correct: 0 },
    { kind: "vocabulary", prompt: "She ___ for the job, but she didn't get an interview.", options: ["replied", "arrived", "agreed", "applied"], correct: 3 },
    { kind: "grammar", prompt: "He has lived here ___ 2015.", options: ["for", "since", "during", "until"], correct: 1 },
  ],
  B2: [
    { kind: "grammar", prompt: "He denied ___ the window.", options: ["to break", "break", "breaking", "broke"], correct: 2 },
    { kind: "vocabulary", prompt: "We've run ___ milk, so I'll go to the shop.", options: ["out of", "away from", "over to", "up with"], correct: 0 },
    {
      kind: "grammar",
      prompt: "The house ___ when we visited, so we couldn't go inside.",
      options: ["was painting", "has been painted", "is painted", "was being painted"],
      correct: 3,
    },
  ],
  C1: [
    {
      kind: "grammar",
      prompt: "She speaks as though she ___ everything about it, but she doesn't.",
      options: ["will know", "knew", "has known", "is knowing"],
      correct: 1,
    },
    {
      kind: "vocabulary",
      prompt: "His explanation was so ___ that nobody could follow it.",
      options: ["concise", "candid", "convoluted", "compelling"],
      correct: 2,
    },
    {
      kind: "grammar",
      prompt: "Under no circumstances ___ the door.",
      options: ["should you open", "you should open", "you open", "to open"],
      correct: 0,
    },
  ],
  C2: [
    {
      kind: "grammar",
      prompt: "So ___ that even the experts were convinced.",
      options: ["her argument was persuasive", "was persuasive her argument", "persuasive her argument was", "persuasive was her argument"],
      correct: 3,
    },
    {
      kind: "vocabulary",
      prompt: "The company tried to ___ the damage by apologising quickly.",
      options: ["exacerbate", "mitigate", "corroborate", "elicit"],
      correct: 1,
    },
    {
      kind: "vocabulary",
      prompt: 'Choose the word closest in meaning to "perfunctory":',
      options: ["enthusiastic", "secretive", "done without real interest", "carefully planned"],
      correct: 2,
    },
  ],
};
