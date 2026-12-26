"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/lib/supabase/browserClient";
import { useTypedEarly } from "@/lib/forms/useTypedEarly";
import { signInWithOAuthNative } from "@/lib/auth/nativeOAuth";
import PasswordField from "@/components/PasswordField";
import SocialSignIn, { SOCIAL_SIGN_IN_FAILED } from "@/components/SocialSignIn";
import { loginErrorHe, isEmailNotConfirmed } from "@/lib/auth/authErrorHe";
import { EMAIL_PROBLEM, isEmailShaped } from "@/lib/auth/signupFieldCheck";
import { EMAIL_INPUT } from "@/lib/utils/inputProps";
import { safeNext, signupRedirectUrl } from "@/lib/auth/safeNext";

const subscribeNever = () => () => {};
// Read in the browser only; the server pass has no query to read.
const readReason = () => new URLSearchParams(window.location.search).get("reason");

export default function LoginForm() {
  // Set by /auth/callback: "link" when a link from an email couldn't sign the
  // learner in here (opened in another browser), "expired" when it is too old
  // or was used, "oauth" when signing in with Google or Apple didn't finish.
  const reason = useSyncExternalStore(subscribeNever, readReason, () => null);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  useTypedEarly({ "login-email": setEmail, "login-password": setPassword });
  const [error, setError] = useState<string | null>(null);
  // Which field the error is about; "both" for a wrong email/password pair,
  // where the server can't say which one is wrong.
  const [errorField, setErrorField] = useState<"email" | "password" | "both" | null>(null);
  const [loading, setLoading] = useState(false);
  const [socialError, setSocialError] = useState<string | null>(null);
  // The password was right but the address was never confirmed: the way on
  // is a new confirmation mail, offered right here.
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleResend() {
    if (resendStatus === "sending") return;
    setResendStatus("sending");
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: signupRedirectUrl(window.location.origin) },
    });
    setResendStatus(resendError ? "error" : "sent");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // The submit button is aria-disabled, not disabled, while waiting (a
    // disabled button drops keyboard focus), so Enter or a second press can
    // reach here again: ignore it.
    if (loading) return;
    setError(null);
    setErrorField(null);
    setUnconfirmed(false);
    setResendStatus("idle");

    // The form is noValidate: a Hebrew message on the field to fix, with
    // focus, instead of the browser's bubble in the device's language.
    if (!isEmailShaped(email)) {
      setError(EMAIL_PROBLEM);
      setErrorField("email");
      document.getElementById("login-email")?.focus();
      return;
    }
    if (!password) {
      setError("כתבו את הסיסמה");
      setErrorField("password");
      document.getElementById("login-password")?.focus();
      return;
    }

    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      const wrongPair = signInError.code === "invalid_credentials" || /invalid login credentials/i.test(signInError.message);
      setError(loginErrorHe(signInError));
      setErrorField(wrongPair ? "both" : null);
      setUnconfirmed(isEmailNotConfirmed(signInError));
      setLoading(false);
      return;
    }

    // Read at submit time rather than through useSearchParams, which would
    // keep the whole form out of the server render (blank until hydration).
    router.push(safeNext(new URLSearchParams(window.location.search).get("next")));
  }

  // Native runs the whole round trip through a dismissible modal browser and
  // a deep-link return (see nativeOAuth.ts) instead of the full-page redirect
  // chain the web flow below uses — that chain is several real cross-origin
  // navigations inside the app's own WebView, which is what produced a
  // visible white flash between pages even after tinting the WebView's
  // background.
  async function handleGoogleLogin() {
    setSocialError(null);
    if (Capacitor.isNativePlatform()) {
      if (await signInWithOAuthNative("google")) router.push("/dashboard");
      return;
    }
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
    });
    if (oauthError) setSocialError(SOCIAL_SIGN_IN_FAILED);
  }

  // Required alongside Google sign-in, not optional: App Store Review
  // Guideline 4.8 requires an app offering a third-party login to also
  // offer Sign in with Apple as an equivalent option. Same Supabase OAuth
  // mechanism as Google — the actual "Apple" provider has to be configured
  // in the Supabase dashboard (Services ID, Team ID, Key ID, private key
  // from Apple Developer) before this button does anything.
  async function handleAppleLogin() {
    setSocialError(null);
    if (Capacitor.isNativePlatform()) {
      if (await signInWithOAuthNative("apple")) router.push("/dashboard");
      return;
    }
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "apple",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
    });
    if (oauthError) setSocialError(SOCIAL_SIGN_IN_FAILED);
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rise-in">
        <h1 className="text-3xl font-black tracking-tight text-center">ברוכים השבים</h1>
        <p className="mt-2 text-center text-muted">התחברו כדי להמשיך ללמוד</p>
      </div>

      {/* The same plate language as the rest of the site: a card with a
          primary-colored edge, not bare inputs floating on the page. */}
      <div className="lit-plate rise-in relative mt-8 bg-card border border-card-border rounded-lg p-6 sm:p-7" style={{ animationDelay: "0.1s" }}>
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 rounded-t-lg bg-primary" />

        <SocialSignIn onGoogle={handleGoogleLogin} onApple={handleAppleLogin} />
        {(socialError || reason === "oauth") && (
          <p role="alert" className="mt-2.5 text-sm text-danger">{socialError ?? SOCIAL_SIGN_IN_FAILED}</p>
        )}

        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-card-border" />
          <span className="text-xs text-muted">או עם אימייל</span>
          <div className="flex-1 h-px bg-card-border" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium mb-1.5">אימייל</label>
            <input
              id="login-email"
              {...EMAIL_INPUT}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-invalid={errorField === "email" || errorField === "both" ? true : undefined}
              aria-describedby={errorField === "email" || errorField === "both" ? "login-error" : undefined}
              className="w-full px-4 py-2.5 rounded-lg border border-card-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-sm font-medium mb-1.5">סיסמה</label>
            <PasswordField
              id="login-password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-invalid={errorField === "password" || errorField === "both" ? true : undefined}
              aria-describedby={errorField === "password" || errorField === "both" ? "login-error" : undefined}
            />
          </div>

          {reason === "link" && !error && (
            <p role="status" className="rounded-lg border border-card-border bg-background-2 px-3.5 py-2.5 text-sm leading-relaxed">
              הקישור מהמייל לא הצליח לחבר אתכם כאן. אם לחצתם על קישור אישור ההרשמה, החשבון כבר אושר: התחברו עם האימייל
              והסיסמה שבחרתם.
            </p>
          )}
          {reason === "expired" && !error && (
            <p role="status" className="rounded-lg border border-card-border bg-background-2 px-3.5 py-2.5 text-sm leading-relaxed">
              הקישור מהמייל פג או שכבר השתמשו בו. נסו להתחבר עם האימייל והסיסמה שבחרתם. אם החשבון עוד לא אושר, תוכלו לבקש
              כאן קישור חדש.
            </p>
          )}
          {error && <p id="login-error" role="alert" className="text-sm text-danger">{error}</p>}
          {unconfirmed && (
            <div>
              <button
                type="button"
                onClick={handleResend}
                aria-disabled={resendStatus === "sending" || undefined}
                className="w-full min-h-12 px-4 rounded-lg border border-card-border bg-background font-bold hover:bg-background-2 transition-colors aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
              >
                {resendStatus === "sending" ? "שולחים..." : "שלחו לי קישור אישור חדש"}
              </button>
              <p role="status" className="mt-2 text-sm">
                {resendStatus === "sent" && <span className="text-success">שלחנו. זה יכול לקחת דקה, ואם לא הגיע, בדקו גם בספאם.</span>}
                {resendStatus === "error" && <span className="text-danger">לא הצלחנו לשלוח כרגע. נסו שוב בעוד דקה.</span>}
              </p>
            </div>
          )}

          <div className="text-left">
            <Link href="/reset-password" className="text-sm text-primary">
              שכחתם סיסמה?
            </Link>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            aria-disabled={loading || undefined}
            className="w-full px-4 py-3 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            {loading ? "מתחברים..." : "התחברות"}
          </motion.button>
        </form>

        <p className="mt-4 text-xs text-muted leading-relaxed">
          התחברות עם Google או Apple בפעם הראשונה פותחת חשבון חדש. בהמשך תתבקשו לאשר את{" "}
          <Link href="/terms" className="text-primary underline underline-offset-2">
            תנאי השימוש
          </Link>{" "}
          ואת{" "}
          <Link href="/privacy" className="text-primary underline underline-offset-2">
            מדיניות הפרטיות
          </Link>
          .
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        עדיין אין לכם חשבון?{" "}
        <Link href="/signup" className="text-primary font-medium">
          הרשמה
        </Link>
      </p>
    </div>
  );
}
