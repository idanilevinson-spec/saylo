import { describe, expect, it } from "vitest";
import { reviewCountLine } from "./reviewCount";

const items = (due: number, fresh: number) => [
  ...Array.from({ length: due }, () => ({ isNew: false })),
  ...Array.from({ length: fresh }, () => ({ isNew: true })),
];

describe("reviewCountLine", () => {
  it("splits due and new words", () => {
    expect(reviewCountLine(items(10, 10))).toBe("10 לחזרה, 10 חדשות");
    expect(reviewCountLine(items(1, 1))).toBe("מילה אחת לחזרה, מילה חדשה אחת");
  });

  it("says nothing extra when the round is all one kind", () => {
    expect(reviewCountLine(items(20, 0))).toBeNull();
    expect(reviewCountLine(items(0, 20))).toBeNull();
  });
});
