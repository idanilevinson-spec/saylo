"use client";

import { useState } from "react";
import { ArrowUp, BookOpenText, CheckCircle2, Eye, XCircle } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import MixedText from "@/components/MixedText";
import type { BagrutReadingQuestion, BagrutVocabularyQuestion } from "@/lib/content/bagrut/sampleUnits";
import { withoutAnswerLetter } from "@/lib/content/bagrut/answerLetter";
import type { SelfMark } from "@/lib/content/bagrut/setDraft";
import { optionOrder } from "@/lib/utils/shuffle";

export type BagrutQuestion = BagrutReadingQuestion | BagrutVocabularyQuestion;

export type QuestionHelp =
  | { kind: "paragraph"; number: number; textLabel: string; text: string }
  | { kind: "jump"; go: () => void };

const SELF_MARKS: { value: SelfMark; label: string; on: string }[] = [
  { value: "right", label: "צדקתי", on: "border-success bg-success-ink" },
  { value: "partial", label: "חלקית", on: "border-accent bg-accent/15" },
  { value: "wrong", label: "טעיתי", on: "border-danger bg-danger-ink" },
];

// One question of a practice set. Multiple choice shows right or wrong on
// the spot; an open question shows its model answer on demand and lets the
// learner rate their own. Used by the full set in the app and by the open
// set on the public pages, so it knows nothing about accounts.
export default function BagrutQuestionCard({
  id,
  index,
  question,
  help,
  selected,
  onChoose,
  mark,
  onMark,
  onShowAnswer,
}: {
  id: string;
  index: number;
  question: BagrutQuestion;
  help?: QuestionHelp;
  selected: number | undefined;
  onChoose: (index: number) => void;
  mark: SelfMark | undefined;
  onMark: (mark: SelfMark) => void;
  // The model answer was opened or closed: practice has begun.
  onShowAnswer?: () => void;
}) {
  const [openedAnswer, setOpenedAnswer] = useState<boolean | null>(null);
  const [showParagraph, setShowParagraph] = useState(false);
  // A rated answer was opened before, also in a restored draft; the learner's
  // own last tap on the button decides.
  const showAnswer = openedAnswer ?? mark !== undefined;
  const answered = selected !== undefined;
  const right = answered && selected === question.correctOptionIndex;
  const linkButton =
    "inline-flex min-h-10 items-center gap-1.5 rounded text-sm font-medium text-primary hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary";

  return (
    <div
      id={id}
      tabIndex={-1}
      role="group"
      aria-labelledby={`${id}-label`}
      className="scroll-mt-4 rounded-lg border border-card-border bg-card p-5 focus:outline-none focus-visible:outline-2 focus-visible:outline-primary"
    >
      <p id={`${id}-label`} className="text-xs font-medium text-muted">
        שאלה {index} · {question.formatHe}
      </p>
      <EnglishText as="p" className="mt-1.5 font-medium leading-relaxed">
        {question.promptEn}
      </EnglishText>

      {help?.kind === "paragraph" && (
        <div className="mt-2">
          <button type="button" aria-expanded={showParagraph} onClick={() => setShowParagraph((v) => !v)} className={linkButton}>
            <BookOpenText size={15} aria-hidden="true" />
            {showParagraph ? "להסתיר את הפסקה" : `להציג כאן את ${help.textLabel}פסקה ${help.number}`}
          </button>
          {showParagraph && (
            <blockquote className="mt-1 rounded-lg bg-background-2 px-4 py-3 leading-relaxed">
              <EnglishText as="p">{help.text}</EnglishText>
            </blockquote>
          )}
        </div>
      )}
      {help?.kind === "jump" && (
        <button type="button" onClick={help.go} className={`mt-2 ${linkButton}`}>
          <ArrowUp size={15} aria-hidden="true" />
          לחזור לקטע
        </button>
      )}

      {question.options ? (
        <div className="mt-3 flex flex-col gap-2">
          {optionOrder(question.options.length, question.promptEn).map((i) => {
            const option = question.options![i];
            const isSelected = selected === i;
            const isCorrectOption = i === question.correctOptionIndex;
            const markRight = answered && isCorrectOption;
            const markWrong = answered && isSelected && !isCorrectOption;
            return (
              <button
                key={option}
                type="button"
                // English options read left to right, so a two-line answer
                // lines up with the one-line answers instead of jumping sides.
                dir={/[֐-׿]/.test(option) ? "rtl" : "ltr"}
                onClick={() => {
                  if (!answered) onChoose(i);
                }}
                // aria-disabled, not disabled: after answering the buttons
                // stay focusable, so keyboard and screen-reader users keep
                // their place instead of being dropped to the top.
                aria-disabled={answered || undefined}
                aria-pressed={answered ? isSelected : undefined}
                className={`flex min-h-12 items-center gap-2 rounded-lg border px-3 py-2 text-start transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                  markRight
                    ? "border-success bg-success-ink"
                    : markWrong
                      ? "border-danger bg-danger-ink"
                      : answered
                        ? "border-card-border cursor-default text-muted"
                        : "border-card-border hover:bg-background-2"
                }`}
              >
                <EnglishText as="span" className="flex-1">
                  {option}
                </EnglishText>
                {markRight && <CheckCircle2 size={18} aria-hidden="true" className="shrink-0 text-success" />}
                {markWrong && <XCircle size={18} aria-hidden="true" className="shrink-0 text-danger" />}
                {markRight && <span className="sr-only"> (התשובה הנכונה)</span>}
                {markWrong && <span className="sr-only"> (הבחירה שלכם, לא נכונה)</span>}
              </button>
            );
          })}
          <div aria-live="polite">
            {answered && (
              <p className="mt-1 flex items-start gap-1.5 text-sm">
                {right ? (
                  <CheckCircle2 size={16} aria-hidden="true" className="text-success shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={16} aria-hidden="true" className="text-danger shrink-0 mt-0.5" />
                )}
                <span>
                  <strong>{right ? "נכון. " : "לא נכון. "}</strong>
                  <span className="text-muted">
                    <MixedText>{withoutAnswerLetter(question.modelAnswerHe) || (right ? "" : "התשובה הנכונה מסומנת בירוק.")}</MixedText>
                  </span>
                </span>
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-3">
          <button
            type="button"
            aria-expanded={showAnswer}
            onClick={() => {
              onShowAnswer?.();
              setOpenedAnswer(!showAnswer);
            }}
            className={linkButton}
          >
            <Eye size={15} aria-hidden="true" /> {showAnswer ? "להסתיר את התשובה לדוגמה" : "להציג תשובה לדוגמה"}
          </button>
          {showAnswer && (
            <>
              <p className="mt-2 rounded-lg bg-background-2 p-3 text-sm leading-relaxed">
                <MixedText sentencesOnOwnLine>{question.modelAnswerHe}</MixedText>
              </p>
              {/* The learner's own check against the model answer. */}
              <div role="group" aria-labelledby={`${id}-rate`} className="mt-3">
                <p id={`${id}-rate`} className="text-sm font-medium">
                  איך הלך, בהשוואה לתשובה לדוגמה?
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SELF_MARKS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      aria-pressed={mark === m.value}
                      onClick={() => onMark(m.value)}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                        mark === m.value ? `${m.on} font-bold` : "border-card-border hover:bg-background-2"
                      }`}
                    >
                      {mark === m.value && <CheckCircle2 size={15} aria-hidden="true" />}
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
