import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import OralResults, { type GradedSet } from "./OralResults";

// The grading reply below is the real one the AI returned for a test answer
// on 2026-11-13 (shortened), so the screen is checked against real output.
const feedback = {
  scores: { topic: 60, delivery: 55, vocabulary: 45, language: 45 },
  notesHe: { topic: "פיתוח", delivery: "שטף", vocabulary: "מילים", language: "דקדוק" },
  missedQuestions: [1],
  nextLevelAnswer: "So, my project is about bees in my city. [one example of something new you learned about bees]",
  patterns: [{ said: "I am agree with him", better: "I agree with him", whyHe: "בעברית אומרים 'אני מסכים', ובאנגלית 'I agree'." }],
  words: { usedWell: ["archive"], repeated: [{ phrase: "things", times: 3 }], tryNext: ["community"] },
};

const base: Omit<GradedSet, "setId" | "part" | "labelHe" | "result"> = {
  questions: ["Describe your project in a few sentences.", "What was the hardest part?"],
  answer: { transcript: "um so my project is about the bees in my city", seconds: 48 },
};

const sets: GradedSet[] = [
  { ...base, setId: "a", part: "A", labelHe: "A", result: { status: "ok", units: 4, grade: 80, lengthDeduction: 0, feedback } },
  { ...base, setId: "b", part: "B", labelHe: "B", result: { status: "ok", units: 4, grade: 49, lengthDeduction: 0.2, feedback } },
  { ...base, setId: "c1", part: "C", labelHe: "C1", result: { status: "error", message: "לא הצלחנו לבדוק", retryable: true } },
  { ...base, setId: "c2", part: "C", labelHe: "C2", result: { status: "loading" } },
];

describe("OralResults", () => {
  const html = renderToStaticMarkup(<OralResults sets={sets} examGrade={null} onRetry={() => {}} />);

  it("waits for every part before showing a total", () => {
    expect(html).toContain("הציון הכולל יופיע כשכל החלקים ייבדקו");
  });

  it("shows criteria, the missed question, the length deduction and the error with its retry", () => {
    expect(html).toContain("פיתוח הנושא");
    expect(html).toContain("What was the hardest part?");
    expect(html).toContain("ירדו 20% מהציון של החלק הזה");
    expect(html).toContain("לא הצלחנו לבדוק");
    expect(html).toContain("לבדוק שוב");
  });

  it("shows the level's own weights", () => {
    expect(html).toContain("(60%)");
    const five = [{ ...sets[0], result: { status: "ok" as const, units: 5 as const, grade: 80, lengthDeduction: 0, feedback } }];
    const fiveHtml = renderToStaticMarkup(<OralResults sets={five} examGrade={null} onRetry={() => {}} />);
    expect(fiveHtml).toContain("(50%)");
    expect(fiveHtml).not.toContain("(60%)");
  });

  it("explains a zero for an answer under 20 seconds", () => {
    const short = [{ ...sets[0], result: { status: "ok" as const, units: 4 as const, grade: 0, lengthDeduction: 1, feedback } }];
    expect(renderToStaticMarkup(<OralResults sets={short} examGrade={null} onRetry={() => {}} />)).toContain("קצרה מ-20 שניות");
  });

  it("marks only what changed in the improved answer", () => {
    expect(html).toMatch(/<mark[^>]*>\[one<\/mark>/);
    expect(html).not.toMatch(/<mark[^>]*>project<\/mark>/);
  });

  it("offers no retry when the problem is the daily limit", () => {
    const limited = [{ ...sets[2], result: { status: "error" as const, message: "הגעתם למספר הסימולציות ליום", retryable: false } }];
    expect(renderToStaticMarkup(<OralResults sets={limited} examGrade={null} onRetry={() => {}} />)).not.toContain("לבדוק שוב");
  });

  it("shows the checked word lists under vocabulary", () => {
    expect(html).toContain("השתמשתם יפה ב");
    expect(html).toContain("things (3)");
    expect(html).toContain("community");
  });

  it("states that it is an estimate, not an official grade", () => {
    expect(html).toContain("לא ציון של בוחן");
  });

  it("shows the total once all four sets are graded", () => {
    const done = sets.map((s) => ({ ...s, result: { status: "ok" as const, units: 4 as const, grade: 70, lengthDeduction: 0, feedback } }));
    expect(renderToStaticMarkup(<OralResults sets={done} examGrade={70} onRetry={() => {}} />)).toContain(">70<");
  });
});
