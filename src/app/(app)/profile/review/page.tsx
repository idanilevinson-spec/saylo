"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import LearnerReviewForm from "@/components/LearnerReviewForm";
import { needsGuardianConsentForApp } from "@/lib/auth/consentGate";

// Lives under /profile on purpose: that area stays open after the trial ends
// (src/lib/access/appAccess.ts), so a learner who stopped can still say why.
export default function ReviewPage() {
  const router = useRouter();
  const { session, profile, loading } = useAuth();

  // Same rule as the profile page: signed in without a profile row means
  // setup isn't finished.
  useEffect(() => {
    if (!loading && session && !profile) router.replace("/profile/setup");
  }, [loading, session, profile, router]);

  if (loading || !profile) {
    return <div className="max-w-md mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  return (
    <div className="max-w-xl mx-auto px-4 pt-10 pb-16">
      <h1 className="text-2xl font-black tracking-tight">מה דעתכם על Saylo?</h1>
      <p className="mt-2 text-sm text-muted">כתבו מה עובד לכם ומה פחות. גם ביקורת לא טובה עוזרת לנו להשתפר.</p>

      {needsGuardianConsentForApp(profile) ? (
        <p className="mt-6 text-sm">
          כדי לכתוב ביקורת צריך קודם אישור של הורה או אפוטרופוס לחשבון.{" "}
          <Link href="/parental-consent" className="text-primary font-medium hover:underline">
            לבקשת האישור
          </Link>
        </p>
      ) : (
        <LearnerReviewForm profileId={profile.id} isAdult={profile.age_band === "adult"} />
      )}

      <Link href="/profile" className="mt-6 inline-block py-3 text-sm text-primary font-medium hover:underline">
        חזרה לפרופיל
      </Link>
    </div>
  );
}
