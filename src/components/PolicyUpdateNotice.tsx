"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { isPolicyNoticeDue, policyNoticeKey } from "@/lib/legal/policyNotice";

const listeners = new Set<() => void>();
// Storage can be blocked; then only this page load remembers.
const closed = new Set<string>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function wasClosed(key: string): boolean {
  if (closed.has(key)) return true;
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function close(key: string) {
  closed.add(key);
  try {
    localStorage.setItem(key, "1");
  } catch {}
  listeners.forEach((l) => l());
}

// Tells people who signed up before the change what changed in the privacy
// policy. It only informs: closing it is not consent and nothing waits for it.
// It stands in the page above the content, so it never covers a button, and
// the review window opens over it like over the rest of the page.
export default function PolicyUpdateNotice() {
  const { session } = useAuth();
  const pathname = usePathname();
  if (!session || !isPolicyNoticeDue(session.user.created_at, pathname)) return null;
  return <Notice storageKey={policyNoticeKey(session.user.id)} />;
}

export function Notice({ storageKey }: { storageKey: string }) {
  const hidden = useSyncExternalStore(
    subscribe,
    () => wasClosed(storageKey),
    () => false,
  );
  if (hidden) return null;

  return (
    <div role="region" aria-label="עדכון במדיניות הפרטיות" className="border-b border-card-border bg-card">
      <div className="mx-auto flex max-w-5xl items-start gap-3 px-4 py-3">
        <p className="min-w-0 flex-1 text-sm leading-relaxed">
          ב-27 בדצמבר 2026 עדכנו את מדיניות הפרטיות. עכשיו כתוב בה שהמידע עשוי לעבור גם לדרום קוריאה, שבה נמצא מסד
          הנתונים שלנו, ושמתחת לגיל 18 צריך אישור של הורה או אפוטרופוס כדי להשתמש ב-Saylo.{" "}
          <Link href="/privacy" className="text-primary underline underline-offset-2">
            למדיניות הפרטיות
          </Link>
        </p>
        <button
          type="button"
          onClick={() => close(storageKey)}
          className="min-h-11 shrink-0 rounded-lg border border-card-border px-4 text-sm font-bold hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          סגירה
        </button>
      </div>
    </div>
  );
}
