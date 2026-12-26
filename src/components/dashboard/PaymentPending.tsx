"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import { enterApp } from "@/lib/access/enterApp";
import { CONTACT_EMAIL } from "@/lib/legal/siteInfo";
import { isUserPremium } from "@/lib/subscriptions/subscriptionService";

const CHECK_EVERY_MS = 3000;
const CHECKS = 30;

// Back from a payment before its confirmation reached us (?upgraded=1): the
// gate lets this one page through, but everything on it still leads to the
// payment screen. Waits for the subscription, then loads the app afresh.
export default function PaymentPending() {
  const { profile } = useAuth();
  const [late, setLate] = useState(false);

  useEffect(() => {
    if (!profile) return;
    let checks = 0;
    let live = true;
    const timer = setInterval(async () => {
      checks += 1;
      const open = await isUserPremium(profile.id).catch(() => false);
      if (!live) return;
      if (open) {
        clearInterval(timer);
        enterApp();
      } else if (checks >= CHECKS) {
        clearInterval(timer);
        setLate(true);
      }
    }, CHECK_EVERY_MS);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [profile]);

  return (
    <p role="status" className="mt-4 flex items-start gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-medium">
      <Clock size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>
        {late
          ? `המנוי עוד לא נפתח. אם שילמתם, כתבו לנו ל-${CONTACT_EMAIL} ונבדוק מיד.`
          : "מחכים לאישור התשלום. ברגע שהוא מגיע, התרגול נפתח כאן לבד."}
      </span>
    </p>
  );
}
