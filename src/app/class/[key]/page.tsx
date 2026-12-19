import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/adminClient";
import { fetchAll } from "@/lib/supabase/fetchAll";
import { normalizeTeacherKey, summarizeClassActivity } from "@/lib/classes/classCode";

export const metadata: Metadata = {
  title: "הכיתה שלי | Saylo",
  // A private link for one teacher.
  robots: { index: false, follow: false },
};

// Fresh numbers on every visit.
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ key: string }>;
}

const SITE = "https://www.saylolearn.com";

export default async function TeacherClassPage({ params }: PageProps) {
  const key = normalizeTeacherKey((await params).key);
  if (!key) notFound();
  const { data: group } = await supabaseAdmin
    .from("class_groups")
    .select("id, name, join_code")
    .eq("teacher_key", key)
    .maybeSingle();
  if (!group) notFound();

  const { data: members } = await supabaseAdmin.from("class_members").select("profile_id").eq("class_id", group.id);
  const memberIds = (members ?? []).map((m) => m.profile_id as string);
  // Paged: a single request stops at 1000 rows without saying so, and an
  // active class passes that quickly.
  const { data: events } = memberIds.length
    ? await fetchAll<{ profile_id: string; created_at: string }>((from, to) =>
        supabaseAdmin
          .from("xp_events")
          .select("profile_id, created_at")
          .in("profile_id", memberIds)
          .order("id")
          .range(from, to)
      )
    : { data: [] };
  const s = summarizeClassActivity(memberIds, events ?? [], new Date());

  const joinUrl = `${SITE}/join/${group.join_code}`;
  const tiles: [string, number][] = [
    ["הצטרפו לכיתה", s.joined],
    ["תרגלו לפחות פעם אחת", s.practisedEver],
    ["תרגלו ב-7 הימים האחרונים", s.practisedThisWeek],
    ["פעילויות ב-7 הימים האחרונים", s.sessionsThisWeek],
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <p className="text-sm font-bold text-primary">עמוד המורה</p>
      <h1 className="mt-1 text-3xl font-black tracking-tight">{group.name}</h1>
      <p className="mt-2 text-muted leading-relaxed">
        כאן רואים רק סיכום של הכיתה כולה. שמות, תשובות וציונים של תלמידים לא מוצגים כאן.
      </p>

      <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="rounded-lg border border-card-border bg-card p-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-4xl font-black tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10 rounded-lg border border-card-border bg-card p-5" aria-labelledby="join-link">
        <h2 id="join-link" className="font-bold">
          הקישור לתלמידים
        </h2>
        <p className="mt-1.5 text-sm text-muted leading-relaxed">
          שלחו אותו לכיתה או הציגו אותו על הלוח. מי שנרשם דרכו מצטרף לכיתה אוטומטית.
        </p>
        <p dir="ltr" lang="en" className="mt-3 break-all text-left text-lg font-bold">
          {joinUrl}
        </p>
        <p className="mt-2 text-sm">
          קוד הכיתה:{" "}
          <span dir="ltr" lang="en" className="font-bold tracking-widest">
            {group.join_code}
          </span>
        </p>
      </section>

      <p className="mt-6 text-xs text-muted leading-relaxed">
        שמרו את הקישור לעמוד הזה לעצמכם: כל מי שמחזיק בו רואה את הסיכום של הכיתה.
      </p>
    </div>
  );
}
