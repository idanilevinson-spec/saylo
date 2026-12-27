import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let session: { user: { id: string; created_at: string } } | null = null;
let pathname = "/dashboard";
vi.mock("@/context/AuthProvider", () => ({ useAuth: () => ({ session }) }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

import PolicyUpdateNotice from "./PolicyUpdateNotice";
import { policyNoticeKey } from "@/lib/legal/policyNotice";

const render = (createdAt: string | null, path = "/dashboard") => {
  session = createdAt ? { user: { id: "u1", created_at: createdAt } } : null;
  pathname = path;
  return renderToStaticMarkup(<PolicyUpdateNotice />);
};
const BEFORE = "2026-12-16T20:27:48.575598Z";

describe("PolicyUpdateNotice", () => {
  it("tells someone who signed up before the change, with a link and a way to close", () => {
    const html = render(BEFORE);
    expect(html).toContain("דרום קוריאה");
    expect(html).toContain('href="/privacy"');
    expect(html).toContain("סגירה");
  });

  it("asks for no agreement", () => {
    expect(render(BEFORE)).not.toMatch(/מסכימ|מאשר|הסכמה|checkbox/);
  });

  it("stays away from visitors and from people who signed up after the change", () => {
    expect(render(null)).toBe("");
    expect(render("2026-12-27T08:00:00Z")).toBe("");
  });

  it("reaches people whose trial is over and minors waiting for a parent", () => {
    for (const p of ["/upgrade", "/parental-consent", "/profile"]) expect(render(BEFORE, p), p).not.toBe("");
  });

  it("never appears while something is being answered or filled in", () => {
    for (const p of ["/practice/1", "/placement", "/speaking/chat/1", "/games/speed", "/profile/setup", "/review", "/login", "/"]) {
      expect(render(BEFORE, p), p).toBe("");
    }
  });

  it("remembers per person, so a shared device still tells the next one", () => {
    expect(policyNoticeKey("a")).not.toBe(policyNoticeKey("b"));
  });
});
