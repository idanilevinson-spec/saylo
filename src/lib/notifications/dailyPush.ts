import type { AgeBand, ParentalConsentStatus } from "@/types/database";
import { requiresParentalConsent } from "@/lib/auth/consentGate";

// Who gets today's "come practise" push. Strictly opt-in: only a learner
// who turned push reminders on and registered a device or browser, never a
// minor without a guardian's consent, at most once a day, and not on a day
// they already practised.

export interface DailyPushProfile {
  id: string;
  age_band: AgeBand;
  parental_consent_status: ParentalConsentStatus;
  push_reminders_enabled: boolean;
  last_push_reminder_at?: string | null;
}

export interface DailyPushInput {
  profiles: DailyPushProfile[];
  // Profiles with at least one push subscription or device token.
  withDevice: Set<string>;
  // Profiles whose streak shows practice today.
  practisedToday: Set<string>;
  // Profiles the streak reminder already pushed in this run.
  alreadyReminded: Set<string>;
  today: string; // YYYY-MM-DD
}

export function pickDailyPushTargets(input: DailyPushInput): string[] {
  return input.profiles
    .filter((p) => p.push_reminders_enabled)
    .filter((p) => input.withDevice.has(p.id))
    .filter((p) => !requiresParentalConsent(p))
    .filter((p) => !input.practisedToday.has(p.id))
    .filter((p) => !input.alreadyReminded.has(p.id))
    .filter((p) => !p.last_push_reminder_at || p.last_push_reminder_at.slice(0, 10) !== input.today)
    .map((p) => p.id);
}

export const DAILY_PUSH_PAYLOAD = {
  title: "5 דקות אנגלית היום?",
  body: "התרגול של היום מחכה לכם בסיילו.",
  url: "/dashboard",
};
