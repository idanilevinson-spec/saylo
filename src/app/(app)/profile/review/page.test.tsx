import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let profile: Record<string, unknown> = {};
vi.mock("@/context/AuthProvider", () => ({
  useAuth: () => ({ session: { user: { id: "u1" } }, profile, loading: false }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock("@/lib/supabase/browserClient", () => ({ supabase: {} }));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));
vi.mock("@/components/LearnerReviewForm", () => ({
  default: ({ isAdult }: { isAdult: boolean }) => <div>{isAdult ? "form-adult" : "form-minor"}</div>,
}));

import ReviewPage from "./page";

const render = (p: Record<string, unknown>) => {
  profile = { id: "u1", ...p };
  return renderToStaticMarkup(<ReviewPage />);
};

describe("review page", () => {
  it("opens the form for an adult", () => {
    expect(render({ age_band: "adult", parental_consent_status: "not_required" })).toContain("form-adult");
  });

  it("sends a minor without a guardian's approval to ask for it", () => {
    const html = render({ age_band: "teen", parental_consent_status: "pending" });
    expect(html).toContain('href="/parental-consent"');
    expect(html).not.toContain("form-");
  });

  it("opens the minor's form once a guardian approved, or the owner made an exception", () => {
    expect(render({ age_band: "teen", parental_consent_status: "granted" })).toContain("form-minor");
    expect(
      render({ age_band: "teen", parental_consent_status: "not_required", guardian_consent_waived_at: "2026-12-21" }),
    ).toContain("form-minor");
  });
});
