"use client";

import { useAuth } from "@/context/AuthProvider";

// Shown when the learner's own account couldn't be read, on top of pages
// that are still waiting for it. In the iPhone app there is no reload button,
// so without this the wait had no way out.
export default function AccountLoadBanner() {
  const { profileFailed, refreshProfile } = useAuth();
  if (!profileFailed) return null;

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-danger/20 bg-danger-ink px-4 py-2 text-center text-sm text-danger"
    >
      לא הצלחנו לטעון את החשבון שלכם. ההתקדמות שמורה.
      <button
        type="button"
        onClick={() => void refreshProfile()}
        className="min-h-10 px-2 font-bold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-current focus-visible:outline-offset-2"
      >
        לנסות שוב
      </button>
    </div>
  );
}
