"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "saylo-cookie-notice-ack";

const listeners = new Set<() => void>();
let acknowledgedThisSession = false;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot() {
  if (acknowledgedThisSession) return true;
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    // Storage blocked: nothing can be remembered, so don't nag on every page.
    return true;
  }
}

// Rendered on the server for everyone; the no-flash-cookie script in the
// root layout hides it before paint for visitors who already dismissed it,
// and hydration then removes it for them.
function getServerSnapshot() {
  return false;
}

function acknowledge() {
  acknowledgedThisSession = true;
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Ignore write failures — the notice just reappears next visit.
  }
  listeners.forEach((l) => l());
}

// Screens where the learner is answering questions: the answers and the
// "next" button run to the bottom of a phone screen, and the notice sat on
// top of them on a first visit. It waits for the next ordinary page
// (dashboard, unit, topic list), which everyone passes through.
const QUESTION_SCREENS = [/^\/practice\//, /^\/review(\/|$)/, /^\/mistakes(\/|$)/, /^\/placement(\/|$)/, /^\/course\/[^/]+\/check(\/|$)/, /^\/speaking-test(\/|$)/, /^\/idioms\/practice(\/|$)/, /^\/games\/.+/];

export function isQuestionScreen(pathname: string | null): boolean {
  return !!pathname && QUESTION_SCREENS.some((re) => re.test(pathname));
}

// The trial lesson and the quick level check are where people from a social
// post land, so the first screen there is the first thing they see of Saylo.
// Floating, the notice lay on the teacher's question on a phone and on the
// send button on a laptop. They
// may never open another page, so it isn't put off as on the screens above:
// it stands at the end of the page instead of floating over it.
//
// The sign-up and login cards run past the bottom of a phone screen too, and
// the notice lay on the Google button and the email fields.
const IN_PAGE_SCREENS = [/^\/(try|english-level-test|signup|login)$/];

export function sitsInPage(pathname: string | null): boolean {
  // The oral exam's clock is where its videos lead, like the trial lesson.
  return !!pathname && (pathname === "/english-bagrut/oral" || IN_PAGE_SCREENS.some((re) => re.test(pathname)));
}

const FLOATING =
  "fixed inset-x-3 bottom-[calc(4rem+env(safe-area-inset-bottom))] sm:inset-x-auto sm:start-4 sm:bottom-4 sm:max-w-md";
// The bottom margin keeps it clear of the corner launchers on a phone.
const IN_PAGE = "mx-3 mb-[calc(4rem+env(safe-area-inset-bottom))] sm:mx-auto sm:mb-8 sm:max-w-md";

// On phones it sits just above the two corner launchers, with the button
// beside the text, so it covers as little of the page as it can.
//
// Informational, not a consent gate: the site only uses storage that is
// strictly necessary (login session, theme, accessibility preferences) and
// no analytics or advertising cookies. If a tracker is ever added, this
// must become a real opt-in that blocks it until accepted.
export default function CookieNotice() {
  const acknowledged = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const pathname = usePathname();
  if (acknowledged || isQuestionScreen(pathname)) return null;

  return (
    <div
      role="region"
      aria-label="הודעה על עוגיות"
      className={`cookie-notice notice-rise ${sitsInPage(pathname) ? IN_PAGE : FLOATING} z-[55] bg-card border border-card-border rounded-lg shadow-2xl flex items-end gap-3 p-3 sm:block sm:p-4`}
    >
      <p className="min-w-0 text-sm leading-snug sm:leading-relaxed">
        האתר משתמש רק בעוגיות ובאחסון מקומי הכרחיים: כדי לשמור אתכם מחוברים ולזכור את ההעדפות שבחרתם. אין אצלנו
        עוגיות פרסום או מעקב.{" "}
        <Link href="/privacy#cookies" className="text-primary underline underline-offset-2">
          פרטים נוספים
        </Link>
      </p>
      <button
        type="button"
        onClick={acknowledge}
        className="shrink-0 px-4 py-2 rounded-lg sm:mt-3 bg-primary text-primary-ink text-sm font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        הבנתי
      </button>
    </div>
  );
}
