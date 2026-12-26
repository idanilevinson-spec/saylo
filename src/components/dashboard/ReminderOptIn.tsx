"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { Bell, CalendarPlus, CheckCircle2 } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { useAuth } from "@/context/AuthProvider";
import { supabase } from "@/lib/supabase/browserClient";
import PushSubscribeButton from "@/components/PushSubscribeButton";
import { DEFAULT_REMINDER_HOUR, REMINDER_HOURS, googleCalendarUrl } from "@/lib/notifications/calendarReminder";

// Asks once, on the dashboard, whether to turn email reminders on. They
// are opt-in (migration 030), and the one switch for them sat deep in the
// profile, so almost nobody had them: a learner who stepped away never
// heard from us again. Turning them on here is the same switch as the
// profile's, explained in full; "not now" hides the card on this device.

const DISMISS_KEY = "saylo:reminder-optin-dismissed";
const subscribeNever = () => () => {};

function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

// "practice": the end of a practice set, the moment a learner has just done
// something and "tomorrow" means something. It was the dashboard only, and
// only after the first steps, so the few who practised once and left were
// never asked. Same switch, same dismissal: one "not now" hides both.
const COPY = {
  dashboard: {
    title: "תזכורת במייל כשצריך",
    body: "מייל קצר ביום שהרצף שלכם בסכנה, ומייל כשלא נכנסתם כמה ימים, עם הצעד הבא במסלול. אפשר לכבות בכל רגע.",
    button: "להפעיל תזכורות",
  },
  practice: {
    title: "להזכיר לכם מחר?",
    body: "אם עד הערב לא תתרגלו, יגיע מייל קצר אחד. ואם לא תיכנסו כמה ימים, מייל עם הצעד הבא. אפשר לכבות בכל רגע.",
    button: "כן, להזכיר",
  },
} as const;

export default function ReminderOptIn({ variant = "dashboard" }: { variant?: keyof typeof COPY }) {
  const copy = COPY[variant];
  const { profile, refreshProfile } = useAuth();
  // localStorage is browser-only: the server pass renders nothing.
  const storedDismissed = useSyncExternalStore(subscribeNever, readDismissed, () => true);
  const [dismissed, setDismissed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [justEnabled, setJustEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  // The card is replaced by the confirmation line, so focus is moved there
  // instead of falling to the top of the page.
  const doneRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (justEnabled) doneRef.current?.focus();
  }, [justEnabled]);

  if (!profile || storedDismissed || dismissed) return null;
  if (profile.email_reminders_enabled && !justEnabled) return null;

  async function enable() {
    if (!profile || saving) return;
    setSaving(true);
    setFailed(false);
    const { error } = await supabase.from("profiles").update({ email_reminders_enabled: true }).eq("id", profile.id);
    if (error) {
      setFailed(true);
      setSaving(false);
      return;
    }
    setJustEnabled(true);
    setSaving(false);
    await refreshProfile();
  }

  function notNow() {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Blocked storage: hidden for this visit only.
    }
    setDismissed(true);
  }

  if (justEnabled) {
    return (
      <p ref={doneRef} tabIndex={-1} role="status" className="mt-4 focus:outline-none flex items-center gap-2 rounded-lg border border-success/35 bg-success/[0.06] px-4 py-3 text-sm">
        <CheckCircle2 size={17} aria-hidden="true" className="shrink-0 text-success-hover" />
        <span>
          התזכורות במייל הופעלו. אפשר לכבות אותן בכל רגע ב
          <Link href="/profile" className="font-bold text-primary-hover underline underline-offset-2">
            הגדרות הפרופיל
          </Link>
          .
        </span>
      </p>
    );
  }

  return (
    <section aria-labelledby="reminder-optin-title" className="lit-plate mt-4 rounded-lg border border-card-border bg-card p-5">
      <div className="sm:flex sm:items-center sm:gap-5">
      <span className="hidden sm:inline-flex w-11 h-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-hover">
        <Bell size={20} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="reminder-optin-title" className="font-bold">
          {copy.title}
        </h2>
        <p className="mt-1 text-sm text-muted leading-relaxed">{copy.body}</p>
        {failed && (
          <p role="alert" className="mt-1 text-sm text-danger-hover">
            לא הצלחנו לשמור. נסו שוב.
          </p>
        )}
      </div>
      <div className="mt-4 sm:mt-0 flex shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={enable}
          // Not disabled while saving: that would drop keyboard focus.
          // enable() already ignores a second press.
          aria-disabled={saving || undefined}
          className="game-press inline-flex items-center justify-center min-h-11 px-4 rounded-lg bg-primary text-primary-ink text-sm font-bold hover:bg-primary-hover transition-[background-color,transform] aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          {saving ? "שומרים..." : copy.button}
        </button>
        <button
          type="button"
          onClick={notNow}
          className="inline-flex items-center min-h-11 px-2 text-sm text-muted hover:text-foreground rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
        >
          לא עכשיו
        </button>
      </div>
      </div>
      <CalendarReminder />
      <div className="mt-2 flex flex-wrap items-center gap-x-3 text-sm">
        <PushSubscribeButton variant="card" />
      </div>
    </section>
  );
}

// The other way to be reminded: a daily event in the learner's own phone
// calendar. Nothing is sent from us, so it needs no email consent and no
// registered device, and it works for every learner, minors included.
function CalendarReminder() {
  const [hour, setHour] = useState<number>(DEFAULT_REMINDER_HOUR);
  const icsHref = `/api/calendar/daily-reminder?hour=${hour}`;

  async function openNative(event: MouseEvent<HTMLAnchorElement>) {
    // Inside the iOS app a .ics link would load in the app's own WebView,
    // which can't hand it to Calendar; Safari's sheet can.
    if (!Capacitor.isNativePlatform()) return;
    event.preventDefault();
    await Browser.open({ url: new URL(icsHref, window.location.origin).toString() });
  }

  return (
    <div className="mt-4 border-t border-card-border pt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <CalendarPlus size={17} aria-hidden="true" className="shrink-0 text-primary-hover" />
      <label htmlFor="calendar-reminder-hour" className="text-muted">
        או תזכורת ביומן בטלפון, כל יום בשעה
      </label>
      <select
        id="calendar-reminder-hour"
        value={hour}
        onChange={(e) => setHour(Number(e.target.value))}
        className="min-h-11 rounded-lg border border-card-border bg-background px-2 text-base focus-visible:outline-2 focus-visible:outline-primary"
      >
        {REMINDER_HOURS.map((h) => (
          <option key={h} value={h}>{`${String(h).padStart(2, "0")}:00`}</option>
        ))}
      </select>
      <a
        href={icsHref}
        onClick={openNative}
        className="inline-flex items-center min-h-11 font-bold text-primary-hover underline underline-offset-2 rounded focus-visible:outline-2 focus-visible:outline-primary"
      >
        להוסיף ליומן
      </a>
      <a
        href={googleCalendarUrl(hour)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center min-h-11 text-muted underline underline-offset-2 rounded focus-visible:outline-2 focus-visible:outline-primary"
      >
        ביומן Google
      </a>
    </div>
  );
}
