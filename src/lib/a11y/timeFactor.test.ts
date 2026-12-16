import { describe, expect, it } from "vitest";
import { EXTRA_TIME_FACTOR, withExtraTime } from "./timeFactor";

describe("withExtraTime", () => {
  it("leaves a limit alone without extra time", () => {
    expect(withExtraTime(8, 1)).toBe(8);
  });
  it("stretches every limit in the app to whole seconds", () => {
    expect(withExtraTime(8, EXTRA_TIME_FACTOR)).toBe(12); // speed game, per question
    expect(withExtraTime(45, EXTRA_TIME_FACTOR)).toBe(68); // match game, translation level
    expect(withExtraTime(18 * 60, EXTRA_TIME_FACTOR)).toBe(27 * 60); // A1 reading exam
  });
});
