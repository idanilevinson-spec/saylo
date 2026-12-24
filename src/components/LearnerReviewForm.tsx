"use client";

import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/lib/supabase/browserClient";
import { MAX_REVIEW_LENGTH, RATINGS, RATING_LABELS } from "@/lib/reviews";
import type { LearnerReview } from "@/types/database";

type SavedReview = Pick<LearnerReview, "rating" | "body" | "may_publish">;

// The star tapped in the invite window (ReviewInvite), so it isn't asked twice.
export function ratingFromSearch(search: string): number | null {
  const value = Number(new URLSearchParams(search).get("rating"));
  return RATINGS.find((r) => r === value) ?? null;
}

interface ReviewFieldsProps {
  // null when the learner hasn't written one yet.
  saved: SavedReview | null;
  suggestedRating?: number | null;
  isAdult: boolean;
  onSave: (review: SavedReview) => Promise<boolean>;
  onDelete: () => Promise<boolean>;
}

// The form itself, without any loading, so it can be rendered on its own.
export function ReviewFields({ saved, suggestedRating = null, isAdult, onSave, onDelete }: ReviewFieldsProps) {
  const [rating, setRating] = useState<number | null>(saved?.rating ?? suggestedRating);
  const [body, setBody] = useState(saved?.body ?? "");
  // Never ticked in advance: publishing is the learner's own choice.
  const [mayPublish, setMayPublish] = useState(saved?.may_publish ?? false);
  const [busy, setBusy] = useState<"save" | "delete" | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  // Deleting removes the button that was pressed, so focus goes to the
  // message instead of falling to the top of the page.
  const messageRef = useRef<HTMLParagraphElement>(null);
  const focusMessage = useRef(false);
  useEffect(() => {
    if (message && focusMessage.current) {
      focusMessage.current = false;
      messageRef.current?.focus();
    }
  }, [message]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (rating === null) {
      setMessage({ kind: "error", text: "בחרו דירוג, מכוכב אחד עד חמישה." });
      return;
    }
    setBusy("save");
    setMessage(null);
    const ok = await onSave({ rating, body: body.trim() || null, may_publish: isAdult && mayPublish });
    setBusy(null);
    setMessage(
      ok
        ? { kind: "ok", text: "תודה! הביקורת נשמרה. אפשר לערוך או למחוק אותה כאן בכל עת." }
        : { kind: "error", text: "לא הצלחנו לשמור את הביקורת. נסו שוב." },
    );
  }

  async function remove() {
    if (busy) return;
    setBusy("delete");
    setMessage(null);
    const ok = await onDelete();
    setBusy(null);
    focusMessage.current = true;
    if (!ok) {
      setMessage({ kind: "error", text: "לא הצלחנו למחוק את הביקורת. נסו שוב." });
      return;
    }
    setConfirmingDelete(false);
    setRating(null);
    setBody("");
    setMayPublish(false);
    setMessage({ kind: "ok", text: "הביקורת נמחקה." });
  }

  return (
    <form onSubmit={submit} className="lit-plate mt-6 bg-card border border-card-border rounded-lg p-6 space-y-5">
      <fieldset>
        <legend className="text-sm font-medium">הדירוג שלכם</legend>
        <div className="mt-2 flex items-center gap-1">
          {RATINGS.map((value) => (
            <label
              key={value}
              className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"
            >
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                aria-label={`${value} מתוך 5, ${RATING_LABELS[value]}`}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              <Star
                size={28}
                aria-hidden="true"
                className={rating !== null && value <= rating ? "fill-primary text-primary" : "text-muted"}
              />
            </label>
          ))}
          {rating !== null && (
            <span aria-hidden="true" className="ms-2 text-sm text-muted">
              {RATING_LABELS[rating]}
            </span>
          )}
        </div>
      </fieldset>

      <div>
        <label htmlFor="review-body" className="text-sm font-medium">
          כמה מילים <span className="font-normal text-muted">(לא חובה)</span>
        </label>
        <textarea
          id="review-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={MAX_REVIEW_LENGTH}
          rows={5}
          aria-describedby="review-body-hint"
          className="mt-2 w-full px-4 py-2.5 rounded-lg border border-card-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
        <p id="review-body-hint" className="mt-1 text-xs text-muted">
          עד {MAX_REVIEW_LENGTH.toLocaleString("he-IL")} תווים. אל תכתבו פרטים אישיים, כמו שם מלא, טלפון או כתובת.
        </p>
      </div>

      {isAdult ? (
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={mayPublish}
            onChange={(e) => setMayPublish(e.target.checked)}
            className="mt-0.5 w-5 h-5 shrink-0 accent-primary"
          />
          <span className="text-sm">
            אני מאשר/ת ל-Saylo לפרסם את הביקורת שלי, בלי השם או הכינוי שלי.
            <span className="block text-xs text-muted">
              לא חובה. בלי האישור רק צוות Saylo רואה את הביקורת, ואפשר לבטל אותו כאן בכל עת.
            </span>
          </span>
        </label>
      ) : (
        <p className="text-sm text-muted">רק צוות Saylo רואה את הביקורת שלכם. היא לא תפורסם.</p>
      )}

      {message && (
        <p
          ref={messageRef}
          tabIndex={-1}
          role={message.kind === "error" ? "alert" : "status"}
          className={`text-sm focus:outline-none ${message.kind === "error" ? "text-danger" : "text-success"}`}
        >
          {message.text}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          // Not disabled while saving: that would drop keyboard focus.
          aria-disabled={busy !== null || undefined}
          className="min-h-11 px-5 py-2.5 rounded-lg bg-primary text-primary-ink text-sm font-medium hover:bg-primary-hover transition-colors aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          {busy === "save" ? "שומר..." : saved ? "שמירת השינויים" : "שליחת הביקורת"}
        </button>
        {saved && !confirmingDelete && (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="min-h-11 text-sm text-danger hover:underline"
          >
            מחיקת הביקורת
          </button>
        )}
      </div>

      {saved && confirmingDelete && (
        <div className="bg-danger-ink border border-danger/30 rounded-lg p-4 space-y-3">
          <p className="text-sm">למחוק את הביקורת? אי אפשר לשחזר אותה.</p>
          <div className="flex gap-2">
            <button
              type="button"
              autoFocus
              onClick={remove}
              aria-disabled={busy !== null || undefined}
              className="min-h-11 px-3 rounded-lg bg-danger text-[#04122b] text-sm font-medium aria-disabled:opacity-60"
            >
              {busy === "delete" ? "מוחק..." : "כן, למחוק"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="min-h-11 px-3 rounded-lg border border-card-border text-sm"
            >
              ביטול
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

export default function LearnerReviewForm({ profileId, isAdult }: { profileId: string; isAdult: boolean }) {
  // undefined while loading, null when there is no review yet.
  const [saved, setSaved] = useState<SavedReview | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    supabase
      .from("learner_reviews")
      .select("rating, body, may_publish")
      .eq("profile_id", profileId)
      .maybeSingle()
      .then(({ data, error }) => {
        // An empty form here would let a learner overwrite a review they
        // can't see, so a failed load is said out loud instead.
        if (error) setFailed(true);
        else setSaved(data);
      });
  }, [profileId]);

  if (failed) {
    return (
      <p role="alert" className="mt-6 text-sm text-danger">
        לא הצלחנו לטעון את העמוד. נסו לרענן.
      </p>
    );
  }
  if (saved === undefined) return <p className="mt-6 text-sm text-muted">טוען...</p>;

  return (
    <ReviewFields
      saved={saved}
      // Only read once the form shows, which is always in the browser.
      suggestedRating={ratingFromSearch(window.location.search)}
      isAdult={isAdult}
      onSave={async (review) => {
        const { error } = await supabase
          .from("learner_reviews")
          .upsert({ profile_id: profileId, ...review }, { onConflict: "profile_id" });
        if (!error) setSaved(review);
        return !error;
      }}
      onDelete={async () => {
        const { error } = await supabase.from("learner_reviews").delete().eq("profile_id", profileId);
        if (!error) setSaved(null);
        return !error;
      }}
    />
  );
}
