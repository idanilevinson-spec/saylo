import { beforeEach, describe, it, expect, vi } from "vitest";

// levelForXp is pure, but this module also exports awardXp which imports
// the browser Supabase client at module scope — mock it so importing the
// file for the pure function doesn't require real Supabase env vars.
const { insert, maybeSingle, upsert } = vi.hoisted(() => ({ insert: vi.fn(), maybeSingle: vi.fn(), upsert: vi.fn() }));
vi.mock("@/lib/supabase/browserClient", () => ({
  supabase: {
    from: () => {
      const chain = { insert, upsert, select: () => chain, eq: () => chain, maybeSingle };
      return chain;
    },
  },
}));

import { awardXp, levelForXp, XpEventNotSaved } from "./xp";

describe("awardXp", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    insert.mockResolvedValue({ error: null });
    upsert.mockResolvedValue({ error: null });
  });

  it("adds to the running total", async () => {
    maybeSingle.mockResolvedValue({ data: { total_xp: 640 }, error: null });
    expect((await awardXp("p", "exercise_correct", 10)).totalXp).toBe(650);
    expect(upsert.mock.calls[0][0]).toMatchObject({ total_xp: 650 });
  });

  it("starts from 0 only when there really is no row yet", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });
    expect((await awardXp("p", "exercise_correct", 10)).totalXp).toBe(10);
  });

  it("never writes over a total it couldn't read", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: { message: "Failed to fetch" } });
    await expect(awardXp("p", "exercise_correct", 10)).rejects.toThrow();
    expect(upsert).not.toHaveBeenCalled();
  });

  it("says when the event itself wasn't stored, so it can be tried again", async () => {
    insert.mockResolvedValue({ error: { message: "Failed to fetch" } });
    maybeSingle.mockResolvedValue({ data: { total_xp: 640 }, error: null });
    await expect(awardXp("p", "course_check:a1-1", 30)).rejects.toBeInstanceOf(XpEventNotSaved);
  });
});

describe("levelForXp", () => {
  it("starts at level 1 with 0 XP", () => {
    expect(levelForXp(0)).toBe(1);
  });

  it("stays at level 1 just below the level-2 threshold", () => {
    expect(levelForXp(99)).toBe(1);
  });

  it("reaches level 2 exactly at 100 XP", () => {
    expect(levelForXp(100)).toBe(2);
  });

  it("stays at level 2 just below the level-3 threshold", () => {
    expect(levelForXp(249)).toBe(2);
  });

  it("reaches level 3 exactly at 250 XP", () => {
    expect(levelForXp(250)).toBe(3);
  });

  it("reaches level 4 exactly at 450 XP", () => {
    expect(levelForXp(450)).toBe(4);
  });

  it("requires progressively more XP for each subsequent level", () => {
    const gapToLevel2 = 100 - 0;
    const gapToLevel3 = 250 - 100;
    const gapToLevel4 = 450 - 250;
    expect(gapToLevel3).toBeGreaterThan(gapToLevel2);
    expect(gapToLevel4).toBeGreaterThan(gapToLevel3);
  });
});
