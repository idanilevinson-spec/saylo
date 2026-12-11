import { MASTERED_THRESHOLD, MIN_ATTEMPTS_FOR_MASTERY, QUESTIONS_PASS_PCT, RECENT_ANSWERS, questionsNeeded, type ResolvedStep } from "./courseProgress";
import type { CourseStepKind } from "./course";

// What finishes each kind of course step, in the learner's words, and how
// close a step in progress is. The numbers come from the rule itself
// (courseProgress.ts), so this can't drift from what actually counts.

const PRACTICE_GOAL = `${MASTERED_THRESHOLD}% נכונות ב-${RECENT_ANSWERS} התשובות האחרונות (לפחות ${MIN_ATTEMPTS_FOR_MASTERY} תשובות)`;

export function stepGoal(kind: CourseStepKind): string {
  switch (kind) {
    case "vocabulary":
      return `${PRACTICE_GOAL}, או שליטה בכל המילים`;
    case "grammar":
      return PRACTICE_GOAL;
    case "reading":
    case "listening":
      return `תשובה לכל שאלות ההבנה, ולפחות ${QUESTIONS_PASS_PCT}% מהן נכונות`;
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
        if (answered < MIN_ATTEMPTS_FOR_MASTERY) {
          parts.push(`עניתם על ${answered}. עוד ${MIN_ATTEMPTS_FOR_MASTERY - answered} לפחות, ב-${MASTERED_THRESHOLD}% נכונות`);
        } else {
          const pct = Math.round(((d.correct ?? 0) / answered) * 100);
          // `answered` counts the latest answers only (courseProgress, RECENT_ANSWERS).
          const over = answered >= RECENT_ANSWERS ? `ב-${RECENT_ANSWERS} התשובות האחרונות` : `על ${answered} תשובות`;
          parts.push(`${pct}% נכונות ${over}. צריך ${MASTERED_THRESHOLD}%`);
        }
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
