import { shareCard, OG_SIZE } from "@/lib/og/card";

export const alt = "שיעור ניסיון באנגלית בחינם, בלי הרשמה";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({
    title: "שיעור ניסיון באנגלית",
    subtitle: "כ-3 דקות, שש שאלות מהיחידה הראשונה ברמה שתבחרו. בלי חשבון ובלי כרטיס אשראי",
  });
}
