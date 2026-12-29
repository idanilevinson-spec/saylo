import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/context/AuthProvider", () => ({ useAuth: () => ({ session: null }) }));
vi.mock("@/lib/marketing/funnelClient", () => ({ trackStep: vi.fn() }));
vi.mock("next/link", () => ({ default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));

import QuickLevelCheck from "./QuickLevelCheck";
import { LEVEL_CHECK_QUESTIONS } from "@/lib/levelCheck/questions";
import { START_LEVEL } from "@/lib/levelCheck/engine";

describe("QuickLevelCheck", () => {
  const html = renderToStaticMarkup(<QuickLevelCheck />);

  it("opens on the first question, with nothing to press before it and no sign-up in the way", () => {
    for (const option of LEVEL_CHECK_QUESTIONS[START_LEVEL][0].options) expect(html).toContain(option);
    expect(html).toContain("שאלה 1");
    expect(html).not.toContain("/signup");
  });

  it("shows a missing word as a line, never as underscores a screen reader spells out", () => {
    expect(html).toContain('aria-label="מילה חסרה"');
    expect(html).not.toContain("___");
  });
});
