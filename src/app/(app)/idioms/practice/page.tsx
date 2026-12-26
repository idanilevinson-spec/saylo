"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MessagesSquare, Trophy, CheckCircle2, XCircle } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import { supabase } from "@/lib/supabase/browserClient";
import { buildIdiomsQuiz, type IdiomQuizQuestion } from "@/lib/games/idiomsQuiz";
import { recordIdiomAnswer } from "@/lib/games/recordIdiomAnswer";
import { playCorrectSound, playIncorrectSound, playCompleteSound } from "@/lib/sound/effects";
import PracticeGate from "@/components/PracticeGate";
import IconBadge from "@/components/IconBadge";
import MotionLink from "@/components/MotionLink";
import EnglishText from "@/components/EnglishText";
import { GameCompletionScore } from "@/components/games/GameMoments";
import { withReplay } from "@/components/games/GameResults";
import { useRevealNext } from "@/lib/a11y/useRevealNext";
import type { CefrLevel, IdiomPhrasalVerb } from "@/types/database";

import { EASE_OUT } from "@/lib/motion/easing";
const ROUND_SIZE = 10;

// "Another round" linked to this same page, which keeps the finished screen
// (see withReplay): it needs a fresh start instead.
export default withReplay(IdiomsPracticePage);

function IdiomsPracticePage({ onReplay }: { onReplay: () => void }) {
  const { profile, loading } = useAuth();
  const [questions, setQuestions] = useState<IdiomQuizQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const correctCountRef = useRef(0);
  const xpAwardedRef = useRef(0);
  const saves = useRef<Promise<void>[]>([]);
  const nextRef = useRef<HTMLButtonElement>(null);
  useRevealNext(wasCorrect === false, nextRef);

  useEffect(() => {
    if (!profile) return;
    Promise.all([
      supabase.from("idioms_phrasal_verbs").select("*").eq("status", "published"),
      supabase.from("skill_levels").select("cefr_level").eq("profile_id", profile.id).eq("skill", "vocabulary").maybeSingle(),
    ]).then(([{ data }, { data: levelRow }]) =>
      setQuestions(
        buildIdiomsQuiz((data ?? []) as IdiomPhrasalVerb[], ROUND_SIZE, (levelRow?.cefr_level as CefrLevel | undefined) ?? null),
      ),
    );
  }, [profile]);

  function submitAnswer(selectedIndex: number) {
    if (!profile || !questions || locked) return;
    setLocked(true);
    setSelected(selectedIndex);
    const item = questions[index];
    const isCorrect = selectedIndex === item.correctIndex;
    setWasCorrect(isCorrect);
    if (isCorrect) {
      playCorrectSound();
      correctCountRef.current += 1;
      setCorrectCount(correctCountRef.current);
    } else {
      playIncorrectSound();
    }
    // Saved in the background, in order: the learner never waits for it.
    saves.current.push(
      recordIdiomAnswer(profile.id, isCorrect)
        .then((res) => {
          xpAwardedRef.current += res.xpAwarded;
        })
        .catch(() => undefined),
    );
  }

  function goNext() {
    if (!profile || !questions) return;
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
      setLocked(false);
      setWasCorrect(null);
      return;
    }
    playCompleteSound();
    setFinished(true);
    void Promise.all(saves.current).then(() =>
      supabase.from("vocabulary_game_sessions").insert({
        profile_id: profile.id,
        game_type: "idioms",
        total_questions: questions.length,
        correct_count: correctCountRef.current,
        xp_awarded: xpAwardedRef.current,
      }),
    );
  }

  // A right answer moves on by itself. A wrong one waits for the learner: the
  // right phrase and its example used to vanish before they could be read.
  useEffect(() => {
    if (wasCorrect !== true) return;
    const timer = setTimeout(goNext, 1400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wasCorrect]);

  if (loading || questions === null) {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <IconBadge icon={MessagesSquare} tone="accent" className="mx-auto" />
        <h1 className="text-2xl font-bold">התרגיל הזה עוד לא זמין</h1>
        <p className="mt-2 text-muted">ניבים ופעלים דו-מיליים מתווספים בהדרגה. כדאי לחזור לבדוק בקרוב.</p>
      </div>
    );
  }

  if (finished) {
    const accuracy = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <IconBadge icon={Trophy} tone="accent" className="mx-auto" />
        <h1 className="text-2xl font-bold">סיימתם את אתגר הניבים</h1>
        <GameCompletionScore>{accuracy}%</GameCompletionScore>
        <p className="mt-2 text-muted">{correctCount} מתוך {questions.length} נכונות</p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onReplay}
            className="px-6 py-3 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            עוד סיבוב
          </motion.button>
          <MotionLink
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            href="/idioms"
            className="px-6 py-3 rounded-lg border border-card-border font-medium hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            חזרה לרשימת הניבים
          </MotionLink>
        </div>
      </div>
    );
  }

  const item = questions[index];

  return (
    <PracticeGate>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="sr-only">אתגר ניבים ופעלים דו-מיליים</h1>
        <p className="text-sm text-muted mb-4">
          שאלה {index + 1} מתוך {questions.length}
        </p>
        <div className="h-1.5 rounded-full bg-background-2 overflow-hidden mb-8">
          <div
            className="h-full bg-primary transition-[width] duration-300"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>

        <motion.div
          key={index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="bg-card border border-card-border rounded-lg p-6 sm:p-8"
        >
          <p className="text-sm text-muted">איזה ביטוי מתאים למשמעות הבאה?</p>
          <p className="mt-2 font-pen text-2xl text-accent-hover">{item.promptHe}</p>

          <div className="mt-5 space-y-2">
            {item.options.map((option, i) => {
              const isCorrectOption = i === item.correctIndex;
              const isSelected = selected === i;
              let stateClass = "border-card-border hover:border-primary/40";
              if (locked && isCorrectOption) stateClass = "border-success bg-success/10";
              else if (locked && isSelected && !isCorrectOption) stateClass = "border-danger bg-danger/10";
              else if (isSelected) stateClass = "border-primary bg-primary/5";
              return (
                <button
                  key={i}
                  disabled={locked}
                  onClick={() => submitAnswer(i)}
                  className={`w-full flex items-center justify-between gap-2 text-right px-4 py-3 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 disabled:cursor-default ${stateClass}`}
                >
                  <EnglishText>{option}</EnglishText>
                  {locked && isCorrectOption && <CheckCircle2 size={18} className="text-success shrink-0" />}
                  {locked && isSelected && !isCorrectOption && <XCircle size={18} className="text-danger shrink-0" />}
                </button>
              );
            })}
          </div>

          {wasCorrect !== null && (
            <div role="status">
              <motion.p
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                className={`mt-4 flex items-center gap-1.5 text-lg font-bold ${wasCorrect ? "text-success" : "text-danger"}`}
              >
                {wasCorrect ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                {wasCorrect ? "נכון." : `לא בדיוק. הביטוי הנכון: "${item.options[item.correctIndex]}"`}
              </motion.p>
              <EnglishText as="p" className="mt-1 text-sm text-muted">
                {item.exampleEn}
              </EnglishText>
              {!wasCorrect && (
                <button
                  ref={nextRef}
                  type="button"
                  onClick={goNext}
                  className="mt-4 w-full min-h-12 px-4 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  {index + 1 < questions.length ? "לביטוי הבא" : "לסיום"}
                </button>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </PracticeGate>
  );
}
