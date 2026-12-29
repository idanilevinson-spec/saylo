import { describe, expect, it } from "vitest";
import { lengthVerdict, missedQuestionNote } from "./oralClock";

describe("lengthVerdict", () => {
  it("gives 0 under 20 seconds in both parts", () => {
    for (const part of ["A", "B"] as const) {
      expect(lengthVerdict(part, 0).tone).toBe("bad");
      expect(lengthVerdict(part, 19).tone).toBe("bad");
      expect(lengthVerdict(part, 20).tone).not.toBe("bad");
    }
  });

  it("takes off for a short answer in the project part only", () => {
    expect(lengthVerdict("B", 39).title).toContain("50%");
    expect(lengthVerdict("B", 40).title).toContain("20%");
    expect(lengthVerdict("B", 59).title).toContain("20%");
    expect(lengthVerdict("B", 60).tone).toBe("ok");
    expect(lengthVerdict("A", 21).tone).toBe("ok");
  });

  it("says how many seconds were missing", () => {
    expect(lengthVerdict("B", 45).body).toContain("15 שניות");
  });
});

describe("missedQuestionNote", () => {
  it("quotes both levels' weight", () => {
    expect(missedQuestionNote()).toContain("60%");
    expect(missedQuestionNote()).toContain("50%");
  });
});
