import { supabase } from "@/lib/supabase/browserClient";

// Level N requires progressively more XP than the last (triangular-ish
// curve) so leveling up feels meaningful without needing a big lookup table.
export function levelForXp(totalXp: number): number {
  let level = 1;
  let threshold = 0;
  let step = 100;
  while (totalXp >= threshold + step) {
    threshold += step;
    step += 50;
    level += 1;
  }
  return level;
}

// The event itself wasn't stored (as opposed to only the running total).
export class XpEventNotSaved extends Error {}

export async function awardXp(
  profileId: string,
  source: string,
  amount: number
): Promise<{ totalXp: number; level: number }> {
  // The event log write and the running-total read don't depend on each
  // other, so they share one round trip.
  const [{ error: eventError }, { data: existing, error: totalError }] = await Promise.all([
    supabase.from("xp_events").insert({ profile_id: profileId, source, amount }),
    supabase.from("user_xp").select("total_xp").eq("profile_id", profileId).maybeSingle(),
  ]);

  if (eventError) throw new XpEventNotSaved(eventError.message);
  // An unread total isn't a total of 0: writing over it would wipe what the
  // learner has earned. The next answer brings the total up to date for its
  // own points.
  if (totalError) throw new Error(`total xp not read: ${totalError.message}`);

  const totalXp = (existing?.total_xp ?? 0) + amount;
  const level = levelForXp(totalXp);

  await supabase.from("user_xp").upsert({
    profile_id: profileId,
    total_xp: totalXp,
    current_level: level,
    updated_at: new Date().toISOString(),
  });

  return { totalXp, level };
}
