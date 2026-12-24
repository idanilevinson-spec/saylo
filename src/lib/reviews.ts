import type { LearnerReview } from "@/types/database";

// Kept in step with the checks in supabase/migrations/062_learner_reviews.sql.
export const MAX_REVIEW_LENGTH = 1000;
export const RATINGS = [1, 2, 3, 4, 5] as const;

export const RATING_LABELS: Record<number, string> = {
  1: "לא טוב",
  2: "פחות טוב",
  3: "בסדר",
  4: "טוב",
  5: "מצוין",
};

export function averageRating(reviews: Pick<LearnerReview, "rating">[]): number | null {
  if (reviews.length === 0) return null;
  const sum = reviews.reduce((total, r) => total + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}
