import type { ExerciseType } from "@/types/database";
import type { FillBlankContent, McqContent } from "@/types/exercises";
import { focusWordOf } from "@/components/games/GameKit";
import { correctAnswerLabel } from "./correctAnswerLabel";

/**
 * One line of "what to go over" after a check: what was asked, in short
 * (the word in quotes for a word question, the sentence for a blank), and
 * the right answer. A reorder question has nothing to ask but the answer.
 */
export function reviewLine(type: ExerciseType, content: Record<string, unknown>): { asked: string | null; answer: string } {
  const answer = correctAnswerLabel(type, content);
  if (type === "mcq") {
    const prompt = (content as unknown as McqContent).prompt;
    return { asked: focusWordOf(prompt)?.word ?? prompt, answer };
  }
  if (type === "fill_blank") return { asked: (content as unknown as FillBlankContent).sentence, answer };
  return { asked: null, answer };
}
