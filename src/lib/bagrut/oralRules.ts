// The public rules of the Computerized Oral Bagrut Exam (COBE), from the
// Ministry of Education's "Table of Specifications, Rubrics and Guidelines
// for 4 and 5 Point COBE, Winter - Summer 2027" (updated 15.9.2026; read
// 27.12.2026). Sources in docs/specs/bagrut-oral.md. The table changes
// between years: check it again before each exam season.
// Structure and numbers only: no exam content is copied here.

export const ORAL_EXAM_MINUTES = 30;

export type OralPart = "A" | "B" | "C";

export const PART_POINTS: Record<OralPart, number> = { A: 25, B: 25, C: 50 };

// The rubric's criteria, applied to each question set.
export const CRITERIA = [
  { key: "topic", labelHe: "פיתוח הנושא" },
  { key: "delivery", labelHe: "שטף ובהירות" },
  { key: "vocabulary", labelHe: "אוצר מילים" },
  { key: "language", labelHe: "שפה ודקדוק" },
] as const;

export type CriterionKey = (typeof CRITERIA)[number]["key"];

// 4 and 5 points have their own rubrics, with different weights.
export type OralUnits = 4 | 5;

export const CRITERIA_WEIGHTS: Record<OralUnits, Record<CriterionKey, number>> = {
  4: { topic: 60, delivery: 10, vocabulary: 20, language: 10 },
  5: { topic: 50, delivery: 15, vocabulary: 20, language: 15 },
};

// Under this, a response gets 0 in any part.
export const MIN_ANSWER_SECONDS = 20;

// How much of the set's whole grade an answer's length costs, as a share
// (0..1) taken off every criterion. The graded steps are for Part B only.
export function lengthDeduction(part: OralPart, seconds: number): number {
  if (seconds < MIN_ANSWER_SECONDS) return 1;
  if (part !== "B" || seconds >= 60) return 0;
  return seconds >= 40 ? 0.2 : 0.5;
}

// Answering only one of a set's questions halves Topic Development, and
// nothing else. With every question missed the answer is simply off topic,
// which the topic score itself already says.
export function missedQuestionDeduction(missed: number, questions: number): number {
  return missed > 0 && missed < questions ? 0.5 : 0;
}

export const PART_B_MIN_SECONDS = 60;
export const PART_B_TARGET_SECONDS = 120;
// Part B asks for one to two minutes; the recorder stops a little later so
// a learner finishing a sentence at 2:00 isn't cut off.
export const MAX_ANSWER_SECONDS = 150;

export interface CriterionScore {
  key: CriterionKey;
  // 0..100 on the rubric's scale for this criterion.
  score: number;
}

// One question set's grade out of 100: the weighted criteria, with Topic
// Development halved for an unanswered question, then the length deduction
// on everything.
export function setGrade(
  scores: CriterionScore[],
  opts: { part: OralPart; seconds: number; units: OralUnits; missed: number; questions: number },
): number {
  const byKey = new Map(scores.map((s) => [s.key, clamp(s.score)]));
  let total = 0;
  for (const { key } of CRITERIA) {
    let s = byKey.get(key) ?? 0;
    if (key === "topic") s *= 1 - missedQuestionDeduction(opts.missed, opts.questions);
    total += (s * CRITERIA_WEIGHTS[opts.units][key]) / 100;
  }
  return Math.round(total * (1 - lengthDeduction(opts.part, opts.seconds)));
}

// The whole exam out of 100: A and B are one set each (25 points); C is two
// sets that share its 50 points equally.
export function examGrade(sets: { part: OralPart; grade: number }[]): number {
  const a = sets.find((s) => s.part === "A")?.grade ?? 0;
  const b = sets.find((s) => s.part === "B")?.grade ?? 0;
  const c = sets.filter((s) => s.part === "C").map((s) => s.grade);
  const cAvg = c.length ? c.reduce((x, y) => x + y, 0) / 2 : 0;
  return Math.round((a * PART_POINTS.A + b * PART_POINTS.B + cAvg * PART_POINTS.C) / 100);
}

function clamp(n: number): number {
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
}

export function formatSeconds(total: number): string {
  const s = Math.max(0, Math.floor(total));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// "חלק A" inside Hebrew text: the Latin letter is isolated (FSI ... PDI) so a
// number after it can't pull it out of order ("חלק A · 25 נקודות" otherwise
// shows as "חלק 25 · A נקודות").
export function partName(part: OralPart): string {
  return `חלק ⁨${part}⁩`;
}
