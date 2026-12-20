"use client";

import { ENGLISH_TEXT_INPUT } from "@/lib/utils/inputProps";
import { useEffect, useRef, useState } from "react";
import { appendStarter } from "@/lib/utils/appendStarter";
import Link from "next/link";
import { Crown } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import IconBadge from "@/components/IconBadge";
import AiConsentGate from "@/components/AiConsentGate";
import CourseNextStep from "@/components/course/CourseNextStep";
import { wordDiff, type DiffWord } from "@/lib/writing/wordDiff";

interface WritingFeedbackResult {
  overall_score: number;
  feedback_he: string;
  improved_version: string;
}

interface WritingCoachFormProps {
  writingPromptId: string;
  /** Sentence openings to tap into the box (A1/A2 prompts). */
  starters?: string[];
}

function WritingCoachFormInner({ writingPromptId, starters = [] }: WritingCoachFormProps) {
  const [text, setText] = useState("");
  const boxRef = useRef<HTMLTextAreaElement>(null);

  function insertStarter(starter: string) {
    const next = appendStarter(text, starter);
    setText(next);
    const box = boxRef.current;
    if (box) {
      box.focus();
      requestAnimationFrame(() => box.setSelectionRange(next.length, next.length));
    }
  }
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<WritingFeedbackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [premiumRequired, setPremiumRequired] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  // The form is replaced by the feedback (and back), which drops keyboard
  // focus to the top of the page; a screen reader heard nothing. Focus moves
  // to the feedback when it arrives, and back to the box on "write again".
  const feedbackRef = useRef<HTMLDivElement>(null);
  const writeAgainRef = useRef(false);
  useEffect(() => {
    if (feedback) feedbackRef.current?.focus();
    else if (writeAgainRef.current) {
      writeAgainRef.current = false;
      boxRef.current?.focus();
    }
  }, [feedback]);

  async function handleSubmit() {
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    setPremiumRequired(false);
    setLimitReached(false);
    try {
      const res = await fetch("/api/ai/writing-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writingPromptId, submittedText: text }),
      });
      if (res.status === 403) {
        setPremiumRequired(true);
        return;
      }
      if (res.status === 429) {
        setLimitReached(true);
        return;
      }
      if (!res.ok) throw new Error("request failed");
      const data = await res.json();
      setFeedback(data.feedback);
    } catch {
      setError("אירעה שגיאה בקבלת המשוב. נסו שוב.");
    } finally {
      setSubmitting(false);
    }
  }

  if (premiumRequired) {
    return (
      <div className="bg-card border border-card-border rounded-lg p-6 text-center">
        <IconBadge icon={Crown} tone="accent" className="mx-auto" />
        <p className="font-bold">Writing Coach זמין למנויי פרימיום</p>
        <p className="mt-2 text-sm text-muted">תקופת הניסיון שלכם הסתיימה. שדרגו כדי להמשיך לקבל משוב על כתיבה.</p>
        <Link
          href="/pricing"
          className="mt-4 inline-block px-6 py-2.5 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors"
        >
          לצפייה במסלולים
        </Link>
      </div>
    );
  }

  if (limitReached) {
    return (
      <div className="bg-card border border-card-border rounded-lg p-6 text-center">
        <p className="font-bold">הגעתם למגבלת המשובים היומית</p>
        <p className="mt-2 text-sm text-muted">אפשר לשלוח עד 15 טקסטים ליום. נסו שוב בעוד עד 24 שעות.</p>
      </div>
    );
  }

  if (feedback) {
    const diff = wordDiff(text, feedback.improved_version);
    const hasChanges = diff.after.some((w) => w.changed);
    return (
      <div className="space-y-6">
        <div className="bg-card border border-card-border rounded-lg p-6">
          <p className="text-sm text-muted">מה שכתבתם</p>
          <EnglishText as="p" className="mt-2 leading-relaxed text-left">
            <MarkedWords words={diff.before} markClass="bg-transparent text-danger underline decoration-wavy decoration-danger/70 underline-offset-4" />
          </EnglishText>
        </div>

        <div ref={feedbackRef} tabIndex={-1} className="bg-primary/5 border border-primary/20 rounded-lg p-6 focus:outline-none">
          <div className="flex items-center justify-between">
            <p className="font-bold">משוב</p>
            <span className="px-3 py-1 rounded-full bg-primary text-primary-ink text-sm font-bold">
              {feedback.overall_score}/100
            </span>
          </div>
          <p className="mt-3 leading-relaxed">{feedback.feedback_he}</p>
        </div>

        <div className="bg-success/5 border border-success/20 rounded-lg p-6">
          <p className="font-bold text-success">גרסה משופרת</p>
          {hasChanges && <p className="mt-1 text-sm text-muted">המילים שתוקנו מודגשות, וגם מסומנות בטקסט שכתבתם.</p>}
          <EnglishText as="p" className="mt-2 leading-relaxed text-left">
            <MarkedWords words={diff.after} markClass="rounded-sm bg-success/15 px-0.5 font-bold text-success" />
          </EnglishText>
        </div>

        <CourseNextStep className="flex w-full items-center justify-center min-h-12 px-4 rounded-lg bg-primary text-primary-ink font-bold hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2" />

        <button
          onClick={() => {
            writeAgainRef.current = true;
            setFeedback(null);
            setText("");
          }}
          className="w-full px-4 py-2.5 rounded-lg border border-card-border font-medium hover:bg-background-2 transition-colors"
        >
          כתבו שוב
        </button>
      </div>
    );
  }

  return (
    <div>
      {starters.length > 0 && (
        <div className="mb-3">
          <p className="text-sm text-muted">לא יודעים איך להתחיל? הקישו על פתיחה והמשיכו משם:</p>
          <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
            {starters.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => insertStarter(starter)}
                disabled={submitting}
                className="min-h-11 px-3 rounded-lg border border-card-border bg-card font-content text-sm hover:border-primary/60 hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 disabled:opacity-50"
              >
                {starter}…
              </button>
            ))}
          </div>
        </div>
      )}
      <textarea
        ref={boxRef}
        {...ENGLISH_TEXT_INPUT}
        aria-label="התשובה שלכם באנגלית"
        value={text}
        onChange={(e) => setText(e.target.value)}
        // readOnly / aria-disabled while sending, not disabled: disabling the
        // focused control drops keyboard focus to the top of the page, and on
        // a failed request the learner had to find the button again to retry.
        readOnly={submitting}
        rows={8}
        placeholder="Write your answer here in English..."
        className="w-full px-4 py-3 rounded-lg border border-card-border bg-card font-content focus:outline-none focus:ring-2 focus:ring-primary/40 read-only:opacity-70"
      />
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      <button
        onClick={handleSubmit}
        disabled={!text.trim()}
        aria-disabled={submitting || undefined}
        className="mt-4 w-full px-4 py-3 rounded-lg bg-primary text-primary-ink font-medium disabled:opacity-40 aria-disabled:opacity-40 hover:bg-primary-hover transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      >
        {submitting ? "מנתח את הכתיבה שלכם..." : "קבלו משוב"}
      </button>
    </div>
  );
}

export default function WritingCoachForm(props: WritingCoachFormProps) {
  return (
    <AiConsentGate compact declineHref={null}>
      <WritingCoachFormInner {...props} />
    </AiConsentGate>
  );
}

// Words joined by spaces, the changed ones in <mark>. Each mark has an
// underline or bold weight too, so it isn't carried by colour alone.
function MarkedWords({ words, markClass }: { words: DiffWord[]; markClass: string }) {
  return words.map((w, i) => (
    <span key={i}>
      {i > 0 && " "}
      {w.changed ? (
        <mark className={markClass}>
          {w.text}
        </mark>
      ) : (
        w.text
      )}
    </span>
  ));
}
