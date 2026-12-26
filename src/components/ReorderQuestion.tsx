"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import EnglishText from "@/components/EnglishText";
import type { ReorderContent, ReorderResponse } from "@/types/exercises";
import SkipAnswer from "@/components/SkipAnswer";

interface ReorderQuestionProps {
  content: Record<string, unknown>;
  disabled: boolean;
  onSubmit: (response: ReorderResponse) => void;
}

function shuffleIndices(n: number): number[] {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function ReorderQuestion({ content, disabled, onSubmit }: ReorderQuestionProps) {
  const c = content as unknown as ReorderContent;
  const shuffledIndices = useMemo(() => shuffleIndices(c.tokens.length), [c]);
  const [picked, setPicked] = useState<number[]>([]);

  // A tapped word leaves its row, and the button that had keyboard focus
  // goes with it: focus fell to the top of the page after every word. Keep
  // it in place instead: on the word that slid into the same spot, or the
  // nearest one left, or "check" once the bank is empty.
  const bankRef = useRef<HTMLDivElement>(null);
  const sentenceRef = useRef<HTMLDivElement>(null);
  const checkRef = useRef<HTMLButtonElement>(null);
  // Set by a keyboard press, used once by the render that press causes.
  const refocusRef = useRef<{ row: "bank" | "sentence"; at: number } | null>(null);
  const setRefocus = (r: { row: "bank" | "sentence"; at: number }) => {
    refocusRef.current = r;
  };
  useEffect(() => {
    const refocus = refocusRef.current;
    if (!refocus) return;
    refocusRef.current = null;
    const own = (refocus.row === "bank" ? bankRef : sentenceRef).current?.querySelectorAll("button") ?? [];
    const fallback = (refocus.row === "bank" ? checkRef.current : bankRef.current?.querySelector("button")) ?? null;
    const el = own.length ? own[Math.min(refocus.at, own.length - 1)] : fallback;
    el?.focus();
  });

  function pick(tokenIndex: number, at: number, viaKeyboard: boolean) {
    if (disabled || picked.includes(tokenIndex)) return;
    setPicked((prev) => [...prev, tokenIndex]);
    if (viaKeyboard) setRefocus({ row: "bank", at });
  }

  function unpick(position: number, viaKeyboard: boolean) {
    if (disabled) return;
    setPicked((prev) => prev.filter((_, i) => i !== position));
    if (viaKeyboard) setRefocus({ row: "sentence", at: position });
  }

  const sentenceSoFar = picked.map((i) => c.tokens[i]).join(" ");

  return (
    <div>
      <p className="font-medium text-lg mb-4">סדרו את המילים למשפט</p>

      <div
        ref={sentenceRef}
        dir="ltr"
        className="min-h-16 flex flex-wrap gap-2 p-2.5 rounded-lg border border-card-border bg-background-2"
      >
        {picked.length === 0 && <span dir="rtl" className="px-1 text-sm text-muted self-center">לחצו על מילים מהבנק למטה</span>}
        {picked.map((tokenIndex, i) => (
          <button
            key={i}
            type="button"
            disabled={disabled}
            onClick={(e) => unpick(i, e.detail === 0)}
            className="min-h-11 px-3.5 rounded-lg bg-primary text-primary-ink hover:bg-primary-hover transition-[background-color,transform] duration-150 disabled:hover:bg-primary focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98]"
          >
            {/* The instruction is hidden text rather than an aria-label: an
                aria-label can't mark the word as English, so the screen
                reader said it in its Hebrew voice. */}
            <span className="sr-only">הסירו את המילה </span>
            <EnglishText>{c.tokens[tokenIndex]}</EnglishText>
            <span className="sr-only"> מהמשפט</span>
          </button>
        ))}
      </div>

      {/* Screen readers hear the sentence grow as words are added. */}
      <p className="sr-only" aria-live="polite">
        {picked.length > 0 && <>המשפט עד עכשיו: <span lang="en">{sentenceSoFar}</span></>}
      </p>

      <p className="mt-3 text-sm text-muted">בנק מילים:</p>
      <div ref={bankRef} dir="ltr" className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="בנק מילים">
        {shuffledIndices
          .filter((i) => !picked.includes(i))
          .map((tokenIndex, at) => (
            <button
              key={tokenIndex}
              type="button"
              disabled={disabled}
              onClick={(e) => pick(tokenIndex, at, e.detail === 0)}
              className="min-h-11 px-3.5 rounded-lg border border-card-border bg-card hover:border-primary/40 transition-[border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98]"
            >
              <span className="sr-only">הוסיפו את המילה </span>
              <EnglishText>{c.tokens[tokenIndex]}</EnglishText>
              <span className="sr-only"> למשפט</span>
            </button>
          ))}
      </div>

      {!disabled && (
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={(e) => {
              setPicked([]);
              if (e.detail === 0) setRefocus({ row: "bank", at: 0 });
            }}
            disabled={picked.length === 0}
            className="min-h-12 px-4 py-2.5 rounded-lg border border-card-border font-medium disabled:opacity-40 hover:bg-background-2 transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98]"
          >
            איפוס
          </button>
          <button
            ref={checkRef}
            type="button"
            onClick={() => picked.length === c.tokens.length && onSubmit({ order: picked })}
            disabled={picked.length !== c.tokens.length}
            className="flex-1 min-h-12 px-4 py-2.5 rounded-lg bg-primary text-primary-ink font-medium disabled:opacity-40 hover:bg-primary-hover transition-[color,background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98]"
          >
            בדיקה
          </button>
        </div>
      )}
      {!disabled && <SkipAnswer onSkip={() => onSubmit({ order: [] })} />}
    </div>
  );
}
