// Pure constants, kept apart from streaks.ts (which imports the browser
// Supabase client) so server code — like the support assistant's knowledge
// base — can state the rules without pulling that client in.
export const MAX_FREEZES = 2;
export const FREEZE_EARN_INTERVAL_DAYS = 7;

// The streak to show. The stored number is only brought up to date by the
// learner's next practice, so after a break it still says "5 days" and then
// drops to 1 the moment they practise, which reads as a punishment for coming
// back. A broken streak is shown as what it is: 0, about to start again.
export function liveStreak(
  streak: { current_streak: number; last_active_date: string | null; freeze_count?: number | null } | null | undefined,
  today: string = new Date().toISOString().slice(0, 10),
): number {
  if (!streak?.last_active_date) return 0;
  const gap = Math.round((new Date(today).getTime() - new Date(streak.last_active_date).getTime()) / 86_400_000);
  return gap <= 0 || isStreakAtRisk(streak, today) ? streak.current_streak : 0;
}

// Whether a streak can still be saved today. The stored current_streak is
// only reset on the learner's next practice (computeNextStreak), so a
// streak broken weeks ago still reads as, say, 2. It is only alive if the
// last practice was yesterday, or the day before with a freeze to spend.
export function isStreakAtRisk(
  streak: { current_streak: number; last_active_date: string | null; freeze_count?: number | null },
  today: string,
): boolean {
  if (streak.current_streak <= 0 || !streak.last_active_date) return false;
  const gap = Math.round((new Date(today).getTime() - new Date(streak.last_active_date).getTime()) / 86_400_000);
  return gap === 1 || (gap === 2 && (streak.freeze_count ?? 0) > 0);
}
