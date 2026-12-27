"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Clock, Volume2, X, CornerDownLeft, type LucideIcon } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import { speak } from "@/lib/speech/browserTts";
import MixedText from "@/components/MixedText";
import { partOfSpeechHe } from "@/lib/vocabulary/partOfSpeech";

// The shared pieces every vocabulary game is built from, so the games read
// as one set: the same top bar, the same answer buttons, the same word card
// after an answer. Visual language: the app's "Restrained/Operate" plates
// (bg-card, rounded-lg, primary top edge), with the On Air chyron face kept
// for scoreboard numerals only — a game show's score and clock, nothing else.

// "done" = answered, but the verdict isn't known here (practice moves to a
// new page per exercise, so earlier answers only count as done).
export type RoundResult = "correct" | "wrong" | "done" | null;

// ---------- Top bar ----------

interface GameHudProps {
  title: string;
  // One entry per round; null = not played yet. Drives the segmented track.
  results: RoundResult[];
  current: number;
  score?: number;
  scoreLabel?: string;
  scoreIcon?: LucideIcon;
  // Print the label under the number — for a score that isn't self-evident
  // (memory counts tries, where a bare "4" reads as points).
  showScoreLabel?: boolean;
  // Extra line under the title (a level name, an instruction).
  subtitle?: ReactNode;
  // Rendered at the end of the top row (match's level clock, for instance).
  aside?: ReactNode;
  // Where the close button goes; the games hub unless set.
  exitHref?: string;
  exitLabel?: string;
  // h2 when the page already has its own h1 (the /try page header).
  titleAs?: "h1" | "h2";
}

export function GameHud({
  title,
  results,
  current,
  score,
  scoreLabel = "ניקוד",
  scoreIcon: ScoreIcon,
  showScoreLabel = false,
  subtitle,
  aside,
  exitHref = "/games",
  exitLabel = "יציאה מהמשחק",
  titleAs: Title = "h1",
}: GameHudProps) {
  const done = results.filter((r) => r !== null).length;
  return (
    <header className="mb-5">
      <div className="flex items-center gap-3">
        <Link
          href={exitHref}
          aria-label={exitLabel}
          className="game-press shrink-0 inline-flex w-11 h-11 items-center justify-center rounded-lg text-muted hover:text-foreground hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X size={20} aria-hidden="true" />
        </Link>
        <div className="flex-1 min-w-0">
          <Title className="font-bold leading-tight truncate"><MixedText>{title}</MixedText></Title>
          {subtitle && <div className="text-sm text-muted leading-snug">{subtitle}</div>}
        </div>
        {aside}
        {score !== undefined && (
          <div className="shrink-0 text-end" aria-live="polite" aria-atomic="true">
            <span className="sr-only">
              {scoreLabel}: {score}
            </span>
            <span aria-hidden="true" className="flex items-center justify-end gap-1.5">
              {ScoreIcon && <ScoreIcon size={16} className="text-accent-hover fill-current" />}
              <span key={score} className="game-pop chyron text-3xl text-foreground tabular-nums">
                {score}
              </span>
            </span>
            {showScoreLabel && (
              <span aria-hidden="true" className="block text-xs text-muted leading-none mt-0.5">
                {scoreLabel}
              </span>
            )}
          </div>
        )}
      </div>

      <div
        className="mt-3 flex gap-[3px]"
        role="progressbar"
        aria-label="התקדמות"
        aria-valuemin={0}
        aria-valuemax={results.length}
        aria-valuenow={done}
        aria-valuetext={`סיבוב ${Math.min(current + 1, results.length)} מתוך ${results.length}`}
      >
        {results.map((r, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-[2px] transition-colors duration-200 ${
              r === "correct"
                ? "bg-success"
                : r === "wrong"
                  ? "bg-danger"
                  : r === "done"
                    ? "bg-primary/45"
                    : i === current
                      ? "bg-primary"
                      : "bg-card-border"
            }`}
          />
        ))}
      </div>
    </header>
  );
}

// ---------- The stage (question plate) ----------

export function GameStage({ children, className = "", stageKey }: { children: ReactNode; className?: string; stageKey?: string | number }) {
  // A new question remounts the stage, which removes whatever button had
  // focus and drops a keyboard or screen-reader user to the top of the page.
  // Only then (focus is on <body>) bring focus back to the new question.
  const stageRef = useRef<HTMLElement>(null);
  const firstKey = useRef(stageKey);
  useEffect(() => {
    if (stageKey === firstKey.current) return;
    const active = document.activeElement;
    if (!active || active === document.body) stageRef.current?.focus({ preventScroll: true });
  }, [stageKey]);

  return (
    <motion.section
      key={stageKey}
      ref={stageRef}
      tabIndex={-1}
      initial={{ opacity: 0, transform: "translateY(8px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)" }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className={`relative overflow-hidden outline-none game-stage bg-card border border-card-border rounded-lg ${className}`}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-primary" />
      {children}
    </motion.section>
  );
}

// ---------- Multiple-choice answers ----------

interface ChoiceGridProps {
  options: string[];
  correctIndex: number;
  selected: number | null;
  locked: boolean;
  onChoose: (index: number) => void;
  english?: boolean;
}

// Number keys 1–4 answer on a keyboard; on touch the numbers are just
// labels. Keyboard answers are instant on purpose (no press animation).
export function ChoiceGrid({ options, correctIndex, selected, locked, onChoose, english = true }: ChoiceGridProps) {
  const onChooseRef = useRef(onChoose);
  useEffect(() => {
    onChooseRef.current = onChoose;
  });

  useEffect(() => {
    if (locked) return;
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= options.length) {
        e.preventDefault();
        onChooseRef.current(n - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, options.length]);

  return (
    // English answers: the whole grid reads left-to-right (1 2 / 3 4), and
    // each button keeps its number badge next to the word.
    <div dir={english ? "ltr" : undefined} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label="תשובות">
      {options.map((option, i) => {
        const isCorrect = i === correctIndex;
        const isSelected = selected === i;
        const showCorrect = locked && isCorrect;
        const showWrong = locked && isSelected && !isCorrect;
        const faded = locked && !showCorrect && !showWrong;
        return (
          <button
            key={i}
            type="button"
            // aria-disabled, not disabled: a disabled button drops keyboard
            // focus to the top of the page the moment the answer locks.
            aria-disabled={locked || undefined}
            onClick={() => {
              if (!locked) onChoose(i);
            }}
            aria-pressed={!locked && isSelected ? true : undefined}
            className={`game-press game-choice group relative flex items-center gap-3 px-3.5 py-3 rounded-lg border text-start transition-[background-color,border-color,opacity,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 aria-disabled:cursor-default ${
              showCorrect
                ? `border-success bg-success/10 ${isSelected ? "game-win" : ""}`
                : showWrong
                  ? "game-shake border-danger bg-danger/10"
                  : faded
                    ? "border-card-border opacity-55"
                    : isSelected
                      ? "border-primary bg-primary/[0.08]"
                      : "border-card-border bg-background/40 hover:border-primary/50 hover:bg-primary/[0.04]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`shrink-0 inline-flex w-7 h-7 items-center justify-center rounded-md text-xs font-bold tabular-nums transition-colors ${
                showCorrect
                  ? "bg-success text-success-ink"
                  : showWrong
                    ? "bg-danger text-danger-ink"
                    : isSelected && !locked
                      ? "bg-primary text-primary-ink"
                      : "bg-background-2 text-muted group-hover:text-foreground"
              }`}
            >
              {showCorrect ? <CheckCircle2 size={16} /> : showWrong ? <XCircle size={16} /> : i + 1}
            </span>
            {english ? (
              <EnglishText className="game-choice-text flex-1 font-medium leading-snug">{option}</EnglishText>
            ) : (
              <span className="game-choice-text flex-1 font-medium leading-snug">{option}</span>
            )}
            {/* The name comes from the visible word, so voice control ("click
                trust") matches it; the verdict is added for screen readers. */}
            {showCorrect && <span className="sr-only">, התשובה הנכונה</span>}
            {showWrong && <span className="sr-only">, לא נכון</span>}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Word card (after an answer) ----------

export interface WordInfo {
  headword: string;
  translationHe: string;
  exampleEn?: string | null;
  ipa?: string | null;
  partOfSpeech?: string | null;
}


// The example with the word itself in bold, so the eye lands on it. A
// phrase is matched whole ("gets up", not just "gets"), with the first word
// allowed to inflect (get → gets/getting) and the rest matched as written.
function highlight(sentence: string, word: string): ReactNode {
  const words = word.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return sentence;
  const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = words.map((w, i) => escape(w) + (i === 0 ? "\\w*" : "")).join("\\s+");
  const re = new RegExp(`(${pattern})`, "i");
  const parts = sentence.split(re);
  return parts.map((part, i) => (i % 2 === 1 ? <strong key={i} className="text-foreground font-bold">{part}</strong> : part));
}

export function SpeakButton({ text, label, size = "md" }: { text: string; label?: string; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      onClick={() => speak(text, 0.85)}
      aria-label={label ?? `השמעת ${text}`}
      className={`game-press shrink-0 inline-flex items-center justify-center rounded-lg border border-card-border text-primary hover:border-primary/50 transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
        size === "sm" ? "w-9 h-9" : "w-11 h-11"
      }`}
    >
      <Volume2 size={size === "sm" ? 15 : 18} aria-hidden="true" />
    </button>
  );
}

interface WordRevealProps {
  word: WordInfo;
  verdict: "correct" | "wrong" | "timeout";
  // Compact = verdict + word + translation only (fast games, right answers).
  compact?: boolean;
  // When set, a "next" button (and Enter) moves on — the learner reads at
  // their own pace instead of racing an auto-advance.
  onNext?: () => void;
  nextLabel?: string;
  // A line under the word, e.g. what the wrongly chosen word means.
  note?: ReactNode;
}

export function WordReveal({ word, verdict, compact = false, onNext, nextLabel = "הבא", note }: WordRevealProps) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const onNextRef = useRef(onNext);
  useEffect(() => {
    onNextRef.current = onNext;
  });

  // Bound once per reveal, as soon as there is a way on. That can come a
  // moment after the reveal (the learn game waits for the word's save to
  // know its next level), so this keys on whether onNext exists.
  const hasNext = !!onNext;
  useEffect(() => {
    if (!hasNext) return;
    nextRef.current?.focus({ preventScroll: true });
    function onKey(e: KeyboardEvent) {
      if (e.key === "Enter" && document.activeElement?.tagName !== "BUTTON") {
        e.preventDefault();
        onNextRef.current?.();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hasNext]);

  const good = verdict === "correct";
  const VerdictIcon = good ? CheckCircle2 : verdict === "timeout" ? Clock : XCircle;
  const verdictText = good ? "נכון!" : verdict === "timeout" ? "נגמר הזמן" : "לא בדיוק. זו המילה:";
  const pos = partOfSpeechHe(word.partOfSpeech);

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, transform: "translateY(6px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)" }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      className={`mt-5 rounded-lg border p-4 ${good ? "border-success/35 bg-success/[0.06]" : "border-danger/35 bg-danger/[0.05]"}`}
    >
      <p className={`flex items-center gap-1.5 text-sm font-bold ${good ? "text-success" : "text-danger"}`}>
        <VerdictIcon size={17} aria-hidden="true" />
        {verdictText}
      </p>

      <div className="mt-2.5 flex items-center gap-3">
        <SpeakButton text={word.headword} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <EnglishText className="text-xl font-bold">{word.headword}</EnglishText>
            {!compact && pos && <span className="text-xs text-muted">{pos}</span>}
          </p>
          <p className="text-muted leading-snug">{word.translationHe}</p>
        </div>
      </div>

      {note && <p className="mt-2.5 text-sm leading-relaxed">{note}</p>}

      {!compact && word.exampleEn && (
        <EnglishText as="p" className="mt-3 text-[0.95rem] text-muted leading-relaxed border-t border-card-border pt-3">
          {highlight(word.exampleEn, word.headword)}
        </EnglishText>
      )}

      {onNext && (
        <button
          ref={nextRef}
          type="button"
          onClick={onNext}
          className="game-press mt-4 w-full inline-flex items-center justify-center gap-2 min-h-12 px-4 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          {nextLabel}
          <CornerDownLeft size={15} aria-hidden="true" className="opacity-70 hidden sm:inline" />
        </button>
      )}
    </motion.div>
  );
}

// ---------- Countdown ----------

// A per-question clock. The bar drains in one linear CSS animation over the
// whole duration (remount it per question with a key) and freezes the
// moment the learner answers; the seconds read as a scoreboard numeral.
export function CountdownBar({ timeLeft, total, paused, warnAt = 3 }: { timeLeft: number; total: number; paused: boolean; warnAt?: number }) {
  const warn = timeLeft <= warnAt;
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <div className="relative flex-1 h-2 rounded-full bg-background-2 overflow-hidden">
        <div
          className={`game-drain absolute inset-0 origin-right rounded-full transition-colors duration-300 ${warn ? "bg-danger" : "bg-accent"}`}
          style={{ ["--game-clock" as string]: `${total}s`, animationPlayState: paused ? "paused" : "running" }}
        />
      </div>
      <span className={`chyron text-2xl w-7 text-center tabular-nums ${warn ? "text-danger" : "text-foreground"}`}>{timeLeft}</span>
    </div>
  );
}

// ---------- Spelling tiles ----------

// The masked word as letter tiles: given letters are printed, blanks fill
// in live from what the learner types at that position, so they see the
// word assemble. After the verdict every tile shows the real word; after a
// wrong answer the letters that were missing are marked in green — the
// part to remember.
export function LetterTiles({ hint, typed, word, verdict }: { hint: string; typed: string; word: string; verdict: "correct" | "wrong" | null }) {
  const chars = hint.split("");
  // A phone row fits ~8 full-size tiles; longer words get smaller ones so
  // the word stays on one line instead of breaking mid-word.
  const size = chars.length > 11 ? "w-6 h-9 text-base" : chars.length > 8 ? "w-7 h-10 text-lg sm:w-9 sm:h-11 sm:text-xl" : "w-9 h-11 text-xl sm:w-10 sm:h-12 sm:text-2xl";
  return (
    <div dir="ltr" lang="en" aria-hidden="true" className="flex flex-wrap justify-center gap-1 sm:gap-1.5 font-content select-none">
      {chars.map((c, i) => {
        if (c === " ") return <span key={i} className="w-3" />;
        const blank = c === "_";
        const shown = verdict ? word[i] : blank ? (typed[i] ?? "") : c;
        return (
          <span
            key={i}
            className={`inline-flex items-center justify-center ${size} rounded-md font-bold transition-colors duration-150 ${
              verdict === "correct"
                ? "bg-success/15 text-success"
                : verdict === "wrong" && blank
                  ? "bg-success/10 text-success border border-success/45"
                  : blank
                    ? `border-2 ${shown ? "border-primary text-primary" : "border-dashed border-card-border"}`
                    : "bg-background-2 text-muted"
            }`}
          >
            {shown}
          </span>
        );
      })}
    </div>
  );
}

// ---------- Question text ----------

// Exercise prompts come in both languages: most MCQ prompts are Hebrew
// ("מה המילה באנגלית עבור …?"), definitions are English. Rendering a Hebrew
// prompt as left-to-right English text throws its quotes and question mark
// to the wrong end, so the direction follows the text itself.
// A prompt built around one quoted word ("מה המילה באנגלית עבור "סוס"?",
// 'What does "nuance" mean?') — 700 of the 1,200 practice questions. The
// word is what the learner looks for, so it is the headline and the
// question is a small line above it, both centred over the answers.
// Before (2026-12-08) the word sat in quotes inside a right-aligned
// sentence the same size as the rest, and the stage read lopsided.
export function focusWordOf(text: string): { lead: string; word: string } | null {
  const m = text.match(/^([^"]+)"([^"]{1,40})"\s*\??\s*$/);
  if (!m) return null;
  return { lead: m[1].trim(), word: m[2].trim() };
}

export function PromptText({ text, className = "" }: { text: string; className?: string }) {
  const focus = focusWordOf(text);
  if (focus) {
    const hebrewWord = /[֐-׿]/.test(focus.word);
    const hebrewLead = /[֐-׿]/.test(focus.lead);
    return (
      <div className="text-center py-[clamp(0.5rem,2vh,1.5rem)]">
        <p dir={hebrewLead ? "rtl" : "ltr"} lang={hebrewLead ? undefined : "en"} className={`game-focus-lead text-muted ${hebrewLead ? "" : "font-content"}`}>
          {focus.lead.replace(/([֐-׿])-([֐-׿])/g, "$1‑$2")}
        </p>
        {hebrewWord ? (
          <p dir="rtl" className="game-focus-word mt-1.5 font-black tracking-tight leading-tight">
            {focus.word}
          </p>
        ) : (
          <EnglishText as="p" className="game-focus-word mt-1.5 font-bold tracking-tight leading-tight">
            {focus.word}
          </EnglishText>
        )}
      </div>
    );
  }
  if (/[֐-׿]/.test(text)) {
    // A hyphen between Hebrew letters ("דו-משמעי") becomes a non-breaking
    // one: a line break there throws the hyphen to the wrong end of the
    // line in right-to-left text.
    return (
      <p dir="rtl" className={className}>
        {text.replace(/([֐-׿])-([֐-׿])/g, "$1‑$2")}
      </p>
    );
  }
  return (
    <EnglishText as="p" className={className}>
      {text}
    </EnglishText>
  );
}
