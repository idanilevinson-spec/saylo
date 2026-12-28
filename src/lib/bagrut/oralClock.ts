import { CRITERIA_WEIGHTS, lengthDeduction, MIN_ANSWER_SECONDS, PART_B_MIN_SECONDS } from "./oralRules";

// The words behind the public speaking clock (/english-bagrut/oral): what an
// answer's length alone costs in the oral Bagrut. Nothing is recorded there,
// so the clock never speaks about the answer itself, only about its length
// and about what the learner reports. The numbers come from oralRules.ts.

export type ClockPart = "A" | "B";

export interface LengthVerdict {
  tone: "bad" | "warn" | "ok";
  title: string;
  body: string;
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

export function lengthVerdict(part: ClockPart, seconds: number): LengthVerdict {
  const cost = lengthDeduction(part, seconds);
  if (cost === 1) {
    return {
      tone: "bad",
      title: "0 נקודות על החלק הזה",
      body: `תשובה קצרה מ-${MIN_ANSWER_SECONDS} שניות מקבלת 0, גם אם כל מילה בה נכונה.`,
    };
  }
  if (cost > 0) {
    return {
      tone: "warn",
      title: `יורדים ${percent(cost)} מהציון של החלק`,
      body: `בחלק על הפרויקט צריך לדבר לפחות דקה. חסרו לכם ${PART_B_MIN_SECONDS - Math.floor(seconds)} שניות.`,
    };
  }
  if (part === "B") {
    return {
      tone: "ok",
      title: "האורך בסדר, לא יורדות נקודות עליו",
      body: "עכשיו הציון תלוי במה שאמרתם: דוגמאות, אוצר מילים ודקדוק.",
    };
  }
  return {
    tone: "ok",
    title: `עברתם את ${MIN_ANSWER_SECONDS} השניות`,
    body: "בחלק הזה לא יורדות עוד נקודות על אורך, אבל תשובה עם הסבר ודוגמה מקבלת יותר.",
  };
}

// Said after the learner reports that one of the two questions was left out.
export function missedQuestionNote(): string {
  return `מי שעונה רק על שאלה אחת מאבד חצי מהנקודות של פיתוח הנושא, הסעיף הכי גדול: ${CRITERIA_WEIGHTS[4].topic}% מהציון ב-4 יח״ל ו-${CRITERIA_WEIGHTS[5].topic}% ב-5 יח״ל.`;
}
