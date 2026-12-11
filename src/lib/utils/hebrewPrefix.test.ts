import { describe, expect, it } from "vitest";
import { withPrefix } from "./hebrewPrefix";

describe("withPrefix", () => {
  it("quotes a title that starts with ה", () => {
    expect(withPrefix("ב", "המפתחות שנעלמו")).toBe('ב"המפתחות שנעלמו"');
    expect(withPrefix("ל", "הווה פשוט")).toBe('ל"הווה פשוט"');
  });

  it("joins other titles directly", () => {
    expect(withPrefix("ל", "חלקי הגוף")).toBe("לחלקי הגוף");
    expect(withPrefix("ב", "סוף שבוע גשום")).toBe("בסוף שבוע גשום");
  });
});
