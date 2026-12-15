import type { FillBlankContent } from "@/types/exercises";

// The sentence to read aloud after a fill-in: the blank filled with the
// right answer, and the base-form cue at the end ("(get)") left out, since
// it is a note to the learner and not part of the English.
export function filledSentence(c: Pick<FillBlankContent, "sentence" | "correctAnswer">): string {
  return c.sentence
    .replace("___", c.correctAnswer)
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim();
}
