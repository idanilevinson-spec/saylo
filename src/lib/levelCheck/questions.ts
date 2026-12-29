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
    { kind: "grammar", prompt: "This bag is ___ than that one.", options: ["cheap", "cheaper", "more cheap", "cheapest"], correct: 1 },
    { kind: "vocabulary", prompt: "It's raining. Don't forget your ___.", options: ["pillow", "sunglasses", "spoon", "umbrella"], correct: 3 },
    { kind: "grammar", prompt: "What ___ you doing when I called?", options: ["were", "are", "did", "was"], correct: 0 },
  ],
  B1: [
    { kind: "grammar", prompt: "I'll call you as soon as I ___ home.", options: ["got", "will get", "get", "getting"], correct: 2 },
    { kind: "vocabulary", prompt: "She ___ for the job, but she didn't get an interview.", options: ["applied", "arrived", "agreed", "replied"], correct: 0 },
    { kind: "grammar", prompt: "He has lived here ___ 2015.", options: ["for", "until", "during", "since"], correct: 3 },
  ],
  B2: [
    { kind: "grammar", prompt: "He denied ___ the window.", options: ["to break", "break", "broke", "breaking"], correct: 3 },
    { kind: "vocabulary", prompt: "We've run ___ milk, so I'll go to the store.", options: ["away from", "out of", "over to", "up with"], correct: 1 },
    {
      kind: "grammar",
      prompt: "The house ___ when we visited, so we couldn't go inside.",
      options: ["was painting", "has been painted", "was being painted", "is painted"],
      correct: 2,
    },
  ],
  C1: [
    {
      kind: "grammar",
      prompt: "She speaks as though she ___ everything about it, but she doesn't.",
      options: ["knew", "will know", "has known", "is knowing"],
      correct: 0,
    },
    {
      kind: "vocabulary",
      prompt: "His explanation was so ___ that nobody could follow it.",
      options: ["coherent", "convoluted", "candid", "compelling"],
      correct: 1,
    },
    {
      kind: "grammar",
      prompt: "Under no circumstances ___ the door.",
      options: ["to open", "you should open", "you open", "should you open"],
      correct: 3,
    },
  ],
  C2: [
    {
      kind: "grammar",
      prompt: "So ___ that even the experts were convinced.",
      options: ["her argument was persuasive", "was persuasive her argument", "persuasive was her argument", "persuasive did her argument"],
      correct: 2,
    },
    {
      kind: "vocabulary",
      prompt: "The company tried to ___ the damage by apologizing quickly.",
      options: ["exacerbate", "mitigate", "corroborate", "elicit"],
      correct: 1,
    },
    {
      kind: "vocabulary",
      prompt: 'Choose the closest meaning of "perfunctory":',
      options: ["done without real interest", "secretive", "enthusiastic", "carefully planned"],
      correct: 0,
    },
  ],
};
