"use client";

import { ENGLISH_TEXT_INPUT } from "@/lib/utils/inputProps";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GraduationCap, BookOpenText, Layers, SkipForward, Pause, ArrowLeft } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import { placementInstructionHe } from "@/lib/placement/instructionHe";
import { optionOrder } from "@/lib/utils/shuffle";
import AiConsentGate from "@/components/AiConsentGate";
import { useAuth } from "@/context/AuthProvider";
import { supabase } from "@/lib/supabase/browserClient";
import SentenceAudioButtons from "@/components/SentenceAudioButtons";
import type { PlacementQuestion } from "@/types/database";
import type { BagrutStudyUnits } from "@/lib/content/bagrut/moduleFormats";
import { BAGRUT_PLACEMENT_SECTIONS } from "@/lib/content/bagrut/placementItems";
import BagrutCredit from "@/components/BagrutCredit";
import { placementResumePoint } from "@/lib/assessment/placementResume";
import { partAt, placementParts } from "@/lib/placement/parts";
import { PlacementFinishing, PlacementResultView, type PlacementResult } from "@/components/placement/PlacementResult";

import { EASE_OUT } from "@/lib/motion/easing";

const WRITING_SAMPLE_PROMPT_HE =
  "כתבו 2-4 משפטים באנגלית על עצמכם: מה שמכם, מאיפה אתם, ודבר אחד שאתם אוהבים לעשות.";

// Fill-in-the-blank prompts mark the missing word with a run of underscores
// in the source text (e.g. "She ___ a teacher."), but content authors don't
// all type the same number of them — and a blank whose width happens to
// match the missing word's length gives away how many letters it has. This
// renders every such run as the same fixed-width line regardless of how
// many underscores are actually in the text, so the blank never hints at
// the answer. Screen readers get "מילה חסרה" instead of a run of literal
// underscore characters (mostly ignored by TTS anyway).
function renderPromptWithUniformBlanks(prompt: string): ReactNode[] {
  return prompt.split(/(_{2,})/g).map((part, i) =>
    /^_{2,}$/.test(part) ? (
      <span key={i} role="img" className="inline-block w-14 align-middle border-b-2 border-current mx-1" aria-label="מילה חסרה">
        &nbsp;
      </span>
    ) : (
      part
    )
  );
}

type Goal = "general" | BagrutStudyUnits;

const GOAL_OPTIONS: { value: Goal; label: string; hint: string }[] = [
  { value: "general", label: "אנגלית באופן כללי", hint: "בלי הכנה לבגרות" },
  { value: 3, label: "בגרות 3 יח״ל", hint: "מודולים A, B, C" },
  { value: 4, label: "בגרות 4 יח״ל", hint: "מודולים C, D, E" },
  { value: 5, label: "בגרות 5 יח״ל", hint: "מודולים E, F, G" },
];

// A test left unfinished (a call, the app closed in the background, a
// stray swipe back) can be picked up for this long. In the data, three
// learners lost 19, 20 and all 28 answers and had to start over; one of
// them never finished.
const RESUME_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

const ANSWER_SHOWN_MS = 350;

const CONNECTION_ERROR ="לא הצלחנו לשמור. בדקו את החיבור לאינטרנט ונסו שוב.";

interface Resumable {
  testId: string;
  answered: number;
  nextIndex: number;
}

export default function PlacementPage() {
  const router = useRouter();
  const { session, profile, loading: authLoading } = useAuth();
  const [questions, setQuestions] = useState<PlacementQuestion[] | null>(null);
  const [testId, setTestId] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showWritingStep, setShowWritingStep] = useState(false);
  const [writingSample, setWritingSample] = useState("");
  const [writingOpen, setWritingOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  // The state above only reaches choose() after a re-render, so taps that
  // come before it (a fast double tap) would each pass a check on it.
  const savingRef = useRef(false);
  // Same-tick guards for the start and goal buttons: `starting` and
  // `savingGoal` only change after a re-render, so a fast double click
  // could otherwise create two tests or save twice.
  const startingRef = useRef(false);
  const savingGoalRef = useRef(false);
  const [finishing, setFinishing] = useState(false);
  const [finishingWithWriting, setFinishingWithWriting] = useState(false);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [showGoalStep, setShowGoalStep] = useState(false);
  const [savingGoal, setSavingGoal] = useState(false);
  const [showBagrutStep, setShowBagrutStep] = useState(false);
  const [bagrutAnswers, setBagrutAnswers] = useState<(number | null)[]>([]);
  // undefined while checking, null when there's nothing to resume.
  const [resumable, setResumable] = useState<Resumable | null | undefined>(undefined);

  // A new Google/Apple sign-up, or an email sign-up back from the
  // confirmation link, has no profile yet. proxy.ts now sends them to setup
  // before this page; this stays as a fallback, because without a profile
  // the questions never load and the learner sat on "טוען..." forever (three
  // real sign-ups in October). Setup then returns to the dashboard and so to
  // this test.
  useEffect(() => {
    if (!authLoading && session && !profile) {
      router.replace("/profile/setup");
    }
  }, [authLoading, session, profile, router]);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from("placement_questions")
      .select("*")
      .eq("status", "published")
      .order("sort_order")
      .then(({ data }) => setQuestions(data ?? []));
  }, [profile]);

  // The learner's latest unfinished test, if it has answers (see
  // placementResumePoint for where it picks up).
  useEffect(() => {
    if (!profile || !questions) return;
    const since = new Date(Date.now() - RESUME_WINDOW_MS).toISOString();
    supabase
      .from("placement_tests")
      .select("id")
      .eq("profile_id", profile.id)
      .eq("status", "in_progress")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(async ({ data: test }) => {
        if (!test) return setResumable(null);
        const { data: answers } = await supabase.from("placement_test_responses").select("question_id").eq("placement_test_id", test.id);
        const point = placementResumePoint(
          questions.map((q) => q.id),
          (answers ?? []).map((a) => a.question_id)
        );
        setResumable(point ? { testId: test.id, ...point } : null);
      });
  }, [profile, questions]);

  if (authLoading || questions === null || (questions.length > 0 && resumable === undefined)) {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">
        מבחן הרמה עוד לא זמין.
      </div>
    );
  }

  // Preselect what the learner told us before (on /bagrut or an earlier
  // test). Someone who never answered has nothing preselected and has to
  // choose before starting.
  const chosenGoal: Goal | null = goal ?? profile?.bagrut_units ?? null;
  const bagrutUnits = chosenGoal !== null && chosenGoal !== "general" ? chosenGoal : null;
  const bagrutSection = bagrutUnits ? BAGRUT_PLACEMENT_SECTIONS[bagrutUnits] : null;

  // The goal question ("בגרות?") used to come first, one more decision
  // before the first question; it now comes after the last one, where it
  // is needed (2026-12-08). Of the tests started, most were left before the
  // first answer.
  async function handleStart() {
    if (!profile || startingRef.current) return;
    startingRef.current = true;
    setStarting(true);
    const { data: test } = await supabase.from("placement_tests").insert({ profile_id: profile.id }).select().single();
    startingRef.current = false;
    setStarting(false);
    // Without a test to record into, answers and the skip button do nothing,
    // so the learner would be stuck on the first question.
    if (!test) {
      setError(CONNECTION_ERROR);
      return;
    }
    setError(null);
    setTestId(test.id);
    setStarted(true);
  }

  function handleResume() {
    if (!resumable) return;
    setTestId(resumable.testId);
    setStarted(true);
    if (resumable.nextIndex < questions!.length) {
      setIndex(resumable.nextIndex);
    } else {
      setShowGoalStep(true);
    }
  }

  // After the last question: the goal, saved on the profile, then the
  // Bagrut passage for those preparing for it, then the writing step.
  async function handleGoalChosen() {
    if (!profile || savingGoalRef.current || chosenGoal === null) return;
    savingGoalRef.current = true;
    setSavingGoal(true);
    if ((profile.bagrut_units ?? null) !== bagrutUnits) {
      // Not saved is not a dead end: the units still travel with the
      // result request below, and the profile can be set again on /bagrut.
      await supabase.from("profiles").update({ bagrut_units: bagrutUnits }).eq("id", profile.id);
    }
    savingGoalRef.current = false;
    setSavingGoal(false);
    setBagrutAnswers(bagrutSection ? bagrutSection.questions.map(() => null) : []);
    setShowGoalStep(false);
    if (bagrutSection) setShowBagrutStep(true);
    else setShowWritingStep(true);
  }

  if (!started) {
    const partCount = placementParts(questions.map((q) => q.skill_area)).length;
    return (
      <div className="max-w-3xl mx-auto px-4 pt-10 pb-16">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}>
          {resumable && (
            <section aria-labelledby="resume-title" className="relative mb-8 overflow-hidden rounded-lg border border-primary bg-card p-5 sm:p-6">
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
              <h2 id="resume-title" className="text-lg font-black">יש לכם מבחן באמצע</h2>
              <p className="mt-1 text-muted leading-relaxed">
                {resumable.nextIndex < questions.length
                  ? `עניתם על ${resumable.answered} מתוך ${questions.length} שאלות. אפשר להמשיך בדיוק מהמקום שבו עצרתם.`
                  : "עניתם על כל השאלות. נשארו רק כמה צעדים קצרים, ואז מקבלים את הרמה."}
              </p>
              <button
                type="button"
                onClick={handleResume}
                className="game-press mt-4 inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
              >
                להמשיך מהמקום שעצרתם
              </button>
            </section>
          )}
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.05]">מבחן רמה</h1>
          <p className="mt-3 max-w-xl text-lg text-muted leading-relaxed">
            בודקים איפה האנגלית שלכם עומדת, כדי שהתרגול יתחיל בדיוק ברמה שלכם. לא מבחן עם ציון: אין כאן הצלחה או כישלון.
          </p>

          {/* What the next ten minutes are, in three plain facts. */}
          <ul className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-card-border bg-card-border sm:grid-cols-3">
            {[
              { Icon: Layers, title: `${partCount} חלקים קצרים`, body: "מילים ודקדוק, קריאה והאזנה. כ-10 דקות בסך הכול." },
              { Icon: SkipForward, title: "לא יודעים? מדלגים", body: "השאלות נהיות קשות בכוונה, כדי למצוא את הגבול שלכם." },
              { Icon: Pause, title: "אפשר לעצור באמצע", body: "התשובות נשמרות, וממשיכים מאותו מקום עד שבוע." },
            ].map(({ Icon, title, body }) => (
              <li key={title} className="flex flex-col gap-1 bg-card px-4 py-4">
                <Icon size={17} aria-hidden="true" className="text-primary" />
                <span className="font-bold">{title}</span>
                <span className="text-sm text-muted leading-relaxed">{body}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              onClick={handleStart}
              aria-disabled={starting || undefined}
              className="game-press inline-flex items-center justify-center gap-2 min-h-13 px-8 rounded-lg bg-primary text-primary-ink text-lg font-bold hover:bg-primary-hover transition-[background-color,opacity,transform] duration-150 aria-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              {starting ? "מתחילים..." : resumable ? "להתחיל מבחן חדש" : "להתחיל"}
            </button>
            <p className="text-xs text-muted">הערכה פנימית של Saylo לפי סולם CEFR, לא מבחן רשמי.</p>
          </div>
          {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
        </motion.div>
      </div>
    );
  }

  if (result) {
    return <PlacementResultView result={result} />;
  }

  const question = questions[index];
  const isLast = index === questions.length - 1;

  async function submitFinal(sample: string) {
    if (!testId) return;
    setFinishingWithWriting(sample.trim().length > 0);
    setFinishing(true);
    setError(null);
    // This call has no upper bound otherwise — it waits on two sequential
    // Claude calls (writing sample scoring, then the summary), which can
    // legitimately take a while. Without a timeout, a request that hangs
    // (weak connection, the app backgrounded mid-request) leaves the
    // learner stuck on "מנתח את התוצאות שלכם..." with no way back; see the
    // same fix on account deletion for the same underlying gap.
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 30_000);
    try {
      const res = await fetch("/api/ai/placement-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          placementTestId: testId,
          writingSample: sample,
          bagrutUnits,
          bagrutAnswers: bagrutUnits ? bagrutAnswers : undefined,
        }),
        signal: timeout.signal,
      });
      if (!res.ok) throw new Error("request failed");
      const data = (await res.json()) as PlacementResult;
      setResult(data);
    } catch {
      setError("אירעה שגיאה בניתוח התוצאות. נסו שוב.");
    } finally {
      clearTimeout(timer);
      setFinishing(false);
    }
  }

  // One tap answers: the choice is saved and the next question comes up by
  // itself. It was pick, then "הבא", twice the taps over the whole test;
  // of the learners who never finished it, two pressed start and left
  // without answering the first question.
  async function choose(choice: number) {
    if (!testId || !profile || savingRef.current) return;

    // A second tap while the answer is saving would record it twice and
    // jump over the next question.
    savingRef.current = true;
    setSaving(true);
    setSelected(choice);
    const isCorrect = choice === question.correct_index;
    // Long enough to see which answer was taken before the question moves.
    const [{ error: saveError }] = await Promise.all([
      supabase.from("placement_test_responses").insert({
        placement_test_id: testId,
        question_id: question.id,
        selected_index: choice,
        is_correct: isCorrect,
      }),
      new Promise((resolve) => setTimeout(resolve, ANSWER_SHOWN_MS)),
    ]);
    // Released together with the move to the next question, which also
    // clears the selection.
    savingRef.current = false;
    setSaving(false);
    // Moving on anyway would lose the answer without a word (it would then
    // count as skipped); staying lets the learner tap an answer again.
    if (saveError) {
      setError(CONNECTION_ERROR);
      return;
    }
    setError(null);

    if (!isLast) {
      setIndex((i) => i + 1);
      setSelected(null);
      return;
    }

    goToEndSteps();
  }

  function goToEndSteps() {
    setShowGoalStep(true);
  }

  // No response is recorded for a skipped question. It is not counted
  // wrong: the server scores it as a guess would score on average (a
  // quarter of a point), so skipping neither costs nor gains anything over
  // guessing (see placementScore). A skill with no answers at all still
  // shows "לא נבדק הפעם" on the results screen.
  function handleSkip() {
    // While an answer is saving, the question moves on by itself.
    if (!testId || savingRef.current) return;
    setSelected(null);
    setError(null);
    if (!isLast) {
      setIndex((i) => i + 1);
      return;
    }
    goToEndSteps();
  }

  if (finishing) {
    return <PlacementFinishing withWriting={finishingWithWriting} />;
  }

  if (showGoalStep) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <p className="text-sm text-muted mb-4">סיימתם את כל השאלות. עוד שאלה אחת עליכם:</p>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          className="bg-card border border-card-border rounded-lg p-6 sm:p-8"
        >
          <fieldset>
            <legend className="text-xl font-black tracking-tight">בשביל מה אתם לומדים?</legend>
            <p className="mt-1 text-sm text-muted leading-relaxed">
              מי שמתכוננים לבגרות יקבלו עכשיו גם קטע קריאה קצר בפורמט הבגרות, לפי מספר היחידות.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {GOAL_OPTIONS.map((option) => {
                const active = chosenGoal === option.value;
                return (
                  <button
                    key={String(option.value)}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setGoal(option.value)}
                    className={`game-press flex items-center gap-3 rounded-lg border px-4 py-3.5 text-start transition-[background-color,border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                      active ? "border-primary bg-primary/[0.07]" : "border-card-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${active ? "border-primary" : "border-card-border"}`}
                    >
                      {active && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 font-bold">
                        {option.value !== "general" && <GraduationCap size={15} aria-hidden="true" className="text-primary" />}
                        {option.label}
                      </span>
                      <span className="block text-xs text-muted">{option.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <button
            type="button"
            onClick={handleGoalChosen}
            disabled={chosenGoal === null}
            aria-disabled={savingGoal || undefined}
            className="game-press mt-6 w-full min-h-12 px-4 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-[background-color,opacity,transform] duration-150 disabled:opacity-50 aria-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            {chosenGoal === null ? "בחרו אחת כדי להמשיך" : "המשך"}
          </button>
        </motion.div>
      </div>
    );
  }

  if (showBagrutStep && bagrutSection) {
    const answered = bagrutAnswers.filter((a) => a !== null).length;
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="relative overflow-hidden bg-card border border-card-border rounded-lg p-6 sm:p-8">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
          <h1 className="text-xl font-bold flex items-center gap-2">
            <GraduationCap size={20} aria-hidden="true" className="text-primary shrink-0" />
            קטע קריאה בפורמט הבגרות ({bagrutSection.units} יח״ל)
          </h1>
          <p className="mt-1 text-sm text-muted leading-relaxed">
            הקטע קצר יותר מזה שבבחינה, אבל השאלות הן מאותם סוגים: רעיון מרכזי, פרטים מהטקסט, מילות הפניה והסקת
            מסקנות. אפשר לחזור לקטע תוך כדי.
          </p>
          <BagrutCredit className="mt-3" />

          <h2 className="mt-6 flex items-center gap-2 font-bold text-sm text-muted">
            <BookOpenText size={16} aria-hidden="true" /> הבנת הנקרא
          </h2>
          <EnglishText as="h3" className="mt-2 text-lg font-bold">
            {bagrutSection.titleEn}
          </EnglishText>
          <EnglishText as="div" className="mt-2 leading-relaxed whitespace-pre-line font-content">
            {bagrutSection.passageEn}
          </EnglishText>
        </div>

        <ol className="mt-6 space-y-4">
          {bagrutSection.questions.map((q, qi) => (
            <li key={qi} className="bg-card border border-card-border rounded-lg p-5">
              <p className="text-xs text-muted">
                {qi + 1}. {q.formatHe}
              </p>
              <EnglishText as="p" className="mt-1.5 font-medium leading-relaxed">
                {renderPromptWithUniformBlanks(q.promptEn)}
              </EnglishText>
              <div className="mt-3 space-y-2" role="radiogroup" aria-label={`שאלה ${qi + 1}`}>
                {optionOrder(q.options.length, q.promptEn).map((oi) => {
                  const option = q.options[oi];
                  const active = bagrutAnswers[qi] === oi;
                  return (
                    <button
                      key={oi}
                      dir={/[֐-׿]/.test(option) ? "rtl" : "ltr"}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setBagrutAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                      className={`w-full text-start px-4 py-2.5 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                        active ? "border-primary bg-primary/5" : "border-card-border hover:border-primary/40"
                      }`}
                    >
                      <EnglishText>{option}</EnglishText>
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={() => {
            setShowBagrutStep(false);
            setShowWritingStep(true);
          }}
          className="mt-6 w-full px-4 py-2.5 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          {answered === bagrutSection.questions.length
            ? "לשלב האחרון"
            : `לשלב האחרון (נענו ${answered} מתוך ${bagrutSection.questions.length})`}
          <ArrowLeft size={18} aria-hidden="true" className="inline-block ms-1.5 align-[-4px]" />
        </button>
      </div>
    );
  }

  if (showWritingStep) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          className="bg-card border border-card-border rounded-lg p-6 sm:p-8"
        >
          <h1 className="text-2xl font-black tracking-tight">זהו, סיימתם.</h1>
          <p className="mt-1 text-muted leading-relaxed">הרמה שלכם מוכנה, לכל מיומנות בנפרד.</p>

          {/* The way to the level comes first and is always open: with
              nothing written the result comes from the answers alone, with
              no AI. The writing sample sat on top with the AI notice before
              it, and the way out below both; a learner who answered every
              question stopped here (27.9) and never got a level. */}
          {!writingOpen && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => submitFinal("")}
              className="mt-6 w-full min-h-12 px-4 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              לראות את הרמה שלי
            </motion.button>
          )}

          {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}

          <div className="mt-6 border-t border-card-border pt-5">
            {!writingOpen ? (
              <button
                type="button"
                onClick={() => setWritingOpen(true)}
                className="w-full text-start rounded-lg px-1 py-1 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
              >
                <span className="font-bold text-primary">רוצים שנעריך גם את הכתיבה?</span>
                <span className="block text-sm text-muted">2-4 משפטים באנגלית על עצמכם. לא חובה.</span>
              </button>
            ) : (
              <>
                <p className="font-medium text-lg">{WRITING_SAMPLE_PROMPT_HE}</p>
                {/* The writing sample is read by the AI, so the text box only
                    appears once the learner has agreed to that. */}
                <AiConsentGate compact declineHref={null}>
                  <textarea
                    {...ENGLISH_TEXT_INPUT}
                    aria-label="דגימת כתיבה למבחן ההתחלה"
                    value={writingSample}
                    onChange={(e) => setWritingSample(e.target.value)}
                    rows={5}
                    placeholder="Write your answer here..."
                    className="mt-4 w-full px-4 py-3 rounded-lg border border-card-border bg-card font-content focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </AiConsentGate>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => submitFinal(writingSample)}
                  className="mt-6 w-full min-h-12 px-4 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  {writingSample.trim() ? "לשלוח ולראות את הרמה שלי" : "בלי כתיבה, לראות את הרמה שלי"}
                </motion.button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  const parts = placementParts(questions.map((q) => q.skill_area));
  const current = partAt(parts, index);

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      {/* At the first question of a new part, the part just finished is
          named, so the step forward is felt without an extra tap. */}
      {current && index > 0 && index === current.part.start && (
        <p className="mb-3 text-sm font-bold text-primary">חלק {current.number - 1} מאחוריכם.</p>
      )}
      {current ? (
        <p className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
          <span className="font-bold">
            חלק {current.number} מתוך {parts.length}: {current.part.label}
          </span>
          <span className="text-muted tabular-nums">
            שאלה {index - current.part.start + 1} מתוך {current.part.size}
          </span>
        </p>
      ) : (
        <p className="text-sm text-muted mb-4">
          שאלה {index + 1} מתוך {questions.length}
        </p>
      )}
      {/* One segment per part, so the end of a part is in sight. */}
      <div className="mb-8 flex gap-1" aria-hidden="true">
        {parts.map((p) => (
          <div key={p.start} className="h-1.5 rounded-full bg-background-2 overflow-hidden" style={{ flexGrow: p.size }}>
            <div
              className="h-full bg-primary transition-[width] duration-300"
              style={{ width: `${Math.min(1, Math.max(0, (index + 1 - p.start) / p.size)) * 100}%` }}
            />
          </div>
        ))}
      </div>

      <motion.div
        key={index}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="bg-card border border-card-border rounded-lg p-6 sm:p-8"
      >
        {question.skill_area === "listening" && question.audio_text ? (
          <div>
            {placementInstructionHe(question.prompt) && (
              <p className="mb-1.5 text-sm text-muted">{placementInstructionHe(question.prompt)}</p>
            )}
            <EnglishText as="p" className="font-medium text-lg mb-3">
              {renderPromptWithUniformBlanks(question.prompt)}
            </EnglishText>
            <SentenceAudioButtons key={question.id} text={question.audio_text} />
          </div>
        ) : (
          <>
            {placementInstructionHe(question.prompt) && (
              <p className="mb-1.5 text-sm text-muted">{placementInstructionHe(question.prompt)}</p>
            )}
            <EnglishText as="p" className="font-medium text-lg">
              {renderPromptWithUniformBlanks(question.prompt)}
            </EnglishText>
          </>
        )}

        <div className="mt-4 space-y-2">
          {optionOrder(question.options.length, question.id).map((i) => (
            <motion.button
              key={i}
              type="button"
              dir={/[֐-׿]/.test(question.options[i]) ? "rtl" : "ltr"}
              whileHover={saving ? undefined : { x: -2 }}
              whileTap={saving ? undefined : { scale: 0.98 }}
              onClick={() => choose(i)}
              aria-disabled={saving}
              className={`w-full min-h-12 text-start px-4 py-3 rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                selected === i ? "border-primary bg-primary/10" : saving ? "border-card-border" : "border-card-border hover:border-primary/40"
              }`}
            >
              <EnglishText>{question.options[i]}</EnglishText>
            </motion.button>
          ))}
        </div>
        {index === 0 && <p className="mt-3 text-xs text-muted">לוחצים על התשובה, והשאלה הבאה עולה לבד.</p>}
        {/* The top two levels: in the data most learners get these wrong
            (0-36% right), eight in a row for the words part. Said plainly,
            so a hard question reads as the test working, not as failing. */}
        {(question.cefr_level === "C1" || question.cefr_level === "C2") && (
          <p className="mt-3 text-sm text-muted leading-relaxed">
            זו שאלה מהרמות הכי גבוהות, ורוב הלומדים לא יודעים אותה. לא בטוחים? דלגו בלי חשש.
          </p>
        )}

        {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}

        <button
          type="button"
          onClick={handleSkip}
          className="mt-4 w-full px-4 py-2 rounded-lg text-sm text-muted font-medium hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          לא יודעים? דלגו לשאלה הבאה
        </button>
      </motion.div>
    </div>
  );
}
