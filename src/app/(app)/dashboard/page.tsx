"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  Target,
  Map,
  BookOpen,
  PenLine,
  Brain,
  BookOpenText,
  Headphones,
  NotebookPen,
  Quote,
  MessageCircle,
  Phone,
  Flame,
  Star,
  Heart,
  Route,
  Gamepad2,
  Mic,
  ChevronLeft,
  Snowflake,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import { supabase } from "@/lib/supabase/browserClient";
import DailyGoal from "@/components/dashboard/DailyGoal";
import TeacherSuggestionCard from "@/components/TeacherSuggestionCard";
import { KIND_META } from "@/components/dashboard/TodayAtLevel";
import CourseLead, { courseNextHref } from "@/components/dashboard/CourseLead";
import ReminderOptIn from "@/components/dashboard/ReminderOptIn";
import TrialCarryover from "@/components/dashboard/TrialCarryover";
import { showFirstStepsOnly } from "@/components/dashboard/firstSteps";
import { useCourseProgress } from "@/components/course/useCourseProgress";
import { getLevelPlan, type LevelPlan, type PlanKind } from "@/lib/content/levelPlan";
import SubscriptionBanner from "@/components/SubscriptionBanner";
import { isPremiumActive } from "@/lib/subscriptions/entitlements";
import { getCurrentHearts } from "@/lib/subscriptions/heartsService";
import type { Subscription } from "@/types/database";

interface ModuleItem {
  icon: LucideIcon;
  title: string;
  body: string;
  href: string;
}

const FEATURED_MODULES: (ModuleItem & { tone: "accent" | "primary" })[] = [
  {
    icon: Phone,
    title: "שיחה קולית עם מורה AI",
    body: "מדברים בקול, כמו בשיחת טלפון",
    href: "/speaking/voice",
    tone: "accent",
  },
  {
    icon: MessageCircle,
    title: "צ'אט עם מורה AI",
    body: "תרגלו שיחה אמיתית באנגלית בהקלדה",
    href: "/speaking",
    tone: "primary",
  },
];

// Grouped by what the learner is trying to do, not dumped into one
// undifferentiated grid — a dozen same-size cards forces the eye to
// scan every one; three named groups let it jump straight to the
// right kind of practice.
const MODULE_GROUPS: { title: string; items: ModuleItem[] }[] = [
  {
    title: "מסלול הלימוד",
    items: [
      { icon: Route, title: "המסלול שלי", body: "יחידה אחר יחידה, מ-A1 עד C2", href: "/course" },
      { icon: Map, title: "כל הנושאים", body: "נושאי המילים והדקדוק לפי רמה", href: "/learn" },
      { icon: Target, title: "מבחן רמה", body: "גלו את רמת האנגלית שלכם", href: "/placement" },
      { icon: Brain, title: "חזרה חכמה", body: "מילים ונושאי דקדוק שהגיע זמנם", href: "/mistakes" },
    ],
  },
  {
    title: "תרגול לפי כישור",
    items: [
      { icon: BookOpen, title: "אוצר מילים", body: "מספרים, צבעים, משפחה ועוד", href: "/vocabulary" },
      { icon: PenLine, title: "דקדוק", body: "מסלול מלא מ-A1 עד C2", href: "/grammar" },
      { icon: BookOpenText, title: "הבנת הנקרא", body: "סיפורים עם שאלות ומשוב AI", href: "/reading" },
      { icon: Headphones, title: "האזנה", body: "הקשיבו ובדקו את עצמכם", href: "/listening" },
      { icon: NotebookPen, title: "כתיבה", body: "משוב אישי מ-AI על מה שכתבתם", href: "/writing" },
      { icon: Quote, title: "ניבים וביטויים", body: "אנגלית שאנשים באמת מדברים", href: "/idioms" },
    ],
  },
  {
    title: "משחק ודיבור",
    items: [
      { icon: Gamepad2, title: "משחקי אוצר מילים", body: "סיבוב מהירות, איות ואתגר יומי", href: "/games" },
      { icon: Mic, title: 'מבחן דיבור', body: 'עונים בקול על מילים ושאלות פתוחות, מדורג ע"י AI', href: "/speaking-test" },
    ],
  },
  {
    title: "הכנה לבגרות",
    items: [
      { icon: GraduationCap, title: "תרגול בגרות באנגלית", body: "לפי מבנה הבחינה האמיתי, מודול אחר מודול", href: "/bagrut" },
    ],
  },
];

// After placement, a skill area's row says how much of it fits the
// learner instead of its generic blurb (this used to be a separate "more
// at your level" grid listing the same areas a second time).
function atLevel(plan: LevelPlan, href: string): string | null {
  const kind = (Object.keys(KIND_META) as PlanKind[]).find((k) => KIND_META[k].area === href);
  if (!kind || !plan.overall) return null;
  const n = plan.countsAtLevel[kind];
  if (n === 0) return null;
  return `${n} ${n === 1 ? KIND_META[kind].noun[0] : KIND_META[kind].noun[1]} ברמה שלכם`;
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "בוקר טוב";
  if (hour < 18) return "צהריים טובים";
  return "ערב טוב";
}

export default function DashboardPage() {
  const router = useRouter();
  const { session, profile, loading } = useAuth();
  const [stats, setStats] = useState<
    { totalXp: number; level: number; currentStreak: number; freezeCount: number; todayXp: number } | null
  >(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [hearts, setHearts] = useState<{ current: number; max: number } | null>(null);
  const [placementDone, setPlacementDone] = useState<boolean | null>(null);
  const [plan, setPlan] = useState<LevelPlan | null>(null);
  const course = useCourseProgress();

  // Same session guard as profile/page.tsx: without it, this effect also
  // fires right after sign-out (session and profile clear together) and
  // races the Navbar sign-out button's own navigation to "/".
  useEffect(() => {
    if (!loading && session && !profile) {
      router.replace("/profile/setup");
    }
  }, [loading, session, profile, router]);

  useEffect(() => {
    if (!profile) return;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    Promise.all([
      supabase.from("user_xp").select("total_xp, current_level").eq("profile_id", profile.id).maybeSingle(),
      supabase.from("streaks").select("current_streak, freeze_count").eq("profile_id", profile.id).maybeSingle(),
      supabase.from("subscriptions").select("*").eq("profile_id", profile.id).maybeSingle(),
      supabase
        .from("xp_events")
        .select("amount")
        .eq("profile_id", profile.id)
        .gte("created_at", startOfToday.toISOString()),
      supabase
        .from("placement_tests")
        .select("id")
        .eq("profile_id", profile.id)
        .eq("status", "completed")
        .limit(1),
    ]).then(([xpRes, streakRes, subRes, todayXpRes, placementRes]) => {
      setStats({
        totalXp: xpRes.data?.total_xp ?? 0,
        level: xpRes.data?.current_level ?? 1,
        currentStreak: streakRes.data?.current_streak ?? 0,
        freezeCount: streakRes.data?.freeze_count ?? 0,
        todayXp: (todayXpRes.data ?? []).reduce((sum, e) => sum + e.amount, 0),
      });
      setSubscription(subRes.data ?? null);
      setPlacementDone((placementRes.data?.length ?? 0) > 0);
    });
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    getLevelPlan(profile.id).then(setPlan);
  }, [profile]);

  useEffect(() => {
    if (!profile || stats === null) return; // wait until the initial fetch above completes
    const premium = subscription ? isPremiumActive(subscription) : false;
    if (premium) return;
    getCurrentHearts(profile.id).then(setHearts);
  }, [profile, subscription, stats]);

  if (loading || !profile) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-24 rounded-lg bg-background-2 animate-pulse" />
        <div className="mt-6 h-28 rounded-lg bg-background-2 animate-pulse" />
        <div className="mt-8 space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 rounded-lg bg-background-2 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const todayXp = stats?.todayXp ?? 0;
  const firstSteps = showFirstStepsOnly(stats?.totalXp ?? null, !!plan?.overall);

  const practiceNow = (
    <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-3">
      <DailyGoal profileId={profile.id} todayXp={todayXp} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
        {FEATURED_MODULES.map((m) => (
          <div key={m.title}>
            <Link
              href={m.href}
              className="game-press lit-plate lit-hover group h-full flex items-center gap-4 rounded-lg border border-card-border p-4 duration-150 hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              <span
                className={`inline-flex w-11 h-11 shrink-0 items-center justify-center rounded-lg ${
                  m.tone === "accent" ? "bg-accent/15 text-accent-hover" : "bg-primary/10 text-primary-hover"
                }`}
              >
                <m.icon size={21} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold">{m.title}</h3>
                <p className="mt-0.5 text-xs text-muted truncate">{m.body}</p>
              </div>
              <ChevronLeft size={17} aria-hidden="true" className="shrink-0 text-muted transition-transform group-hover:-translate-x-0.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );

  const areaGroups = (
    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
      {MODULE_GROUPS.map((group) => (
        <div key={group.title}>
          <h2 className="text-sm font-bold text-muted mb-3">{group.title}</h2>
          <div className="lit-plate rounded-lg border border-card-border overflow-hidden divide-y divide-card-border">
            {group.items.map((m) => (
              <Link
                key={m.title}
                href={m.href}
                className="lit-row group flex items-center gap-3 px-4 py-3.5 hover:bg-background-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <span className="inline-flex w-9 h-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-hover">
                  <m.icon size={18} strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm">{m.title}</p>
                  <p className="mt-0.5 text-xs text-muted truncate tabular-nums">{(plan && atLevel(plan, m.href)) ?? m.body}</p>
                </div>
                <ChevronLeft
                  size={16}
                  className="shrink-0 text-muted group-hover:text-primary group-hover:-translate-x-0.5 transition-[color,translate]"
                />
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  // The thirteen area links stay folded: open, they made the page three
  // and a half phone screens with 21 things to tap (2026-12-08). The lead,
  // today's goal and the two teacher cards stay in view.
  const allAreas = (
    <details className="group mt-10">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 min-h-11 rounded font-bold text-primary hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
        כל האזורים
        <ChevronLeft size={16} aria-hidden="true" className="transition-transform group-open:-rotate-90" />
      </summary>
      {firstSteps && practiceNow}
      {areaGroups}
    </details>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Status strip: greeting beside today's numbers. The same
          primary-colored top edge as every other plate on the site
          (hero, correction demo, auth forms) — one recurring detail
          instead of a device invented per surface. */}
      <div className="lit-plate relative border border-card-border rounded-lg overflow-hidden sm:flex sm:items-stretch">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
        <div className="p-6 sm:p-7 sm:flex-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {greeting()}, {profile.display_name}
          </h1>
          <Link
            href="/progress"
            className="mt-2 inline-block py-3 -my-3 text-sm text-primary hover:underline rounded focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            כל ההתקדמות שלי ←
          </Link>
        </div>

        {stats && (
          <div className="border-t sm:border-t-0 sm:border-e border-card-border sm:w-px" aria-hidden="true" />
        )}

        {stats && (
          <div className="flex divide-x divide-x-reverse divide-card-border sm:divide-none">
            <StatField
              icon={Flame}
              tone="accent"
              value={String(stats.currentStreak)}
              label="רצף ימים"
              badge={
                stats.freezeCount > 0 ? (
                  <span
                    className="flex items-center gap-0.5 text-xs text-primary"
                    title={`${stats.freezeCount} ${stats.freezeCount === 1 ? "הקפאת רצף זמינה" : "הקפאות רצף זמינות"}. שומרת על הרצף אם מפספסים יום אחד`}
                  >
                    {/* The title is a mouse-only tooltip; phones and screen readers get the words. */}
                    <Snowflake size={12} aria-hidden="true" />
                    <span aria-hidden="true">{stats.freezeCount}</span>
                    <span className="sr-only">
                      {stats.freezeCount === 1 ? "הקפאת רצף אחת זמינה" : `${stats.freezeCount} הקפאות רצף זמינות`}. שומרת על הרצף אם מפספסים יום אחד
                    </span>
                  </span>
                ) : null
              }
            />
            <StatField icon={Star} tone="primary" value={String(stats.totalXp)} label={`XP · שלב ${stats.level}`} />
            {hearts && (
              <StatField icon={Heart} tone="danger" value={`${hearts.current}/${hearts.max}`} label="לבבות" />
            )}
          </div>
        )}
      </div>

      {/* The lead: where the learner is in the course and the next thing
          to do there — or, before the placement test, the one thing to do
          first. */}
      {plan?.overall ? (
        course ? (
          <CourseLead course={course} level={plan.overall} />
        ) : (
          <div className="mt-6 h-64 rounded-lg bg-background-2 animate-pulse" aria-hidden="true" />
        )
      ) : (
        placementDone === false && (
          <div className="mt-6">
            <Link
              href="/placement"
              className="game-press group relative flex flex-col sm:flex-row sm:items-center gap-5 overflow-hidden rounded-lg bg-primary text-primary-ink p-6 sm:p-8 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              <span className="inline-flex w-14 h-14 shrink-0 items-center justify-center rounded-lg bg-primary-ink/15">
                <Target size={28} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-2xl font-black tracking-tight">מתחילים במבחן רמה</h2>
                <p className="mt-1 max-w-lg text-primary-ink/90 leading-relaxed">
                  בערך 10 דקות. בסופו תקבלו את הרמה שלכם בכל מיומנות, ותוכנית יומית שבנויה בדיוק לרמה הזו.
                </p>
              </div>
              <span className="sm:ms-auto shrink-0 inline-flex items-center gap-2 min-h-12 px-5 rounded-lg bg-background text-foreground font-bold">
                להתחיל את המבחן <ChevronLeft size={17} aria-hidden="true" />
              </span>
            </Link>
          </div>
        )
      )}

      {/* Under the lead, as its complement: a short review, never a
          competing next step. Not before the first practice: there is
          nothing to review yet. */}
      {!firstSteps && <TeacherSuggestionCard leadHref={plan?.overall && course ? courseNextHref(course) : null} />}

      {/* Mistakes from a trial lesson on this device, carried in once. */}
      {plan?.overall && <TrialCarryover />}

      {/* After placement, when there is a course to come back to. */}
      {plan?.overall && !firstSteps && <ReminderOptIn />}

      {stats !== null && <SubscriptionBanner subscription={subscription} />}

      {!firstSteps && practiceNow}
      {allAreas}
    </div>
  );
}

function StatField({
  icon: Icon,
  tone,
  value,
  label,
  badge,
}: {
  icon: LucideIcon;
  tone: "accent" | "primary" | "danger";
  value: string;
  label: string;
  badge?: ReactNode;
}) {
  const toneClass =
    tone === "accent" ? "text-accent-hover" : tone === "primary" ? "text-primary" : "text-danger";

  return (
    <div className="px-5 py-4 sm:py-6 flex flex-col items-center justify-center text-center min-w-[92px]">
      <span className={`flex items-center gap-1 font-extrabold text-lg ${toneClass}`}>
        <Icon size={15} className="fill-current" />
        {value}
      </span>
      {badge}
      <span className="mt-0.5 text-xs text-muted">{label}</span>
    </div>
  );
}
