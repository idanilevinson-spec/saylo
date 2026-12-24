import { describe, expect, it } from "vitest";
import { isChoosingPage, isInviteDue, MIN_TIME_IN_STAY_MS, STAY_ENDS_AFTER_MS } from "./reviewInvite";

const DAY = 24 * 60 * 60 * 1000;
const now = 100 * DAY;
const base = { now, stayStartedAt: now - MIN_TIME_IN_STAY_MS, shownThisStayAt: null, shownEverAt: null };

describe("isChoosingPage", () => {
  it("allows the pages where a learner picks what to do", () => {
    for (const p of ["/dashboard", "/course", "/vocabulary", "/progress"]) expect(isChoosingPage(p)).toBe(true);
  });

  it("never interrupts practice, recordings, payment, a parent's approval or the profile", () => {
    for (const p of [
      "/practice/abc", "/grammar/wish-if-only", "/reading/1", "/writing/1", "/games/speed", "/placement", "/review",
      "/mistakes", "/speaking", "/speaking/voice", "/speaking-test", "/bagrut/oral", "/learn/today", "/upgrade",
      "/pricing", "/parental-consent", "/profile", "/profile/review", "/profile/setup", "/login", "/",
    ])
      expect(isChoosingPage(p), p).toBe(false);
  });
});

describe("isInviteDue", () => {
  it("waits a little, then opens", () => {
    expect(isInviteDue({ ...base, stayStartedAt: now - MIN_TIME_IN_STAY_MS + 1 })).toBe(false);
    expect(isInviteDue(base)).toBe(true);
  });

  it("without rest days, opens once in a stay and again in the next one", () => {
    expect(isInviteDue({ ...base, shownThisStayAt: now - 1000, shownEverAt: now - 1000 })).toBe(false);
    expect(isInviteDue({ ...base, shownThisStayAt: null, shownEverAt: now - 1000, restDays: 0 })).toBe(true);
    const long = now - STAY_ENDS_AFTER_MS;
    expect(isInviteDue({ ...base, shownThisStayAt: long, shownEverAt: long, restDays: 0 })).toBe(true);
  });

  it("rests for the days it is told to", () => {
    expect(isInviteDue({ ...base, shownEverAt: now - 6 * DAY, restDays: 7 })).toBe(false);
    expect(isInviteDue({ ...base, shownEverAt: now - 7 * DAY, restDays: 7 })).toBe(true);
  });
});
