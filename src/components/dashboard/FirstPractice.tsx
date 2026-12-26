"use client";

import Link from "next/link";
import { ChevronLeft, GraduationCap, Target } from "lucide-react";
import { CEFR_NAME_HE } from "@/lib/content/levelOrder";
import type { CourseProgress } from "@/lib/content/courseProgress";
import { firstPracticeOptions } from "@/lib/content/firstPractice";
import { rememberUnit } from "@/components/dashboard/CourseLead";

const row =
  "game-press flex min-h-14 items-center gap-3 rounded-lg bg-background px-3.5 py-2 text-foreground transition-[background-color,transform] duration-150 hover:bg-background-2 focus-visible:outline-2 focus-visible:outline-primary-ink focus-visible:outline-offset-2";

// The home page's lead for someone who has no level-test result and hasn't
// opened a unit: one tap from here to the first question.
export default function FirstPractice({ course }: { course: CourseProgress }) {
  return (
    <section aria-labelledby="first-practice-title" className="mt-6 rounded-lg bg-primary p-5 text-primary-ink sm:p-8">
      <h2 id="first-practice-title" className="text-2xl font-black tracking-tight sm:text-3xl">
        מתחילים בתרגול קצר
      </h2>
      <p className="mt-1 text-primary-ink/90 leading-relaxed">איפה אתם באנגלית? אפשר להחליף אחר כך.</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {firstPracticeOptions(course).map((o) => (
          <li key={o.level}>
            <Link href={o.href} onClick={() => rememberUnit(o.unit)} className={row}>
              <span aria-hidden="true" dir="ltr" className="chyron w-10 shrink-0 text-center text-2xl leading-none text-primary">
                {o.level}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-snug">{CEFR_NAME_HE[o.level]}</span>
                <span className="block text-sm text-muted leading-snug">{o.he}</span>
              </span>
              <ChevronLeft size={17} aria-hidden="true" className="shrink-0 text-muted" />
            </Link>
          </li>
        ))}
        <li className="sm:col-span-2">
          <Link href="/bagrut" className={row}>
            <span className="flex w-10 shrink-0 justify-center text-primary">
              <GraduationCap size={24} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold leading-snug">מתכוננים לבגרות</span>
              <span className="block text-sm text-muted leading-snug">תרגול לפי שאלונים, 3, 4 או 5 יח״ל</span>
            </span>
            <ChevronLeft size={17} aria-hidden="true" className="shrink-0 text-muted" />
          </Link>
        </li>
      </ul>
    </section>
  );
}

// The level test, offered and not required.
export function PlacementInvite() {
  return (
    <Link
      href="/placement"
      className="game-press lit-plate lit-hover group mt-3 flex items-center gap-4 rounded-lg border border-card-border p-4 duration-150 hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
    >
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-hover">
        <Target size={21} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">לא בטוחים מה הרמה? מבחן רמה, כ-10 דקות</span>
        <span className="mt-0.5 block text-sm text-muted leading-snug">
          בסופו מקבלים רמה לכל מיומנות ומסלול שמתחיל ממנה. אפשר לעצור באמצע ולהמשיך אחר כך.
        </span>
      </span>
      <ChevronLeft size={17} aria-hidden="true" className="shrink-0 text-muted transition-transform group-hover:-translate-x-0.5" />
    </Link>
  );
}
