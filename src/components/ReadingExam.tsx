"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Timer, ChevronDown, ChevronUp, MessageSquareText, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import { useAiConsent } from "@/components/AiConsentGate";
import { startAttempt } from "@/lib/exercises/recordAttempt";
import { correctAnswerLabel } from "@/lib/exercises/correctAnswerLabel";
import { playCorrectSound, playIncorrectSound, playCompleteSound } from "@/lib/sound/effects";
import McqQuestion from "@/components/McqQuestion";
import ReadingResponseForm from "@/components/ReadingResponseForm";
import ReadingTextViewer from "@/components/ReadingTextViewer";
import TextRights from "@/components/TextRights";
import PracticeGate from "@/components/PracticeGate";
import EnglishText from "@/components/EnglishText";
import MotionLink from "@/components/MotionLink";
import { GameHud, type RoundResult } from "@/components/games/GameKit";
import { getActiveUnit, nextStepHref, pathInUnit } from "@/lib/content/courseSession";
import { questionsNeeded } from "@/lib/content/questionsRule";
import type { VocabularyLookupEntry } from "@/lib/content/vocabulary";
import type { Exercise, ReadingText, ReadingOpenQuestion, CefrLevel } from "@/types/database";
import type { McqResponse } from "@/types/exercises";

import { EASE_OUT } from "@/lib/motion/easing";
import { useTimeFactor, withExtraTime } from "@/lib/a11y/timeFactor";
// Timed portion only (the initial read stays untimed) — sized for a full
// 7-MCQ + 3-open-question exam on a genuinely multi-paragraph passage,
// not the old quick 2-question check.
const EXAM_MINUTES: Record<CefrLevel, number> = { A1: 18, A2: 20, B1: 25, B2: 30, C1: 35, C2: 40 };

const subscribeNever = () => () => {};

interface ReadingExamProps {
  text: ReadingText;
  exercises: Exercise[];
  openQuestions: ReadingOpenQuestion[];
  vocabByWord: Record<string, VocabularyLookupEntry>;
}

type Phase = "intro" | "exam" | "finished";

interface McqOutcome {
  prompt: string;
  correct: boolean;
}

interface OpenOutcome {
  score: number;
  feedback_he: string;
  model_answer_en: string;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// The whole post-passage flow: an untimed read, then — the actual test-
// taking skill being practiced — a timed round of MCQs and open questions
// where the passage stays one tap away instead of disappearing, because
// re-scanning the text while answering (not memorizing it up front) is
// the real skill. Ends with a holistic AI wrap-up across the whole
// attempt, not just each open question's own per-answer feedback.
export default function ReadingExam({ text, exercises, openQuestions, vocabByWord }: ReadingExamProps) {
  const { profile } = useAuth();
  const aiConsented = useAiConsent();
  // Opened as a step of a course unit (courseSession.ts): a calm step, not
  // an exam. Before (2026-12-08) an A1 learner whose unit card said "6
  // דק׳" met "מבחן הבנה: 18 דקות · 7 שאלות + 3 שאלות פתוחות" with a timer
  // as the main button, and the end of it led to the list of all texts
  // instead of back to the unit. In a step: the comprehension questions
  // only, untimed and one tap each; the open questions stay an optional
  // extra; the end leads to the unit's next step.
  // sessionStorage only exists in the browser: nothing on the server pass.
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const active = mounted ? getActiveUnit() : null;
  const unit = active && pathInUnit(`/reading/${text.id}`, active.paths) ? active : null;
  const unitHref = unit ? `/course/${unit.id}` : null;
  const nextHref = unit ? nextStepHref(unit.id, `/reading/${text.id}`) : null;
  const [includeOpen, setIncludeOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("intro");
  const [stepIndex, setStepIndex] = useState(0);
  const [answeredThisStep, setAnsweredThisStep] = useState(false);
  // The question on the screen, for an AI check that comes back after the
  // learner has skipped on: it belongs to its own question, not to this one.
  const stepRef = useRef(0);
  // What the top bar's segments show: right/wrong for MCQs, "done" for
  // open questions (graded 0–100 by AI, not right/wrong).
  const [stepResults, setStepResults] = useState<Record<number, RoundResult>>({});
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [showPassage, setShowPassage] = useState(false);
  const [mcqOutcomes, setMcqOutcomes] = useState<McqOutcome[]>([]);
  // Keyed by open question id rather than appended, so retrying a failed
  // grading call (the "נסו שוב" button in ReadingResponseForm) replaces
  // that question's own result instead of adding a second, stale entry
  // alongside it.
  const [openOutcomesById, setOpenOutcomesById] = useState<Record<string, OpenOutcome>>({});
  const [summary, setSummary] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const totalSeconds = withExtraTime(EXAM_MINUTES[text.cefr_level] * 60, useTimeFactor());
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [timedMode, setTimedMode] = useState(true);

  const mcqCount = exercises.length;
  const openCount = openQuestions.length;
  const totalSteps = unit && !includeOpen ? mcqCount : mcqCount + openCount;
  const hasExam = mcqCount + openCount > 0;

  const currentExercise = stepIndex < mcqCount ? exercises[stepIndex] : null;
  const currentOpenQuestion = stepIndex >= mcqCount && stepIndex < totalSteps ? openQuestions[stepIndex - mcqCount] : null;
  // Ordered the same way the questions were presented, and only the
  // ones actually answered — a question left ungraded (e.g. time ran
  // out before it was submitted) simply isn't in this list.
  const openOutcomes = openQuestions
    .map((q) => openOutcomesById[q.id])
    .filter((o): o is OpenOutcome => o !== undefined);

  async function finishExam() {
    if (phase === "finished") return;
    setPhase("finished");
    playCompleteSound();
    // The written wrap-up comes from the AI, so it is only requested once the
    // learner has agreed to that sharing; the scores themselves don't need it.
    if (!profile || !aiConsented) return;
    setSummaryLoading(true);
    try {
      const res = await fetch("/api/ai/reading-exam-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mcqResults: mcqOutcomes,
          openResults: openOutcomes.map((o) => ({ score: o.score, feedbackHe: o.feedback_he })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summaryHe);
      }
    } finally {
      setSummaryLoading(false);
    }
  }

  useEffect(() => {
    if (phase !== "exam" || !timedMode) return;
    if (timeLeft <= 0) {
      Promise.resolve().then(finishExam);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timedMode, timeLeft]);

  function startExam(timed: boolean) {
    setTimedMode(timed);
    setTimeLeft(totalSeconds);
    setStepIndex(0);
    stepRef.current = 0;
    setPhase("exam");
  }

  // A course step not passed yet: the questions again, from the first. The
  // step counts each question's latest answer (questionsRule.ts).
  function retryQuestions() {
    setMcqOutcomes([]);
    setStepResults({});
    setAnsweredThisStep(false);
    setLastCorrect(null);
    setSummary(null);
    startExam(false);
  }

  // A course step's optional extra, after its comprehension questions.
  function startOpenQuestions() {
    setIncludeOpen(true);
    setAnsweredThisStep(false);
    setLastCorrect(null);
    setStepIndex(mcqCount);
    stepRef.current = mcqCount;
    setPhase("exam");
  }

  function markStep(r: RoundResult) {
    setStepResults((prev) => ({ ...prev, [stepIndex]: r }));
  }

  function handleMcqSubmit(exercise: Exercise, response: McqResponse) {
    if (!profile || answeredThisStep) return;
    setAnsweredThisStep(true);
    // Graded locally, so the verdict is instant; saving the attempt carries on
    // in the background, in order.
    const attempt = startAttempt(profile.id, exercise, response as unknown as Record<string, unknown>);
    attempt.done.catch(() => undefined);
    setLastCorrect(attempt.isCorrect);
    markStep(attempt.isCorrect ? "correct" : "wrong");
    if (attempt.isCorrect) playCorrectSound();
    else playIncorrectSound();
    const prompt = (exercise.content as { prompt?: string }).prompt ?? "";
    setMcqOutcomes((prev) => [...prev, { prompt, correct: attempt.isCorrect }]);
  }

  function nextStep() {
    setAnsweredThisStep(false);
    setLastCorrect(null);
    const next = stepIndex + 1;
    stepRef.current = next;
    if (next >= totalSteps) {
      finishExam();
    } else {
      setStepIndex(next);
    }
  }

  // A correct MCQ answer moves on by itself after a beat, so it doesn't
  // feel abrupt. A wrong answer keeps "השאלה הבאה" as a deliberate click,
  // so the learner has to actually look at what they got wrong. Open
  // questions are excluded — their AI grade is a 0-100 score, not a
  // binary right/wrong, so there's no "correct" to auto-advance on.
  useEffect(() => {
    if (!answeredThisStep || lastCorrect !== true || !currentExercise) return;
    const timer = setTimeout(() => nextStep(), 1100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answeredThisStep, lastCorrect, currentExercise]);

  if (!hasExam) {
    return (
      <>
        <h2 className="mt-8 text-lg font-bold text-muted">הטקסט</h2>
        <div className="mt-3">
          <ReadingTextViewer bodyEn={text.body_en} vocabByWord={vocabByWord} textLevel={text.cefr_level} label="הבנת הנקרא" storyTitle={text.title_en} />
          <TextRights className="mt-3" />
        </div>
      </>
    );
  }

  if (phase === "intro") {
    return (
      <>
        <h2 className="mt-8 text-lg font-bold text-muted">הטקסט</h2>
        <div className="mt-3">
          <ReadingTextViewer bodyEn={text.body_en} vocabByWord={vocabByWord} textLevel={text.cefr_level} label="הבנת הנקרא" storyTitle={text.title_en} />
          <TextRights className="mt-3" />
        </div>

        {unit && mcqCount > 0 ? (
          <>
            <h2 className="mt-8 text-lg font-bold text-muted">שאלות הבנה</h2>
            <div className="mt-3 bg-card border border-card-border rounded-lg p-6 text-center">
              <p className="text-muted">{mcqCount} שאלות קצרות על הטקסט, בלי שעון. הטקסט נשאר פתוח בלחיצה.</p>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => startExam(false)}
                className="mt-5 w-full sm:w-auto min-h-12 px-8 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
              >
                לענות על השאלות
              </motion.button>
            </div>
          </>
        ) : (
          renderExamIntro()
        )}
      </>
    );
  }

  function renderExamIntro() {
    return (
      <>
        <h2 className="mt-8 text-lg font-bold text-muted">מבחן הבנה</h2>
        <div className="mt-3 bg-card border border-card-border rounded-lg p-6 text-center">
          <div className="inline-flex items-center gap-1.5 text-sm text-muted">
            <Timer size={15} />
            <span>
              {Math.round(totalSeconds / 60)} דקות · {mcqCount} שאלות רב-ברירה
              {openCount > 0 ? ` + ${openCount} שאלות פתוחות` : ""}
            </span>
          </div>
          <p className="mt-2 text-sm text-muted">
            הטקסט יישאר נגיש לחזרה בלחיצת כפתור לאורך כל המבחן, אז אין צורך לשנן אותו.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row gap-3 justify-center">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => startExam(true)}
              className="px-6 py-3 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              התחילו את המבחן בזמן
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => startExam(false)}
              className="px-6 py-3 rounded-lg bg-background-2 text-foreground font-medium border border-card-border hover:bg-card-border/40 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              תרגול ללא לחץ (ללא טיימר)
            </motion.button>
          </div>
        </div>
      </>
    );
  }

  if (phase === "finished") {
    const correctCount = mcqOutcomes.filter((o) => o.correct).length;
    const needed = questionsNeeded(mcqCount);
    const stepPassed = mcqCount === 0 || correctCount >= needed;
    const avgOpenScore =
      openOutcomes.length > 0
        ? Math.round(openOutcomes.reduce((sum, o) => sum + o.score, 0) / openOutcomes.length)
        : null;
    return (
      <div className="mt-8 text-center">
        {/* A course step is done at half right (questionsRule.ts); below
            that it said "you finished the step" while the unit still showed
            it open (walk, 2026-12-13: 2/7). */}
        <h2 className="text-2xl font-bold">{unit ? (stepPassed ? "סיימתם את השלב" : "השלב עוד לא הושלם") : "המבחן הושלם"}</h2>
        {mcqCount > 0 && (
          <p role="img" className="mt-2 chyron text-7xl text-primary tabular-nums" aria-label={`${correctCount} מתוך ${mcqCount} נכונות ברב-ברירה`}>
            {correctCount}/{mcqCount}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {mcqCount > 0 && <span className="text-sm text-muted">נכונות בשאלות הרב-ברירה</span>}
          {avgOpenScore !== null && (
            <span className="px-4 py-2 rounded-lg bg-card border border-card-border text-sm">
              ממוצע{" "}
              <EnglishText as="span" className="font-bold">
                {avgOpenScore}/100
              </EnglishText>{" "}
              בשאלות הפתוחות
            </span>
          )}
        </div>

        {unit && !stepPassed && (
          <div className="mt-5">
            <p className="text-muted">
              כדי להשלים את השלב צריך לפחות <span className="font-bold text-foreground tabular-nums">{needed}</span> תשובות
              נכונות מתוך <span className="tabular-nums">{mcqCount}</span>. אפשר לקרוא שוב את הטקסט ולענות מחדש.
            </p>
            <button
              type="button"
              onClick={retryQuestions}
              className="mt-3 inline-flex items-center justify-center min-h-11 px-5 rounded-lg border border-card-border bg-card font-bold hover:border-primary transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              לענות שוב על השאלות
            </button>
          </div>
        )}

        {openOutcomes.length > 0 && (
          <div className="mt-6 space-y-3 text-right">
            {openOutcomes.map((o, i) => (
              <div key={i} className="bg-primary/5 border border-primary/20 rounded-lg p-5">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm">שאלה פתוחה {i + 1}</p>
                  <span className="px-2.5 py-0.5 rounded-full bg-primary text-primary-ink text-xs font-bold">
                    {o.score}/100
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{o.feedback_he}</p>
              </div>
            ))}
          </div>
        )}
        {openCount > openOutcomes.length && (!unit || includeOpen) && timedMode && timeLeft <= 0 && (
          <p className="mt-4 text-sm text-muted">הזמן נגמר לפני שהספקתם לענות על כל השאלות הפתוחות. זה קורה, ובפעם הבאה כבר תדעו כמה זמן לתת לכל שאלה.</p>
        )}

        <div className="mt-6 bg-accent/5 border border-accent/25 rounded-lg p-6 text-right">
          <p className="font-bold flex items-center gap-1.5 text-accent-hover">
            <MessageSquareText size={16} aria-hidden="true" /> סיכום מהמורה
          </p>
          {summaryLoading ? (
            <p className="mt-2 text-sm text-muted">מכינים סיכום...</p>
          ) : (
            <p className="mt-2 leading-relaxed">{summary ?? "המבחן הסתיים. כדאי לחזור לשאלות שהיו קשות."}</p>
          )}
        </div>

        {unitHref ? (
          <div className="mt-8 flex flex-col items-center gap-3">
            <MotionLink
              whileTap={{ scale: 0.97 }}
              // The unit's next unfinished step after this text.
              href={nextHref ?? unitHref}
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-12 px-8 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              לשלב הבא ביחידה
            </MotionLink>
            {!includeOpen && openCount > 0 && (
              <button
                type="button"
                onClick={startOpenQuestions}
                className="min-h-11 px-4 rounded-lg text-sm text-primary font-medium hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
              >
                רוצים עוד אתגר? {openCount} שאלות פתוחות בכתיבה (לא חובה)
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <MotionLink
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              href="/reading"
              className="px-6 py-3 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              עוד טקסט
            </MotionLink>
          </div>
        )}
      </div>
    );
  }

  // phase === "exam"
  const stepNumber = Math.min(stepIndex + 1, totalSteps);
  const lowTime = timedMode && timeLeft <= 30;

  return (
    <PracticeGate>
      <div className="mt-8">
        <GameHud
          title={unit ? "שאלות הבנה" : "מבחן הבנה"}
          subtitle={`שאלה ${stepNumber} מתוך ${totalSteps}${timedMode || unit ? "" : " · בלי הגבלת זמן"}`}
          results={Array.from({ length: totalSteps }, (_, i) => stepResults[i] ?? null)}
          current={stepIndex}
          exitHref={unitHref ?? "/reading"}
          exitLabel={unit ? "יציאה, חזרה ליחידה" : "יציאה מהמבחן, חזרה לכל הטקסטים"}
          aside={
            timedMode ? (
              <div role="timer" className="shrink-0 flex items-center gap-1.5" aria-label={`נותר ${formatTime(timeLeft)}`}>
                <Timer size={16} aria-hidden="true" className={lowTime ? "text-danger" : "text-muted"} />
                <span aria-hidden="true" className={`chyron text-3xl tabular-nums ${lowTime ? "text-danger" : "text-foreground"}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            ) : undefined
          }
        />

        <button
          onClick={() => setShowPassage((v) => !v)}
          className="mt-3 flex items-center gap-1 text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 rounded"
        >
          {showPassage ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          {showPassage ? "הסתירו את הטקסט" : "הצג את הטקסט"}
        </button>

        <AnimatePresence initial={false}>
          {showPassage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <div className="mt-3 max-h-80 overflow-y-auto rounded-lg p-1 pb-3">
                <ReadingTextViewer bodyEn={text.body_en} vocabByWord={vocabByWord} textLevel={text.cefr_level} titleEn={text.title_en} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          key={stepIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="relative overflow-hidden mt-4 bg-card border border-card-border rounded-lg p-5 sm:p-7"
        >
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-primary" />
          {currentExercise && (
            <>
              <McqQuestion
                content={currentExercise.content}
                disabled={answeredThisStep}
                onSubmit={(response) => handleMcqSubmit(currentExercise, response)}
                instant={!!unit}
              />
              {answeredThisStep && lastCorrect !== null && (
                <>
                  <div
                    role="status"
                    className={`mt-4 flex items-center gap-1.5 text-sm font-medium ${
                      lastCorrect ? "text-success" : "text-danger"
                    }`}
                  >
                    {lastCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                    {lastCorrect ? "תשובה נכונה!" : "לא בדיוק"}
                  </div>
                  {!lastCorrect && (
                    <p className="mt-1 text-sm text-danger">
                      התשובה הנכונה:{" "}
                      <span className="font-medium">
                        {correctAnswerLabel(currentExercise.type, currentExercise.content)}
                      </span>
                    </p>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={nextStep}
                    className="mt-4 w-full px-4 py-2.5 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                  >
                    {stepIndex + 1 < totalSteps ? <>השאלה הבאה<ArrowLeft size={18} aria-hidden="true" className="inline-block ms-1.5 align-[-4px]" /></> : unit ? "סיום" : "סיום המבחן"}
                  </motion.button>
                </>
              )}
            </>
          )}

          {currentOpenQuestion && (
            <>
              <ReadingResponseForm
                key={currentOpenQuestion.id}
                readingTextId={text.id}
                questionId={currentOpenQuestion.id}
                questionEn={currentOpenQuestion.question_en}
                onGraded={(r) => {
                  setOpenOutcomesById((prev) => ({ ...prev, [currentOpenQuestion.id]: r }));
                  if (stepRef.current === stepIndex) setAnsweredThisStep(true);
                  markStep("done");
                }}
              />
              {!answeredThisStep && (
                // The answer is checked by the AI, which can fail, reach its
                // daily limit or be declined. None of those may keep someone
                // from the end of the exam and their score.
                <button
                  type="button"
                  onClick={nextStep}
                  className="mt-3 w-full min-h-11 px-4 rounded-lg text-sm text-muted font-medium hover:text-foreground hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  {stepIndex + 1 < totalSteps ? "לדלג על השאלה הזו" : "לדלג ולסיים"}
                </button>
              )}
              {answeredThisStep && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={nextStep}
                  className="mt-4 w-full px-4 py-2.5 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  {stepIndex + 1 < totalSteps ? <>השאלה הבאה<ArrowLeft size={18} aria-hidden="true" className="inline-block ms-1.5 align-[-4px]" /></> : unit ? "סיום" : "סיום המבחן"}
                </motion.button>
              )}
            </>
          )}
        </motion.div>
      </div>
    </PracticeGate>
  );
}
