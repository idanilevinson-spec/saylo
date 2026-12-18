import { describe, expect, it } from "vitest";
import { normalizeClassCode, normalizeTeacherKey, summarizeClassActivity } from "./classCode";

describe("normalizeClassCode", () => {
  it("accepts six letters/digits in any case and trims", () => {
    expect(normalizeClassCode(" ab12cd ")).toBe("AB12CD");
  });
  it("rejects anything else", () => {
    for (const bad of ["AB12C", "AB12CDE", "AB-12C", "אבגדהו", "", null, 123456]) expect(normalizeClassCode(bad)).toBeNull();
  });
});

describe("normalizeTeacherKey", () => {
  it("accepts 64 hex characters only", () => {
    expect(normalizeTeacherKey("a".repeat(64))).toBe("a".repeat(64));
    expect(normalizeTeacherKey("A".repeat(64))).toBeNull();
    expect(normalizeTeacherKey("a".repeat(63))).toBeNull();
  });
});

describe("summarizeClassActivity", () => {
  const now = new Date("2026-12-16T12:00:00Z");
  it("counts members, never non-members, and only events of the last 7 days for the week", () => {
    const s = summarizeClassActivity(
      ["p1", "p2", "p3"],
      [
        { profile_id: "p1", created_at: "2026-12-15T10:00:00Z" },
        { profile_id: "p1", created_at: "2026-12-14T10:00:00Z" },
        { profile_id: "p2", created_at: "2026-12-01T10:00:00Z" },
        { profile_id: "stranger", created_at: "2026-12-15T10:00:00Z" },
      ],
      now
    );
    expect(s).toEqual({ joined: 3, practisedEver: 2, practisedThisWeek: 1, sessionsThisWeek: 2 });
  });
});
