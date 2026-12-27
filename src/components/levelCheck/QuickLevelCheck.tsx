"use client";

import { Fragment, useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { Check, Share2 } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import { useAuth } from "@/context/AuthProvider";
import { getCanDoStatement } from "@/lib/content/canDoStatements";
import { CEFR_NAME_HE } from "@/lib/content/levelOrder";
import { levelCheckStep, MAX_QUESTIONS } from "@/lib/levelCheck/engine";
import { LEVEL_CHECK_QUESTIONS, type LevelCheckQuestion } from "@/lib/levelCheck/questions";
import { trackStep } from "@/lib/marketing/funnelClient";
import { TRIAL_DAYS } from "@/lib/subscriptions/plans";
import type { CefrLevel } from "@/types/database";

// A tagged address, so visits that come from a shared result are counted
// apart from the rest.
const SHARE_URL = "https://www.saylolearn.com/english-level-test?utm_source=share&utm_medium=result";

interface Given {
  question: LevelCheckQuestion;
  // null: skipped.
  choice: number | null;
}

// The next question's answers appear where the last one's were, so the
// second half of a double tap would answer a question nobody has read.
const TAP_GUARD_MS = 300;

const SHORT_ANSWER = 12;

const hasBlank = (prompt: string) => prompt.includes("___");

// The missing word as a line of one fixed length, so it doesn't hint at how
// long the answer is, and as words for a screen reader.
function Prompt({ text }: { text: string }) {
  return (
    <>
      {text.split("___").map((part, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <span role="img" aria-label="מילה חסרה" className="mx-1 inline-block w-14 border-b-2 border-current align-middle">
              &nbsp;
            </span>
          )}
          {part}
        </Fragment>
      ))}
    </>
  );
}

// "What's your level?" with no account: up to twelve questions that move up
// or down with the answers (lib/levelCheck), then an estimate. Nothing is
// saved or sent except the anonymous funnel steps.
export default function QuickLevelCheck() {
  const [given, setGiven] = useState<Given[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastAnswerRef = useRef(-Infinity);
  const step = levelCheckStep(given.map((g) => g.choice === g.question.correct));

  // Each question replaces the last one, so the button that had focus is
  // gone; the heading takes it and the screen reader goes on from there.
  // Not on arrival: the page starts at its top.
  useEffect(() => {
    if (given.length > 0) headingRef.current?.focus({ preventScroll: true });
  }, [given.length]);

  const level = step.done ? step.level : null;
  useEffect(() => {
    if (level) trackStep("try_finish", `level-${level.toLowerCase()}`);
  }, [level]);

  if (step.done) return <LevelCheckResult level={step.level} given={given} headingRef={headingRef} />;

  const question = LEVEL_CHECK_QUESTIONS[step.level][step.question];
  // Short answers sit two by two on a phone as well, so on the first screen
  // the corner buttons (help, accessibility) don't lie on the last one.
  const twoColumns = question.options.every((o) => o.length <= SHORT_ANSWER);
  // `at` is the click's own time.
  const answer = (choice: number | null, at: number) => {
    if (at - lastAnswerRef.current < TAP_GUARD_MS) return;
    lastAnswerRef.current = at;
    trackStep("try_start", "level");
    setGiven((g) => [...g, { question, choice }]);
  };

  return (
    <section aria-labelledby="level-question" className="lit-plate rounded-lg border border-card-border bg-card p-5 sm:p-7">
      <h2 id="level-question" ref={headingRef} tabIndex={-1} className="flex items-baseline justify-between gap-3 text-sm focus:outline-none">
        <span className="font-bold">שאלה {given.length + 1}</span>
        <span className="font-normal text-muted">לכל היותר {MAX_QUESTIONS}</span>
      </h2>
      <p className="mt-3 text-sm text-muted">{hasBlank(question.prompt) ? "איזו מילה חסרה?" : "בחרו את התשובה הנכונה"}</p>
      <EnglishText as="p" className="mt-1 text-xl font-bold leading-relaxed">
        <Prompt text={question.prompt} />
      </EnglishText>
      <div dir="ltr" lang="en" className={`mt-4 grid gap-2 ${twoColumns ? "grid-cols-2" : "sm:grid-cols-2"}`}>
        {question.options.map((option, i) => (
          <button
            key={`${question.prompt}-${option}`}
            type="button"
            onClick={(e) => answer(i, e.timeStamp)}
            className="game-press min-h-13 rounded-lg border border-card-border bg-background px-4 py-3 text-left font-content text-lg transition-[border-color,transform] duration-150 hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            {option}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={(e) => answer(null, e.timeStamp)}
        className="mt-3 inline-flex min-h-11 items-center rounded text-sm font-bold text-muted underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-primary"
      >
        לא יודעים? לדלג
      </button>
    </section>
  );
}

function LevelCheckResult({
  level,
  given,
  headingRef,
}: {
  level: CefrLevel;
  given: Given[];
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const { session } = useAuth();
  const [copied, setCopied] = useState(false);
  const missed = given.filter((g) => g.choice !== g.question.correct);

  async function share() {
    const text = `יצא לי ${level} באנגלית בבדיקה הקצרה של Saylo. מה יוצא לכם?`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url: SHARE_URL });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${SHARE_URL}`);
      setCopied(true);
    } catch {
      // Closing the share sheet lands here too; nothing to say about it.
    }
  }

  return (
    <section aria-labelledby="level-result" className="lit-plate relative overflow-hidden rounded-lg border border-card-border bg-card p-6 sm:p-8">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
      <h2 id="level-result" ref={headingRef} tabIndex={-1} className="focus:outline-none">
        <span className="block text-sm font-bold text-muted">הרמה המשוערת שלכם</span>
        <span className="mt-1 flex items-baseline gap-3">
          <span dir="ltr" className="chyron text-6xl leading-none text-primary">
            {level}
          </span>
          <span className="text-2xl font-black">{CEFR_NAME_HE[level]}</span>
        </span>
      </h2>
      <p className="mt-4 max-w-xl leading-relaxed">ברמה הזו בדרך כלל {getCanDoStatement("reading", level)}</p>
      <p className="mt-2 max-w-xl text-sm text-muted leading-relaxed">
        זו הערכה מהירה לפי מילים ודקדוק בלבד, לא תעודה. המבחן המלא באפליקציה בודק גם קריאה והאזנה.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href={session ? "/dashboard" : "/signup"}
          onClick={() => {
            if (!session) trackStep("try_signup_click", `level-${level.toLowerCase()}`);
          }}
          className="game-press inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 text-lg font-bold text-primary-ink hover:bg-primary-hover transition-[background-color,transform] duration-150"
        >
          {session ? "להמשיך באפליקציה" : `להתחיל לתרגל, ${TRIAL_DAYS} ימים חינם`}
        </Link>
        <button
          type="button"
          onClick={share}
          className="game-press inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-card-border bg-card px-6 font-bold hover:border-primary/50 transition-[border-color,transform] duration-150"
        >
          {copied ? <Check size={17} aria-hidden="true" /> : <Share2 size={17} aria-hidden="true" />}
          <span role="status">{copied ? "הועתק" : "לשתף את התוצאה"}</span>
        </button>
      </div>
      {!session && <p className="mt-2 text-sm text-muted">בלי כרטיס אשראי.</p>}

      {missed.length > 0 && (
        <div className="mt-8 border-t border-card-border pt-6">
          <h3 className="font-bold">מה כדאי לזכור</h3>
          <ul className="mt-3 space-y-2">
            {missed.map(({ question }) => (
              <li key={question.prompt} className="rounded-lg bg-background-2 px-4 py-3">
                <EnglishText as="p" className="text-sm text-muted">
                  <Prompt text={question.prompt} />
                </EnglishText>
                <EnglishText as="p" className="mt-1 font-bold">
                  {question.options[question.correct]}
                </EnglishText>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
