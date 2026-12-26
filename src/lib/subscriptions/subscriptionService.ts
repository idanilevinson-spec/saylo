import { supabase } from "@/lib/supabase/browserClient";
import { isPremiumActive, isPaidActive, type EntitlementCheckInput } from "./entitlements";

// undefined: the read failed (the client has already tried a few times by
// then). That says nothing about the learner, and it used to count as "no
// subscription": a bad connection in the middle of an exercise put "your trial
// is over, choose a plan" in front of someone on their first day.
async function readSubscription(profileId: string): Promise<EntitlementCheckInput | null | undefined> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select("status, trial_ends_at, current_period_end")
    .eq("profile_id", profileId)
    .maybeSingle();
  return error ? undefined : data;
}

// null: couldn't be checked. No row (shouldn't normally happen, it is created
// at profile setup) is non-premium rather than open access.
export async function isUserPremium(profileId: string): Promise<boolean | null> {
  const sub = await readSubscription(profileId);
  if (sub === undefined) return null;
  return !!sub && isPremiumActive(sub);
}

// Stricter check for the AI Teacher chat/voice conversation — see
// isPaidActive: unlike isUserPremium, an active trial does not qualify.
export async function isUserPaidSubscriber(profileId: string): Promise<boolean | null> {
  const sub = await readSubscription(profileId);
  if (sub === undefined) return null;
  return !!sub && isPaidActive(sub);
}
