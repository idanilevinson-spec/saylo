"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import IconBadge from "@/components/IconBadge";
import { useAuth } from "@/context/AuthProvider";
import { isUserPremium } from "@/lib/subscriptions/subscriptionService";
import { recentlyAllowedToPractise, rememberPracticeAccess } from "@/lib/subscriptions/practiceAccessCache";

import { EASE_OUT } from "@/lib/motion/easing";

// Wraps practice UI (exercise player, daily review, games). Practice is open
// during the trial and with a subscription; after that it shows the way to
// subscribe. The real gate is the proxy (lib/access/appAccess.ts), which
// sends a learner to /upgrade before the page even loads. This one covers a
// trial that runs out while the learner is already inside a practice page.
export default function PracticeGate({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  // A learner who was let in a moment ago goes straight to the question; the
  // check below still runs and can block them if anything changed.
  const [status, setStatus] = useState<"checking" | "blocked" | "ok">(() =>
    profile && recentlyAllowedToPractise(profile.id) ? "ok" : "checking"
  );

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const allowed = profile.is_admin || (await isUserPremium(profile.id));
      // Couldn't be checked (no signal). The proxy let this page load, so the
      // learner goes on, and the next question checks again.
      if (allowed === null) {
        setStatus("ok");
        return;
      }
      const access = allowed ? "ok" : "blocked";
      rememberPracticeAccess(profile.id, access);
      setStatus(access);
    })();
  }, [profile]);

  if (status === "checking") {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  if (status === "blocked") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="max-w-md mx-auto px-4 py-24 text-center"
      >
        <IconBadge icon={Lock} tone="danger" />
        <h1 className="text-2xl font-bold">תקופת הניסיון הסתיימה</h1>
        <p className="mt-2 text-muted">כדי להמשיך לתרגל, בחרו מסלול. ההתקדמות שלכם שמורה.</p>
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="mt-6 inline-block">
          <Link
            href="/upgrade"
            className="block px-6 py-3 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            לבחירת מסלול
          </Link>
        </motion.div>
      </motion.div>
    );
  }

  return <>{children}</>;
}
