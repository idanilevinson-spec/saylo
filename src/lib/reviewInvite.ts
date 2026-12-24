// When the "how is Saylo for you" window may open. The rules live here,
// apart from the component, so they can be tested and changed in one place.

// The owner's request (24.12.2026): once in every stay. To let someone who
// closed the window rest longer, raise this: 7 means at most once a week.
export const REST_DAYS_AFTER_CLOSING = 0;

// Long enough to have an opinion, and never the first thing a learner sees.
export const MIN_TIME_IN_STAY_MS = 60_000;

// A stay ends when the tab or app is closed. The iPhone app can sit in memory
// for days, so there a stay also ends this long after the window was shown.
export const STAY_ENDS_AFTER_MS = 4 * 60 * 60 * 1000;

const DAY_MS = 24 * 60 * 60 * 1000;

// Only pages where a learner picks what to do next. Everything else is left
// out on purpose: exercises, games, the level test, recordings and the AI
// teacher (all deeper paths, or not listed), payment (/upgrade, /pricing),
// a parent's approval (/parental-consent) and the profile.
const CHOOSING_PAGES = new Set([
  "/dashboard",
  "/course",
  "/learn",
  "/vocabulary",
  "/grammar",
  "/reading",
  "/listening",
  "/writing",
  "/idioms",
  "/games",
  "/progress",
  "/bagrut",
]);

export function isChoosingPage(pathname: string): boolean {
  return CHOOSING_PAGES.has(pathname);
}

export interface InviteTiming {
  now: number;
  stayStartedAt: number;
  // When the window was last shown: in this stay, and on this device at all.
  shownThisStayAt: number | null;
  shownEverAt: number | null;
  restDays?: number;
}

export function isInviteDue({
  now,
  stayStartedAt,
  shownThisStayAt,
  shownEverAt,
  restDays = REST_DAYS_AFTER_CLOSING,
}: InviteTiming): boolean {
  if (now - stayStartedAt < MIN_TIME_IN_STAY_MS) return false;
  if (shownThisStayAt !== null && now - shownThisStayAt < STAY_ENDS_AFTER_MS) return false;
  return shownEverAt === null || now - shownEverAt >= restDays * DAY_MS;
}
