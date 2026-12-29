import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/context/AuthProvider", () => ({ useAuth: () => ({ session: null }) }));
vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));

import OralClock from "./OralClock";

describe("OralClock", () => {
  it("opens on a question and a start button, and says nothing is recorded", () => {
    const html = renderToStaticMarkup(<OralClock />);
    expect(html).toContain("להתחיל לדבר");
    expect(html).toContain("לא מקליט");
    expect(html).not.toContain("/signup");
  });
});
