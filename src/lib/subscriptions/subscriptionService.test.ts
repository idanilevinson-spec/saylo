import { beforeEach, describe, expect, it, vi } from "vitest";

const maybeSingle = vi.fn();
vi.mock("@/lib/supabase/browserClient", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }) },
}));

import { isUserPaidSubscriber, isUserPremium } from "./subscriptionService";

const trial = { status: "trialing", trial_ends_at: new Date(Date.now() + 86_400_000).toISOString(), current_period_end: null };
const ended = { ...trial, trial_ends_at: new Date(Date.now() - 86_400_000).toISOString() };
const failure = { data: null, error: { message: "Failed to fetch" } };

describe("subscription checks", () => {
  beforeEach(() => {
    maybeSingle.mockReset();
  });

  it("answers from the row", async () => {
    maybeSingle.mockResolvedValue({ data: trial, error: null });
    expect(await isUserPremium("p")).toBe(true);
    expect(await isUserPaidSubscriber("p")).toBe(false);
    maybeSingle.mockResolvedValue({ data: ended, error: null });
    expect(await isUserPremium("p")).toBe(false);
    maybeSingle.mockResolvedValue({ data: null, error: null });
    expect(await isUserPremium("p")).toBe(false);
  });

  it("never says the trial is over because the network failed", async () => {
    maybeSingle.mockResolvedValue(failure);
    expect(await isUserPremium("p")).toBeNull();
    expect(await isUserPaidSubscriber("p")).toBeNull();
  });
});
