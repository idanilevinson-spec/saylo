import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/adminClient";
import { normalizeClassCode } from "@/lib/classes/classCode";
import RememberClassCode from "@/components/classes/RememberClassCode";
import { TRIAL_DAYS } from "@/lib/subscriptions/plans";

export const metadata: Metadata = {
  title: "הצטרפות לכיתה | Saylo",
  // A link a teacher hands out, not a page to find in search.
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function JoinClassPage({ params }: PageProps) {
  const code = normalizeClassCode((await params).code);
  if (!code) notFound();
  const { data: group } = await supabaseAdmin.from("class_groups").select("name").eq("join_code", code).maybeSingle();
  if (!group) notFound();

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <RememberClassCode code={code} />
      <p className="text-sm font-bold text-primary">הזמנה מהמורה</p>
      <h1 className="mt-1 text-3xl font-black tracking-tight">מצטרפים לכיתה {group.name}</h1>
      <p className="mt-3 text-lg text-muted leading-relaxed">
        Saylo הוא תרגול אנגלית לפי הרמה שלכם: מבחן רמה קצר, ואחריו יחידות, משחקים ומורה AI. אחרי ההרשמה תצטרפו לכיתה
        אוטומטית.
      </p>

      <div className="mt-6 rounded-lg border border-card-border bg-card p-5">
        <h2 className="font-bold">מה המורה רואה</h2>
        <p className="mt-1.5 text-sm leading-relaxed">
          רק סיכום של הכיתה כולה: כמה הצטרפו וכמה תרגלו השבוע. המורה לא רואה שמות, תשובות או ציונים של אף אחד.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <Link
          href="/signup"
          className="rounded-lg bg-primary px-4 py-3 text-center font-bold text-primary-ink hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          הרשמה והצטרפות לכיתה
        </Link>
        <Link
          href="/login?next=%2Fdashboard"
          className="rounded-lg border border-card-border px-4 py-3 text-center font-bold hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          כבר יש לי חשבון: התחברות
        </Link>
      </div>
      <p className="mt-4 text-xs text-muted leading-relaxed">
        {TRIAL_DAYS} ימי ניסיון בלי כרטיס אשראי. מתחת לגיל 18, חלק מהאפשרויות (כמו דיבור בקול) דורשות אישור של הורה.
      </p>
    </div>
  );
}
