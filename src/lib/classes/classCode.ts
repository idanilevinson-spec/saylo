// The class link for a school pilot (seed 086): pupils open /join/<code>,
// the code waits in this browser until they are signed in, then the app
// adds them to the class once (ClassJoinClaimer).

export const CLASS_CODE_STORAGE_KEY = "saylo-class-code";

/** A join code as typed or pasted: upper case, six letters/digits, else null. */
export function normalizeClassCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  return /^[A-Z0-9]{6}$/.test(code) ? code : null;
}

/** A teacher key: 64 lower-case hex characters, else null. */
export function normalizeTeacherKey(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  return /^[0-9a-f]{64}$/.test(raw) ? raw : null;
}

export interface ClassActivity {
  joined: number;
  practisedEver: number;
  practisedThisWeek: number;
  sessionsThisWeek: number;
}

/**
 * Class totals from the members' practice events. Only counts leave this
 * function: the teacher page never sees who did what.
 */
export function summarizeClassActivity(
  memberIds: string[],
  events: { profile_id: string; created_at: string }[],
  now: Date
): ClassActivity {
  const members = new Set(memberIds);
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const ever = new Set<string>();
  const week = new Set<string>();
  let sessionsThisWeek = 0;
  for (const e of events) {
    if (!members.has(e.profile_id)) continue;
    ever.add(e.profile_id);
    if (new Date(e.created_at).getTime() >= weekAgo) {
      week.add(e.profile_id);
      sessionsThisWeek += 1;
    }
  }
  return { joined: members.size, practisedEver: ever.size, practisedThisWeek: week.size, sessionsThisWeek };
}
