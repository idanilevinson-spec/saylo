import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/browserClient", () => ({ supabase: {} }));

import { COURSE_LEVELS, COURSE_UNITS, findUnit, unitNumber, unitsForLevel } from "./course";
import { FIXED_STEP_MINUTES, firstStepMinutes, pickCheckQuestions, pickCurrent, questionsStatus, recentAccuracy, summarizeUnit, topicStatus, type ResolvedStep } from "./courseProgress";

// Whether each key matches real content is checked against the database
// by scripts/course-audit.mjs; these hold the shape of the map itself.
describe("course map", () => {
  it("covers every level", () => {
    for (const level of COURSE_LEVELS) expect(unitsForLevel(level).length).toBeGreaterThanOrEqual(8);
  });

  it("gives every unit a unique id, a title and a goal", () => {
    const ids = COURSE_UNITS.map((u) => u.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const unit of COURSE_UNITS) {
      expect(unit.titleHe.trim()).not.toBe("");
      expect(unit.goalHe.trim()).not.toBe("");
    }
  });

  it("gives every unit something to check at the end (vocabulary or grammar)", () => {
    const without = COURSE_UNITS.filter((u) => !u.steps.some((s) => s.kind === "vocabulary" || s.kind === "grammar"));
    expect(without.map((u) => u.id)).toEqual([]);
  });

  it("keeps units short and never repeats a step inside one", () => {
    for (const unit of COURSE_UNITS) {
      expect(unit.steps.length).toBeGreaterThanOrEqual(3);
      expect(unit.steps.length).toBeLessThanOrEqual(7);
      const keys = unit.steps.map((s) => `${s.kind}:${s.ref}`);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it("uses each grammar topic in one unit only", () => {
    const grammar = COURSE_UNITS.flatMap((u) => u.steps.filter((s) => s.kind === "grammar").map((s) => s.ref));
    expect(new Set(grammar).size).toBe(grammar.length);
  });

  it("numbers units within their level", () => {
    const unit = findUnit("b1-3")!;
    expect(unit.level).toBe("B1");
    expect(unitNumber(unit)).toBe(3);
    expect(findUnit("z9-1")).toBeNull();
  });
});

describe("course progress", () => {
  const step = (status: ResolvedStep["status"]): ResolvedStep => ({
    kind: "grammar",
    ref: "x",
    contentId: "id",
    titleHe: "",
    titleEn: null,
    href: "/",
    minutes: 5,
    status,
  });

  it("counts a topic as learned at 80% over three answers", () => {
    expect(topicStatus(0, 0)).toBe("todo");
    expect(topicStatus(2, 2)).toBe("started");
    expect(topicStatus(3, 4)).toBe("started");
    expect(topicStatus(4, 5)).toBe("done");
  });

  it("judges a practice step on the latest 10 answers, and keeps it done once met", () => {
    const T = true;
    const F = false;
    // Ten early misses, then the words are learned: 76%-style history no longer holds it back.
    const learned = recentAccuracy([F, F, F, F, F, F, F, F, F, F, T, T, T, T, T, T, T, T]);
    expect(learned).toEqual({ correct: 8, total: 10, reached: true });
    // All-time this would be 8 of 18 (44%).
    expect(topicStatus(8, 18)).toBe("started");
    // Not there yet: 7 of the last 10.
    expect(recentAccuracy([F, F, F, T, T, T, T, T, T, T]).reached).toBe(false);
    // Met once, then a bad run: still done.
    expect(recentAccuracy([T, T, T, F, F, F, F, F]).reached).toBe(true);
    expect(recentAccuracy([]).total).toBe(0);
  });

  it("counts a text as done once every question has an answer and half are right", () => {
    expect(questionsStatus(0, 0, 5)).toBe("todo");
    expect(questionsStatus(4, 4, 5)).toBe("started");
    expect(questionsStatus(5, 5, 5)).toBe("done");
    // Every question answered but under half right: not done yet.
    expect(questionsStatus(4, 0, 4)).toBe("started");
    expect(questionsStatus(4, 1, 4)).toBe("started");
    expect(questionsStatus(4, 2, 4)).toBe("done");
    expect(questionsStatus(5, 3, 5)).toBe("done");
    expect(questionsStatus(5, 2, 5)).toBe("started");
  });

  it("finishes a unit only with its check passed", () => {
    const unit = findUnit("a1-1")!;
    const allDone = summarizeUnit(unit, [step("done"), step("done")], false);
    expect(allDone.status).toBe("started");
    expect(allDone.done).toBe(2);
    expect(allDone.total).toBe(3);
    expect(summarizeUnit(unit, [step("todo")], false).status).toBe("todo");
    expect(summarizeUnit(unit, [step("todo")], true).status).toBe("done");
  });

  it("continues from the learner's level, skipping finished units", () => {
    const units = ["a1-1", "a2-1", "a2-2", "b1-1"].map((id) => summarizeUnit(findUnit(id)!, [], id === "a2-1"));
    expect(pickCurrent(units, "A2")?.unit.id).toBe("a2-2");
    expect(pickCurrent(units, null)?.unit.id).toBe("a1-1");
    expect(pickCurrent(units.slice(1, 2), "A2")).toBeNull();
  });

  it("goes on past a unit whose check was just passed, not back to an older half-done unit", () => {
    const nine = { ...summarizeUnit(findUnit("a1-9")!, [step("done"), step("todo")], false), lastActive: "2026-12-11T10:00:00Z" };
    const ten = summarizeUnit(findUnit("a1-10")!, [step("todo")], true);
    const next = summarizeUnit(findUnit("a2-1")!, [step("todo")], false);
    const units = [nine, ten, next];
    expect(pickCurrent(units, "A1", { unitId: "a1-10", at: "2026-12-11T11:00:00Z" })?.unit.id).toBe("a2-1");
    // Practised unit 9 after the check: back to unit 9.
    expect(pickCurrent(units, "A1", { unitId: "a1-10", at: "2026-12-11T09:00:00Z" })?.unit.id).toBe("a1-9");
    expect(pickCurrent(units, "A1")?.unit.id).toBe("a1-9");
  });

  it("mixes vocabulary and grammar in the check, filling from either side", () => {
    const vocab = Array.from({ length: 20 }, (_, i) => `v${i}`);
    const grammar = Array.from({ length: 20 }, (_, i) => `g${i}`);
    const even = pickCheckQuestions(vocab, grammar, 10);
    expect(even).toHaveLength(10);
    expect(even.filter((q) => q.startsWith("g"))).toHaveLength(5);
    expect(pickCheckQuestions(vocab.slice(0, 2), grammar, 10).filter((q) => q.startsWith("g"))).toHaveLength(8);
    expect(pickCheckQuestions([], grammar.slice(0, 4), 10)).toHaveLength(4);
  });
});

// The placement result says how long the first practice takes, from the
// unit's first step alone (its content is not loaded yet).
describe("firstStepMinutes", () => {
  it("gives a time for the first step of every level's first unit", () => {
    for (const level of COURSE_LEVELS) {
      const unit = unitsForLevel(level)[0];
      expect(firstStepMinutes(unit)).toBe(FIXED_STEP_MINUTES[unit.steps[0].kind as keyof typeof FIXED_STEP_MINUTES]);
    }
  });

  it("says nothing when the first step's length depends on its text", () => {
    const unit = { ...unitsForLevel("A1")[0], steps: [{ kind: "reading" as const, ref: "My Family" }] };
    expect(firstStepMinutes(unit)).toBeNull();
  });
});
