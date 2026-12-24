import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { averageRating, MAX_REVIEW_LENGTH, RATINGS, RATING_LABELS } from "./reviews";

describe("reviews", () => {
  it("averages to one decimal, and has no average without reviews", () => {
    expect(averageRating([])).toBeNull();
    expect(averageRating([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toBe(4.3);
  });

  it("has a label for every rating", () => {
    for (const rating of RATINGS) expect(RATING_LABELS[rating]).toBeTruthy();
  });

  it("uses the same limits as the database", () => {
    const sql = readFileSync(path.join(process.cwd(), "supabase/migrations/062_learner_reviews.sql"), "utf8");
    expect(sql).toContain(`char_length(body) between 1 and ${MAX_REVIEW_LENGTH}`);
    expect(sql).toContain(`rating between ${RATINGS[0]} and ${RATINGS.at(-1)}`);
  });
});
