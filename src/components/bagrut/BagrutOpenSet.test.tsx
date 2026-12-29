import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let session: object | null = null;
vi.mock("@/context/AuthProvider", () => ({ useAuth: () => ({ session }) }));
vi.mock("@/lib/marketing/funnelClient", () => ({ trackStep: vi.fn() }));
vi.mock("next/link", () => ({
  default: ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

import BagrutOpenSet from "./BagrutOpenSet";
import { getOpenSet, OPEN_SET_CODES } from "@/lib/content/bagrut/openSets";
import { splitParagraphs } from "@/lib/content/bagrut/studyHelpers";

const escaped = (s: string) => renderToStaticMarkup(<>{s}</>);
const render = (code: (typeof OPEN_SET_CODES)[number]) => {
  const open = getOpenSet(code)!;
  return { open, html: renderToStaticMarkup(<BagrutOpenSet {...open} />) };
};

describe("BagrutOpenSet", () => {
  it("puts the whole text and every question in the page itself, so a search engine reads them too", () => {
    session = null;
    for (const code of OPEN_SET_CODES) {
      const { open, html } = render(code);
      for (const p of splitParagraphs(open.unit.readingPassages[0])) expect(html).toContain(escaped(p));
      for (const q of open.unit.readingQuestions) expect(html).toContain(escaped(q.promptEn));
    }
  });

  it("does not give an answer away before the visitor answers", () => {
    session = null;
    for (const code of OPEN_SET_CODES) {
      const { open, html } = render(code);
      expect(html).not.toContain("(התשובה הנכונה)");
      for (const q of open.unit.readingQuestions) expect(html).not.toContain(escaped(q.modelAnswerHe));
    }
  });

  it("sends a visitor to sign up and a signed-in learner to the app's sets", () => {
    session = null;
    expect(render("E").html).toContain('href="/signup"');
    session = { user: { id: "u1" } };
    const html = render("E").html;
    expect(html).toContain('href="/bagrut/E"');
    expect(html).not.toContain('href="/signup"');
  });
});
