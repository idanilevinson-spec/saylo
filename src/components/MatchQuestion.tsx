"use client";

import { useMemo, useState } from "react";
import EnglishText from "@/components/EnglishText";
import type { MatchContent, MatchResponse } from "@/types/exercises";
import SkipAnswer from "@/components/SkipAnswer";

interface MatchQuestionProps {
  content: Record<string, unknown>;
  disabled: boolean;
  onSubmit: (response: MatchResponse) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Side = "left" | "right";

// Tap a word on either side, then its partner on the other. A matched pair
// shows the same number on both sides, and tapping either one undoes it, so
// a slip can be fixed before "בדיקה" (pairs used to lock on the first tap,
// and the Hebrew side stayed faded until an English word was picked).
export default function MatchQuestion({ content, disabled, onSubmit }: MatchQuestionProps) {
  const c = content as unknown as MatchContent;
  const rightShuffled = useMemo(() => shuffle(c.pairs.map((p) => p.right)), [c]);

  const [selected, setSelected] = useState<{ side: Side; value: string } | null>(null);
  const [matched, setMatched] = useState<{ left: string; right: string }[]>([]);

  const pairIndex = (side: Side, value: string) => matched.findIndex((m) => m[side] === value);

  function tap(side: Side, value: string) {
    if (disabled) return;
    const existing = pairIndex(side, value);
    if (existing >= 0) {
      setMatched((prev) => prev.filter((_, n) => n !== existing));
      setSelected(null);
      return;
    }
    if (!selected || selected.side === side) {
      setSelected(selected?.side === side && selected.value === value ? null : { side, value });
      return;
    }
    const pair = side === "left" ? { left: value, right: selected.value } : { left: selected.value, right: value };
    setMatched((prev) => [...prev, pair]);
    setSelected(null);
  }

  const allMatched = matched.length === c.pairs.length;

  const itemClass = (side: Side, value: string) => {
    const isSelected = selected?.side === side && selected.value === value;
    const isMatched = pairIndex(side, value) >= 0;
    return `w-full flex items-center justify-between gap-2 min-h-11 px-3 py-2.5 rounded-lg border text-sm transition-[color,background-color,border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98] ${
      isSelected
        ? "border-primary bg-primary/10"
        : isMatched
          ? "border-primary/40 bg-background-2"
          : "border-card-border bg-card hover:border-primary/40"
    }`;
  };

  const badge = (side: Side, value: string) => {
    const n = pairIndex(side, value);
    return n >= 0 ? (
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-ink tabular-nums" aria-hidden="true">
        {n + 1}
      </span>
    ) : null;
  };

  // Read after the item's own text once it is matched. Hidden text, not an
  // aria-label: an aria-label can't mark the English word as English, so the
  // screen reader said it in its Hebrew voice. The left side is English.
  const matchedHint = (side: Side, value: string) => {
    const n = pairIndex(side, value);
    if (n < 0) return null;
    const other = side === "left" ? matched[n].right : <span lang="en">{matched[n].left}</span>;
    return (
      <span className="sr-only">
        , מותאם ל-{other}. הקישו כדי לבטל
      </span>
    );
  };

  return (
    <div>
      <p className="font-medium text-lg">התאימו בין המילה לתרגום</p>
      <p className="mt-1 mb-4 text-sm text-muted">אפשר להתחיל מכל צד. הקשה על זוג מבטלת אותו.</p>
      <p role="status" className="sr-only">
        {selected
          ? <>נבחר: {selected.side === "left" ? <span lang="en">{selected.value}</span> : selected.value}. עכשיו בוחרים את הזוג שלו בצד השני</>
          : allMatched
            ? "כל הזוגות הותאמו"
            : `הותאמו ${matched.length} מתוך ${c.pairs.length}`}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {c.pairs.map((p) => (
            <button
              key={p.left}
              type="button"
              disabled={disabled}
              onClick={() => tap("left", p.left)}
              aria-pressed={selected?.side === "left" && selected.value === p.left}
              className={itemClass("left", p.left)}
            >
              <span>
                <EnglishText>{p.left}</EnglishText>
                {matchedHint("left", p.left)}
              </span>
              {badge("left", p.left)}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {rightShuffled.map((right) => (
            <button
              key={right}
              type="button"
              disabled={disabled}
              onClick={() => tap("right", right)}
              aria-pressed={selected?.side === "right" && selected.value === right}
              className={itemClass("right", right)}
            >
              <span>
                {right}
                {matchedHint("right", right)}
              </span>
              {badge("right", right)}
            </button>
          ))}
        </div>
      </div>
      {!disabled && (
        <button
          type="button"
          onClick={() => allMatched && onSubmit({ pairs: matched })}
          disabled={!allMatched}
          className="mt-6 w-full px-4 py-2.5 rounded-lg bg-primary text-primary-ink font-medium disabled:opacity-40 hover:bg-primary-hover transition-[color,background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98]"
        >
          בדיקה
        </button>
      )}
      {!disabled && <SkipAnswer onSkip={() => onSubmit({ pairs: [] })} />}
    </div>
  );
}
