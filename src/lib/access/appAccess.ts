import type { AgeBand, ParentalConsentStatus } from "@/types/database";
import { isPremiumActive, type EntitlementCheckInput } from "@/lib/subscriptions/entitlements";
import { needsGuardianConsentForApp } from "@/lib/auth/consentGate";

// Where a signed-in learner may go inside the app, decided in one place so
// the proxy (the real gate on every page load) and the tests agree.
//
// The order matters and each step only runs once the one before it passed:
//   1. /profile is always reachable (sign out, delete the account, finish
//      setup), whatever else is missing.
//   2. No profile row yet: the learner hasn't told us their age, so nothing
//      else can be decided. They finish setup first.
//   3. A minor needs a parent's or guardian's consent before using anything
//      in the app, not only the voice features.
//   4. Once the trial is over, practice needs a subscription. The payment
//      screen is /upgrade.
//   5. Everything is built on the level test, so it comes before the rest.

export const CONSENT_PATH = "/parental-consent";
export const UPGRADE_PATH = "/upgrade";
export const PLACEMENT_PATH = "/placement";
export const SETUP_PATH = "/profile/setup";

export interface GateProfile {
  is_admin: boolean;
  age_band: AgeBand;
  parental_consent_status: ParentalConsentStatus;
  // Optional until migration 050 has run.
  guardian_consent_waived_at?: string | null;
}

export interface AppGateInput {
  pathname: string;
  // Set when the learner just came back from a checkout (?upgraded=1). The
  // payment webhook can land a few seconds after the redirect, so the
  // dashboard is let through once instead of bouncing a paying learner
  // straight back to the payment screen.
  upgradedReturn: boolean;
  profile: GateProfile | null;
  subscription: EntitlementCheckInput | null;
  placementCompleted: boolean;
  now?: Date;
}

export function isPath(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

// Practice is open during the trial and with an active subscription. An
// account the owner approved for longer free access is given an active
// subscription row by hand, so it passes here like any paying learner.
export function hasPracticeAccess(
  profile: Pick<GateProfile, "is_admin">,
  subscription: EntitlementCheckInput | null,
  now = new Date(),
): boolean {
  if (profile.is_admin) return true;
  if (!subscription) return false;
  return isPremiumActive(subscription, now);
}

// Returns the path to redirect to, or null to let the request through.
export function decideAppRedirect(input: AppGateInput): string | null {
  const { pathname, profile } = input;
  const now = input.now ?? new Date();

  if (isPath(pathname, "/profile")) return null;

  if (!profile) return SETUP_PATH;

  const needsConsent = needsGuardianConsentForApp(profile);
  if (needsConsent) {
    return isPath(pathname, CONSENT_PATH) ? null : CONSENT_PATH;
  }
  if (isPath(pathname, CONSENT_PATH)) return "/dashboard";

  if (!hasPracticeAccess(profile, input.subscription, now)) {
    if (isPath(pathname, UPGRADE_PATH)) return null;
    if (pathname === "/dashboard" && input.upgradedReturn) return null;
    return UPGRADE_PATH;
  }

  // The payment page stays viewable for a learner who already pays (it says
  // so), and it never sends anyone to the level test.
  if (isPath(pathname, UPGRADE_PATH)) return null;

  if (!input.placementCompleted && !isPath(pathname, PLACEMENT_PATH)) return PLACEMENT_PATH;

  return null;
}
