"use client";

import { ENGLISH_WORD_INPUT } from "@/lib/utils/inputProps";
import { useState } from "react";
import { Lightbulb, Keyboard, RotateCcw } from "lucide-react";
import type { FillBlankContent, FillBlankResponse } from "@/types/exercises";
import { wordBankDistractors } from "@/lib/content/wordBankDistractors";
import SkipAnswer from "@/components/SkipAnswer";

interface FillBlankQuestionProps {
  content: Record<string, unknown>;
  disabled: boolean;
  onSubmit: (response: FillBlankResponse) => void;
}

function shuffledIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function FillBlankQuestion({ content, disabled, onSubmit }: FillBlankQuestionProps) {
  const c = content as unknown as FillBlankContent;
  const [before, after] = c.sentence.split("___");
  const words = c.correctAnswer.trim().split(/\s+/);

  // A word bank turns "spell the right grammar out of nowhere" into "put
  // these pieces in the right order" — the actual skill being tested for
  // things like inversions, without the added burden of correct spelling.
  // A single-word answer gets nothing out of a one-tile "bank", so it just
  // keeps the plain input.
  const useWordBank = words.length > 1;
  // Plus a tile or two that are the mistake being tested, so the bank isn't
  // just the answer to put in order.
  const [tiles] = useState(() => (useWordBank ? [...words, ...wordBankDistractors(words)] : words));
  const hasExtra = tiles.length > words.length;
  const [bankOrder] = useState(() => shuffledIndices(tiles.length));
  const [picked, setPicked] = useState<number[]>([]);
  const [typedMode, setTypedMode] = useState(!useWordBank);
  const [text, setText] = useState("");

  function toggleWord(i: number) {
    if (disabled) return;
    setPicked((prev) =>
      prev.includes(i) ? prev.filter((p) => p !== i) : prev.length < words.length ? [...prev, i] : prev,
    );
  }

  const builtAnswer = picked.map((i) => tiles[i]).join(" ");
  const canSubmitBank = picked.length === words.length;

  return (
    <div>
      <p className="font-medium text-lg mb-3">השלימו את החלק החסר במשפט</p>
      <p dir="ltr" lang="en" className="font-content text-lg leading-relaxed text-left">
        {before}
        {typedMode ? (
          <input
            type="text"
            {...ENGLISH_WORD_INPUT}
            aria-label={`השלימו את החלק החסר במשפט: ${c.sentence}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            // Enter (or the phone keyboard's Go) checks, like the button and
            // like Enter on a multiple-choice answer.
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && !disabled && text.trim()) {
                e.preventDefault();
                onSubmit({ text });
              }
            }}
            disabled={disabled}
            className="mx-1 w-32 min-h-11 px-2 py-1 border-b-2 border-primary bg-transparent text-center font-content focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 disabled:opacity-70"
          />
        ) : (
          <span
            dir="ltr"
            lang="en"
            className="mx-1 inline-block min-w-32 px-2 py-1 border-b-2 border-primary text-center font-content"
          >
            {builtAnswer || " "}
          </span>
        )}
        {after}
      </p>
      {c.hint && (
        <p className="mt-2 text-sm text-muted flex items-center gap-1.5">
          <Lightbulb size={14} aria-hidden="true" className="shrink-0" /> {c.hint}
        </p>
      )}

      {!typedMode && (
        <div className="mt-4">
          <p className="text-sm text-muted mb-2">
            {hasExtra ? "הקישו על המילים לפי הסדר הנכון. לא כל המילים נחוצות." : "הקישו על המילים לפי הסדר הנכון"}
          </p>
          <div dir="ltr" className="flex flex-wrap gap-2">
            {bankOrder.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => toggleWord(i)}
                // Full: the tiles left over are the extra ones (or a slip).
                disabled={disabled || (canSubmitBank && !picked.includes(i))}
                aria-pressed={picked.includes(i)}
                lang="en"
                className={`min-h-11 px-3.5 rounded-lg border font-content transition-[color,background-color,border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 disabled:cursor-default active:scale-[0.98] ${
                  picked.includes(i)
                    ? "border-card-border bg-background-2 text-muted opacity-50"
                    : "border-primary/40 bg-primary/5 hover:bg-primary/10 disabled:opacity-40 disabled:hover:bg-primary/5"
                }`}
              >
                {tiles[i]}
              </button>
            ))}
          </div>
          {!disabled && picked.length > 0 && (
            <button
              type="button"
              onClick={() => setPicked([])}
              className="mt-2 -ms-2 flex items-center gap-1.5 min-h-11 px-2 rounded-lg text-sm text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              <RotateCcw size={14} aria-hidden="true" /> איפוס
            </button>
          )}
        </div>
      )}

      {!disabled && useWordBank && (
        <button
          type="button"
          onClick={() => {
            setTypedMode((v) => !v);
            setPicked([]);
            setText("");
          }}
          className="mt-2 -ms-2 flex items-center gap-1.5 min-h-11 px-2 rounded-lg text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          <Keyboard size={15} aria-hidden="true" /> {typedMode ? "עברו לבחירה מבנק מילים" : "מעדיפים להקליד בעצמכם?"}
        </button>
      )}

      {!disabled && (
        <button
          type="button"
          onClick={() => {
            if (typedMode) {
              if (text.trim()) onSubmit({ text });
            } else if (canSubmitBank) {
              onSubmit({ text: builtAnswer });
            }
          }}
          disabled={typedMode ? !text.trim() : !canSubmitBank}
          className="mt-6 w-full min-h-12 px-4 py-2.5 rounded-lg bg-primary text-primary-ink font-medium disabled:opacity-40 hover:bg-primary-hover transition-[color,background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98]"
        >
          בדיקה
        </button>
      )}
      {!disabled && <SkipAnswer onSkip={() => onSubmit({ text: "" })} />}
    </div>
  );
}
