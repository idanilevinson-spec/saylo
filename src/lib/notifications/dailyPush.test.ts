import { describe, expect, it } from "vitest";
import { pickDailyPushTargets, type DailyPushProfile } from "./dailyPush";

const adult = (id: string, extra: Partial<DailyPushProfile> = {}): DailyPushProfile => ({
  id,
  age_band: "adult",
  parental_consent_status: "not_required",
  push_reminders_enabled: true,
  last_push_reminder_at: null,
  ...extra,
});

const base = {
  withDevice: new Set(["a", "minor-ok", "minor-no", "off", "today", "reminded", "streak"]),
  practisedToday: new Set(["today"]),
  alreadyReminded: new Set(["streak"]),
  today: "2026-12-21",
};

describe("pickDailyPushTargets", () => {
  it("pushes only learners who turned it on and have a device", () => {
    const profiles = [adult("a"), adult("off", { push_reminders_enabled: false }), adult("no-device")];
    expect(pickDailyPushTargets({ ...base, profiles })).toEqual(["a"]);
  });

  it("never pushes a minor without a guardian's consent", () => {
    const profiles = [
      adult("minor-no", { age_band: "teen", parental_consent_status: "pending" }),
      adult("minor-ok", { age_band: "teen", parental_consent_status: "granted" }),
    ];
    expect(pickDailyPushTargets({ ...base, profiles })).toEqual(["minor-ok"]);
  });

  it("skips who practised today, was pushed today, or got the streak push", () => {
    const profiles = [
      adult("today"),
      adult("reminded", { last_push_reminder_at: "2026-12-21T16:00:05Z" }),
      adult("streak"),
      adult("a", { last_push_reminder_at: "2026-12-20T16:00:05Z" }),
    ];
    expect(pickDailyPushTargets({ ...base, profiles })).toEqual(["a"]);
  });
});
