import { describe, expect, it } from "vitest";
import {
  CRITERIA,
  CRITERIA_WEIGHTS,
  examGrade,
  formatSeconds,
  lengthDeduction,
  missedQuestionDeduction,
  PART_POINTS,
  setGrade,
} from "./oralRules";

// Every number here is from the Ministry's COBE table for winter and summer
// 2027 (updated 15.9.2026), see docs/specs/bagrut-oral.md §1.
describe("official numbers", () => {
  it("parts add up to 100, and each level's rubric weights to 100", () => {
    expect(PART_POINTS.A + PART_POINTS.B + PART_POINTS.C).toBe(100);
    expect(CRITERIA.map((c) => CRITERIA_WEIGHTS[4][c.key])).toEqual([60, 10, 20, 10]);
    expect(CRITERIA.map((c) => CRITERIA_WEIGHTS[5][c.key])).toEqual([50, 15, 20, 15]);
    for (const units of [4, 5] as const) {
      expect(CRITERIA.reduce((s, c) => s + CRITERIA_WEIGHTS[units][c.key], 0)).toBe(100);
    }
  });

  it("Part B length table, edges included", () => {
    expect([120, 60, 59, 40, 39, 20, 19, 0].map((s) => lengthDeduction("B", s))).toEqual([0, 0, 0.2, 0.2, 0.5, 0.5, 1, 1]);
  });

  it("outside Part B only an answer under 20 seconds loses, and it loses everything", () => {
    for (const part of ["A", "C"] as const) {
      expect([60, 30, 20, 19, 0].map((s) => lengthDeduction(part, s))).toEqual([0, 0, 0, 1, 1]);
    }
  });

  it("one question left out halves the topic; none or all left out doesn't", () => {
    expect([0, 1, 2].map((n) => missedQuestionDeduction(n, 2))).toEqual([0, 0.5, 0]);
  });
});

const all = (n: number) => CRITERIA.map((c) => ({ key: c.key, score: n }));
const base = { units: 4, missed: 0, questions: 2 } as const;

describe("setGrade", () => {
  it("weights the criteria by level", () => {
    expect(setGrade(all(100), { ...base, part: "A", seconds: 30 })).toBe(100);
    const weakTopic = [{ key: "topic" as const, score: 50 }, ...all(100).slice(1)];
    expect(setGrade(weakTopic, { ...base, part: "A", seconds: 30 })).toBe(70);
    expect(setGrade(weakTopic, { ...base, units: 5, part: "A", seconds: 30 })).toBe(75);
  });

  it("a short Part B answer loses from the whole grade", () => {
    expect(setGrade(all(100), { ...base, part: "B", seconds: 45 })).toBe(80);
    expect(setGrade(all(100), { ...base, part: "B", seconds: 30 })).toBe(50);
    expect(setGrade(all(100), { ...base, part: "C", seconds: 45 })).toBe(100);
  });

  it("under 20 seconds is zero in any part", () => {
    for (const part of ["A", "B", "C"] as const) {
      expect(setGrade(all(100), { ...base, part, seconds: 19 })).toBe(0);
    }
  });

  it("an unanswered question costs half of the topic only", () => {
    expect(setGrade(all(100), { ...base, part: "A", seconds: 30, missed: 1 })).toBe(70);
    expect(setGrade(all(100), { ...base, units: 5, part: "A", seconds: 30, missed: 1 })).toBe(75);
  });

  it("ignores junk scores", () => {
    expect(setGrade([{ key: "topic", score: Number.NaN }], { ...base, part: "A", seconds: 30 })).toBe(0);
    expect(setGrade(all(140), { ...base, part: "A", seconds: 30 })).toBe(100);
  });
});

describe("examGrade", () => {
  it("A and B are 25 each, C's two sets share 50", () => {
    expect(
      examGrade([
        { part: "A", grade: 80 },
        { part: "B", grade: 60 },
        { part: "C", grade: 100 },
        { part: "C", grade: 50 },
      ]),
    ).toBe(Math.round(20 + 15 + 37.5));
  });

  it("a missing C set counts as zero, not as the other set", () => {
    expect(examGrade([{ part: "C", grade: 100 }])).toBe(25);
  });
});

it("formats seconds", () => {
  expect([0, 9, 60, 125].map(formatSeconds)).toEqual(["0:00", "0:09", "1:00", "2:05"]);
});

it("isolates the part letter inside Hebrew", async () => {
  const { partName } = await import("./oralRules");
  expect(partName("A")).toBe("חלק ⁨A⁩");
});
