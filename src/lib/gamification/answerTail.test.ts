import { beforeEach, describe, expect, it, vi } from "vitest";

const { countQuery, awardXp, touchStreak, checkAndAwardBadges } = vi.hoisted(() => ({
  countQuery: vi.fn(),
  awardXp: vi.fn(),
  touchStreak: vi.fn(),
  checkAndAwardBadges: vi.fn(),
}));

vi.mock("@/lib/supabase/browserClient", () => ({
  supabase: {
    from: () => {
      const chain = { select: () => chain, eq: () => chain, then: (res: (v: unknown) => unknown) => res(countQuery()) };
      return chain;
    },
  },
}));
vi.mock("@/lib/gamification/xp", () => ({ awardXp }));
vi.mock("@/lib/gamification/streaks", () => ({ touchStreak }));
vi.mock("@/lib/gamification/badges", () => ({ checkAndAwardBadges }));

import { runSerially, settleAnswer } from "./answerTail";

beforeEach(() => {
  vi.resetAllMocks();
  countQuery.mockReturnValue({ count: 7 });
  awardXp.mockResolvedValue({ totalXp: 120, level: 2 });
  touchStreak.mockResolvedValue({ current_streak: 3 });
  checkAndAwardBadges.mockResolvedValue([]);
});

describe("runSerially", () => {
  it("runs tasks one at a time, in the order they were queued", async () => {
    const order: string[] = [];
    const slow = runSerially(async () => {
      order.push("slow:start");
      await new Promise((r) => setTimeout(r, 20));
      order.push("slow:end");
    });
    const fast = runSerially(async () => {
      order.push("fast");
    });
    await Promise.all([slow, fast]);
    expect(order).toEqual(["slow:start", "slow:end", "fast"]);
  });

  it("keeps the queue moving after a task fails", async () => {
    const failing = runSerially(async () => {
      throw new Error("boom");
    });
    await expect(failing).rejects.toThrow("boom");
    await expect(runSerially(async () => "still works")).resolves.toBe("still works");
  });
});

describe("settleAnswer", () => {
  it("awards 10 XP for a correct answer", async () => {
    const result = await settleAnswer("p1", { isCorrect: true, xpSource: "exercise_correct" });
    expect(awardXp).toHaveBeenCalledWith("p1", "exercise_correct", 10);
    expect(result).toMatchObject({ xpAwarded: 10, totalXp: 120, currentStreak: 3 });
    expect(checkAndAwardBadges).toHaveBeenCalledWith("p1", { totalXp: 120, currentStreak: 3, correctAttemptsCount: 7 });
  });

  it("awards 2 XP for a wrong answer, with no hearts to lose", async () => {
    const result = await settleAnswer("p1", { isCorrect: false, xpSource: "exercise_attempt" });
    expect(awardXp).toHaveBeenCalledWith("p1", "exercise_attempt", 2);
    expect(result).not.toHaveProperty("heartsRemaining");
  });

  it("counts correct answers only after this answer's own attempt row is written", async () => {
    let writeAttempt!: () => void;
    const attemptWritten = new Promise<void>((resolve) => {
      writeAttempt = resolve;
    });
    const settled = settleAnswer("p1", { isCorrect: true, xpSource: "exercise_correct", attemptWritten });

    await new Promise((r) => setTimeout(r, 10));
    expect(countQuery).not.toHaveBeenCalled();

    writeAttempt();
    await settled;
    expect(countQuery).toHaveBeenCalledTimes(1);
  });
});
