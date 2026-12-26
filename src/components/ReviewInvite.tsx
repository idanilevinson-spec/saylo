"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Star, X } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { useAuth } from "@/context/AuthProvider";
import { supabase } from "@/lib/supabase/browserClient";
import { needsGuardianConsentForApp } from "@/lib/auth/consentGate";
import { isChoosingPage, isInviteDue } from "@/lib/reviewInvite";
import { RATINGS, RATING_LABELS } from "@/lib/reviews";
import { useBodyScrollLock } from "@/lib/utils/scrollLock";

const SHOWN_KEY = "saylo:review-invite-shown";
// Also the least time on a page before the window may open there.
const CHECK_EVERY_MS = 3_000;

// Storage can be blocked; then only this page load remembers.
function readTime(storage: () => Storage): number | null {
  try {
    return Number(storage().getItem(SHOWN_KEY)) || null;
  } catch {
    return null;
  }
}

function rememberShown(now: number) {
  for (const storage of [() => sessionStorage, () => localStorage]) {
    try {
      storage().setItem(SHOWN_KEY, String(now));
    } catch {}
  }
}

// Someone typing, a menu or chat that is open, a page in the background, or a
// learner just back from paying: wait for a calmer moment.
function isBusy(): boolean {
  if (document.visibilityState !== "visible") return true;
  if (document.activeElement?.matches("input, textarea, select")) return true;
  if (document.querySelector('[role="dialog"]:not([inert]), dialog[open]')) return true;
  return new URLSearchParams(window.location.search).has("upgraded");
}

// What the window says. On the website it asks for a rating. In the iPhone
// app it must not: App Store Review Guideline 5.6.1 allows only Apple's own
// rating prompt and disallows custom ones. So there it asks how things are
// going, with no stars and no word about rating or reviewing the app.
export function InviteContent({ native, onClose }: { native: boolean; onClose: () => void }) {
  return (
    <div className="relative p-6 text-center">
      <button
        type="button"
        onClick={onClose}
        aria-label="סגירה"
        className="absolute top-2 end-2 w-11 h-11 flex items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      >
        <X size={18} aria-hidden="true" />
      </button>

      <h2 id="review-invite-title" className="px-8 text-xl font-black tracking-tight">
        {native ? "איך הולך לכם עם Saylo?" : "נשמח שתדרגו את Saylo"}
      </h2>
      <p className="mt-2 text-sm text-muted">
        {native
          ? "ספרו לנו מה עובד לכם ומה פחות. מה שתכתבו מגיע רק לצוות Saylo."
          : "כמה כוכבים הייתם נותנים לנו? גם דירוג נמוך עוזר לנו להשתפר."}
      </p>

      {!native && (
        <div className="mt-4 flex justify-center gap-1">
          {RATINGS.map((value) => (
            <Link
              key={value}
              href={`/profile/review?rating=${value}`}
              onClick={onClose}
              aria-label={`${value} מתוך 5, ${RATING_LABELS[value]}`}
              className="w-11 h-11 flex items-center justify-center rounded-lg text-primary hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Star size={30} aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}

      {native && (
        <Link
          href="/profile/review"
          onClick={onClose}
          className="mt-5 flex items-center justify-center min-h-12 px-4 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          לספר לנו
        </Link>
      )}
      <button
        type="button"
        onClick={onClose}
        className="mt-3 w-full min-h-11 rounded-lg text-sm text-muted hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      >
        לא עכשיו
      </button>
    </div>
  );
}

function Invite({ profileId }: { profileId: string }) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const stayStartedAt = useRef<number | null>(null);
  const shownAt = useRef<number | null>(null);
  // Set once the answer can't change in this stay: they already reviewed, or
  // we couldn't find out (then it's better not to ask).
  const settled = useRef(false);

  useBodyScrollLock(open);

  useEffect(() => {
    stayStartedAt.current ??= Date.now();
    if (!isChoosingPage(pathname)) return;
    let checking = false;
    let left = false;
    // Nothing practised yet: not on this page. Asked again on the next one.
    let tooEarly = false;

    const timer = window.setInterval(async () => {
      const due = isInviteDue({
        now: Date.now(),
        stayStartedAt: stayStartedAt.current ?? Date.now(),
        shownThisStayAt: readTime(() => sessionStorage) ?? shownAt.current,
        shownEverAt: readTime(() => localStorage) ?? shownAt.current,
      });
      if (checking || settled.current || tooEarly || !due || isBusy()) return;

      checking = true;
      const [{ data, error }, { data: xp, error: xpError }] = await Promise.all([
        supabase.from("learner_reviews").select("profile_id").eq("profile_id", profileId).maybeSingle(),
        supabase.from("user_xp").select("total_xp").eq("profile_id", profileId).maybeSingle(),
      ]);
      checking = false;
      if (error || data || xpError) {
        settled.current = true;
        return;
      }
      // Someone who signed up a moment ago was asked to rate Saylo on top of
      // the choice of their very first practice. First they practise.
      if (!xp?.total_xp) {
        tooEarly = true;
        return;
      }
      // The learner may have moved on, or started typing, while we asked.
      const dialog = dialogRef.current;
      if (left || isBusy() || !dialog || typeof dialog.showModal !== "function") return;
      shownAt.current = Date.now();
      rememberShown(shownAt.current);
      dialog.showModal();
      setOpen(true);
    }, CHECK_EVERY_MS);

    return () => {
      left = true;
      window.clearInterval(timer);
    };
  }, [pathname, profileId]);

  // A native <dialog>: Escape closes it, Tab stays inside it, the page behind
  // is inert, and focus goes back to where it was.
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="review-invite-title"
      onClose={() => setOpen(false)}
      onClick={(event) => {
        // The dialog's own box is filled by its content, so a click that
        // lands on the element itself is on the dimmed page around it.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto w-[min(22rem,calc(100vw-2rem))] rounded-lg border border-card-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/60"
    >
      <InviteContent native={Capacitor.isNativePlatform()} onClose={() => dialogRef.current?.close()} />
    </dialog>
  );
}

// Opens at most once in a stay, for a signed-in learner who has practised and
// hasn't reviewed yet. A minor still waiting for a parent's approval can't write a review, so
// they never see it.
export default function ReviewInvite() {
  const { profile } = useAuth();
  if (!profile || needsGuardianConsentForApp(profile)) return null;
  return <Invite key={profile.id} profileId={profile.id} />;
}
