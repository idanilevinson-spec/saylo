"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import PricingCards from "@/components/PricingCards";
import { isUserPremium } from "@/lib/subscriptions/subscriptionService";

export default function UpgradeScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  // null while checking. Someone who already pays can still open this page
  // (from a bookmark, or right after paying), so it tells them so.
  const [premium, setPremium] = useState<boolean | null>(null);

  useEffect(() => {
    if (!profile) return;
    isUserPremium(profile.id).then((value) => setPremium(value || profile.is_admin));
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
            onClick={() => router.push("/dashboard")}
            className="text-primary hover:underline"
          >
            לבדוק שוב
          </button>
        </p>
        <p className="mt-2">
          <Link href="/profile" className="text-primary hover:underline">
            לפרופיל ולהגדרות החשבון
          </Link>
        </p>
      </div>
    </>
  );
}
