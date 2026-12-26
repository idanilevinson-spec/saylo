"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CreditCard, FileText } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import { AGE_BAND_LABELS } from "@/lib/auth/ageBand";
import { supabase } from "@/lib/supabase/browserClient";
import { liveStreak } from "@/lib/gamification/streakRules";
import type { BillingDocument, Subscription } from "@/types/database";
import MotionLink from "@/components/MotionLink";
import PushSubscribeButton from "@/components/PushSubscribeButton";
import GuardianReportRequestForm from "@/components/GuardianReportRequestForm";
import { CONTACT_EMAIL } from "@/lib/legal/siteInfo";
import { isPremiumActive, trialNotStarted } from "@/lib/subscriptions/entitlements";
import { TRIAL_DAYS } from "@/lib/subscriptions/plans";

interface ProfileStats {
  totalXp: number;
  level: number;
  currentStreak: number;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });
}

export default function ProfilePage() {
  const router = useRouter();
  const { session, profile, loading, signOut, refreshProfile } = useAuth();
  const [savingEmailPref, setSavingEmailPref] = useState(false);
  const [savingReportPref, setSavingReportPref] = useState<"weekly" | "monthly" | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [planLabel, setPlanLabel] = useState<string | null>(null);
  const [receipts, setReceipts] = useState<Pick<BillingDocument, "id" | "doc_number" | "amount_ils" | "paid_at" | "pdf_url">[]>([]);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function deleteAccount() {
    setDeleteLoading(true);
    setDeleteError(null);
    // A request that never resolves (the app backgrounded mid-request — e.g.
    // switching to Control Center, or a call coming in — is the one that
    // actually happened during an early App Review test recording) used to
    // leave the button stuck on "מוחק..." forever, with no way to tell
    // whether the account was actually deleted or to retry. This aborts the
    // attempt after a generous 20s and surfaces the same error as any other
    // failure, so the learner is never just stuck.
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 20_000);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: true }),
        signal: timeout.signal,
      });
      if (!res.ok) throw new Error("delete failed");
      await signOut();
      router.push("/?accountDeleted=1");
    } catch {
      setDeleteError(`לא הצלחנו למחוק את החשבון. נסו שוב, או פנו אלינו ב-${CONTACT_EMAIL}.`);
      setDeleteLoading(false);
    } finally {
      clearTimeout(timer);
    }
  }

  async function toggleEmailReminders() {
    if (!profile || savingEmailPref) return;
    setSavingEmailPref(true);
    await supabase
      .from("profiles")
      .update({ email_reminders_enabled: !profile.email_reminders_enabled })
      .eq("id", profile.id);
    await refreshProfile();
    setSavingEmailPref(false);
  }

  async function toggleReportPref(field: "weekly_report_enabled" | "monthly_report_enabled", key: "weekly" | "monthly") {
    if (!profile || savingReportPref) return;
    setSavingReportPref(key);
    await supabase
      .from("profiles")
      .update({ [field]: !profile[field] })
      .eq("id", profile.id);
    await refreshProfile();
    setSavingReportPref(null);
  }

  // Only a signed-in user with no profile row yet genuinely needs setup.
  // Without the session check, this also fired right after sign-out (session
  // and profile both clear together) and raced the sign-out/delete button's
  // own navigation: replacing to /profile/setup with no session left proxy.ts
  // bouncing to /login instead of wherever sign-out/delete actually meant to
  // land the visitor.
  useEffect(() => {
    if (!loading && session && !profile) {
      router.replace("/profile/setup");
    }
  }, [loading, session, profile, router]);

  useEffect(() => {
    if (!profile) return;
    Promise.all([
      supabase.from("user_xp").select("total_xp, current_level").eq("profile_id", profile.id).maybeSingle(),
      supabase.from("streaks").select("current_streak, last_active_date, freeze_count").eq("profile_id", profile.id).maybeSingle(),
    ]).then(([xpRes, streakRes]) => {
      setStats({
        totalXp: xpRes.data?.total_xp ?? 0,
        level: xpRes.data?.current_level ?? 1,
        currentStreak: liveStreak(streakRes.data),
      });
    });
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from("subscriptions")
      .select("*")
      .eq("profile_id", profile.id)
      .maybeSingle()
      .then(async ({ data }) => {
        setSubscription(data);
        if (data?.plan_id) {
          const { data: plan } = await supabase
            .from("subscription_plans")
            .select("code, months")
            .eq("id", data.plan_id)
            .maybeSingle();
          if (plan) setPlanLabel(plan.months === 1 ? "מנוי חודשי" : `מנוי ל-${plan.months} חודשים`);
        }
      });
    // RLS only returns this person's own issued receipts.
    supabase
      .from("billing_documents")
      .select("id, doc_number, amount_ils, paid_at, pdf_url")
      .eq("profile_id", profile.id)
      .eq("status", "issued")
      .order("paid_at", { ascending: false })
      .limit(24)
      .then(({ data }) => setReceipts(data ?? []));
  }, [profile]);

  async function submitCancelToggle(cancelAtPeriodEnd: boolean) {
    setCancelLoading(true);
    setCancelError(null);
    try {
      const res = await fetch("/api/stripe/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cancelAtPeriodEnd }),
      });
      if (!res.ok) throw new Error("cancel failed");
      setSubscription((prev) => (prev ? { ...prev, cancel_at_period_end: cancelAtPeriodEnd } : prev));
      setConfirmingCancel(false);
    } catch {
      setCancelError("אירעה שגיאה בעדכון המנוי. נסו שוב.");
    } finally {
      setCancelLoading(false);
    }
  }

  if (loading || !profile) {
    return <div className="max-w-md mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  const initial = profile.display_name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="max-w-xl mx-auto px-4 pt-10 pb-16">
      {/* Who you are and where you stand, in one row — not a centered
          avatar badge with a separate stats strip under it. */}
      <header className="lit-plate relative overflow-hidden rounded-lg border border-card-border bg-card p-5">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
        <div className="flex items-center gap-4">
          <div className="chyron flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-primary text-3xl text-primary-ink">
            {initial}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-black tracking-tight">{profile.display_name}</h1>
            <p className="text-sm text-muted">{AGE_BAND_LABELS[profile.age_band]}</p>
          </div>
        </div>
        {stats && (
          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-card-border pt-4 text-sm">
            <div className="flex items-baseline gap-1.5">
              <dd className="chyron text-2xl leading-none tabular-nums text-primary">{stats.totalXp}</dd>
              <dt className="text-muted">XP</dt>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dd className="chyron text-2xl leading-none tabular-nums">{stats.level}</dd>
              <dt className="text-muted">שלב XP</dt>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dd className="chyron text-2xl leading-none tabular-nums">{stats.currentStreak}</dd>
              <dt className="text-muted">ימים ברצף</dt>
            </div>
          </dl>
        )}
      </header>

      <MotionLink
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        href="/progress"
        className="mt-3 block text-center text-sm text-primary font-medium py-3"
      >
        כל ההתקדמות שלי ←
      </MotionLink>

      {subscription && (
        <div className="lit-plate mt-4 bg-card border border-card-border rounded-lg p-6 space-y-3">
          <h2 className="font-bold text-sm text-muted flex items-center gap-1.5">
            <CreditCard size={14} /> המנוי שלי
          </h2>

          {subscription.status === "trialing" && (
            <>
              <p className="text-sm">
                {trialNotStarted(subscription) ? (
                  <>{TRIAL_DAYS} ימי הניסיון החינמי מתחילים בתרגול הראשון שלכם</>
                ) : !isPremiumActive(subscription) ? (
                  <>
                    תקופת הניסיון הסתיימה ב-<strong>{formatDate(subscription.trial_ends_at)}</strong>
                  </>
                ) : (
                  <>
                    אתם בתקופת ניסיון עד <strong>{formatDate(subscription.trial_ends_at)}</strong>
                  </>
                )}
              </p>
              <MotionLink
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href="/pricing"
                className="inline-block text-sm text-primary font-medium hover:underline"
              >
                שדרוג למנוי בתשלום ←
              </MotionLink>
            </>
          )}

          {subscription.status === "active" && subscription.billing_provider === "apple" && (
            <>
              <p className="text-sm">
                {planLabel ?? "מנוי פעיל"} ·{" "}
                {subscription.cancel_at_period_end ? "יבוטל ב-" : "מתחדש ב-"}
                <strong>{formatDate(subscription.current_period_end)}</strong>
              </p>
              <p className="text-xs text-muted">המנוי נרכש דרך App Store, וניהול או ביטול שלו נעשים בהגדרות ה-Apple ID שלכם.</p>
              <a
                href="https://apps.apple.com/account/subscriptions"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm text-primary font-medium hover:underline"
              >
                ניהול המנוי ב-App Store ←
              </a>
            </>
          )}

          {subscription.status === "active" && subscription.billing_provider !== "apple" && !subscription.cancel_at_period_end && (
            <>
              <p className="text-sm">
                {planLabel ?? "מנוי פעיל"}
                {subscription.current_period_end && (
                  <>
                    {" "}
                    · מתחדש ב-<strong>{formatDate(subscription.current_period_end)}</strong>
                  </>
                )}
              </p>
              {!confirmingCancel ? (
                <button
                  onClick={() => setConfirmingCancel(true)}
                  className="py-3 -my-3 text-sm text-danger font-medium hover:underline"
                >
                  ביטול המנוי
                </button>
              ) : (
                <div className="bg-danger-ink border border-danger/30 rounded-lg p-4 space-y-3">
                  <p className="text-sm">
                    בטוחים שברצונכם לבטל? תמשיכו ליהנות מהמנוי עד{" "}
                    <strong>{formatDate(subscription.current_period_end)}</strong>. התשלום שכבר בוצע לא מוחזר, ואחרי
                    התאריך הזה פשוט לא תחויבו שוב.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => submitCancelToggle(true)}
                      disabled={cancelLoading}
                      className="px-3 py-1.5 rounded-lg bg-danger text-[#04122b] text-sm font-medium disabled:opacity-60"
                    >
                      {cancelLoading ? "מבטל..." : "כן, בטלו את המנוי"}
                    </button>
                    <button
                      onClick={() => setConfirmingCancel(false)}
                      disabled={cancelLoading}
                      className="px-3 py-1.5 rounded-lg border border-card-border text-sm"
                    >
                      השאירו את המנוי
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {subscription.status === "active" && subscription.billing_provider !== "apple" && subscription.cancel_at_period_end && (
            <>
              <p className="text-sm">
                המנוי שלכם יבוטל ב-<strong>{formatDate(subscription.current_period_end)}</strong>. עד אז יש לכם
                גישה מלאה, ולא תחויבו שוב אחרי זה.
              </p>
              <button
                onClick={() => submitCancelToggle(false)}
                disabled={cancelLoading}
                className="text-sm text-primary font-medium hover:underline disabled:opacity-60"
              >
                {cancelLoading ? "מעדכן..." : "המשיכו את המנוי"}
              </button>
            </>
          )}

          {(subscription.status === "canceled" || subscription.status === "expired") && (
            <>
              <p className="text-sm text-muted">אין לכם מנוי פעיל כרגע.</p>
              <MotionLink
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href="/pricing"
                className="inline-block text-sm text-primary font-medium hover:underline"
              >
                חידוש המנוי ←
              </MotionLink>
            </>
          )}

          {subscription.status === "past_due" && (
            <p role="alert" className="text-sm text-danger">
              החיוב האחרון לא עבר. כדאי לבדוק את אמצעי התשלום מול חברת האשראי.
            </p>
          )}

          {cancelError && (
            <p role="alert" className="text-sm text-danger">
              {cancelError}
            </p>
          )}

          {receipts.length > 0 && (
            <div className="pt-3 border-t border-card-border">
              <h3 className="text-sm font-medium flex items-center gap-1.5">
                <FileText size={14} aria-hidden="true" /> קבלות
              </h3>
              <ul className="mt-2 divide-y divide-card-border text-sm">
                {receipts.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="text-muted tabular-nums">{formatDate(r.paid_at)}</span>
                    <span className="tabular-nums">₪{Number(r.amount_ils).toLocaleString("he-IL")}</span>
                    {r.pdf_url ? (
                      <a href={r.pdf_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline tabular-nums">
                        קבלה {r.doc_number}
                      </a>
                    ) : (
                      <span className="tabular-nums">קבלה {r.doc_number}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="lit-plate mt-4 bg-card border border-card-border rounded-lg p-6 space-y-3">
        <h2 className="font-bold text-sm text-muted">התראות</h2>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">תזכורות במייל (רצף, וכשלא נכנסתם כמה ימים)</span>
          <input
            type="checkbox"
            checked={profile.email_reminders_enabled}
            onChange={toggleEmailReminders}
            // Not `disabled`: disabling the box in focus while it saves
            // dropped keyboard focus to the top of the page. The toggles
            // already ignore a change while saving.
            aria-disabled={savingEmailPref || undefined}
            className="w-5 h-5 accent-primary"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">דוח שבועי במייל</span>
          <input
            type="checkbox"
            checked={profile.weekly_report_enabled}
            onChange={() => toggleReportPref("weekly_report_enabled", "weekly")}
            aria-disabled={savingReportPref === "weekly" || undefined}
            className="w-5 h-5 accent-primary"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-sm">דוח חודשי במייל</span>
          <input
            type="checkbox"
            checked={profile.monthly_report_enabled}
            onChange={() => toggleReportPref("monthly_report_enabled", "monthly")}
            aria-disabled={savingReportPref === "monthly" || undefined}
            className="w-5 h-5 accent-primary"
          />
        </label>
        <PushSubscribeButton />
      </div>

      <div className="mt-4">
        <GuardianReportRequestForm />
      </div>

      <div className="lit-plate mt-4 bg-card border border-card-border rounded-lg p-6">
        <h2 className="font-bold text-sm text-muted">ביקורת על Saylo</h2>
        <MotionLink
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          href="/profile/review"
          className="inline-block py-3 -mb-3 text-sm text-primary font-medium hover:underline"
        >
          כתיבה או עריכה של ביקורת ←
        </MotionLink>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={async () => {
          await signOut();
          router.push("/");
        }}
        className="mt-6 w-full px-4 py-3 rounded-lg border border-card-border font-medium text-danger hover:bg-danger-ink transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      >
        התנתקות
      </motion.button>

      <div className="mt-8 border-t border-card-border pt-6">
        {!confirmingDelete ? (
          <button
            onClick={() => setConfirmingDelete(true)}
            className="py-3 -my-3 text-sm text-muted hover:text-danger hover:underline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            מחיקת החשבון
          </button>
        ) : (
          <div className="bg-danger-ink border border-danger/30 rounded-lg p-4 space-y-3">
            <h2 className="font-bold text-sm">למחוק את החשבון לצמיתות?</h2>
            <p className="text-sm">
              כל הנתונים שלכם יימחקו לצמיתות: ההתקדמות, ה־XP, ההיסטוריה והמנוי. אי אפשר לשחזר את זה.
            </p>
            {subscription?.status === "active" && subscription.billing_provider === "apple" && (
              <p className="text-sm">
                מחיקת החשבון <strong>לא מבטלת</strong> את המנוי ב־App Store, והחיוב ימשיך. בטלו אותו קודם{" "}
                <a
                  href="https://apps.apple.com/account/subscriptions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary font-medium hover:underline"
                >
                  בהגדרות ה־Apple ID
                </a>
                .
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={deleteAccount}
                disabled={deleteLoading}
                className="px-3 py-1.5 rounded-lg bg-danger text-[#04122b] text-sm font-medium disabled:opacity-60"
              >
                {deleteLoading ? "מוחק..." : "כן, מחקו את החשבון שלי"}
              </button>
              <button
                onClick={() => setConfirmingDelete(false)}
                disabled={deleteLoading}
                className="px-3 py-1.5 rounded-lg border border-card-border text-sm"
              >
                ביטול
              </button>
            </div>
            {deleteError && (
              <p role="alert" className="text-sm text-danger">
                {deleteError}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
