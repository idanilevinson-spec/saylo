"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Play } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/lib/supabase/browserClient";
<<<<<<< HEAD
import { enterApp } from "@/lib/access/enterApp";
=======
import { useTypedEarly } from "@/lib/forms/useTypedEarly";
>>>>>>> fix/signup-and-checkout-dead-ends
import { deriveAgeBand } from "@/lib/auth/ageBand";
import { TRIAL_DAYS } from "@/lib/subscriptions/plans";
import { ensureTrialRow } from "@/lib/subscriptions/startTrial";
import { signInWithOAuthNative } from "@/lib/auth/nativeOAuth";
import { signupRedirectUrl } from "@/lib/auth/safeNext";
import PasswordField from "@/components/PasswordField";
import SocialSignIn, { SOCIAL_SIGN_IN_FAILED } from "@/components/SocialSignIn";
import TermsConsent, { TERMS_CHECKBOX_ID } from "@/components/TermsConsent";
import { TERMS_REQUIRED_MESSAGE, termsConsentMetadata } from "@/lib/legal/consent";
import { EMAIL_INPUT } from "@/lib/utils/inputProps";
import { trackStep } from "@/lib/marketing/funnelClient";
import { authErrorHe } from "@/lib/auth/authErrorHe";
import { checkSignupFields } from "@/lib/auth/signupFieldCheck";

// Short, fixed labels for the funnel (never the raw message, which can
// contain the address someone typed).
function errorLabel(message: string): string {
  if (/already registered|already exists/i.test(message)) return "already_registered";
  if (/password/i.test(message)) return "password";
  if (/email/i.test(message)) return "email";
  if (/rate|too many/i.test(message)) return "rate_limited";
  return "other";
}

export default function SignupForm() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  useTypedEarly({
    "signup-name": setDisplayName,
    "signup-age": setAge,
    "signup-email": setEmail,
    "signup-password": setPassword,
    [TERMS_CHECKBOX_ID]: { ticked: setAccepted },
  });
  const [socialError, setSocialError] = useState<string | null>(null);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Which field the error is about, so that field is marked invalid and
  // read out with the message (null: the error is about the form as a whole).
  const [errorField, setErrorField] = useState<"email" | "password" | "name" | "age" | null>(null);
  const [loading, setLoading] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  // Anonymous funnel steps (lib/marketing/funnel.ts): each sent once per visit.
  useEffect(() => {
    trackStep("signup_view");
  }, []);

  // The confirmation mail may be slow, land in spam, or be sent to a mistyped
  // address — none of which the learner can fix from a page that only says
  // "check your email". This is the way out.
  async function handleResend() {
    // aria-disabled while sending (keeps keyboard focus), so guard here.
    if (resendStatus === "sending") return;
    setResendStatus("sending");
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: signupRedirectUrl(window.location.origin) },
    });
    setResendStatus(resendError ? "error" : "sent");
  }

  function requireAccepted() {
    if (accepted) return true;
    trackStep("signup_terms_blocked");
    // The box is at the top of the card and the button pressed can be far
    // below it (or beside it, with the general error line far below), so the
    // message stands at the box and the page goes there.
    setTermsError(TERMS_REQUIRED_MESSAGE);
    const box = document.getElementById(TERMS_CHECKBOX_ID);
    box?.focus({ preventScroll: true });
    box?.scrollIntoView({ block: "center" });
    return false;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // The submit button is aria-disabled, not disabled, while waiting (a
    // disabled button drops keyboard focus), so Enter or a second press can
    // reach here again: ignore it.
    if (loading) return;
    setError(null);
    setErrorField(null);

    // One Hebrew message per field (the form is noValidate), and focus goes
    // to the field to fix, so a screen-reader user hears exactly what is
    // wrong and lands on it.
    const problem = checkSignupFields({ displayName, age, email, password });
    if (problem) {
      setError(problem.message);
      setErrorField(problem.field);
      document.getElementById(`signup-${problem.field}`)?.focus();
      return;
    }
    const ageNum = Number(age);
    if (!requireAccepted()) return;

    trackStep("signup_submit", "email");
    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // Back through /auth/callback, which signs the learner in; without
        // it the link landed on the home page, confirmed but signed out.
        emailRedirectTo: signupRedirectUrl(window.location.origin),
        // Kept so the profile step after confirming doesn't ask again.
        data: { display_name: displayName, age: ageNum, ...termsConsentMetadata() },
      },
    });

    if (signUpError) {
      trackStep("signup_error", errorLabel(signUpError.message));
      setError(authErrorHe(signUpError.message));
      const kind = errorLabel(signUpError.message);
      setErrorField(kind === "password" ? "password" : kind === "email" || kind === "already_registered" ? "email" : null);
      setLoading(false);
      return;
    }

    if (data.session && data.user) {
      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        display_name: displayName,
        age: ageNum,
        age_band: deriveAgeBand(ageNum),
        native_language: "he",
        email_reminders_enabled: false,
      });

      if (profileError) {
        trackStep("signup_error", "profile");
        setError(authErrorHe(profileError.message));
        setLoading(false);
        return;
      }

      await ensureTrialRow(data.user.id);

      // Tells the admins' phones about the new signup; never blocks the learner.
      void fetch("/api/notify/new-signup", { method: "POST", keepalive: true }).catch(() => undefined);
      trackStep("signup_done", "email");
      enterApp();
      return;
    }

    trackStep("signup_email_sent");
    setAwaitingConfirmation(true);
    setLoading(false);
  }

  // See LoginForm.tsx — native avoids the multi-hop redirect chain (and the
  // white flash it produced) via a modal browser + deep-link return instead.
  async function handleGoogleSignup() {
    setSocialError(null);
    if (!requireAccepted()) return;
    trackStep("signup_submit", "google");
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

  // See LoginForm.tsx — same App Store Review Guideline 4.8 requirement
  // applies here too.
  async function handleAppleSignup() {
    setSocialError(null);
    if (!requireAccepted()) return;
    trackStep("signup_submit", "apple");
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

  if (awaitingConfirmation) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-black tracking-tight">בדקו את המייל שלכם</h1>
        <p className="mt-3 text-muted">
          שלחנו קישור אישור לכתובת <span dir="ltr" className="inline-block">{email}</span>. לחצו עליו כדי
          להשלים את ההרשמה. אם המייל לא הגיע, בדקו גם בתיקיית הספאם.
        </p>
        {/* The auth service sends nothing to an address that already has an
            account, and answers as if it did. Said to everyone here, so the
            page never tells a stranger whether an address is registered. */}
        <p className="mt-2 text-sm text-muted">
          כבר נרשמתם פעם עם הכתובת הזו, גם דרך Google או Apple? אז לא יישלח מייל נוסף. פשוט התחברו, ואם שכחתם את הסיסמה,{" "}
          <Link href="/reset-password" className="text-primary underline underline-offset-2">
            בחרו סיסמה חדשה
          </Link>
          .
        </p>
        <p className="mt-2 text-sm text-muted">אחרי שאישרתם, חזרו לכאן והתחברו עם האימייל והסיסמה שבחרתם.</p>

        <div className="mt-8 space-y-3">
          <Link
            href="/login"
            className="block w-full px-4 py-3 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            אישרתי, אפשר להתחבר
          </Link>
          <button
            type="button"
            onClick={handleResend}
            aria-disabled={resendStatus === "sending" || undefined}
            className="w-full px-4 py-3 rounded-lg border border-card-border bg-background font-medium hover:bg-background-2 transition-colors aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            {resendStatus === "sending" ? "שולחים..." : "שלחו לי את המייל שוב"}
          </button>
          <button
            type="button"
            onClick={() => {
              setAwaitingConfirmation(false);
              setResendStatus("idle");
            }}
            className="w-full px-4 py-2 text-sm text-muted hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            הכתובת שגויה? חזרו לתיקון
          </button>
        </div>

        <p role="status" className="mt-4 min-h-5 text-sm">
          {resendStatus === "sent" && <span className="text-success">שלחנו שוב. זה יכול לקחת דקה.</span>}
          {resendStatus === "error" && (
            <span className="text-danger">לא הצלחנו לשלוח שוב כרגע. נסו שוב בעוד דקה.</span>
          )}
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full px-4 py-2.5 rounded-lg border border-card-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40";

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 sm:py-16 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start">
      {/* What happens after this form — the next ten minutes, not a pitch. */}
      <aside className="rise-in lg:order-2 lg:pt-4">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">יוצרים חשבון</h1>
        <p className="mt-2 text-muted text-lg">{TRIAL_DAYS} ימים ראשונים חינם, בלי כרטיס אשראי.</p>
        <ol className="mt-8 hidden lg:block space-y-5">
          {[
            ["חשבון", "דקה אחת. כינוי מספיק, אין צורך בשם מלא."],
            ["תרגול ראשון", "בוחרים רמה בלחיצה ועונים על שאלות קצרות."],
            ["מבחן רמה", "כ-10 דקות, מתי שנוח: אוצר מילים, דקדוק, קריאה והאזנה."],
            ["תוכנית יומית", "תרגילים ברמה שלכם בכל מיומנות, ושיחה עם המורה."],
          ].map(([title, body], i) => (
            <li key={title} className="flex gap-4">
              <span className="chyron flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-ink text-xl">
                {i + 1}
              </span>
              <span>
                <span className="block font-bold">{title}</span>
                <span className="block text-sm text-muted">{body}</span>
              </span>
            </li>
          ))}
        </ol>
        {/* App Store Review Guideline 5.1.1: says explicitly, at the exact
            point registration is required, why it's required — every
            feature past this point is tied to the account itself. */}
        <p className="mt-6 text-xs text-muted leading-relaxed max-w-sm">
          החשבון הוא מה שמאפשר מסלול לימוד אישי, מורה AI שזוכר אתכם, ושמירת ההתקדמות בכל המכשירים שלכם.
        </p>
      </aside>

      <div className="rise-in lg:order-1" style={{ animationDelay: "0.1s" }}>
        <div className="lit-plate relative bg-card border border-card-border rounded-lg p-6 sm:p-7">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 rounded-t-lg bg-primary" />

          {/* Consent first: it applies to every way of signing up below. */}
          <TermsConsent
            checked={accepted}
            onChange={(value) => {
              setAccepted(value);
              if (value) setTermsError(null);
            }}
            error={termsError}
          />

          <div className="mt-5">
            <SocialSignIn onGoogle={handleGoogleSignup} onApple={handleAppleSignup} />
            {socialError && <p role="alert" className="mt-2.5 text-sm text-danger">{socialError}</p>}
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-card-border" />
            <span className="text-xs text-muted">או עם אימייל</span>
            <div className="flex-1 h-px bg-card-border" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
              <div>
                <label htmlFor="signup-name" className="block text-sm font-medium mb-1.5">כינוי</label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="given-name"
                  aria-invalid={errorField === "name" ? true : undefined}
                  aria-describedby={errorField === "name" ? "signup-name-hint signup-error" : "signup-name-hint"}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="signup-age" className="block text-sm font-medium mb-1.5">גיל</label>
                <input
                  id="signup-age"
                  type="number"
                  inputMode="numeric"
                  autoComplete="off"
                  min={4}
                  max={119}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                  aria-invalid={errorField === "age" ? true : undefined}
                  aria-describedby={errorField === "age" ? "signup-error" : undefined}
                  className={inputClass}
                />
              </div>
            </div>
            <p id="signup-name-hint" className="-mt-2 text-xs text-muted">
              הכינוי מוצג בלוח התוצאות למשתמשים בוגרים.
            </p>
            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium mb-1.5">אימייל</label>
              <input
                id="signup-email"
                {...EMAIL_INPUT}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-invalid={errorField === "email" ? true : undefined}
                aria-describedby={errorField === "email" ? "signup-error" : undefined}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium mb-1.5">סיסמה</label>
              <PasswordField
                id="signup-password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                aria-invalid={errorField === "password" ? true : undefined}
                aria-describedby={errorField === "password" ? "signup-password-hint signup-error" : "signup-password-hint"}
              />
              <p id="signup-password-hint" className="mt-1.5 text-xs text-muted">
                לפחות 6 תווים
              </p>
            </div>

            {error && <p id="signup-error" role="alert" className="text-sm text-danger">{error}</p>}

            <button
              type="submit"
              aria-disabled={loading || undefined}
              className="game-press flex items-center justify-center gap-2 w-full min-h-12 px-4 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-[background-color,opacity,transform] duration-150 aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              {!loading && <Play size={16} fill="currentColor" strokeWidth={0} />}
              {loading ? "יוצרים חשבון..." : "יצירת חשבון"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          כבר יש לכם חשבון?{" "}
          <Link href="/login" className="text-primary font-bold">
            התחברות
          </Link>
        </p>
      </div>
    </div>
  );
}
