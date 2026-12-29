import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import HubHeader from "@/components/HubHeader";
import BagrutCredit from "@/components/BagrutCredit";
import OralClock from "@/components/bagrut/oral/OralClock";
import { pageOpenGraph } from "@/lib/og/meta";
import { breadcrumbJsonLd, jsonLdHtml } from "@/lib/site/breadcrumbs";
import { CRITERIA, CRITERIA_WEIGHTS, MIN_ANSWER_SECONDS, ORAL_EXAM_MINUTES, PART_POINTS, partName } from "@/lib/bagrut/oralRules";

const PATH = "/english-bagrut/oral";
const TITLE = "בגרות בעל פה באנגלית (COBE): שעון דיבור וכללי הניקוד";
const DESCRIPTION =
  "בודקים בחינם ובלי הרשמה כמה נקודות יורדות על תשובה קצרה בבגרות בעל פה באנגלית, 4 ו-5 יח״ל, וקוראים את כללי הניקוד והמועדים של 2027.";

export const metadata: Metadata = {
  title: `${TITLE} | Saylo`,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: pageOpenGraph(TITLE, DESCRIPTION, PATH),
};

// Where the videos about the oral Bagrut lead (saylolearn.com/oral). The
// first thing on a phone is something to do, before any sign-up.
//
// Every rule here was read in the Ministry's "Table of Specifications, Rubrics
// and Guidelines for 4 and 5 Point COBE, Winter - Summer 2027" (updated
// 15.9.2026, read 28.12.2026). Check it again each exam season.
const RULES: [string, string][] = [
  [`פחות מ-${MIN_ANSWER_SECONDS} שניות`, "0 על החלק, בכל אחד מהחלקים."],
  ["הפרויקט: פחות מדקה", "בין 40 ל-59 שניות יורדים 20% מהציון של החלק. בין 20 ל-39 שניות יורדים 50%."],
  ["עניתם רק על שאלה אחת מהשתיים", "יורדת חצי מהציון על פיתוח הנושא באותה תשובה."],
  ["הקראה מדף", "אסורה, ומובילה לחשד להעתקה."],
  ["מחיקת הקלטה", "מוחקת את כל התשובה, גם אם יש בה שני קטעים. מתחילים מחדש והזמן ממשיך לרוץ."],
  [`${partName("C")} בלי אף הקלטה`, "לא מקבלים ציון על הבחינה כולה. חייבים לענות לפחות על אחת משתי השאלות על הסרטון."],
];

const DATES = ["יום חמישי, 25.2.2027", "ימים שני עד רביעי, 1 עד 3.3.2027", "יום שני, 8.3.2027", "מועד ב׳: יום שלישי, 6.7.2027"];

export default function OralBagrutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(
            breadcrumbJsonLd([
              { name: "Saylo", path: "/" },
              { name: "בגרות באנגלית", path: "/english-bagrut" },
              { name: "בגרות בעל פה", path: PATH },
            ]),
          ),
        }}
      />
      <HubHeader title="בגרות בעל פה באנגלית" compact>
        <p className="mt-2 max-w-2xl text-lg text-muted leading-relaxed">
          ענו בקול ובדקו כמה נקודות יורדות על האורך. חינם, בלי הרשמה.
        </p>
      </HubHeader>

      <div className="mx-auto max-w-2xl px-4 pb-16">
        <div className="mt-2 sm:mt-8">
          <OralClock />
        </div>

        <section aria-labelledby="rules" className="mt-12">
          <h2 id="rules" className="text-2xl font-black tracking-tight">
            איפה הולכות נקודות לאיבוד
          </h2>
          <dl className="mt-4 divide-y divide-card-border rounded-lg border border-card-border bg-card">
            {RULES.map(([term, body]) => (
              <div key={term} className="px-5 py-4">
                <dt className="font-bold">{term}</dt>
                <dd className="mt-0.5 text-muted leading-relaxed">{body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="grading" className="mt-10">
          <h2 id="grading" className="text-2xl font-black tracking-tight">
            ממה מורכב הציון
          </h2>
          <p className="mt-2 text-muted leading-relaxed">
            {ORAL_EXAM_MINUTES} דקות ושלושה חלקים: {partName("A")}, שאלות אישיות ({PART_POINTS.A} נקודות), {partName("B")}, הפרויקט (
            {PART_POINTS.B} נקודות), ו{partName("C")}, שאלות על סרטון ({PART_POINTS.C} נקודות). כל תשובה נבדקת לפי ארבעה סעיפים:
          </p>
          <table className="mt-4 w-full text-start">
            <thead>
              <tr className="text-sm text-muted">
                <th scope="col" className="py-2 text-start font-medium">סעיף</th>
                <th scope="col" className="py-2 text-start font-medium">4 יח״ל</th>
                <th scope="col" className="py-2 text-start font-medium">5 יח״ל</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-card-border border-y border-card-border">
              {CRITERIA.map((c) => (
                <tr key={c.key}>
                  <th scope="row" className="py-3 text-start font-bold">{c.labelHe}</th>
                  <td className="py-3 tabular-nums">{CRITERIA_WEIGHTS[4][c.key]}%</td>
                  <td className="py-3 tabular-nums">{CRITERIA_WEIGHTS[5][c.key]}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="dates" className="mt-10">
          <h2 id="dates" className="text-2xl font-black tracking-tight">
            מועדי קיץ תשפ״ז
          </h2>
          <ul className="mt-3 list-disc space-y-1 ps-5">
            {DATES.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted leading-relaxed">
            הכללים והמועדים לפי מסמך משרד החינוך לשנת 2027, בעדכון מ-15.9.2026. את התאריך שלכם קובע בית הספר, ושם כדאי לוודא
            אותו. השאלות בשעון נכתבו על ידי Saylo ואינן שאלות של משרד החינוך.
          </p>
        </section>

        <p className="mt-10">
          <Link href="/english-bagrut" className="inline-flex min-h-11 items-center gap-1 font-bold text-primary hover:underline">
            <ChevronRight size={16} aria-hidden="true" /> כל שאלוני הבגרות באנגלית
          </Link>
        </p>
        <BagrutCredit className="mt-6" />
      </div>
      <SiteFooter />
    </>
  );
}
