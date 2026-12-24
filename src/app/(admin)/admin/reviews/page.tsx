"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/browserClient";
import { averageRating } from "@/lib/reviews";
import type { AgeBand, LearnerReview } from "@/types/database";

type Row = LearnerReview & { writer: { display_name: string; age_band: AgeBand; is_test_account?: boolean } | null };

function publishLabel(review: Row): string {
  if (review.may_publish) return "אישר/ה פרסום, בלי שם";
  if (review.writer && review.writer.age_band !== "adult") return "קטין/ה, לא לפרסום";
  return "לא אישר/ה פרסום";
}

// Read-only. Reviews aren't shown anywhere on the site, and nothing here
// changes or publishes one: the words belong to the learner who wrote them.
export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("learner_reviews")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(200);
      if (error) {
        setFailed(true);
        return;
      }
      const ids = data.map((r) => r.profile_id);
      const { data: writers } = ids.length
        ? await supabase.from("profiles").select("id, display_name, age_band, is_test_account").in("id", ids)
        : { data: [] };
      const byId = new Map((writers ?? []).map((w) => [w.id, w]));
      setReviews(data.map((r) => ({ ...r, writer: byId.get(r.profile_id) ?? null })));
    }
    void load();
  }, []);

  if (failed) return <p className="text-danger">לא הצלחנו לטעון את הביקורות. נסו לרענן את העמוד.</p>;
  if (!reviews) return <p className="text-sm text-muted">טוען…</p>;

  const real = reviews.filter((r) => !r.writer?.is_test_account);
  const average = averageRating(real);

  return (
    <section>
      <h2 className="font-bold text-lg">ביקורות של לומדים</h2>
      <p className="mt-1 text-sm text-muted">
        הביקורות מוצגות רק כאן ולא באתר. מותר לפרסם רק ביקורת שמסומן בה אישור, ובלי השם. לפני פרסום בודקים שהאישור עדיין
        מופיע.
      </p>
      {average !== null && (
        <p className="mt-3 text-sm">
          ממוצע: <strong className="tabular-nums">{average}</strong> מתוך 5 · ביקורות: {real.length}
        </p>
      )}
      {reviews.length === 0 ? (
        <p className="mt-4 text-sm text-muted">עדיין אין ביקורות.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {reviews.map((r) => (
            <li key={r.profile_id} className="bg-card border border-card-border rounded-lg p-4">
              <p className="text-sm">
                <strong className="tabular-nums">{r.rating} מתוך 5</strong>
                <span className="text-muted">
                  {" "}
                  · {r.writer?.display_name ?? "—"} · {new Date(r.updated_at).toLocaleDateString("he-IL")}
                  {r.writer?.is_test_account ? " · חשבון בדיקה" : ""}
                </span>
              </p>
              {r.body && <p className="mt-2 text-sm whitespace-pre-wrap break-words">{r.body}</p>}
              <p className={`mt-2 text-xs ${r.may_publish ? "text-success" : "text-muted"}`}>{publishLabel(r)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
