import type { SubscriptionStatus } from "@/types/database";

export interface EntitlementCheckInput {
  status: SubscriptionStatus;
  trial_ends_at: string | null;
  current_period_end: string | null;
}

// Gates all practice (see lib/access/appAccess.ts) plus the AI-cost features
// such as Writing Coach and AI Teacher suggestions. Includes the 3-day trial.
// An owner-approved account gets an "active" row with no period end, which
// passes here for as long as it stays that way.
//
// A trial with no end date hasn't started: the days count from the first
// practice, which sets the date (migration 087). Learners can't write this
// field themselves (migration 032).
export function isPremiumActive(sub: EntitlementCheckInput, now = new Date()): boolean {
  if (sub.status === "trialing") {
    return trialNotStarted(sub) || new Date(sub.trial_ends_at!) > now;
  }
  if (sub.status === "active") {
    return !sub.current_period_end || new Date(sub.current_period_end) > now;
  }
  return false;
}

export function trialNotStarted(sub: Pick<EntitlementCheckInput, "status" | "trial_ends_at">): boolean {
  return sub.status === "trialing" && !sub.trial_ends_at;
}

// A stricter gate for the AI Teacher chat/voice conversation specifically —
// per-message live conversation is the single most expensive AI feature in
// the app (an ongoing back-and-forth, not a one-shot grading call), so
// unlike everything else isPremiumActive covers, it's deliberately excluded
// from the free trial: only a genuinely paid, active subscription qualifies.
export function isPaidActive(sub: EntitlementCheckInput, now = new Date()): boolean {
  if (sub.status !== "active") return false;
  return !sub.current_period_end || new Date(sub.current_period_end) > now;
}
