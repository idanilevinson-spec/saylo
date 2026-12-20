"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase/browserClient";
import { EMAIL_INPUT } from "@/lib/utils/inputProps";
import { authErrorHe } from "@/lib/auth/authErrorHe";
import { EMAIL_PROBLEM, isEmailShaped } from "@/lib/auth/signupFieldCheck";

export default function ResetPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // The submit button is aria-disabled, not disabled, while waiting (a
    // disabled button drops keyboard focus), so Enter or a second press can
    // reach here again: ignore it.
    if (loading) return;
    setError(null);
    // noValidate: a Hebrew message and focus instead of the browser bubble.
    if (!isEmailShaped(email)) {
      setError(EMAIL_PROBLEM);
      document.getElementById("reset-email")?.focus();
      return;
    }
    setLoading(true);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password/confirm`,
    });

    if (resetError) {
      setError(authErrorHe(resetError.message));
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-black tracking-tight">בדקו את המייל שלכם</h1>
        <p className="mt-3 text-muted">
          אם קיים חשבון עם הכתובת <span dir="ltr" className="inline-block">{email}</span>, שלחנו אליו קישור
          לאיפוס הסיסמה.
        </p>
        <Link href="/login" className="mt-6 inline-block text-primary font-medium">
          חזרה להתחברות
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rise-in">
        <h1 className="text-3xl font-black tracking-tight text-center">איפוס סיסמה</h1>
        <p className="mt-2 text-center text-muted">נשלח לכם קישור לאיפוס לכתובת המייל שלכם</p>
      </div>

      <div className="lit-plate rise-in relative mt-8 bg-card border border-card-border rounded-lg p-6 sm:p-7" style={{ animationDelay: "0.1s" }}>
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 rounded-t-lg bg-primary" />
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-sm font-medium mb-1.5">אימייל</label>
            <input
              id="reset-email"
              {...EMAIL_INPUT}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "reset-error" : undefined}
              className="w-full px-4 py-2.5 rounded-lg border border-card-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          {error && <p id="reset-error" role="alert" className="text-sm text-danger">{error}</p>}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            aria-disabled={loading || undefined}
            className="w-full px-4 py-3 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            {loading ? "שולח..." : "שליחת קישור איפוס"}
          </motion.button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        <Link href="/login" className="text-primary font-medium">
          חזרה להתחברות
        </Link>
      </p>
    </div>
  );
}
