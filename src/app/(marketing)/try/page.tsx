import type { Metadata } from "next";
import { jsonLdHtml } from "@/lib/site/breadcrumbs";
import { webPageJsonLd } from "@/lib/site/structuredData";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import HubHeader from "@/components/HubHeader";
import TrialLesson from "@/components/TrialLesson";
import FirstMinute from "@/components/FirstMinute";
import { pageOpenGraph } from "@/lib/og/meta";
import { getTrialLesson, TRIAL_TRACKS } from "@/lib/content/trialLesson";

const DESCRIPTION =
  "שיעור אנגלית קצר בחינם, בלי הרשמה: אומרים משפט אחד באנגלית והמורה מתקן אותו במקום, ואחריו שש שאלות אוצר מילים ודקדוק ברמה שתבחרו.";

export const metadata: Metadata = {
  title: "שיעור ניסיון באנגלית בחינם, בלי הרשמה | Saylo",
  description: DESCRIPTION,
  alternates: { canonical: "/try" },
  openGraph: pageOpenGraph("שיעור ניסיון באנגלית בחינם", DESCRIPTION, "/try"),
};

interface PageProps {
  searchParams: Promise<{ level?: string }>;
}

// A few minutes of the real thing before the signup form. First the part
// no worksheet has: say one sentence and the teacher answers it
// (FirstMinute). Then, for whoever wants more, six questions from the first
// unit at a level of their choice.
export default async function TryPage({ searchParams }: PageProps) {
  const requested = (await searchParams).level;
  const track = TRIAL_TRACKS.find((t) => t.key === requested) ?? TRIAL_TRACKS[1];
  const lesson = await getTrialLesson(track.level);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(
            webPageJsonLd({
              name: "שיעור ניסיון באנגלית בחינם, בלי הרשמה",
              description: DESCRIPTION,
              path: "/try",
              trail: [
                { name: "Saylo", path: "/" },
                { name: "שיעור ניסיון", path: "/try" },
              ],
            }),
          ),
        }}
      />
      <HubHeader title="שיעור ניסיון, בלי הרשמה">
        <p className="mt-3 max-w-2xl text-lg text-muted leading-relaxed">
          מתחילים במשפט אחד. כתבו אותו באנגלית, איך שיוצא, והמורה יגיד לכם מה לתקן ולמה. בלי חשבון ובלי כרטיס אשראי.
        </p>
      </HubHeader>

      <div className="max-w-2xl mx-auto px-4 pb-16">
        <div className="mt-8">
          <FirstMinute />
        </div>

        <h2 id="trial-lesson" className="mt-14 scroll-mt-6 text-2xl font-black tracking-tight">
          רוצים עוד? שש שאלות קצרות
        </h2>
        <p className="mt-2 text-muted leading-relaxed">
          מהיחידה הראשונה במסלול, ברמה שתבחרו, עם בדיקה מיידית אחרי כל תשובה.
        </p>
        <nav aria-label="בחירת רמה" className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-muted">הרמה:</span>
          {TRIAL_TRACKS.map((t) => {
            const active = t.key === track.key;
            return (
              <Link
                key={t.key}
                href={`/try?level=${t.key}`}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={`game-press inline-flex min-h-10 items-center gap-2 rounded-lg border px-3.5 text-sm font-bold transition-colors ${
                  active ? "border-primary bg-primary text-primary-ink" : "border-card-border bg-card hover:border-primary/50"
                }`}
              >
                {t.labelHe}
                <span className="font-content text-xs opacity-80" dir="ltr">
                  {t.level}
                </span>
              </Link>
            );
          })}
        </nav>

        {lesson ? (
          <>
            <p className="mt-6 text-sm text-muted">
              בסוף היחידה &quot;{lesson.unitTitleHe}&quot; תוכלו {lesson.goalHe}.
            </p>
            <div className="mt-4">
              <TrialLesson key={track.key} lesson={lesson} />
            </div>
          </>
        ) : (
          <p className="mt-8 rounded-lg border border-card-border bg-card px-4 py-3">
            השיעור לא זמין כרגע.{" "}
            <Link href="/english-level-test" className="font-bold text-primary hover:underline">
              למבחן הרמה
            </Link>
          </p>
        )}
      </div>
      <SiteFooter />
    </>
  );
}
