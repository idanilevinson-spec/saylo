"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/browserClient";
import { fetchAll } from "@/lib/supabase/fetchAll";
import type { DashboardMetrics } from "@/lib/admin/dashboardMetrics";
import { buildFunnel, type FunnelStep } from "@/lib/admin/funnel";
import type { SiteFunnelSummary } from "@/lib/admin/siteFunnel";

// Labels for the sign-up method and error codes sent by SignupForm.
const SIGNUP_METHOD_HE: Record<string, string> = { email: "אימייל", google: "Google", apple: "Apple" };
const SIGNUP_ERROR_HE: Record<string, string> = {
  already_registered: "האימייל כבר רשום",
  password: "בעיה בסיסמה",
  email: "בעיה באימייל",
  rate_limited: "יותר מדי ניסיונות",
  profile: "יצירת הפרופיל נכשלה",
  other: "אחר",
};

interface PlanBreakdown {
  code: string;
  count: number;
  mrr: number;
}

interface AiUsageRow {
  feature: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
}

interface AnalyticsState {
  totalMrr: number;
  payingCount: number;
  unpricedCount: number;
  planBreakdown: PlanBreakdown[];
  activeLast7Days: number;
  totalUsers: number;
  exerciseAttemptsLast7Days: number;
  retainedPct: number;
  funnel: FunnelStep[];
  aiUsage: AiUsageRow[];
  aiUsageCallsLast7Days: number;
  siteFunnel: (SiteFunnelSummary & { days: number }) | null;
}

// Feature strings as written by logAiUsage() calls across src/app/api/ai/*
// and src/lib/ai/topicIntro.ts — kept here rather than imported so this
// page doesn't need a shared constants module for a one-place display label.
const AI_FEATURE_LABELS: Record<string, string> = {
  conversation_turn: "שיחת AI (הודעה)",
  conversation_scoring: "ניתוח שיחה",
  writing_coach: "מאמן כתיבה",
  reading_response: "משוב תרגיל קריאה",
  speaking_test_response: "משוב מבחן דיבור",
  speaking_test_questions: "יצירת שאלות מבחן דיבור",
  placement_scoring: "סיכום מבחן רמה",
  reading_exam_summary: "סיכום מבחן קריאה",
  teacher_suggestion: "הצעת המורה AI",
  vocabulary_topic_intro: "הקדמה לנושא אוצר מילים",
  bagrut_oral_grade: "בגרות בעל פה (בדיקת קבוצת שאלות)",
  bagrut_oral_review: "בגרות בעל פה (הגהת המשוב)",
};

function Bar({ label, count, max }: { label: string; count: number; max: number }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="text-muted">
          {count} ({pct}%)
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-background-2 overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [state, setState] = useState<AnalyticsState | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function load() {
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

      const [
        dashboardRes,
        siteFunnelRes,
        { data: profiles },
        { data: streaks },
        { count: exerciseAttemptsLast7Days },
        { data: completedPlacements },
        { data: usersWithAttempts },
        { data: usersWithConversations },
        { data: aiUsageLast30Days },
        { count: aiUsageCallsLast7Days },
      ] = await Promise.all([
        fetch("/api/admin/metrics", { cache: "no-store" }),
        fetch("/api/admin/site-funnel?days=30", { cache: "no-store" }),
        fetchAll((from, to) =>
          supabase.from("profiles").select("id, created_at, is_test_account").order("id").range(from, to),
        ),
        fetchAll((from, to) =>
          supabase.from("streaks").select("profile_id, last_active_date").order("profile_id").range(from, to),
        ),
        supabase.from("exercise_attempts").select("*", { count: "exact", head: true }).gte("created_at", sevenDaysAgo),
        fetchAll((from, to) =>
          supabase.from("placement_tests").select("profile_id").eq("status", "completed").order("id").range(from, to),
        ),
        fetchAll((from, to) => supabase.from("exercise_attempts").select("profile_id").order("id").range(from, to)),
        fetchAll((from, to) => supabase.from("conversations").select("profile_id").order("id").range(from, to)),
        fetchAll((from, to) =>
          supabase
            .from("ai_usage_log")
            .select("feature, input_tokens, output_tokens")
            .gte("created_at", thirtyDaysAgo)
            .order("id")
            .range(from, to),
        ),
        supabase.from("ai_usage_log").select("*", { count: "exact", head: true }).gte("created_at", sevenDaysAgo),
      ]);

      if (!dashboardRes.ok) {
        setFailed(true);
        return;
      }
      const dashboard = (await dashboardRes.json()) as DashboardMetrics;
      // The site funnel is extra: if it fails, the rest of the page still shows.
      const siteFunnel = siteFunnelRes.ok
        ? ((await siteFunnelRes.json()) as SiteFunnelSummary & { days: number })
        : null;
      // Test/demo accounts stay out of every learner number on this page.
      const realProfiles = (profiles ?? []).filter((p) => !p.is_test_account);
      const realProfileIds = new Set(realProfiles.map((p) => p.id));
      const eligibleForRetention = realProfiles.filter((p) => p.created_at < thirtyDaysAgo);
      const streakByProfile = new Map((streaks ?? []).map((s) => [s.profile_id, s.last_active_date]));
      const retainedCount = eligibleForRetention.filter((p) => {
        const lastActive = streakByProfile.get(p.id);
        return lastActive && lastActive >= sevenDaysAgo.slice(0, 10);
      }).length;


      const aiUsageByFeature = new Map<string, AiUsageRow>();
      (aiUsageLast30Days ?? []).forEach((row) => {
        const existing = aiUsageByFeature.get(row.feature) ?? {
          feature: row.feature,
          calls: 0,
          inputTokens: 0,
          outputTokens: 0,
        };
        existing.calls += 1;
        existing.inputTokens += row.input_tokens;
        existing.outputTokens += row.output_tokens;
        aiUsageByFeature.set(row.feature, existing);
      });
      const aiUsage = [...aiUsageByFeature.values()].sort(
        (a, b) => b.inputTokens + b.outputTokens - (a.inputTokens + a.outputTokens)
      );

      setState({
        totalMrr: dashboard.revenue.mrr,
        payingCount: dashboard.revenue.payingCount,
        unpricedCount: dashboard.revenue.unpricedCount,
        planBreakdown: dashboard.revenue.plans,
        activeLast7Days: dashboard.activeLast7Days,
        totalUsers: dashboard.totalUsers,
        exerciseAttemptsLast7Days: exerciseAttemptsLast7Days ?? 0,
        retainedPct: eligibleForRetention.length ? Math.round((retainedCount / eligibleForRetention.length) * 100) : 0,
        funnel: buildFunnel({
          realProfileIds,
          incompleteSignups: dashboard.incompleteSignups.length,
          completedPlacementProfileIds: (completedPlacements ?? []).map((r) => r.profile_id),
          attemptProfileIds: (usersWithAttempts ?? []).map((r) => r.profile_id),
          conversationProfileIds: (usersWithConversations ?? []).map((r) => r.profile_id),
        }),
        aiUsage,
        aiUsageCallsLast7Days: aiUsageCallsLast7Days ?? 0,
        siteFunnel,
      });
    }
    load();
  }, []);

  if (failed) return <p className="text-danger">לא הצלחנו לטעון את הנתונים. נסו לרענן את העמוד.</p>;
  if (!state) return <p className="text-muted">טוען...</p>;

  const funnelMax = state.funnel[0]?.count ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-bold text-lg">הכנסה</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-card border border-card-border rounded-lg p-5">
            <p className="text-sm text-muted">הכנסה חודשית משוערת (MRR)</p>
            <p className="mt-2 text-3xl font-bold">₪{state.totalMrr}</p>
            <p className="mt-1 text-xs text-muted">
              {state.payingCount} מנויים משלמים בתוקף
              {state.unpricedCount > 0 && ` · ${state.unpricedCount} בלי מסלול מזוהה, לא נכללים בהכנסה`}
            </p>
          </div>
          <div className="bg-card border border-card-border rounded-lg p-5">
            <p className="text-sm text-muted">פילוח לפי מסלול</p>
            <ul className="mt-2 space-y-1 text-sm">
              {state.planBreakdown.length === 0 && <li className="text-muted">אין מנויים משלמים בתוקף.</li>}
              {state.planBreakdown.map((p) => (
                <li key={p.code} className="flex items-center justify-between">
                  <span>{p.code}</span>
                  <span className="text-muted">
                    {p.count} · ₪{Math.round(p.mrr)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div>
        <h2 className="font-bold text-lg">מעורבות ושימור</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-card border border-card-border rounded-lg p-5">
            <p className="text-sm text-muted">משתמשים פעילים (7 ימים)</p>
            <p className="mt-2 text-3xl font-bold">{state.activeLast7Days}</p>
            <p className="mt-1 text-xs text-muted">מתוך {state.totalUsers} משתמשים</p>
          </div>
          <div className="bg-card border border-card-border rounded-lg p-5">
            <p className="text-sm text-muted">תרגילים בוצעו (7 ימים)</p>
            <p className="mt-2 text-3xl font-bold">{state.exerciseAttemptsLast7Days}</p>
          </div>
          <div className="bg-card border border-card-border rounded-lg p-5">
            <p className="text-sm text-muted">שימור 30→7 ימים</p>
            <p className="mt-2 text-3xl font-bold">{state.retainedPct}%</p>
            <p className="mt-1 text-xs text-muted">ממשתמשים שנרשמו לפני 30+ ימים ועדיין פעילים</p>
          </div>
        </div>
      </div>

      {state.siteFunnel && (
        <div>
          <h2 className="font-bold text-lg">משפך האתר עד ההרשמה</h2>
          <p className="mt-1 text-sm text-muted">
            {state.siteFunnel.days} הימים האחרונים · כל שלב נספר פעם אחת לכל ביקור, בלי מזהה אישי · הרשמות עם
            Google ו-Apple נגמרות מחוץ לאתר, אז הן מופיעות במשפך החשבונות שלמטה
          </p>
          <div className="mt-3 bg-card border border-card-border rounded-lg p-5 space-y-4">
            {state.siteFunnel.steps.map((s) => (
              <Bar key={s.step} label={s.label} count={s.count} max={state.siteFunnel?.steps[0]?.count ?? 0} />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-card border border-card-border rounded-lg p-5">
              <p className="text-sm text-muted">מאיפה הגיעו</p>
              <table className="mt-2 w-full text-sm">
                <thead>
                  <tr className="text-muted text-right">
                    <th className="py-1 font-medium">מקור</th>
                    <th className="py-1 font-medium">כניסות</th>
                    <th className="py-1 font-medium">התחילו שיעור</th>
                    <th className="py-1 font-medium">ראו הרשמה</th>
                  </tr>
                </thead>
                <tbody>
                  {state.siteFunnel.sources.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-1 text-muted">עוד אין נתונים.</td>
                    </tr>
                  )}
                  {state.siteFunnel.sources.map((s) => (
                    <tr key={s.source} className="border-t border-card-border">
                      <td className="py-1" dir="ltr">{s.source}</td>
                      <td className="py-1 tabular-nums">{s.visits}</td>
                      <td className="py-1 tabular-nums">{s.trialStarts}</td>
                      <td className="py-1 tabular-nums">{s.signupViews}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-card border border-card-border rounded-lg p-5 space-y-4 text-sm">
              <div>
                <p className="text-muted">עמודי כניסה</p>
                <ul className="mt-1 space-y-0.5">
                  {state.siteFunnel.topLandings.map((l) => (
                    <li key={l.path} className="flex justify-between gap-3">
                      <span dir="ltr">{l.path}</span>
                      <span className="tabular-nums text-muted">{l.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-muted">דרך ההרשמה</p>
                <ul className="mt-1 space-y-0.5">
                  {state.siteFunnel.signupMethods.map((m) => (
                    <li key={m.method} className="flex justify-between gap-3">
                      <span>{SIGNUP_METHOD_HE[m.method] ?? m.method}</span>
                      <span className="tabular-nums text-muted">{m.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {state.siteFunnel.signupErrors.length > 0 && (
                <div>
                  <p className="text-muted">שגיאות בהרשמה</p>
                  <ul className="mt-1 space-y-0.5">
                    {state.siteFunnel.signupErrors.map((e) => (
                      <li key={e.reason} className="flex justify-between gap-3">
                        <span>{SIGNUP_ERROR_HE[e.reason] ?? e.reason}</span>
                        <span className="tabular-nums text-muted">{e.count}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div>
        <h2 className="font-bold text-lg">משפך החשבונות</h2>
        <div className="mt-3 bg-card border border-card-border rounded-lg p-5 space-y-4">
          {state.funnel.map((step) => (
            <Bar key={step.label} label={step.label} count={step.count} max={funnelMax} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-bold text-lg">שימוש ב-AI</h2>
        <p className="mt-1 text-sm text-muted">
          {state.aiUsageCallsLast7Days} קריאות ל-AI ב-7 הימים האחרונים · פירוט לפי פיצ׳ר, 30 הימים האחרונים
        </p>
        <div className="mt-3 bg-card border border-card-border rounded-lg overflow-x-auto">
          {state.aiUsage.length === 0 ? (
            <p className="p-5 text-muted text-sm">אין עדיין נתוני שימוש ב-30 הימים האחרונים.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-card-border text-muted text-right">
                  <th className="p-3 font-medium">פיצ׳ר</th>
                  <th className="p-3 font-medium">קריאות</th>
                  <th className="p-3 font-medium">טוקני קלט</th>
                  <th className="p-3 font-medium">טוקני פלט</th>
                </tr>
              </thead>
              <tbody>
                {state.aiUsage.map((row) => (
                  <tr key={row.feature} className="border-b border-card-border last:border-0">
                    <td className="p-3">{AI_FEATURE_LABELS[row.feature] ?? row.feature}</td>
                    <td className="p-3 tabular-nums">{row.calls.toLocaleString("he-IL")}</td>
                    <td className="p-3 tabular-nums">{row.inputTokens.toLocaleString("he-IL")}</td>
                    <td className="p-3 tabular-nums">{row.outputTokens.toLocaleString("he-IL")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
