"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import PricingCards from "@/components/PricingCards";
import { CONTACT_EMAIL } from "@/lib/legal/siteInfo";
import { isUserPremium } from "@/lib/subscriptions/subscriptionService";

export default function UpgradeScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  // null while checking. Someone who already pays can still open this page
  // (from a bookmark, or right after paying), so it tells them so.
  const [premium, setPremium] = useState<boolean | null>(null);

  const [checking, setChecking] = useState(false);
  const [notYet, setNotYet] = useState(false);

  // Going to /dashboard to "check again" only came straight back here when
  // the payment hadn't registered yet, with nothing to show for the tap.
  async function checkAgain() {
    if (!profile || checking) return;
    setChecking(true);
    setNotYet(false);
    const open = profile.is_admin || (await isUserPremium(profile.id));
    setChecking(false);
    if (open) router.push("/dashboard");
    else setNotYet(true);
  }

  useEffect(() => {
    if (!profile) return;
    isUserPremium(profile.id).then((value) => setPremium(profile.is_admin || value));
  }, [profile]);

  if (premium) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">יש לכם מנוי פעיל</h1>
        <p className="mt-2 text-muted">אפשר להמשיך לתרגל.</p>
        <Link
          href="/dashboard"
          className="mt-6 inline-block px-6 py-3 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          חזרה לתרגול
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-xl mx-auto px-4 pt-16 text-center">
        <h1 className="text-3xl font-bold">תקופת הניסיון הסתיימה</h1>
        <p className="mt-3 text-muted text-lg">
          כדי להמשיך לתרגל, בחרו מסלול. ההתקדמות, הרצף והמסלול שלכם שמורים ומחכים לכם.
        </p>
      </div>
      <PricingCards />
      <div className="max-w-xl mx-auto px-4 pb-16 text-center text-sm text-muted">
        <p>
          שילמתם עכשיו? לפעמים לוקח דקה עד שהמנוי נקלט.{" "}
          <button
            type="button"
            onClick={checkAgain}
            className="text-primary hover:underline"
          >
            {checking ? "בודקים..." : "לבדוק שוב"}
          </button>
        </p>
        {notYet && (
          <p role="status" className="mt-2 text-foreground">
            המנוי עוד לא נקלט. חכו דקה ובדקו שוב. אם שילמתם וזה נמשך, כתבו לנו:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className="inline-block text-primary underline underline-offset-2">
              {CONTACT_EMAIL}
            </a>
          </p>
        )}
        <p className="mt-2">
          <Link href="/profile" className="text-primary hover:underline">
            לפרופיל ולהגדרות החשבון
          </Link>
        </p>
      </div>
    </>
  );
}
