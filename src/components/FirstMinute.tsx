"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Play, RotateCcw, SendHorizontal } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import EnglishText from "@/components/EnglishText";
import { playCompleteSound, playCorrectSound, playIncorrectSound } from "@/lib/sound/effects";
import { trackStep } from "@/lib/marketing/funnelClient";
import { useTypedEarly } from "@/lib/forms/useTypedEarly";
import {
  FIRST_SENTENCE_MAX_LENGTH,
  FIRST_SENTENCE_QUESTION,
  READY_SENTENCES,
  sentenceOf,
  type FirstSentenceResult,
} from "@/lib/ai/prompts/firstSentence";

type Step = "ask" | "think" | "fix" | "try" | "win";

const POINTS_FIX = 10;
const POINTS_CLEAN = 15;
const POINTS_TRY = 15;

const NOTES: Record<string, string> = {
  unclear: "לא הצלחתי לקרוא את זה כמשפט באנגלית. נסו משפט קצר, או בחרו אחד מהמשפטים המוכנים.",
  rate_limited: "הגעתם למספר המשפטים היומי בלי חשבון. אפשר להמשיך עם המשפטים המוכנים.",
  failed: "המורה לא זמין כרגע. אפשר לנסות שוב, או לבחור אחד מהמשפטים המוכנים.",
};

// The first minute on /try: instead of a quiz, the visitor says one sentence
// and the teacher answers it. One correction at most, one line of why, one
// go at the same rule, and a small win. A typed sentence is read by the AI
// teacher (/api/try/first-sentence); a ready sentence and the follow-up are
// answered on the device, so right/wrong never waits on the network.
export default function FirstMinute() {
  const { session } = useAuth();
  const id = useId();
  const [step, setStep] = useState<Step>("ask");
  const [input, setInput] = useState("");
  // Without this a sentence typed on a slow phone stood in the box with the
  // send button switched off.
  useTypedEarly({ [`${id}-input`]: setInput });
  const [said, setSaid] = useState("");
  const [result, setResult] = useState<FirstSentenceResult | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const tryRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const backToInput = useRef(false);
  // Set at once, before React re-renders, so a second press in the same
  // moment can't send the sentence twice.
  const sendingRef = useRef(false);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Keyboard and screen-reader users land on what just changed.
  useEffect(() => {
    if (step === "try") tryRef.current?.focus({ preventScroll: true });
    if (step === "win") winRef.current?.focus({ preventScroll: true });
    // Then bring this step's buttons (the answers, and at the end "create an
    // account") onto the screen if they aren't there. The dock's scroll margin
    // keeps them clear of the corner launchers.
    if (step === "fix" || step === "try" || step === "win") dockRef.current?.scrollIntoView({ block: "nearest" });
    // "עוד משפט" unmounts itself; put the learner back in the text box.
    if (step === "ask" && backToInput.current) {
      backToInput.current = false;
      inputRef.current?.focus();
    }
  }, [step]);

  const fixed = step === "fix" || step === "try" || step === "win";
  const firstPoints = result?.kind === "clean" ? POINTS_CLEAN : POINTS_FIX;
  const points = step === "win" ? firstPoints + POINTS_TRY : fixed ? firstPoints : 0;
  const talking = step === "ask" || step === "fix";
  const status =
    step === "think" ? "מקשיב לכם" : step === "win" ? "כל הכבוד" : talking ? "מדבר איתכם" : "התור שלכם";

  function show(next: FirstSentenceResult, sentence: string) {
    setSaid(sentence);
    setResult(next);
    setNote(null);
    setMisses(0);
    setStep("fix");
    playCorrectSound();
  }

  function pickReady(ready: FirstSentenceResult) {
    trackStep("try_start", "ready");
    show(ready, sentenceOf(ready));
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const sentence = input.replace(/\s+/g, " ").trim();
    if (step !== "ask" || sentence.length < 3 || sendingRef.current) return;
    sendingRef.current = true;
    trackStep("try_start", "sentence");
    setSaid(sentence);
    setNote(null);
    setStep("think");
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await fetch("/api/try/first-sentence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentence, consent: true }),
        signal: controller.signal,
      });
      const data = (await response.json().catch(() => null)) as (FirstSentenceResult & { error?: string }) | null;
      if (!response.ok || !data || data.error) {
        setNote(NOTES[data?.error ?? "failed"] ?? NOTES.failed);
        setStep("ask");
        return;
      }
      setInput("");
      show(data, sentence);
    } catch {
      if (controller.signal.aborted) return;
      setNote(NOTES.failed);
      setStep("ask");
    } finally {
      sendingRef.current = false;
    }
  }

  function answer(option: string) {
    if (!result || step !== "try") return;
    if (option === result.practice.answer) {
      setStep("win");
      playCompleteSound();
      // Reached the end screen (detail: misses on the way, as "fix0" etc.).
      trackStep("try_finish", `${result.kind}${misses}`);
    } else {
      setMisses((m) => m + 1);
      playIncorrectSound();
    }
  }

  function restart() {
    backToInput.current = true;
    setStep("ask");
    setResult(null);
    setSaid("");
    setMisses(0);
    setNote(null);
  }

  return (
    <section aria-labelledby={`${id}-title`} className="first-minute overflow-hidden rounded-lg">
      <header className="fm-head px-4 py-3 sm:px-5 sm:py-4">
        <div className="flex items-center gap-3">
          <div
            className="fm-orb flex size-13 shrink-0 items-center justify-center gap-[3px] rounded-full"
            data-talking={talking}
            aria-hidden="true"
          >
            <span className="fm-bar" />
            <span className="fm-bar" />
            <span className="fm-bar" />
            <span className="fm-bar" />
            <span className="fm-bar" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id={`${id}-title`} className="text-[17px] font-bold leading-tight">
              המורה של Saylo
            </h2>
            <p className="fm-muted text-[13px]">{status}</p>
          </div>
          <p className="flex flex-col items-center leading-none" aria-live="polite">
            <span className="text-[26px] font-extrabold tabular-nums" style={{ color: "var(--fm-blue)" }}>
              {points}
            </span>
            <span className="fm-muted mt-1 text-xs font-medium">נקודות</span>
          </p>
        </div>
        <div aria-hidden="true" className="mt-2.5 grid grid-cols-3 gap-1.5 sm:mt-3.5">
          <span className="fm-seg" data-on={step !== "ask"} />
          <span className="fm-seg" data-on={fixed} />
          <span className="fm-seg" data-on={step === "win"} />
        </div>
      </header>

      <div className="flex flex-col gap-3 px-4 py-4 sm:px-5 sm:py-5" aria-live="polite">
        {(step === "ask" || step === "think") && (
          <div className="fm-bubble max-w-[19rem] self-start px-4 py-3.5">
            <p className="leading-relaxed">היי. ספרו לי משהו אחד באנגלית, ואני אגיד לכם מה שמעתי.</p>
            <EnglishText as="p" className="mt-2 text-[21px] font-bold leading-snug">
              {FIRST_SENTENCE_QUESTION}
            </EnglishText>
          </div>
        )}

        {(step === "think" || step === "fix") && (
          <div className="fm-me max-w-[19rem] self-end px-4 py-3.5">
            <EnglishText as="p" className="text-lg font-medium leading-snug">
              {said}
            </EnglishText>
          </div>
        )}

        {step === "think" && (
          <div role="status" aria-label="המורה קורא את המשפט" className="fm-bubble flex gap-1.5 self-start px-[18px] py-4">
            <span className="fm-dot" />
            <span className="fm-dot" />
            <span className="fm-dot" />
          </div>
        )}

        {fixed && result && (
          <div className="fm-bubble fm-in max-w-[20rem] self-start px-4 py-3.5">
            <p className="fm-muted text-[15px]">
              {result.kind === "fix" ? "הבנתי אתכם מצוין. תיקון אחד קטן:" : "חיפשתי טעות ולא מצאתי. המשפט נכון:"}
            </p>
            <EnglishText as="p" className="mt-2.5 text-xl font-medium leading-normal">
              {result.before}
              {result.kind === "fix" && (
                <>
                  <span className="fm-wrong">{result.wrong}</span>{" "}
                  <span className="fm-right fm-pop">{result.right}</span>
                </>
              )}
              {result.after}
            </EnglishText>
            {step !== "win" && <p className="mt-2.5 text-[15px] leading-relaxed">{result.ruleHe}</p>}
          </div>
        )}

        {(step === "try" || step === "win") && result && (
          <div ref={tryRef} tabIndex={-1} className="fm-bubble fm-in max-w-[20rem] self-start px-4 py-3.5 outline-none">
            <p className="leading-relaxed">עכשיו אתם. איך אומרים &quot;{result.practice.he}&quot;?</p>
            <EnglishText as="p" className="mt-2 text-xl font-bold leading-normal">
              {result.practice.before}
              <span className="fm-slot">{step === "win" ? result.practice.answer : " "}</span>
              {result.practice.after}
            </EnglishText>
          </div>
        )}

        {step === "win" && (
          <div ref={winRef} tabIndex={-1} className="fm-win fm-pop flex items-start gap-3.5 rounded-[18px] p-[18px] outline-none">
            <CheckCircle2 size={30} aria-hidden="true" className="shrink-0" />
            <div>
              <p className="text-xl font-extrabold">יפה. {points} נקודות בדקה אחת.</p>
              <p className="mt-1 text-[15px] leading-relaxed">
                בחשבון, המורה זוכר טעויות כאלה וחוזר אליהן אחרי כמה ימים, עד שהן נעלמות.
              </p>
            </div>
          </div>
        )}
      </div>

      <div ref={dockRef} className="fm-dock scroll-mb-16 flex flex-col gap-2.5 px-4 pb-5 pt-4 sm:px-5">
        {(step === "ask" || step === "think") && (
          <>
            <form onSubmit={send} className="flex items-stretch gap-2" dir="ltr">
              <label htmlFor={`${id}-input`} className="sr-only">
                המשפט שלכם באנגלית
              </label>
              <input
                id={`${id}-input`}
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={FIRST_SENTENCE_MAX_LENGTH}
                // Read-only, not disabled, while the teacher thinks: a disabled
                // field drops keyboard focus to the page, and after an error the
                // learner would have to find the box again. send() ignores
                // Enter until the answer is back.
                readOnly={step === "think"}
                dir="ltr"
                lang="en"
                autoComplete="off"
                autoCapitalize="sentences"
                enterKeyHint="send"
                placeholder="Yesterday I…"
                aria-describedby={`${id}-notice`}
                className="fm-input font-content min-h-13 min-w-0 flex-1 rounded-[14px] px-4 text-base"
              />
              <button
                type="submit"
                disabled={step !== "think" && input.trim().length < 3}
                aria-disabled={step === "think" || undefined}
                aria-label="לשלוח למורה"
                className="fm-btn flex min-h-13 w-14 shrink-0 items-center justify-center rounded-[14px]"
              >
                <SendHorizontal size={22} aria-hidden="true" />
              </button>
            </form>
            {note && (
              <p role="alert" className="fm-error text-sm leading-relaxed">
                {note}
              </p>
            )}
            <p className="fm-muted mt-1 text-sm">או בחרו משפט מוכן:</p>
            {READY_SENTENCES.map((ready) => (
              <button
                key={ready.wrong}
                type="button"
                disabled={step === "think"}
                onClick={() => pickReady(ready)}
                dir="ltr"
                lang="en"
                className="fm-chip font-content min-h-13 rounded-[14px] px-4 py-3 text-left text-base font-medium leading-snug"
              >
                {sentenceOf(ready)}
              </button>
            ))}
            <p id={`${id}-notice`} className="fm-muted text-[13px] leading-relaxed">
              משפט שתכתבו נשלח למערכת AI של Anthropic כדי לתקן אותו, ולא נשמר אצלנו. אל תכתבו בו שם מלא או פרטים אישיים.{" "}
              <Link href="/privacy" className="fm-link">
                מדיניות הפרטיות
              </Link>
            </p>
          </>
        )}

        {step === "fix" && (
          <button type="button" autoFocus onClick={() => setStep("try")} className="fm-btn min-h-14 rounded-[14px] text-lg font-bold">
            הבנתי, תנו לי לנסות
          </button>
        )}

        {step === "try" && result && (
          <>
            <div key={misses} className={`grid grid-cols-2 gap-2.5 ${misses ? "fm-shake" : ""}`} dir="ltr">
              {result.practice.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => answer(option)}
                  lang="en"
                  className="fm-chip font-content min-h-15 rounded-[14px] text-center text-[22px] font-bold"
                >
                  {option}
                </button>
              ))}
            </div>
            <p role="status" className="fm-error min-h-5 text-sm">
              {misses > 0 ? "כמעט. תסתכלו שוב על התיקון למעלה." : ""}
            </p>
          </>
        )}

        {step === "win" && (
          <>
            <Link
              href={session ? "/dashboard" : "/signup"}
              onClick={() => {
                if (!session) trackStep("try_signup_click");
              }}
              className="fm-btn flex min-h-14 items-center justify-center gap-2.5 rounded-[14px] text-lg font-bold"
            >
              <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              {session ? "להמשיך באפליקציה" : "להמשיך עם המורה, בחינם"}
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={restart} className="fm-chip flex min-h-12 items-center justify-center gap-2 rounded-[14px] font-bold">
                <RotateCcw size={16} aria-hidden="true" />
                עוד משפט
              </button>
              <a href="#trial-lesson" className="fm-chip flex min-h-12 items-center justify-center rounded-[14px] font-bold">
                שש שאלות קצרות
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
