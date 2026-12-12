"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PartyPopper, CheckCircle2, XCircle, Heart, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import { getDailyReview, type DueReviewItem } from "@/lib/srs/queue";
import { startAttempt, type AttemptResult } from "@/lib/exercises/recordAttempt";
import { correctAnswerLabel } from "@/lib/exercises/correctAnswerLabel";
import { playCorrectSound, playIncorrectSound, playCompleteSound } from "@/lib/sound/effects";
import McqQuestion from "@/components/McqQuestion";
import EnglishText from "@/components/EnglishText";
import HeartsGate from "@/components/HeartsGate";
import IconBadge from "@/components/IconBadge";
import SpeakButton from "@/components/SpeakButton";
import { reviewCountLine } from "@/lib/srs/reviewCount";
import type { McqResponse } from "@/types/exercises";

import { EASE_OUT } from "@/lib/motion/easing";
import { useRevealNext } from "@/lib/a11y/useRevealNext";
import QuestionHeading from "@/components/a11y/QuestionHeading";
export default function ReviewPage() {
  const { profile, loading: authLoading } = useAuth();
  const [items, setItems] = useState<DueReviewItem[] | null>(null);
  const [index, setIndex] = useState(0);
  // Verdict is graded locally and shown at once; streak/hearts come from the
  // server a moment later. Details are tagged with their exercise so a slow
  // save for one word can never show up under the next word.
  const [result, setResult] = useState<{ isCorrect: boolean; xpAwarded: number } | null>(null);
  const [details, setDetails] = useState<{ exerciseId: string; data: AttemptResult } | null>(null);
  // A new word is shown once (word, speaker, meaning, example; no IPA, see
  // #261) before it is
  // asked: testing a word never seen, at the price of a heart, is guessing.
  const [introduced, setIntroduced] = useState<number | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  useRevealNext(!!result && !result.isCorrect, nextRef);

  useEffect(() => {
    if (profile) {
      getDailyReview(profile.id).then(setItems);
    }
  }, [profile]);

  function goNext() {
    if (index + 1 >= items!.length) playCompleteSound();
    setResult(null);
    setIndex((i) => i + 1);
  }

  // A correct answer moves on by itself after a beat, so it doesn't feel
  // abrupt. A wrong answer keeps "המילה הבאה" as a deliberate click, so
  // the learner has to actually look at what they got wrong. Declared
  // above the early returns below — Hooks can't run conditionally.
  useEffect(() => {
    if (!result?.isCorrect) return;
    const timer = setTimeout(goNext, 1100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  if (authLoading || items === null) {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", bounce: 0.2, delay: 0.1 }}>
          <IconBadge icon={PartyPopper} tone="accent" />
        </motion.div>
        <h1 className="text-2xl font-bold">אין לכם היום מילים לחזרה</h1>
        <p className="mt-2 text-muted">חזרו מחר, או תרגלו נושא חדש בינתיים.</p>
        <Link href="/vocabulary" className="mt-6 inline-block text-primary font-medium">
          לאוצר המילים ←
        </Link>
      </div>
    );
  }

  if (index >= items.length) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", bounce: 0.2, delay: 0.1 }}>
          <IconBadge icon={CheckCircle2} tone="success" />
        </motion.div>
        <h1 className="text-2xl font-bold">סיימתם את החזרה היומית</h1>
        <Link href="/dashboard" className="mt-6 inline-block py-3 -my-3 text-primary font-medium">
          ללוח הבקרה ←
        </Link>
      </div>
    );
  }

  const current = items[index];

  function handleSubmit(response: McqResponse) {
    if (!profile || result) return;
    const exerciseId = current.exercise.id;
    const attempt = startAttempt(profile.id, current.exercise, response);
    setResult({ isCorrect: attempt.isCorrect, xpAwarded: attempt.xpAwarded });
    if (attempt.isCorrect) playCorrectSound();
    else playIncorrectSound();
    attempt.done.then((data) => setDetails({ exerciseId, data })).catch(() => undefined);
  }

  const heartsRemaining = details?.exerciseId === current.exercise.id ? details.data.heartsRemaining : null;

  return (
    <HeartsGate>
      <div className="max-w-xl mx-auto px-4 py-12">
        <h1 className="sr-only">חזרה חכמה</h1>
        <p className="text-sm text-muted mb-4">
          מילה {index + 1} מתוך {items.length}
          {reviewCountLine(items) && <span> · {reviewCountLine(items)}</span>}
        </p>
        <motion.div
          key={index}
          className="bg-card border border-card-border rounded-lg p-6 sm:p-8"
        >
          <QuestionHeading
            key={`${index}-${introduced === index}`}
            label={current.isNew && introduced !== index ? `מילה חדשה, ${index + 1} מתוך ${items.length}` : `שאלה ${index + 1} מתוך ${items.length}`}
          />
          {current.isNew && introduced !== index ? (
            <div>
              <p className="text-sm font-medium text-accent">מילה חדשה</p>
              <p dir="ltr" className="mt-3 flex items-center justify-end gap-2 text-3xl font-bold">
                <SpeakButton text={current.headword} />
                <span>{current.headword}</span>
              </p>
              <p className="mt-4 text-xl">{current.translationHe}</p>
              {current.exampleEn && (
                <p dir="ltr" className="mt-3 text-end text-muted">
                  {current.exampleEn}
                </p>
              )}
              <button
                type="button"
                onClick={() => setIntroduced(index)}
                className="mt-6 w-full px-4 py-2.5 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors"
              >
                לבדוק את עצמי
              </button>
            </div>
          ) : (
            <McqQuestion content={current.exercise.content} disabled={!!result} onSubmit={handleSubmit} instant />
          )}

          {result && (
            <>
              <motion.div
                role="status"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className={`mt-6 p-4 rounded-lg ${result.isCorrect ? "bg-success/10" : "bg-danger/10"}`}
              >
                <p className={`flex items-center gap-1.5 font-bold ${result.isCorrect ? "text-success" : "text-danger"}`}>
                  {result.isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                  {result.isCorrect ? "תשובה נכונה!" : "לא בדיוק"}
                </p>
                {!result.isCorrect && (
                  <p className="mt-1 text-sm text-danger">
                    התשובה הנכונה:{" "}
                    <EnglishText className="inline-block font-medium">{correctAnswerLabel(current.exercise.type, current.exercise.content)}</EnglishText>
                  </p>
                )}
                {current.exampleEn && (
                  <p dir="ltr" className="mt-2 text-end text-sm">
                    {current.exampleEn}
                  </p>
                )}
                <p className="mt-1 text-sm text-muted">
                  <span dir="ltr">+{result.xpAwarded} XP</span>
                </p>
                {heartsRemaining !== null && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-danger">
                    <Heart size={14} className="fill-current" /> נשארו לכם {heartsRemaining} לבבות
                  </p>
                )}
              </motion.div>
              <motion.button
                ref={nextRef}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={goNext}
                className="mt-6 w-full min-h-12 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
              >
                {index + 1 < items.length ? (
                  <>
                    המילה הבאה <ArrowLeft size={18} aria-hidden="true" />
                  </>
                ) : (
                  "סיום"
                )}
              </motion.button>
            </>
          )}
        </motion.div>
      </div>
    </HeartsGate>
  );
}
