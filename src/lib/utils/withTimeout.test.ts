import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withTimeout } from "./withTimeout";

describe("withTimeout", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("resolves with the value when the promise settles in time", async () => {
    await expect(withTimeout(Promise.resolve(7), 1000)).resolves.toBe(7);
  });

  it("passes a rejection through", async () => {
    await expect(withTimeout(Promise.reject(new Error("offline")), 1000)).rejects.toThrow("offline");
  });

  it("rejects when the promise never settles", async () => {
    const pending = withTimeout(new Promise<number>(() => {}), 1000);
    const check = expect(pending).rejects.toThrow("timed out after 1000ms");
    await vi.advanceTimersByTimeAsync(1000);
    await check;
  });

  it("does not reject before the time is up", async () => {
    let settled = false;
    withTimeout(new Promise<number>(() => {}), 1000).catch(() => {
      settled = true;
    });
    await vi.advanceTimersByTimeAsync(999);
    expect(settled).toBe(false);
  });
});
