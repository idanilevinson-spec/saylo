import { isChoosingPage } from "@/lib/reviewInvite";

// The privacy policy says registered users are told about a material change.
// This is that notice for the change of 27.12.2026. For the next change, move
// the id and the date and rewrite the text in PolicyUpdateNotice.
export const POLICY_NOTICE_ID = "2026-12-27";

// When the changed policy went live. Whoever signed up later accepted it as
// it is now and has nothing to be told.
const CHANGED_AT = Date.parse("2026-12-26T23:55:00Z");

export function policyNoticeKey(userId: string): string {
  return `saylo:policy-notice:${POLICY_NOTICE_ID}:${userId}`;
}

// The pages where nothing is being answered, plus the ones a learner without
// an open trial, or a minor waiting for a parent, is sent to: they never
// reach the others.
const ALSO_ON = new Set(["/upgrade", "/profile", "/parental-consent"]);

export function isPolicyNoticeDue(signedUpAt: string | undefined, pathname: string | null): boolean {
  if (!signedUpAt || !pathname) return false;
  if (!(Date.parse(signedUpAt) < CHANGED_AT)) return false;
  return isChoosingPage(pathname) || ALSO_ON.has(pathname);
}
