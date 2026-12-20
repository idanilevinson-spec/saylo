"use client";

import Link from "next/link";
import ConsentRequestForm from "@/components/ConsentRequestForm";
import { useAuth } from "@/context/AuthProvider";

export default function ParentalConsentScreen() {
  const { profile, loading } = useAuth();

  if (loading || !profile) {
    return <div className="max-w-md mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-center">עוד צעד אחד: אישור הורה</h1>
      <p className="mt-3 text-center text-muted">
        מתחת לגיל 18, אפשר להתחיל ללמוד ב-Saylo אחרי שהורה או אפוטרופוס מאשרים. שולחים להם מייל, הם מאשרים בקליק, וממשיכים.
      </p>
      <div className="mt-6">
        <ConsentRequestForm status={profile.parental_consent_status} />
      </div>
      <div className="mt-6 text-center text-sm">
        {/* A full load, so the proxy reads the new consent status instead of
            a page the router cached while consent was still missing. */}
        <button
          type="button"
          onClick={() => window.location.assign("/dashboard")}
          className="text-primary hover:underline"
        >
          ההורה כבר אישר? להמשיך
        </button>
        <p className="mt-2">
          <Link href="/profile" className="text-muted hover:underline">
            לפרופיל ולהגדרות החשבון
          </Link>
        </p>
      </div>
    </div>
  );
}
