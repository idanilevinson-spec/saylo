import type { Profile } from "@/types/database";

// Anything that records a minor's voice or has them talk to the AI teacher
// needs a parent's or guardian's consent first. The UI gates (speaking pages,
// pronunciation recorder, speaking test) are convenience; the real boundary
// is server-side, see consentServer.ts. An owner's exception for using the
// app (guardian_consent_waived_at) does NOT open these features: only a
// guardian's real "granted" does.
export function requiresParentalConsent(profile: Pick<Profile, "age_band" | "parental_consent_status">): boolean {
  return profile.age_band !== "adult" && profile.parental_consent_status !== "granted";
}

// Using the app at all. A minor (under 18) gets nothing past the consent
// screen until a guardian approves, unless the owner recorded an exception
// for that one account from the database (migration 050), which no learner
// can set for themselves.
export function needsGuardianConsentForApp(
  profile: Pick<Profile, "age_band" | "parental_consent_status" | "guardian_consent_waived_at">,
): boolean {
  if (profile.age_band === "adult") return false;
  if (profile.parental_consent_status === "granted") return false;
  return !profile.guardian_consent_waived_at;
}
