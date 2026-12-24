import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let profile: Record<string, unknown> | null = null;
vi.mock("@/context/AuthProvider", () => ({ useAuth: () => ({ profile }) }));
vi.mock("@/lib/supabase/browserClient", () => ({ supabase: {} }));
vi.mock("@capacitor/core", () => ({ Capacitor: { isNativePlatform: () => false } }));
vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} aria-label={(rest as Record<string, string>)["aria-label"]}>
      {children}
    </a>
  ),
}));

import ReviewInvite, { InviteContent } from "./ReviewInvite";

const render = (p: Record<string, unknown> | null) => {
  profile = p;
  return renderToStaticMarkup(<ReviewInvite />);
};

describe("InviteContent", () => {
  it("asks for a rating on the website, and every star leads to the same form", () => {
    const html = renderToStaticMarkup(<InviteContent native={false} onClose={() => {}} />);
    for (const n of [1, 2, 3, 4, 5]) expect(html).toContain(`href="/profile/review?rating=${n}"`);
  });

  it("never asks to rate or review in the iPhone app (App Store guideline 5.6.1)", () => {
    const html = renderToStaticMarkup(<InviteContent native onClose={() => {}} />);
    expect(html).not.toMatch(/דרג|דירוג|כוכב|ביקורת|App Store|rating=/);
    expect(html).toContain('href="/profile/review"');
  });

  it("always has two ways to close", () => {
    for (const native of [true, false]) {
      const html = renderToStaticMarkup(<InviteContent native={native} onClose={() => {}} />);
      expect(html).toContain('aria-label="סגירה"');
      expect(html).toContain("לא עכשיו");
    }
  });
});

describe("ReviewInvite", () => {
  it("is closed until its moment comes", () => {
    const html = render({ id: "u1", age_band: "adult", parental_consent_status: "not_required" });
    expect(html).toContain("<dialog");
    expect(html).not.toMatch(/<dialog[^>]* open/);
  });

  it("isn't there for a visitor or for a minor waiting for a parent", () => {
    expect(render(null)).toBe("");
    expect(render({ id: "u2", age_band: "teen", parental_consent_status: "not_required" })).toBe("");
  });

  it("is there for a minor a parent approved", () => {
    expect(render({ id: "u3", age_band: "teen", parental_consent_status: "granted" })).toContain("<dialog");
  });
});
