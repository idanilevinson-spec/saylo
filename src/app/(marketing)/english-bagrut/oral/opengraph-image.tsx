import { shareCard, OG_SIZE } from "@/lib/og/card";

export const alt = "בגרות בעל פה באנגלית: שעון דיבור וכללי הניקוד";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({
    title: "בגרות בעל פה באנגלית",
    subtitle: "עונים בקול ובודקים כמה נקודות יורדות על תשובה קצרה. חינם, בלי הרשמה",
    badge: "0:20",
  });
}
