import type { CefrLevel } from "@/types/database";
import { CEFR_ORDER } from "@/lib/assessment/cefrScoring";
import { QUESTIONS_PER_LEVEL } from "./questions";

// The quick level check: starts in the middle and moves up or down by what
// the visitor answers, so nobody sits through questions far from their
// level. Two right answers pass a level, two wrong ones (or skips) end it,
// so a level takes two or three questions. It stops at the highest level
// passed right under one that wasn't.
//
// Between 4 and 12 questions, against 36 in the full test. It checks words
// and grammar only and is an estimate; the full test stays the one that
// sets a learner's levels.
export const START_LEVEL: CefrLevel = "B1";
const NEEDED = 2;

// The longest way: up from the start level to the top, three questions each.
export const MAX_QUESTIONS = (CEFR_ORDER.length - CEFR_ORDER.indexOf(START_LEVEL)) * QUESTIONS_PER_LEVEL;

export type LevelCheckStep =
  | { done: false; level: CefrLevel; question: number }
  | { done: true; level: CefrLevel };

// Replays the answers given so far (true = right) and says what comes next.
export function levelCheckStep(answers: boolean[]): LevelCheckStep {
  let at = CEFR_ORDER.indexOf(START_LEVEL);
  let passed = -1;
  let failed = CEFR_ORDER.length;
  let right = 0;
  let wrong = 0;

  for (const ok of answers) {
    if (ok) right += 1;
    else wrong += 1;
    if (right < NEEDED && wrong < NEEDED) continue;

    if (right === NEEDED) passed = at;
    else failed = at;
    // Not even the first level: that is where they start.
    if (failed === 0) return { done: true, level: CEFR_ORDER[0] };
    if (passed + 1 === failed) return { done: true, level: CEFR_ORDER[passed] };
    at = right === NEEDED ? at + 1 : at - 1;
    right = 0;
    wrong = 0;
  }
  return { done: false, level: CEFR_ORDER[at], question: right + wrong };
}
