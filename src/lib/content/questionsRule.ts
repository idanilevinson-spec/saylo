// Kept free of imports so server pages (the reading hub) and the course
// (courseProgress.ts) share one rule.

// A text or clip is done once every one of its questions has an answer and
// at least half of them are right, counting each question's latest answer
// (owner, 2026-12-11: answering 0 of 4 right used to finish the step).
export const QUESTIONS_PASS_PCT = 50;

export function questionsNeeded(questions: number): number {
  return Math.ceil((Math.max(1, questions) * QUESTIONS_PASS_PCT) / 100);
}

export function questionsStatus(answered: number, correct: number, questions: number): "todo" | "started" | "done" {
  if (answered === 0) return "todo";
  return answered >= Math.max(1, questions) && correct >= questionsNeeded(questions) ? "done" : "started";
}
