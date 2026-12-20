import type { Metadata } from "next";
import ParentalConsentScreen from "@/components/ParentalConsentScreen";

export const metadata: Metadata = {
  title: "אישור הורה | Saylo",
  robots: { index: false, follow: false },
};

// Where a learner under 18 waits until a parent or guardian approves (the
// proxy sends every other app page here, see lib/access/appAccess.ts).
export default function ParentalConsentPage() {
  return <ParentalConsentScreen />;
}
