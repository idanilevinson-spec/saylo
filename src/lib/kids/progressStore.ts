import { supabase } from "@/lib/supabase/browserClient";
import { mergeKidsProgress, parseKidsProgress, type KidsProgress, type KidsStars } from "./stations";

// Where the kids' world keeps its stars. The device copy is what the map
// reads first (instant, works offline); the database copy makes the stars
// follow the child to another device. The database rows use the game type
// "kids_world", which exists only after supabase/seed/062 has run — until
// then the insert is refused and the device copy carries on alone.

const key = (profileId: string) => `saylo-kids-progress:${profileId}`;

export function readLocalKidsProgress(profileId: string): KidsProgress {
  try {
    return parseKidsProgress(JSON.parse(window.localStorage.getItem(key(profileId)) ?? "{}"));
  } catch {
    return {};
  }
}

function writeLocalKidsProgress(profileId: string, progress: KidsProgress): void {
  try {
    window.localStorage.setItem(key(profileId), JSON.stringify(progress));
  } catch {
    // Private mode / full storage: the stars just won't outlive the tab.
  }
}

export function saveLocalKidsStars(profileId: string, slug: string, stars: KidsStars): KidsProgress {
  const merged = mergeKidsProgress(readLocalKidsProgress(profileId), { [slug]: stars });
  writeLocalKidsProgress(profileId, merged);
  return merged;
}

// Stars saved from any device, folded into the device copy.
export async function syncKidsProgress(profileId: string): Promise<KidsProgress> {
  const local = readLocalKidsProgress(profileId);
  const { data, error } = await supabase
    .from("vocabulary_game_sessions")
    .select("answers")
    .eq("profile_id", profileId)
    .eq("game_type", "kids_world");
  if (error || !data) return local;
  let remote: KidsProgress = {};
  for (const row of data) {
    const first = Array.isArray(row.answers) ? row.answers[0] : null;
    if (first && typeof first.station === "string") {
      remote = mergeKidsProgress(remote, parseKidsProgress({ [first.station]: first.stars }));
    }
  }
  const merged = mergeKidsProgress(local, remote);
  writeLocalKidsProgress(profileId, merged);
  return merged;
}

export async function saveKidsSession(
  profileId: string,
  session: { slug: string; stars: KidsStars; total: number; firstTry: number; xp: number }
): Promise<void> {
  // Refused (check constraint) until seed 062 has run; nothing to do about
  // it here, and the child's stars are already safe on the device.
  await supabase.from("vocabulary_game_sessions").insert({
    profile_id: profileId,
    game_type: "kids_world",
    total_questions: session.total,
    correct_count: session.firstTry,
    xp_awarded: session.xp,
    answers: [{ station: session.slug, stars: session.stars }],
  });
}
