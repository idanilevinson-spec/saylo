import { describe, it, expect } from "vitest";
import { decideAppRedirect, hasPracticeAccess, type AppGateInput, type GateProfile } from "./appAccess";

const NOW = new Date("2026-12-20T12:00:00Z");
const FUTURE = "2026-12-22T12:00:00Z";
const PAST = "2026-12-18T12:00:00Z";

const adult: GateProfile = { is_admin: false, age_band: "adult", parental_consent_status: "not_required" };
const minorNoConsent: GateProfile = { is_admin: false, age_band: "teen", parental_consent_status: "not_required" };

const inTrial = { status: "trialing" as const, trial_ends_at: FUTURE, current_period_end: null };
const trialOver = { status: "trialing" as const, trial_ends_at: PAST, current_period_end: null };
// A new sign-up who has not practised yet (migration 087).
const trialNotStarted = { status: "trialing" as const, trial_ends_at: null, current_period_end: null };
const paid = { status: "active" as const, trial_ends_at: null, current_period_end: FUTURE };
// What an account the owner approved for longer free access looks like.
const approvedOpenEnded = { status: "active" as const, trial_ends_at: null, current_period_end: null };

function decide(overrides: Partial<AppGateInput>): string | null {
  return decideAppRedirect({
    pathname: "/dashboard",
    upgradedReturn: false,
    profile: adult,
    subscription: inTrial,
    now: NOW,
    ...overrides,
  });
}

describe("decideAppRedirect: payment screen after the trial", () => {
  it("lets a learner still in the trial practise", () => {
    expect(decide({ pathname: "/practice" })).toBeNull();
    expect(decide({ pathname: "/games/match" })).toBeNull();
  });

  it("sends a learner whose trial ended to the payment screen, from any practice page", () => {
    for (const pathname of ["/dashboard", "/practice", "/games/memory", "/review", "/course/abc/check", "/placement", "/speaking"]) {
      expect(decide({ pathname, subscription: trialOver })).toBe("/upgrade");
    }
  });

  it("treats an expired, canceled or past-due subscription, or no row at all, as no access", () => {
    for (const status of ["expired", "canceled", "past_due"] as const) {
      expect(decide({ pathname: "/practice", subscription: { status, trial_ends_at: null, current_period_end: FUTURE } })).toBe(
        "/upgrade",
      );
    }
    expect(decide({ pathname: "/practice", subscription: null })).toBe("/upgrade");
    expect(decide({ pathname: "/practice", subscription: { ...paid, current_period_end: PAST } })).toBe("/upgrade");
  });

  it("lets a paying learner and an owner-approved open-ended account practise", () => {
    expect(decide({ pathname: "/practice", subscription: paid })).toBeNull();
    expect(decide({ pathname: "/practice", subscription: approvedOpenEnded })).toBeNull();
  });

  it("lets admins in without a subscription", () => {
    expect(decide({ pathname: "/practice", profile: { ...adult, is_admin: true }, subscription: null })).toBeNull();
  });

  it("shows the payment screen itself without a redirect loop", () => {
    expect(decide({ pathname: "/upgrade", subscription: trialOver })).toBeNull();
    expect(decide({ pathname: "/upgrade", subscription: paid })).toBeNull();
  });

  it("lets the dashboard through once right after checkout, before the webhook lands", () => {
    expect(decide({ pathname: "/dashboard", subscription: trialOver, upgradedReturn: true })).toBeNull();
    // ...but only the dashboard.
    expect(decide({ pathname: "/practice", subscription: trialOver, upgradedReturn: true })).toBe("/upgrade");
  });

  it("keeps /profile reachable no matter what", () => {
    expect(decide({ pathname: "/profile", subscription: trialOver })).toBeNull();
    expect(decide({ pathname: "/profile/setup", profile: null })).toBeNull();
  });

  it("does not confuse a look-alike path with the payment page", () => {
    expect(decide({ pathname: "/upgrade-now", subscription: trialOver })).toBe("/upgrade");
  });
});

describe("decideAppRedirect: a guardian's consent for minors", () => {
  it("sends a minor without consent to the consent screen before anything else", () => {
    for (const pathname of ["/dashboard", "/practice", "/placement", "/upgrade", "/games/match"]) {
      expect(decide({ pathname, profile: minorNoConsent })).toBe("/parental-consent");
    }
    expect(decide({ pathname: "/dashboard", profile: { ...minorNoConsent, age_band: "child" } })).toBe("/parental-consent");
  });

  it("keeps a minor at the consent screen while the request is pending or after it was denied", () => {
    for (const parental_consent_status of ["pending", "denied"] as const) {
      expect(decide({ pathname: "/practice", profile: { ...minorNoConsent, parental_consent_status } })).toBe(
        "/parental-consent",
      );
      expect(decide({ pathname: "/parental-consent", profile: { ...minorNoConsent, parental_consent_status } })).toBeNull();
    }
  });

  it("checks consent even when the minor has a paid or owner-approved subscription", () => {
    expect(decide({ pathname: "/practice", profile: minorNoConsent, subscription: approvedOpenEnded })).toBe("/parental-consent");
  });

  it("lets a minor with a guardian's consent in, and then applies the trial rule like anyone else", () => {
    const granted = { ...minorNoConsent, parental_consent_status: "granted" as const };
    expect(decide({ pathname: "/practice", profile: granted })).toBeNull();
    expect(decide({ pathname: "/practice", profile: granted, subscription: trialOver })).toBe("/upgrade");
  });

  it("lets in the one account the owner exempted from consent, which still needs a subscription", () => {
    const waived = { ...minorNoConsent, guardian_consent_waived_at: "2026-12-20T18:00:00Z" };
    expect(decide({ pathname: "/practice", profile: waived, subscription: approvedOpenEnded })).toBeNull();
    expect(decide({ pathname: "/practice", profile: waived, subscription: trialOver })).toBe("/upgrade");
  });

  it("never asks an adult for consent, and sends anyone cleared away from the consent page", () => {
    expect(decide({ pathname: "/practice" })).toBeNull();
    expect(decide({ pathname: "/parental-consent" })).toBe("/dashboard");
  });
});

describe("decideAppRedirect: setup and first practice", () => {
  it("sends a signed-in user with no profile yet to setup", () => {
    expect(decide({ pathname: "/dashboard", profile: null })).toBe("/profile/setup");
  });

  it("opens practice, Bagrut and the level test alike for a new sign-up whose trial hasn't started", () => {
    for (const pathname of ["/dashboard", "/practice/ex-1", "/vocabulary/greetings", "/course", "/bagrut/track/4", "/placement", "/speaking"]) {
      expect(decide({ pathname, subscription: trialNotStarted })).toBeNull();
    }
  });

  it("keeps a trial that hasn't started open however long ago the sign-up was", () => {
    expect(decide({ pathname: "/dashboard", subscription: trialNotStarted, now: new Date("2027-12-20T12:00:00Z") })).toBeNull();
  });

  it("still holds a minor without consent first, trial started or not", () => {
    for (const pathname of ["/dashboard", "/practice/ex-1", "/placement", "/bagrut", "/speaking", "/upgrade"]) {
      expect(decide({ pathname, profile: minorNoConsent, subscription: trialNotStarted })).toBe("/parental-consent");
    }
  });

  it("only a trial may have no end date: other statuses stay closed", () => {
    for (const status of ["expired", "canceled", "past_due"] as const) {
      expect(decide({ pathname: "/practice", subscription: { ...trialNotStarted, status } })).toBe("/upgrade");
    }
  });
});

describe("hasPracticeAccess", () => {
  it("follows the trial end to the second", () => {
    const endsNow = { status: "trialing" as const, trial_ends_at: NOW.toISOString(), current_period_end: null };
    expect(hasPracticeAccess(adult, endsNow, new Date(NOW.getTime() - 1000))).toBe(true);
    expect(hasPracticeAccess(adult, endsNow, NOW)).toBe(false);
  });
});
