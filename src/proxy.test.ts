import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClaims, profileMaybeSingle, subscriptionMaybeSingle } = vi.hoisted(() => ({
  getClaims: vi.fn(),
  profileMaybeSingle: vi.fn(),
  subscriptionMaybeSingle: vi.fn(),
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: { getClaims },
    from: (table: string) => {
      if (table === "profiles") return { select: () => ({ eq: () => ({ maybeSingle: profileMaybeSingle }) }) };
      if (table === "subscriptions") return { select: () => ({ eq: () => ({ maybeSingle: subscriptionMaybeSingle }) }) };
      throw new Error(`unexpected table: ${table}`);
    },
  }),
}));

import { proxy } from "./proxy";

const ADULT = { is_admin: false, age_band: "adult", parental_consent_status: "not_required" };
const MINOR = { is_admin: false, age_band: "teen", parental_consent_status: "not_required" };
const DAY = 24 * 60 * 60 * 1000;
const IN_TRIAL = { status: "trialing", trial_ends_at: new Date(Date.now() + DAY).toISOString(), current_period_end: null };
const NOT_STARTED = { status: "trialing", trial_ends_at: null, current_period_end: null };
const TRIAL_OVER = { status: "trialing", trial_ends_at: new Date(Date.now() - DAY).toISOString(), current_period_end: null };

function request(path: string) {
  return new NextRequest(new URL(path, "http://localhost:3000"));
}

function redirectPathname(res: Response): string | null {
  const location = res.headers.get("location");
  return location ? new URL(location).pathname : null;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
  getClaims.mockResolvedValue({ data: { claims: { sub: "user-1" } } });
  profileMaybeSingle.mockResolvedValue({ data: ADULT });
  subscriptionMaybeSingle.mockResolvedValue({ data: IN_TRIAL });
});

describe("proxy", () => {
  it("lets an unprotected path through without touching Supabase", async () => {
    const res = await proxy(request("/pricing"));
    expect(redirectPathname(res)).toBeNull();
    expect(getClaims).not.toHaveBeenCalled();
  });

  it("redirects to /login, preserving the destination, when there is no session", async () => {
    getClaims.mockResolvedValue({ data: { claims: null } });
    const res = await proxy(request("/dashboard"));
    expect(redirectPathname(res)).toBe("/login");
    expect(new URL(res.headers.get("location")!).searchParams.get("next")).toBe("/dashboard");
  });

  // The mocked client throws on any other table, so these also prove the
  // gate no longer reads the level test.
  it.each(["/dashboard", "/games", "/progress", "/practice/ex-1", "/speaking-test", "/vocabulary/greetings", "/writing", "/bagrut", "/placement", "/profile"])(
    "opens %s to a new sign-up who hasn't practised or done the level test",
    async (path) => {
      subscriptionMaybeSingle.mockResolvedValue({ data: NOT_STARTED });
      const res = await proxy(request(path));
      expect(res.status).toBe(200);
      expect(redirectPathname(res)).toBeNull();
    }
  );

  it("lets a learner in the middle of the trial through", async () => {
    expect(redirectPathname(await proxy(request("/dashboard")))).toBeNull();
  });

  it("sends a learner whose trial ended to the payment screen", async () => {
    subscriptionMaybeSingle.mockResolvedValue({ data: TRIAL_OVER });
    for (const path of ["/dashboard", "/practice/ex-1", "/games/match", "/review"]) {
      expect(redirectPathname(await proxy(request(path)))).toBe("/upgrade");
    }
    expect(redirectPathname(await proxy(request("/upgrade")))).toBeNull();
    expect(redirectPathname(await proxy(request("/profile")))).toBeNull();
  });

  it("lets the dashboard through right after checkout, before the payment webhook lands", async () => {
    subscriptionMaybeSingle.mockResolvedValue({ data: TRIAL_OVER });
    expect(redirectPathname(await proxy(request("/dashboard?upgraded=1")))).toBeNull();
  });

  it("holds a minor without a guardian's consent at the consent screen", async () => {
    profileMaybeSingle.mockResolvedValue({ data: MINOR });
    expect(redirectPathname(await proxy(request("/dashboard")))).toBe("/parental-consent");
    expect(redirectPathname(await proxy(request("/placement")))).toBe("/parental-consent");
    expect(redirectPathname(await proxy(request("/parental-consent")))).toBeNull();
    subscriptionMaybeSingle.mockResolvedValue({ data: NOT_STARTED });
    expect(redirectPathname(await proxy(request("/practice/ex-1")))).toBe("/parental-consent");
    expect(redirectPathname(await proxy(request("/bagrut")))).toBe("/parental-consent");
  });

  it("sends a signed-in user with no profile yet to setup", async () => {
    profileMaybeSingle.mockResolvedValue({ data: null });
    expect(redirectPathname(await proxy(request("/dashboard")))).toBe("/profile/setup");
  });

  it("lets a request through, rather than redirect, when a read fails", async () => {
    subscriptionMaybeSingle.mockResolvedValue({ data: null, error: { message: "network" } });
    expect(redirectPathname(await proxy(request("/dashboard")))).toBeNull();
  });

  it("redirects a non-admin away from /admin", async () => {
    const res = await proxy(request("/admin"));
    expect(redirectPathname(res)).toBe("/dashboard");
  });

  it("lets an admin into /admin", async () => {
    profileMaybeSingle.mockResolvedValue({ data: { is_admin: true } });
    const res = await proxy(request("/admin"));
    expect(redirectPathname(res)).toBeNull();
  });
});
