import { describe, expect, it } from "vitest";
import { authErrorHe, AUTH_ERROR_FALLBACK_HE, isEmailNotConfirmed, loginErrorHe } from "./authErrorHe";

const HEBREW_ONLY = /^[^A-Za-z]+$/;

describe("authErrorHe", () => {
  // Messages the auth service returns (Supabase GoTrue), as written.
  const cases: [string, RegExp][] = [
    ["User already registered", /כבר יש חשבון/],
    ["Password should be at least 6 characters.", /6 תווים/],
    ["Password should contain at least one character of each: abc", /הסיסמה לא עומדת/],
    ["New password should be different from the old password.", /שונה מהסיסמה הקודמת/],
    ["Unable to validate email address: invalid format", /האימייל לא תקינה/],
    ['Email address "x@y" is invalid', /האימייל לא תקינה/],
    ["Email rate limit exceeded", /יותר מדי בקשות/],
    ["For security purposes, you can only request this after 42 seconds.", /יותר מדי בקשות/],
    ["Auth session missing!", /הקישור פג/],
    ["Token has expired or is invalid", /הקישור פג/],
    ["Failed to fetch", /אין חיבור/],
  ];

  it.each(cases)("%s → Hebrew with a next step", (message, expected) => {
    const he = authErrorHe(message);
    expect(he).toMatch(expected);
    expect(he).toMatch(HEBREW_ONLY);
  });

  it("never passes English through", () => {
    expect(authErrorHe("duplicate key value violates unique constraint \"profiles_pkey\"")).toBe(AUTH_ERROR_FALLBACK_HE);
    expect(authErrorHe("")).toBe(AUTH_ERROR_FALLBACK_HE);
    expect(authErrorHe(undefined)).toBe(AUTH_ERROR_FALLBACK_HE);
  });
});

describe("loginErrorHe", () => {
  it("only blames the email and password when they are the problem", () => {
    expect(loginErrorHe({ code: "invalid_credentials", message: "Invalid login credentials" })).toBe("אימייל או סיסמה שגויים");
    expect(loginErrorHe({ message: "Failed to fetch" })).toMatch(/אין חיבור/);
    expect(loginErrorHe({ code: "over_request_rate_limit", message: "Request rate limit reached" })).toMatch(/יותר מדי בקשות/);
  });

  it("tells an unconfirmed account apart, by code or by message", () => {
    for (const e of [{ code: "email_not_confirmed", message: "" }, { message: "Email not confirmed" }]) {
      expect(isEmailNotConfirmed(e)).toBe(true);
      expect(loginErrorHe(e)).toMatch(/עוד לא אושר/);
    }
    expect(isEmailNotConfirmed({ message: "Invalid login credentials" })).toBe(false);
  });
});
