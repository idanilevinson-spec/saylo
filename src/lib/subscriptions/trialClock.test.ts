import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase/browserClient", () => ({ supabase: { rpc } }));

beforeEach(() => {
  vi.resetModules();
  rpc.mockReset();
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("startTrialClock", () => {
  it("asks once, however many answers follow", async () => {
    rpc.mockResolvedValue({ error: null });
    const { startTrialClock } = await import("./trialClock");
    startTrialClock();
    startTrialClock();
    await settle();
    startTrialClock();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith("start_my_trial");
  });

  it("tries again on the next answer after a failure, and never throws", async () => {
    rpc.mockResolvedValueOnce({ error: { message: "no function yet" } }).mockRejectedValueOnce(new Error("offline")).mockResolvedValue({ error: null });
    const { startTrialClock } = await import("./trialClock");
    for (let i = 0; i < 4; i++) {
      startTrialClock();
      await settle();
    }
    expect(rpc).toHaveBeenCalledTimes(3);
  });
});
