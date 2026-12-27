import { shareCard, OG_SIZE } from "@/lib/og/card";

export const alt = "מבחן רמה באנגלית";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({
    title: "מבחן רמה באנגלית",
    subtitle: "עד 12 שאלות, בלי הרשמה, והרמה שלכם מ-A1 עד C2 מופיעה מיד בסוף",
  });
}
