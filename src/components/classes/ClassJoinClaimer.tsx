"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CLASS_CODE_STORAGE_KEY, normalizeClassCode } from "@/lib/classes/classCode";

// Mounted once for the whole site. If this browser holds a class code from
// /join/<code>, try to add the learner to that class once they are signed
// in and have a profile; the code is dropped when the join succeeds or the
// code turns out not to exist. Anonymous visitors without a code: nothing
// runs.
export default function ClassJoinClaimer() {
  const pathname = usePathname();
  const [joinedName, setJoinedName] = useState<string | null>(null);

  useEffect(() => {
    let code: string | null = null;
    try {
      code = normalizeClassCode(localStorage.getItem(CLASS_CODE_STORAGE_KEY));
    } catch {
      return;
    }
    if (!code) return;
    // Public pages and the join page itself: wait until the learner is in the app.
    if (pathname.startsWith("/join") || pathname.startsWith("/signup") || pathname.startsWith("/login")) return;

    let cancelled = false;
    fetch("/api/class/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.ok) {
          const { name } = (await res.json()) as { name: string };
          localStorage.removeItem(CLASS_CODE_STORAGE_KEY);
          setJoinedName(name);
        } else if (res.status === 400 || res.status === 404) {
          localStorage.removeItem(CLASS_CODE_STORAGE_KEY);
        }
        // 401 (not signed in) / 409 (no profile yet) / 5xx: keep it for later.
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (!joinedName) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-sm rounded-lg border border-card-border bg-card px-4 py-3 text-sm shadow-lg">
      <p>
        הצטרפתם לכיתה <strong>{joinedName}</strong>. המורה רואה רק סיכום של הכיתה כולה, בלי שמות ובלי תשובות.
      </p>
      <button
        type="button"
        onClick={() => setJoinedName(null)}
        className="mt-2 text-sm font-bold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
      >
        הבנתי
      </button>
    </div>
  );
}
