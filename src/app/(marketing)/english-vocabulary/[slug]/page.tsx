import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Target } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import PracticeLink from "@/components/PracticeLink";
import WordCard from "@/components/content/WordCard";
import { pageOpenGraph } from "@/lib/og/meta";
import { jsonLdHtml } from "@/lib/site/breadcrumbs";
import { learningResourceJsonLd } from "@/lib/site/structuredData";
import { CEFR_NAME_HE } from "@/lib/content/levelOrder";
import { getPublicVocabulary, listPublicVocabulary } from "@/lib/content/publicVocabulary";

// One public page per vocabulary topic: every word with its translation,
// a listen button, example and definition, and the way into practicing them.

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await listPublicVocabulary()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const topic = await getPublicVocabulary((await params).slug);
  if (!topic) return {};
  const title = `${topic.name_he} באנגלית: ${topic.wordCount} מילים עם תרגום והגייה`;
  const sample = topic.words
    .slice(0, 4)
    .map((w) => w.headword)
    .join(", ");
  // The fullest line that still fits the roughly 160 characters search
  // results show.
  const lead = `אוצר מילים באנגלית בנושא ${topic.name_he} (רמה ${topic.cefr_level})`;
  const description =
    [
      `${lead}: ${topic.wordCount} מילים, בהן ${sample} ועוד, כל מילה עם תרגום, הגייה, משפט לדוגמה והגדרה באנגלית.`,
      `${lead}: ${topic.wordCount} מילים, בהן ${sample} ועוד, כל מילה עם תרגום, הגייה ומשפט לדוגמה.`,
    ].find((d) => d.length <= 160) ?? `${lead}: ${sample} ועוד, כל מילה עם תרגום, הגייה ומשפט לדוגמה.`;
  const path = `/english-vocabulary/${topic.slug}`;
  return {
    title: `${title} | Saylo`,
    description,
    alternates: { canonical: path },
    openGraph: pageOpenGraph(title, description, path),
  };
}

export default async function EnglishVocabularyTopic({ params }: { params: Promise<{ slug: string }> }) {
  const topic = await getPublicVocabulary((await params).slug);
  if (!topic) notFound();
  const all = await listPublicVocabulary();
  const sameLevel = all.filter((t) => t.cefr_level === topic.cefr_level && t.slug !== topic.slug).slice(0, 8);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(
            learningResourceJsonLd({
              name: `${topic.name_he} באנגלית: ${topic.wordCount} מילים עם תרגום והגייה`,
              description: `אוצר מילים באנגלית בנושא ${topic.name_he} (רמה ${topic.cefr_level}), כל מילה עם תרגום, הגייה ומשפט לדוגמה.`,
              path: `/english-vocabulary/${topic.slug}`,
              level: topic.cefr_level,
              resourceType: "Vocabulary list",
              teaches: `English vocabulary: ${topic.name_en}`,
              trail: [
                { name: "Saylo", path: "/" },
                { name: "אוצר מילים באנגלית", path: "/english-vocabulary" },
                { name: topic.name_he, path: `/english-vocabulary/${topic.slug}` },
              ],
            }),
          ),
        }}
      />
      <div className="max-w-5xl mx-auto px-4 pt-10 pb-16">
        <Link href="/english-vocabulary" className="-my-2.5 inline-flex items-center gap-1 py-2.5 text-sm font-bold text-primary hover:underline">
          <ChevronRight size={15} aria-hidden="true" /> כל הנושאים
        </Link>

        <header className="mt-4">
          <p className="flex items-center gap-2 text-sm text-muted">
            <Link
              href={`/english-level/${topic.cefr_level.toLowerCase()}`}
              className="chyron inline-flex min-h-7 items-center rounded-md bg-background-2 px-2 text-sm text-primary hover:underline"
              dir="ltr"
            >
              {topic.cefr_level}
            </Link>
            <span>
              {CEFR_NAME_HE[topic.cefr_level]} · {topic.wordCount} מילים
            </span>
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight">{topic.name_he} באנגלית</h1>
          <p dir="ltr" lang="en" className="mt-0.5 text-right text-lg text-muted font-content">
            {topic.name_en}
          </p>
        </header>

        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {topic.words.map((w) => (
            <li key={w.id}>
              <WordCard item={w} withRecorder={false} />
            </li>
          ))}
        </ul>

        <section className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg bg-primary px-6 py-5 text-primary-ink">
          <div>
            <h2 className="text-lg font-black">לתרגל את המילים האלה</h2>
            <p className="text-sm text-primary-ink/90">
              באפליקציה: תרגיל לכל מילה, חזרה במרווחים כדי שהמילים יישארו, ובדיקת הגייה של המשפטים.
            </p>
          </div>
          <PracticeLink signedInHref={`/vocabulary/${topic.slug}`} signedInLabel={<><Target size={17} aria-hidden="true" /> לתרגל באפליקציה</>}
            className="game-press inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-lg bg-background text-foreground font-bold"
          >
            <Target size={17} aria-hidden="true" /> להתחיל בחינם
          </PracticeLink>
        </section>

        {sameLevel.length > 0 && (
          <nav aria-label="עוד נושאים ברמה" className="mt-10">
            <h2 className="text-lg font-black">עוד נושאים ברמה {topic.cefr_level}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {sameLevel.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/english-vocabulary/${t.slug}`}
                    className="inline-flex rounded-lg border border-card-border bg-card px-3 py-2 text-sm font-bold hover:border-primary/50"
                  >
                    {t.name_he}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <SiteFooter />
    </>
  );
}
