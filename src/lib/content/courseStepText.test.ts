import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/browserClient", () => ({ supabase: {} }));

import { stepGoal, stepProgressText } from "./courseStepText";

describe("what finishes a step", () => {
  it("states the real rule for each kind", () => {
    expect(stepGoal("grammar")).toBe("8 נכונות מתוך כל 10 תשובות");
    expect(stepGoal("vocabulary")).toBe("8 נכונות מתוך כל 10 תשובות, או כל המילים בשליטה");
    expect(stepGoal("reading")).toBe("עונים על כל שאלות ההבנה, ולפחות חצי מהן נכון");
    expect(stepGoal("speaking")).toBe("שיחה אחת עם המורה עד הסוף");
  });
});

describe("how close a step is", () => {
  it("says nothing for steps not started or done", () => {
    expect(stepProgressText({ kind: "grammar", status: "todo", detail: { answered: 0 } })).toBeNull();
    expect(stepProgressText({ kind: "grammar", status: "done", detail: { answered: 5, correct: 5 } })).toBeNull();
  });

  it("counts right answers so far against the bar, in numbers", () => {
    expect(stepProgressText({ kind: "grammar", status: "started", detail: { answered: 1, correct: 0 } })).toBe(
      "0 נכונות מתוך 1 עד עכשיו. צריך 8 מתוך כל 10",
    );
    expect(stepProgressText({ kind: "grammar", status: "started", detail: { answered: 6, correct: 4 } })).toBe(
      "4 נכונות מתוך 6 עד עכשיו. צריך 8 מתוך כל 10",
    );
    expect(stepProgressText({ kind: "grammar", status: "started", detail: { answered: 10, correct: 7 } })).toBe(
      "7 נכונות מתוך 10 התשובות האחרונות. צריך 8 מתוך כל 10",
    );
  });

  it("adds mastered words for a vocabulary topic", () => {
    expect(
      stepProgressText({ kind: "vocabulary", status: "started", detail: { answered: 0, correct: 0, words: 10, wordsMastered: 3 } }),
    ).toBe("3 מתוך 10 מילים בשליטה");
  });

  it("counts answered questions for reading and listening", () => {
    expect(stepProgressText({ kind: "listening", status: "started", detail: { questions: 4, questionsAnswered: 2 } })).toBe(
      "עניתם על 2 מתוך 4 שאלות",
    );
    expect(
      stepProgressText({ kind: "listening", status: "started", detail: { questions: 4, questionsAnswered: 4, questionsCorrect: 0 } }),
    ).toBe("0 מתוך 4 נכונות. צריך לפחות 2, אפשר לענות שוב");
  });
});
