"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import BagrutQuestionCard, { type BagrutQuestion, type QuestionHelp } from "@/components/bagrut/BagrutQuestionCard";
import PrintedPage from "@/components/PrintedPage";
import TextRights from "@/components/TextRights";
import type { BagrutSampleUnit } from "@/lib/content/bagrut/sampleUnits";
import type { SelfMark } from "@/lib/content/bagrut/setDraft";
import { paragraphRef, splitParagraphs } from "@/lib/content/bagrut/studyHelpers";
import { trackStep } from "@/lib/marketing/funnelClient";
import { TRIAL_DAYS } from "@/lib/subscriptions/plans";

const TEXT_ID = "open-set-text";

// One whole reading set on a questionnaire's public page, with no account:
// the text, its questions and their answers. Nothing is saved or sent except
// the anonymous funnel steps (lib/marketing/funnel.ts), which carry the
// questionnaire's letter so they can be told apart from the trial lesson's.
export default function BagrutOpenSet({ unit, moreSets }: { unit: BagrutSampleUnit; moreSets: number }) {
  const { session } = useAuth();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marks, setMarks] = useState<Record<string, SelfMark>>({});

  const label = `bagrut-${unit.moduleCode.toLowerCase()}`;
  const paragraphs = splitParagraphs(unit.readingPassages[0]);
  const reading = unit.readingQuestions.map((q, i) => ({ key: `R${i}`, q }));
  const vocabulary = (unit.vocabularyQuestions ?? []).map((q, i) => ({ key: `V${i}`, q }));
  const checked = [...reading, ...vocabulary].filter(({ q }) => q.options);
  const answered = checked.filter(({ key }) => key in answers).length;
  const correct = checked.filter(({ key, q }) => answers[key] === q.correctOptionIndex).length;
  const finished = answered === checked.length;

  useEffect(() => {
    if (finished) trackStep("try_finish", `${label}-${correct}of${checked.length}`);
  }, [finished, label, correct, checked.length]);

  function started() {
    trackStep("try_start", label);
  }

  function toText() {
    const el = document.getElementById(TEXT_ID);
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    el.focus({ preventScroll: true });
  }

  function readingHelp(promptEn: string): QuestionHelp {
    const ref = paragraphRef(promptEn, [paragraphs.length]);
    return ref
      ? { kind: "paragraph", number: ref.paragraph, textLabel: "", text: paragraphs[ref.paragraph - 1] }
      : { kind: "jump", go: toText };
  }

  const card = (key: string, index: number, q: BagrutQuestion, help?: QuestionHelp) => (
    <BagrutQuestionCard
      key={key}
      id={`open-${key}`}
      index={index}
      question={q}
      help={help}
      selected={answers[key]}
      onChoose={(i) => {
        started();
        setAnswers((a) => (key in a ? a : { ...a, [key]: i }));
      }}
      mark={marks[key]}
      onMark={(m) => setMarks((prev) => ({ ...prev, [key]: m }))}
      onShowAnswer={started}
    />
  );

  return (
    <div>
      <div id={TEXT_ID} tabIndex={-1} className="mt-4 scroll-mt-4 focus:outline-none">
        <PrintedPage label={<span className="text-sm">הקטע</span>}>
          <div className="text-lg leading-relaxed space-y-4">
            {paragraphs.map((paragraph, i) => (
              <p key={i} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </PrintedPage>
        <TextRights className="mt-2" />
      </div>

      <h3 className="mt-8 text-lg font-bold">שאלות על הקטע</h3>
      <div className="mt-3 space-y-4">{reading.map(({ key, q }, i) => card(key, i + 1, q, readingHelp(q.promptEn)))}</div>

      {vocabulary.length > 0 && (
        <>
          <h3 className="mt-8 text-lg font-bold">אוצר מילים</h3>
          <div className="mt-3 space-y-4">{vocabulary.map(({ key, q }, i) => card(key, i + 1, q))}</div>
        </>
      )}

      <div className="mt-8 rounded-lg bg-primary px-6 py-7 text-primary-ink">
        <p role="status" className="text-sm font-bold tabular-nums">
          {finished
            ? `${correct} מתוך ${checked.length} נכונות בשאלות עם האפשרויות`
            : `נענו ${answered} מתוך ${checked.length} השאלות עם האפשרויות`}
        </p>
        <h3 className="mt-1 text-2xl font-black">
          עוד {moreSets} ערכות לשאלון {unit.moduleCode} מחכות בחשבון
        </h3>
        <ul className="mt-3 space-y-1.5 text-sm">
          <li className="flex items-start gap-2">
            <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            שעון באורך הבחינה, והציון הכי טוב שלכם נשמר
          </li>
          {unit.writingTask && (
            <li className="flex items-start gap-2">
              <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
              מטלת הכתיבה של כל ערכה, ובדיקה שלה לפי המחוון בעזרת AI
            </li>
          )}
          <li className="flex items-start gap-2">
            <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            {TRIAL_DAYS} ימים חינם, בלי כרטיס אשראי
          </li>
        </ul>
        <Link
          href={session ? `/bagrut/${unit.moduleCode}` : "/signup"}
          onClick={() => {
            if (!session) trackStep("try_signup_click", label);
          }}
          className="game-press mt-5 inline-flex min-h-12 items-center rounded-lg bg-background px-6 font-bold text-foreground"
        >
          {session ? "לכל הערכות באפליקציה" : "ליצור חשבון ולהמשיך לתרגל"}
        </Link>
      </div>
    </div>
  );
}
