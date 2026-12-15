import { MASTERED_THRESHOLD, QUESTIONS_PASS_PCT, RECENT_ANSWERS, questionsNeeded, type ResolvedStep } from "./courseProgress";
import type { CourseStepKind } from "./course";

// What finishes each kind of course step, in the learner's words, and how
// close a step in progress is. The numbers come from the rule itself
// (courseProgress.ts), so this can't drift from what actually counts.
// Counts, not percentages: "8 נכונות מתוך כל 10" reads at a glance for a
// child or a tired adult; "80% נכונות ב-10 התשובות האחרונות (לפחות 3
// תשובות)" did not.

// Right answers needed out of the latest RECENT_ANSWERS (80% of 10 = 8).
const NEED_OF_RECENT = Math.ceil((MASTERED_THRESHOLD / 100) * RECENT_ANSWERS);

// The early finish (MIN_ATTEMPTS_FOR_MASTERY right answers in a row at the
// start) is left out of the goal on purpose: one short line a child can read,
// and finishing sooner than promised is a nice surprise, not a broken promise.
const PRACTICE_GOAL = `${NEED_OF_RECENT} נכונות מתוך כל ${RECENT_ANSWERS} תשובות`;

const QUESTIONS_SHARE = QUESTIONS_PASS_PCT === 50 ? "חצי" : `${QUESTIONS_PASS_PCT}%`;

export function stepGoal(kind: CourseStepKind): string {
  switch (kind) {
    case "vocabulary":
      return `${PRACTICE_GOAL}, או כל המילים בשליטה`;
    case "grammar":
      return PRACTICE_GOAL;
    case "reading":
    case "listening":
      return `עונים על כל שאלות ההבנה, ולפחות ${QUESTIONS_SHARE} מהן נכון`;
    case "writing":
      return "חיבור אחד שנשלח למשוב";
    case "speaking":
      return "שיחה אחת עם המורה עד הסוף";
  }
}

// For a step in progress: what's been done and what's still missing.
export function stepProgressText(step: Pick<ResolvedStep, "kind" | "status" | "detail">): string | null {
  if (step.status !== "started") return null;
  const d = step.detail ?? {};
  switch (step.kind) {
    case "vocabulary":
    case "grammar": {
      const answered = d.answered ?? 0;
      const parts: string[] = [];
      if (answered > 0) {
        // `answered` counts the latest answers only (courseProgress, RECENT_ANSWERS).
        const correct = d.correct ?? 0;
        const so = answered >= RECENT_ANSWERS ? `מתוך ${RECENT_ANSWERS} התשובות האחרונות` : `מתוך ${answered} עד עכשיו`;
        parts.push(`${correct} נכונות ${so}. צריך ${NEED_OF_RECENT} מתוך כל ${RECENT_ANSWERS}`);
      }
      if (step.kind === "vocabulary" && (d.wordsMastered ?? 0) > 0 && (d.words ?? 0) > 0) {
        parts.push(`${d.wordsMastered} מתוך ${d.words} מילים בשליטה`);
      }
      return parts.length > 0 ? parts.join(" · ") : null;
    }
    case "reading":
    case "listening":
      if (!d.questions) return null;
      if ((d.questionsAnswered ?? 0) < d.questions) return `עניתם על ${d.questionsAnswered ?? 0} מתוך ${d.questions} שאלות`;
      // Every question answered, too few right: say how many are needed.
      return `${d.questionsCorrect ?? 0} מתוך ${d.questions} נכונות. צריך לפחות ${questionsNeeded(d.questions)}, אפשר לענות שוב`;
    case "speaking":
      return "השיחה התחילה. מסיימים אותה כדי להשלים את השלב";
    default:
      return null;
  }
}
