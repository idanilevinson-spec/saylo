import type { Metadata } from "next";
import ResetPasswordConfirmForm from "@/components/ResetPasswordConfirmForm";

export const metadata: Metadata = {
  title: "בחירת סיסמה חדשה | Saylo",
  // A private step, not a page to find in search.
  robots: { index: false, follow: false },
};

export default function ResetPasswordConfirmPage() {
  return <ResetPasswordConfirmForm />;
}
