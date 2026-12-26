import { supabase } from "@/lib/supabase/browserClient";
import { TRIAL_DAYS } from "./plans";

// The row that opens the free trial, written once at sign-up. Without it the
// app takes a brand-new learner for someone whose trial is over and shows the
// payment screen, and nothing later creates it. So the write is checked and
// tried again, and a row that is already there (23505: an earlier try whose
// answer got lost on the way) counts as done.
//
// The dates are the database's to set (migration 032); the one sent here is
// only what the column expects.
export async function ensureTrialRow(profileId: string, waitMs = 600): Promise<boolean> {
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, waitMs * attempt));
    const { error } = await supabase.from("subscriptions").insert({
      profile_id: profileId,
      status: "trialing",
      trial_ends_at: new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000).toISOString(),
    });
    if (!error || error.code === "23505") return true;
    console.error("trial row not written:", error.message);
  }
  return false;
}
