import type { Metadata } from "next";
import { jsonLdHtml } from "@/lib/site/breadcrumbs";
import { webPageJsonLd } from "@/lib/site/structuredData";
import { pageOpenGraph } from "@/lib/og/meta";
import Link from "next/link";
import { BookOpen, PenLine, BookOpenText, Headphones, NotebookPen, type LucideIcon } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import HubHeader from "@/components/HubHeader";
import QuickLevelCheck from "@/components/levelCheck/QuickLevelCheck";
import { getCanDoStatement } from "@/lib/content/canDoStatements";
import { CEFR_NAME_HE } from "@/lib/content/levelOrder";
import { getLevelCatalog } from "@/lib/content/levelCatalog";
import type { CefrLevel } from "@/types/database";

// Public page for "מבחן רמה באנגלית" searches and for "what's your level?"
// posts: a quick check right on the page with no sign-up, then what the full
// test adds, what each level means, and what opens up after it. The
// per-level content counts come from the database (cached), the can-do lines
// from the same statements the app shows learners.

const DESCRIPTION =
  "מבחן רמה קצר באנגלית, בחינם ובלי הרשמה: עד 12 שאלות, ובסופן הרמה המשוערת שלכם מ-A1 עד C2. באפליקציה מחכה מבחן מלא, גם בקריאה ובהאזנה.";

export const metadata: Metadata = {
  title: "מבחן רמה באנגלית, חינם ובלי הרשמה | Saylo",
  description: DESCRIPTION,
  alternates: { canonical: "/english-level-test" },
  openGraph: pageOpenGraph("מבחן רמה באנגלית, חינם ובלי הרשמה", DESCRIPTION, "/english-level-test"),
};

const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const PARTS: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: BookOpen, title: "אוצר מילים", body: "מילים מכל רמה, מהבסיסיות ועד המתקדמות." },
  { icon: PenLine, title: "דקדוק", body: "מבנים מהבסיסיים ועד המתקדמים." },
  { icon: BookOpenText, title: "קריאה", body: "קטעים קצרים עם שאלות הבנה." },
  { icon: Headphones, title: "האזנה", body: "משפטים ושיחות קצרות, עם אפשרות להאט." },
  { icon: NotebookPen, title: "כתיבה", body: "קטע קצר בסוף, לא חובה." },
];

export default async function EnglishLevelTestPage() {
  const catalog = await getLevelCatalog();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(
            webPageJsonLd({
              name: "מבחן רמה באנגלית, חינם ובלי הרשמה",
              description: DESCRIPTION,
              path: "/english-level-test",
              trail: [
                { name: "Saylo", path: "/" },
                { name: "מבחן רמה באנגלית", path: "/english-level-test" },
              ],
            }),
          ),
        }}
      />
      <HubHeader title="מבחן רמה באנגלית: מה הרמה שלכם?" compact>
        <p className="mt-3 max-w-2xl text-lg text-muted leading-relaxed">
          בלי הרשמה. עד 12 שאלות שמתאימות את עצמן לתשובות שלכם, והרמה מופיעה מיד בסוף.
        </p>
      </HubHeader>

      <div className="max-w-4xl mx-auto px-4 pb-16">
        {/* Close under the header on a phone, so all four answers are on the
            first screen. */}
        <div className="mt-2 max-w-2xl sm:mt-6">
          <QuickLevelCheck />
        </div>

        <section aria-labelledby="parts" className="mt-14">
          <h2 id="parts" className="text-2xl sm:text-3xl font-black tracking-tight">
            המבחן המלא, באפליקציה
          </h2>
          <p className="mt-2 max-w-2xl text-muted leading-relaxed">
            כ-10 דקות. בסופו רמה לכל מיומנות בנפרד, כי קריאה והאזנה לא תמיד באותה רמה, ותוכנית תרגול יומית שבנויה על
            התוצאה. אפשר לעצור באמצע ולהמשיך אחר כך.
          </p>
          <ul className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-px overflow-hidden rounded-lg border border-card-border bg-card-border">
            {/* Five parts in two columns on a phone: the last one spans the
                row instead of leaving an empty grey cell beside it. */}
            {PARTS.map((p) => (
              <li key={p.title} className="bg-card p-4 max-sm:odd:last:col-span-2">
                <p.icon size={18} aria-hidden="true" className="text-primary" />
                <p className="mt-2 font-bold">{p.title}</p>
                <p className="mt-1 text-sm text-muted leading-snug">{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="levels" className="mt-14">
          <h2 id="levels" className="text-2xl sm:text-3xl font-black tracking-tight">
            שש הרמות, ומה עושים בכל אחת
          </h2>
          <p className="mt-2 text-muted">המספרים הם התוכן שמחכה בכל רמה באתר כרגע.</p>
          <ol className="mt-5 space-y-3">
            {LEVELS.map((l) => {
              const c = catalog[l];
              return (
                <li key={l} className="lit-plate grid grid-cols-1 gap-3 rounded-lg border border-card-border bg-card p-4 sm:grid-cols-[7rem_1fr_auto] sm:items-center">
                  <p className="flex items-baseline gap-2">
                    <Link href={`/english-level/${l.toLowerCase()}`} className="chyron text-4xl leading-none text-primary hover:underline" dir="ltr">
                      {l}
                    </Link>
                    <span className="font-bold">{CEFR_NAME_HE[l]}</span>
                  </p>
                  <p className="text-sm text-muted leading-relaxed">{getCanDoStatement("speaking", l)}</p>
                  <p className="text-xs text-muted tabular-nums sm:text-end">
                    {c.words} מילים · {c.reading} טקסטים · {c.listening} קטעי האזנה · {c.scenarios} תרחישי שיחה
                  </p>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-xs text-muted">הרמה ב-Saylo היא הערכה פנימית לפי סולם CEFR, לא תעודה רשמית.</p>
        </section>

        <section className="mt-14 rounded-lg bg-primary px-6 py-7 text-primary-ink">
          <h2 className="text-2xl font-black">ומה אחרי המבחן?</h2>
          <p className="mt-1 max-w-xl text-primary-ink/90 leading-relaxed">
            דף הבית נפתח על הרמה שלכם: תרגיל דקדוק, נושא מילים, טקסט, קטע האזנה, שיחה עם המורה וכתיבה, כל אחד ברמה שלכם
            במיומנות שלו.
          </p>
          <Link href="/signup" className="game-press mt-4 inline-flex min-h-12 items-center px-6 rounded-lg bg-background text-foreground font-bold">
            להרשמה חינם
          </Link>
        </section>
      </div>
      <SiteFooter />
    </>
  );
}
