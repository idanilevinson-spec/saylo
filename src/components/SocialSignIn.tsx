"use client";

import { useSyncExternalStore } from "react";
import { Capacitor } from "@capacitor/core";
import AppleLogo from "@/components/icons/AppleLogo";
import GoogleLogo from "@/components/icons/GoogleLogo";
import { googleRefusesBrowser } from "@/lib/site/inAppBrowser";

const subscribeNever = () => () => {};
const readGoogleRefused = () => !Capacitor.isNativePlatform() && googleRefusesBrowser(navigator.userAgent);

const socialClass =
  "game-press flex items-center justify-center gap-2 w-full min-h-12 px-4 rounded-lg border border-card-border bg-background font-bold hover:bg-background-2 transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2";

export const SOCIAL_SIGN_IN_FAILED = "לא הצלחנו להתחבר דרך Google או Apple. נסו שוב, או המשיכו עם אימייל.";

// The Google and Apple buttons, the same on the sign-up and login forms.
// Inside another app's browser the Google one would lead to Google's own
// refusal page, so there it is replaced by a line that says what does work.
export default function SocialSignIn({ onGoogle, onApple }: { onGoogle: () => void; onApple: () => void }) {
  const googleRefused = useSyncExternalStore(subscribeNever, readGoogleRefused, () => false);
  return (
    <div className="space-y-2.5">
      {googleRefused ? (
        <p className="rounded-lg border border-card-border bg-background-2 px-3.5 py-2.5 text-sm leading-relaxed">
          Google לא מאפשרת להתחבר מתוך דפדפן של אפליקציה אחרת, כמו אינסטגרם או טיקטוק. אפשר להמשיך כאן עם אימייל, או
          לפתוח את saylolearn.com ב-Safari או ב-Chrome.
        </p>
      ) : (
        <button type="button" onClick={onGoogle} className={socialClass}>
          <GoogleLogo /> המשך עם Google
        </button>
      )}
      <button type="button" onClick={onApple} className={socialClass}>
        <AppleLogo size={22} /> המשך עם Apple
      </button>
    </div>
  );
}
