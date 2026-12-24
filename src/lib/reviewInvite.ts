// When the "how is Saylo for you" window may open. The rules live here,
// apart from the component, so they can be tested and changed in one place.

// Someone who closed the window without reviewing sees it again only after
// this many days. 0 would mean once in every stay.
export const REST_DAYS_AFTER_CLOSING = 7;

// Never the first thing a learner sees, but soon enough that a short visit
// still reaches it: with a full minute, the owner's own first visit to the
// iPhone app ended up in the review form before the window was due.
export const MIN_TIME_IN_STAY_MS = 15_000;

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
