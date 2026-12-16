import type { Metadata } from "next";
import { jsonLdHtml } from "@/lib/site/breadcrumbs";
import { collectionPageJsonLd } from "@/lib/site/structuredData";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import HubHeader from "@/components/HubHeader";
import PracticeLink from "@/components/PracticeLink";
import { pageOpenGraph } from "@/lib/og/meta";
import { CEFR_NAME_HE } from "@/lib/content/levelOrder";
import { listPublicGrammar } from "@/lib/content/publicGrammar";
import type { CefrLevel } from "@/types/database";
import MixedText from "@/components/MixedText";

// Every grammar lesson the app teaches, public and grouped by level, so
// people searching "present perfect הסבר" land on a real explanation.

export const revalidate = 3600;

const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const DESCRIPTION =
  "הסברים בעברית לכל נושאי הדקדוק באנגלית, מ-A1 עד C2: מבנה, דוגמאות, טבלאות השוואה והטעויות הנפוצות של דוברי עברית. פתוח לקריאה בחינם.";

export const metadata: Metadata = {
  title: "דקדוק באנגלית: הסברים בעברית לפי רמה | Saylo",
  description: DESCRIPTION,
  alternates: { canonical: "/english-grammar" },
  openGraph: pageOpenGraph("דקדוק באנגלית: הסברים בעברית לפי רמה", DESCRIPTION, "/english-grammar"),
};

export default async function EnglishGrammarIndex() {
  const topics = await listPublicGrammar();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(
            collectionPageJsonLd({
              name: "דקדוק באנגלית: הסברים בעברית לפי רמה",
              description: DESCRIPTION,
              path: "/english-grammar",
              items: topics.map((t) => ({ name: t.name_he, path: `/english-grammar/${t.slug}` })),
              trail: [
                { name: "Saylo", path: "/" },
                { name: "דקדוק באנגלית", path: "/english-grammar" },
              ],
            }),
          ),
        }}
      />
      <HubHeader title="דקדוק באנגלית, בעברית">
        <p className="mt-3 max-w-2xl text-lg text-muted leading-relaxed">
          {topics.length} נושאים, מהבסיס ועד הרמה הגבוהה. כל הסבר כולל מבנה, דוגמאות, ואת הטעויות שדוברי עברית עושים
          הכי הרבה.
        </p>
      </HubHeader>

      <div className="max-w-4xl mx-auto px-4 pb-16">
        <div className="mt-10 space-y-10">
          {LEVELS.map((level) => {
            const list = topics.filter((t) => t.cefr_level === level);
            if (list.length === 0) return null;
            return (
              <section key={level} aria-labelledby={`level-${level}`}>
                <h2 id={`level-${level}`} className="reveal-wipe flex items-baseline gap-3">
                  <span className="chyron text-3xl text-primary" dir="ltr">
                    {level}
                  </span>
                  <span className="text-lg font-black">{CEFR_NAME_HE[level]}</span>
                </h2>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {list.map((t, n) => (
                    <li key={t.slug} className="reveal-item" style={{ "--col": n % 2 } as CSSProperties}>
                      <Link
                        href={`/english-grammar/${t.slug}`}
                        className="lit-plate lit-hover flex items-center justify-between gap-3 rounded-lg border border-card-border px-4 py-3 hover:border-primary/50"
                      >
                        <span className="min-w-0">
                          <span className="block font-bold"><MixedText>{t.name_he}</MixedText></span>
                          <span dir="ltr" lang="en" className="block text-right text-sm text-muted font-content">
                            {t.name_en}
                          </span>
                        </span>
                        <ChevronLeft size={16} aria-hidden="true" className="shrink-0 text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <section className="mt-14 rounded-lg bg-primary px-6 py-7 text-primary-ink">
          <h2 className="text-2xl font-black">לא בטוחים מאיפה להתחיל?</h2>
          <p className="mt-1 text-primary-ink/90">מבחן רמה של כ-10 דקות, ואחריו תוכנית יומית עם הנושאים שמתאימים לרמה שלכם.</p>
          <PracticeLink signedInHref="/grammar" signedInLabel="לנושאי הדקדוק באפליקציה" className="game-press mt-4 inline-flex min-h-12 items-center px-6 rounded-lg bg-background text-foreground font-bold">
            למבחן הרמה, חינם
          </PracticeLink>
        </section>
      </div>
      <SiteFooter />
    </>
  );
}
