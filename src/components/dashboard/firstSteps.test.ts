import { describe, expect, it } from "vitest";
import { showFirstStepsOnly } from "./firstSteps";

describe("showFirstStepsOnly", () => {
  it("is on until the first XP, with or without a level test", () => {
    expect(showFirstStepsOnly(0)).toBe(true);
  });

  it("is off from the first XP and while loading", () => {
    expect(showFirstStepsOnly(5)).toBe(false);
    expect(showFirstStepsOnly(null)).toBe(false);
  });
});
