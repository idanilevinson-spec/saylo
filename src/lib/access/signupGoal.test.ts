import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearGoal, rememberGoal, signupGoal } from "./signupGoal";
import { enterApp } from "./enterApp";

const store = new Map<string, string>();
const assign = vi.fn();

beforeEach(() => {
  store.clear();
  assign.mockClear();
  vi.stubGlobal("sessionStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
  vi.stubGlobal("window", { location: { assign } });
});
afterEach(() => vi.unstubAllGlobals());

describe("signup goal", () => {
  it("sends a new learner to what they came for, until they reach it", () => {
    rememberGoal("/bagrut/oral");
    enterApp();
    expect(assign).toHaveBeenLastCalledWith("/bagrut/oral");
    // Held back by the parent's approval: the goal is still there after it.
    enterApp();
    expect(assign).toHaveBeenLastCalledWith("/bagrut/oral");
    clearGoal();
    enterApp();
    expect(assign).toHaveBeenLastCalledWith("/dashboard");
  });

  it("never overrides a page the caller asked for", () => {
    rememberGoal("/bagrut/oral");
    enterApp("/dashboard?upgraded=1");
    expect(assign).toHaveBeenLastCalledWith("/dashboard?upgraded=1");
  });

  it("follows only known paths, and survives blocked storage", () => {
    store.set("saylo-signup-goal", "//evil.example");
    expect(signupGoal()).toBeNull();
    vi.stubGlobal("sessionStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    rememberGoal("/bagrut/oral");
    enterApp();
    expect(assign).toHaveBeenLastCalledWith("/dashboard");
  });
});
