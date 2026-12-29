import { describe, expect, it } from "vitest";
import { CEFR_ORDER } from "@/lib/assessment/cefrScoring";
import { levelCheckStep, MAX_QUESTIONS, START_LEVEL } from "./engine";
import { LEVEL_CHECK_QUESTIONS, QUESTIONS_PER_LEVEL } from "./questions";

// Answers every question by a rule until the check ends.
function run(answer: (level: string, question: number) => boolean) {
  const answers: boolean[] = [];
  for (let i = 0; i < 100; i++) {
    const step = levelCheckStep(answers);
    if (step.done) return { level: step.level, asked: answers.length };
    expect(LEVEL_CHECK_QUESTIONS[step.level][step.question], `${step.level} ${step.question}`).toBeDefined();
    answers.push(answer(step.level, step.question));
  }
  throw new Error("never ended");
}

describe("levelCheckStep", () => {
  it("starts in the middle", () => {
    expect(levelCheckStep([])).toEqual({ done: false, level: START_LEVEL, question: 0 });
  });

  it("finds the level of someone who knows everything up to it and nothing above", () => {
    CEFR_ORDER.forEach((level, k) => {
      expect(run((l) => CEFR_ORDER.indexOf(l as (typeof CEFR_ORDER)[number]) <= k).level).toBe(level);
    });
  });

  it("gives the first level to someone who skips everything", () => {
    expect(run(() => false)).toEqual({ level: "A1", asked: 6 });
  });

  it("asks a third question when a level is split", () => {
    expect(levelCheckStep([true, false])).toEqual({ done: false, level: "B1", question: 2 });
    expect(levelCheckStep([true, false, true])).toEqual({ done: false, level: "B2", question: 0 });
    expect(levelCheckStep([true, false, false])).toEqual({ done: false, level: "A2", question: 0 });
  });

  it("always ends within the number of questions the page promises", () => {
    // Every possible run of answers.
    let longest = 0;
    let shortest = Infinity;
    const walk = (answers: boolean[]) => {
      if (levelCheckStep(answers).done) {
        longest = Math.max(longest, answers.length);
        shortest = Math.min(shortest, answers.length);
        return;
      }
      walk([...answers, true]);
      walk([...answers, false]);
    };
    walk([]);
    expect(longest).toBe(MAX_QUESTIONS);
    expect(MAX_QUESTIONS).toBe(12);
    expect(shortest).toBe(4);
  });
});

describe("LEVEL_CHECK_QUESTIONS", () => {
  const all = CEFR_ORDER.flatMap((l) => LEVEL_CHECK_QUESTIONS[l]);

  it("has the same number of questions at every level, with words and grammar in each", () => {
    for (const l of CEFR_ORDER) {
      expect(LEVEL_CHECK_QUESTIONS[l]).toHaveLength(QUESTIONS_PER_LEVEL);
      expect(new Set(LEVEL_CHECK_QUESTIONS[l].map((q) => q.kind)).size, l).toBe(2);
    }
  });

  it("gives every question four different options and one right answer among them", () => {
    for (const q of all) {
      expect(new Set(q.options).size, q.prompt).toBe(4);
      expect(q.options[q.correct], q.prompt).toBeTruthy();
    }
  });

  it("puts the right answers in places that follow no repeating pattern", () => {
    const places = all.map((q) => q.correct);
    for (let cycle = 1; cycle <= places.length / 2; cycle++) {
      expect(places.every((p, i) => i < cycle || p === places[i - cycle]), `cycle of ${cycle}`).toBe(false);
    }
    for (const place of [0, 1, 2, 3]) {
      expect(places.filter((p) => p === place).length, `place ${place}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("never asks the same question twice", () => {
    expect(new Set(all.map((q) => q.prompt)).size).toBe(all.length);
  });
});
