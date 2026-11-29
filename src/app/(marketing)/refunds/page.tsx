import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { BusinessDetails, EmailLink, LegalSection, LegalList } from "@/components/LegalPage";
import { TRIAL_DAYS } from "@/lib/subscriptions/plans";
import { siteOpenGraph } from "@/lib/og/meta";

const DESCRIPTION = "ביטול מנוי ב-Saylo: איך עובד החידוש, ביטול החידוש האוטומטי, ביטול עסקה והחזר בתוך 14 ימים, מנוי שנרכש באפליקציה ורכישה על ידי קטין.";

export const metadata: Metadata = {
  title: "ביטולים והחזרים | Saylo",
  description: DESCRIPTION,
  alternates: { canonical: "/refunds" },
  openGraph: siteOpenGraph("ביטולים והחזרים", DESCRIPTION, "/refunds"),
};

const linkClass = "text-primary hover:underline";

export default function RefundsPage() {
  return (
    <LegalPage title="מדיניות ביטולים והחזרים" path="/refunds">
      <LegalSection title="ניסיון חינם">
        <p>
          {TRIAL_DAYS} ימי הניסיון הם בלי כרטיס אשראי ובלי חיוב. אין מה לבטל: אם לא בחרתם מסלול ושילמתם, לא יחויב
          אצלכם דבר.
        </p>
      </LegalSection>

      <LegalSection title="איך המנוי עובד">
        <p>
          כל מסלול משולם מראש, בתשלום אחד לתקופה שבחרתם (חודש, חודשיים, שלושה חודשים, חצי שנה או שנה), בכרטיס אשראי דרך חברת הסליקה PayPlus. על כל תשלום נשלחת קבלה לאימייל של החשבון.
          בסוף התקופה המנוי מתחדש אוטומטית, לאותה תקופה, עד שתבטלו את החידוש. פרטי המסלולים והמחירים מופיעים בעמוד{" "}
          <Link href="/pricing" className={linkClass}>
            המסלולים
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="ביטול החידוש האוטומטי">
        <p>
          אפשר לבטל את החידוש בכל עת, בלי לפנות אלינו: בעמוד הפרופיל, בכפתור &quot;ביטול המנוי&quot;. הביטול נכנס
          לתוקף בסוף התקופה ששולמה. עד אז ממשיכה הגישה המלאה, ולא יבוצע חיוב נוסף. עד סוף התקופה אפשר גם לבטל את
          הביטול.
        </p>
      </LegalSection>

      <LegalSection title="מנוי שנרכש באפליקציית ה-iOS">
        <p>
          מנוי כזה משולם ל-Apple ולא אלינו, ולכן הביטול וההחזר נעשים מול Apple. את החידוש מבטלים בהגדרות ה-Apple ID
          (הגדרות, השם שלכם, מינויים), לפחות 24 שעות לפני סוף התקופה. בקשת החזר מגישים ל-Apple בכתובת
          reportaproblem.apple.com. אין לנו גישה לתשלום ולכן איננו יכולים להחזיר אותו בעצמנו, אבל אפשר לפנות אלינו
          ונעזור. שאר הסעיפים בעמוד זה מתייחסים לרכישה באתר.
        </p>
      </LegalSection>

      <LegalSection title="ביטול עסקה והחזר כספי בתוך 14 ימים (רכישה באתר)">
        <p>
          לפי חוק הגנת הצרכן, התשמ״א-1981, ותקנות הגנת הצרכן (ביטול עסקה), התשע״א-2010, אפשר לבטל רכישה שנעשתה
          באינטרנט בתוך 14 ימים מיום ביצוע העסקה, או מיום קבלת אישור העסקה בכתב אם הוא התקבל מאוחר יותר.
        </p>
        <p>
          כדי לבטל, כתבו אל <EmailLink /> מכתובת האימייל של החשבון, וציינו את המסלול שרכשתם. אנחנו נחזיר את התשלום
          בתוך 14 ימים מקבלת הודעת הביטול, באותו אמצעי תשלום, בניכוי דמי ביטול בשיעור 5% ממחיר העסקה או 100 ש״ח,
          הנמוך מביניהם, כפי שהחוק מתיר.
        </p>
      </LegalSection>

      <LegalSection title="אחרי 14 ימים">
        <p>
          אחרי 14 הימים לא נחזיר כסף על תקופה ששולמה, אבל אפשר לבטל את החידוש הבא. אנחנו כן נחזיר כסף גם אחרי
          14 ימים במקרים האלה:
        </p>
        <LegalList>
          <li>חיוב כפול או חיוב בסכום שגוי.</li>
          <li>חיוב חידוש שבוצע אחרי שביטלתם את החידוש בזמן.</li>
          <li>תקלה בשירות שמנעה מכם להשתמש בו לתקופה משמעותית ולא טופלה.</li>
          <li>כל מקרה אחר שבו הדין מחייב החזר.</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="רכישה על ידי קטין">
        <p>
          הורה או אפוטרופוס של קטין שרכש מנוי יכול לפנות אלינו באותה כתובת ולבקש לבטל את העסקה, וכל בקשה כזו
          תיבדק לגופה.
        </p>
      </LegalSection>

      <LegalSection title="פרטי העסק ויצירת קשר">
        <BusinessDetails />
      </LegalSection>

      <LegalSection title="איך ההחזר מגיע אליכם">
        <p>
          ההחזר מתבצע לכרטיס שבו שילמתם, דרך PayPlus. הזמן שבו הוא יופיע בחשבון תלוי בחברת האשראי או בבנק. אין באמור
          במדיניות זו כדי לגרוע מזכויותיכם על פי דין.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
