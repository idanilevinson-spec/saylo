"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Play, RotateCcw, Square } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import { useAuth } from "@/context/AuthProvider";
import { PART_A_TOPICS, PART_B_SETS } from "@/lib/content/bagrutOral";
import { formatSeconds, MAX_ANSWER_SECONDS, MIN_ANSWER_SECONDS, PART_B_MIN_SECONDS, partName } from "@/lib/bagrut/oralRules";
import { lengthVerdict, missedQuestionNote, type ClockPart } from "@/lib/bagrut/oralClock";
import { rememberGoal } from "@/lib/access/signupGoal";
import { trackStep } from "@/lib/marketing/funnelClient";

const PART_LABEL: Record<ClockPart, string> = {
  A: `${partName("A")}: שאלה אישית`,
  B: `${partName("B")}: הפרויקט`,
};

const TONE = { bad: "text-danger-hover", warn: "text-danger-hover", ok: "text-success" } as const;

const primary =
  "game-press inline-flex min-h-13 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-lg font-bold text-primary-ink hover:bg-primary-hover transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2";
const quiet =
  "game-press inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-card-border bg-card px-5 font-bold hover:border-primary/50 transition-[border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2";

// The oral exam without an account: a question, a clock, and what the length
// of the answer alone would cost. It never opens the microphone and sends
// nothing about the answer, so it needs no account, no consent and no AI.
export default function OralClock() {
  const { session } = useAuth();
  const [part, setPart] = useState<ClockPart>("A");
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<"ready" | "talking" | "done">("ready");
  const [seconds, setSeconds] = useState(0);
  const [both, setBoth] = useState<boolean | null>(null);
  const startedAt = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);

  const sets = part === "A" ? PART_A_TOPICS : PART_B_SETS;
  const set = sets[index % sets.length];

  useEffect(() => {
    trackStep("try_view", "oral");
  }, []);

  useEffect(() => {
    if (step !== "talking") return;
    const timer = setInterval(() => {
      const s = Math.floor((Date.now() - startedAt.current) / 1000);
      setSeconds(Math.min(s, MAX_ANSWER_SECONDS));
      if (s >= MAX_ANSWER_SECONDS) setStep("done");
    }, 200);
    return () => clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step === "done") resultRef.current?.focus({ preventScroll: true });
  }, [step]);

  function start() {
    trackStep("try_start", "oral");
    startedAt.current = Date.now();
    setSeconds(0);
    setBoth(null);
    setStep("talking");
  }

  function stop() {
    setSeconds(Math.min(Math.floor((Date.now() - startedAt.current) / 1000), MAX_ANSWER_SECONDS));
    setStep("done");
    trackStep("try_finish", `oral-${part.toLowerCase()}`);
  }

  function reset(nextPart: ClockPart = part, nextIndex = index) {
    setPart(nextPart);
    setIndex(nextIndex);
    setSeconds(0);
    setBoth(null);
    setStep("ready");
  }

  const target = part === "A" ? MIN_ANSWER_SECONDS : PART_B_MIN_SECONDS;
  const verdict = lengthVerdict(part, seconds);

  return (
    <section aria-label="שעון דיבור לבגרות בעל פה" className="lit-plate rounded-lg border border-card-border bg-card p-4 sm:p-6">
      {/* Out of the way while talking, so on a small phone the stop button
          stands above the two corner launchers. */}
      <div role="group" aria-label="איזה חלק מתרגלים" className={step === "talking" ? "hidden" : "grid grid-cols-2 gap-2"}>
        {(["A", "B"] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={part === p}
            onClick={() => reset(p, 0)}
            className={`min-h-11 rounded-lg border px-2 text-sm font-bold transition-colors ${
              part === p ? "border-primary bg-primary text-primary-ink" : "border-card-border hover:border-primary/50"
            }`}
          >
            {PART_LABEL[p]}
          </button>
        ))}
      </div>

      <ol className={step === "talking" ? "space-y-2" : "mt-4 space-y-2"}>
        {set.questions.map((q) => (
          <li key={q} className="rounded-lg bg-background-2 px-4 py-3">
            <EnglishText as="p" className="font-medium leading-relaxed">
              {q}
            </EnglishText>
          </li>
        ))}
      </ol>

      {step === "ready" && (
        <>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button type="button" onClick={start} className={`${primary} flex-1`}>
              <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" /> להתחיל לדבר
            </button>
            <button type="button" onClick={() => reset(part, index + 1)} className={quiet}>
              שאלה אחרת
            </button>
          </div>
          <p className="mt-3 text-sm text-muted leading-relaxed">
            עונים בקול על שתי השאלות ברצף. השעון רק מודד זמן: הוא לא פותח מיקרופון ולא מקליט.
          </p>
        </>
      )}

      {step === "talking" && (
        <div className="mt-4 text-center">
          <p className="text-6xl font-black tabular-nums" aria-hidden="true">
            {formatSeconds(seconds)}
          </p>
          <p className={`mt-1 font-bold ${seconds < target ? "text-muted" : "text-success"}`}>
            {seconds < target ? `עוד ${target - seconds} שניות עד ${part === "A" ? "המינימום" : "הדקה"}` : "עברתם את המינימום. תמשיכו עם דוגמה."}
          </p>
          <button type="button" onClick={stop} className={`${primary} mt-4 w-full`}>
            <Square size={16} fill="currentColor" strokeWidth={0} aria-hidden="true" /> סיימתי
          </button>
        </div>
      )}

      {step === "done" && (
        <div ref={resultRef} tabIndex={-1} className="mt-5 outline-none">
          <p className="text-sm text-muted">דיברתם {formatSeconds(seconds)}</p>
          <p className={`mt-1 text-2xl font-black leading-tight ${TONE[verdict.tone]}`}>{verdict.title}</p>
          <p className="mt-1.5 leading-relaxed">{verdict.body}</p>

          {verdict.tone !== "bad" && (
            <div className="mt-4 border-t border-card-border pt-4">
              <p className="font-bold">עניתם על שתי השאלות?</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" aria-pressed={both === true} onClick={() => setBoth(true)} className={quiet}>
                  כן, על שתיהן
                </button>
                <button type="button" aria-pressed={both === false} onClick={() => setBoth(false)} className={quiet}>
                  רק על אחת
                </button>
              </div>
              <p role="status" className="mt-2 text-sm leading-relaxed">
                {both === false && missedQuestionNote()}
                {both === true && "מצוין. על זה לא יורדות נקודות."}
              </p>
            </div>
          )}

          <div className="mt-5 rounded-lg bg-background-2 p-4">
            <p className="font-bold">ומה הציון על מה שאמרתם?</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              בסימולציה המלאה מקליטים את שלושת החלקים ומקבלים ציון משוער של AI ומה להוסיף בכל תשובה. סימולציה אחת כלולה
              בימי הניסיון, בלי כרטיס אשראי.
            </p>
            <Link
              href={session ? "/bagrut/oral" : "/signup"}
              onClick={() => {
                if (session) return;
                rememberGoal("/bagrut/oral");
                trackStep("try_signup_click", "oral");
              }}
              className={`${primary} mt-3 w-full`}
            >
              לסימולציה המלאה <ChevronLeft size={18} aria-hidden="true" />
            </Link>
            {!session && (
              <p className="mt-2 text-sm leading-relaxed text-muted">
                מתחת לגיל 18? אחרי ההרשמה נשלח מייל להורה, ומתחילים כשהוא מאשר. כדאי שהכתובת שלו תהיה לידכם.
              </p>
            )}
          </div>

          <button type="button" onClick={() => reset(part, index + 1)} className={`${quiet} mt-3 w-full`}>
            <RotateCcw size={16} aria-hidden="true" /> עוד שאלה
          </button>
        </div>
      )}
    </section>
  );
}
