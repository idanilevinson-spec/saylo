import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/lib/supabase/browserClient", () => ({ supabase: {} }));

import { ratingFromSearch, ReviewFields } from "./LearnerReviewForm";

const render = (props: Partial<React.ComponentProps<typeof ReviewFields>> = {}) =>
  renderToStaticMarkup(
    <ReviewFields saved={null} isAdult onSave={async () => true} onDelete={async () => true} {...props} />,
  );

describe("ReviewFields", () => {
  it("starts empty: no rating chosen and no permission to publish", () => {
    const html = render();
    expect(html.match(/type="radio"/g)).toHaveLength(5);
    expect(html).toContain('type="checkbox"');
    expect(html).not.toContain("checked");
    expect(html).toContain("שליחת הביקורת");
    expect(html).not.toContain("מחיקת הביקורת");
  });

  it("keeps the star tapped in the invite window, but not over a saved review", () => {
    expect(ratingFromSearch("?rating=3")).toBe(3);
    for (const bad of ["", "?rating=0", "?rating=6", "?rating=2.5", "?rating=abc"]) expect(ratingFromSearch(bad)).toBeNull();
    const chosen = /value="(\d)"[^>]*checked=""|checked=""[^>]*value="(\d)"/;
    const pick = (html: string) => html.match(chosen)?.slice(1).find(Boolean);
    expect(pick(render({ suggestedRating: 3 }))).toBe("3");
    expect(pick(render({ suggestedRating: 3, saved: { rating: 5, body: null, may_publish: false } }))).toBe("5");
  });

  it("never offers a minor to publish", () => {
    const html = render({ isAdult: false });
    expect(html).not.toContain('type="checkbox"');
    expect(html).toContain("היא לא תפורסם");
  });

  it("shows a saved review for editing or deleting", () => {
    const html = render({ saved: { rating: 4, body: "עוזר לי לדבר", may_publish: true } });
    expect(html.match(/checked=""/g)).toHaveLength(2);
    expect(html).toContain("עוזר לי לדבר");
    expect(html).toContain("שמירת השינויים");
    expect(html).toContain("מחיקת הביקורת");
  });
});
