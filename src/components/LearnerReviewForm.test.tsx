import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/lib/supabase/browserClient", () => ({ supabase: {} }));

import { ReviewFields } from "./LearnerReviewForm";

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
