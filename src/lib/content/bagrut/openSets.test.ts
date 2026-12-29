import { describe, expect, it } from "vitest";
import { getOpenSet, OPEN_SET_CODES } from "./openSets";
import { getModuleFormat, type BagrutModuleCode } from "./moduleFormats";
import { getPublishableSampleUnits } from "./sampleUnits";

const ALL: BagrutModuleCode[] = ["A", "B", "C", "D", "E", "F", "G"];

describe("getOpenSet", () => {
  it("opens one existing set for C, E and G and nothing else", () => {
    expect([...OPEN_SET_CODES].sort()).toEqual(["C", "E", "G"]);
    for (const code of ALL) {
      const open = getOpenSet(code);
      if (!OPEN_SET_CODES.includes(code)) {
        expect(open, code).toBeNull();
        continue;
      }
      expect(open?.unit.moduleCode).toBe(code);
      expect(open?.moreSets).toBe(getPublishableSampleUnits(code).length - 1);
      expect(open?.moreSets).toBeGreaterThan(0);
    }
  });

  it("never opens the first set, the one the app starts with", () => {
    for (const code of OPEN_SET_CODES) expect(getOpenSet(code)?.unit.unitSlug).not.toBe("1");
  });

  it("only opens sets that need no sound and follow the exam's own text length", () => {
    for (const code of OPEN_SET_CODES) {
      expect(getOpenSet(code)?.unit.listeningTask, code).toBeUndefined();
      expect(getModuleFormat(code).setsPassageWords, code).toBeUndefined();
    }
  });

  it("has at least two questions that are checked on the spot", () => {
    for (const code of OPEN_SET_CODES) {
      const unit = getOpenSet(code)!.unit;
      const checked = [...unit.readingQuestions, ...(unit.vocabularyQuestions ?? [])].filter((q) => q.options);
      expect(checked.length, code).toBeGreaterThanOrEqual(2);
      for (const q of checked) expect(q.options![q.correctOptionIndex!], q.promptEn).toBeTruthy();
    }
  });
});
