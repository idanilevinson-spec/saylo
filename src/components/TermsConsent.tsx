"use client";

import Link from "next/link";

interface TermsConsentProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  // Shown right under the box when someone goes on without ticking it.
  error?: string | null;
}

export const TERMS_CHECKBOX_ID = "terms-consent";

export default function TermsConsent({ checked, onChange, error }: TermsConsentProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted leading-relaxed">
        אנחנו אוספים רק את הפרטים הדרושים לפתיחת החשבון: כינוי, גיל, אימייל וסיסמה (או התחברות דרך Google או Apple).
        מסירת הפרטים אינה חובה על פי דין, אבל בלעדיהם אי אפשר לפתוח חשבון. מתחת לגיל 18 נדרש אישור של הורה או
        אפוטרופוס כדי להשתמש ב-Saylo.
      </p>
      <label className="flex items-start gap-3 text-sm cursor-pointer">
        <input
          id={TERMS_CHECKBOX_ID}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "terms-consent-error" : undefined}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 w-5 h-5 shrink-0 accent-primary"
        />
        <span>
          קראתי את{" "}
          <Link href="/terms" target="_blank" rel="noopener" className="text-primary underline underline-offset-2">
            תנאי השימוש
          </Link>{" "}
          ואת{" "}
          <Link href="/privacy" target="_blank" rel="noopener" className="text-primary underline underline-offset-2">
            מדיניות הפרטיות
          </Link>
          , והם מקובלים עליי
          <span className="sr-only"> (נפתחים בלשונית חדשה)</span>
        </span>
      </label>
      {error && (
        <p id="terms-consent-error" role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
