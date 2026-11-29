import type { Metadata } from "next";
import { jsonLdHtml } from "@/lib/site/breadcrumbs";
import { webPageJsonLd } from "@/lib/site/structuredData";
import PricingCards from "@/components/PricingCards";
import SiteFooter from "@/components/SiteFooter";
import HubHeader from "@/components/HubHeader";
import { pageOpenGraph } from "@/lib/og/meta";
import { PRICING_PLANS, TRIAL_DAYS, monthlyEquivalent } from "@/lib/subscriptions/plans";
import { TRIAL_TEACHER_CONVERSATIONS } from "@/lib/subscriptions/teacherTrial";

const ANNUAL = PRICING_PLANS.find((p) => p.months === 12)!;
// Built from the plans themselves, so the search snippet can't drift
// from the prices on the page.
const DESCRIPTION = `מנוי ל-Saylo מ-₪${PRICING_PLANS[0].totalPrice} לחודש, או ₪${ANNUAL.totalPrice} לשנה (כ-₪${monthlyEquivalent(ANNUAL)} לחודש). ${TRIAL_DAYS} ימי ניסיון בחינם, בלי כרטיס אשראי, ואפשר לבטל את החידוש בכל עת.`;

export const metadata: Metadata = {
  title: "מסלולים ומחירים | Saylo",
  description: DESCRIPTION,
  alternates: { canonical: "/pricing" },
  openGraph: pageOpenGraph("מסלולים ומחירים", DESCRIPTION, "/pricing"),
};

export default function PricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml(
            webPageJsonLd({
              name: "מסלולים ומחירים",
              description: DESCRIPTION,
              path: "/pricing",
              trail: [
                { name: "Saylo", path: "/" },
                { name: "מסלולים ומחירים", path: "/pricing" },
              ],
            }),
          ),
        }}
      />
      <HubHeader title="מסלולים ומחירים" center>
        <p className="mt-4 text-muted text-lg max-w-xl mx-auto">
          {/* Must match what the routes allow (teacherTrial.ts): the trial
              includes a few teacher conversations, unlimited is paid. */}
          {TRIAL_DAYS} ימים ראשונים על הבית, בלי כרטיס אשראי, כולל {TRIAL_TEACHER_CONVERSATIONS} שיחות ניסיון עם
          מורה ה-AI. שיחה בלי הגבלה זמינה במנוי בתשלום.
        </p>
      </HubHeader>
      <PricingCards />
      <SiteFooter />
    </>
  );
}
