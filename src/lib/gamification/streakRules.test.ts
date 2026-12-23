import { describe, expect, it } from "vitest";
import { isStreakAtRisk } from "./streakRules";

const TODAY = "2026-12-22";

describe("isStreakAtRisk", () => {
  it("is at risk when the last practice was yesterday", () => {
    expect(isStreakAtRisk({ current_streak: 3, last_active_date: "2026-12-21", freeze_count: 0 }, TODAY)).toBe(true);
  });

  it("is at risk two days on only with a freeze to spend", () => {
    expect(isStreakAtRisk({ current_streak: 3, last_active_date: "2026-12-20", freeze_count: 1 }, TODAY)).toBe(true);
    expect(isStreakAtRisk({ current_streak: 3, last_active_date: "2026-12-20", freeze_count: 0 }, TODAY)).toBe(false);
  });

  it("is not at risk once broken, even though the stored count was never reset", () => {
    expect(isStreakAtRisk({ current_streak: 2, last_active_date: "2026-12-06", freeze_count: 0 }, TODAY)).toBe(false);
  });

  it("is not at risk after practising today, or with no streak", () => {
    expect(isStreakAtRisk({ current_streak: 4, last_active_date: TODAY, freeze_count: 0 }, TODAY)).toBe(false);
    expect(isStreakAtRisk({ current_streak: 0, last_active_date: "2026-12-21", freeze_count: 0 }, TODAY)).toBe(false);
  });
});
