import type { Metadata } from "next";
import UpgradeScreen from "@/components/UpgradeScreen";

export const metadata: Metadata = {
  title: "המשך התרגול במנוי | Saylo",
  robots: { index: false, follow: false },
};

// The payment screen a learner lands on once their trial is over (the
// proxy sends every practice page here, see lib/access/appAccess.ts).
export default function UpgradePage() {
  return <UpgradeScreen />;
}
