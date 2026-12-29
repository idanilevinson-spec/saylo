import { describe, expect, it } from "vitest";
import { isQuestionScreen, sitsInPage } from "./CookieNotice";

describe("isQuestionScreen", () => {
  it("covers the screens where questions run to the bottom", () => {
    for (const p of [
      "/practice/401b7a60-1cb3-44c8-88e2-bcbef74e574e",
      "/review",
      "/mistakes",
      "/placement",
      "/course/a2-1/check",
      "/speaking-test",
      "/idioms/practice",
      "/games/speed",
      "/games/kids/animals",
    ]) {
      expect(isQuestionScreen(p), p).toBe(true);
    }
  });

  it("leaves ordinary pages alone", () => {
    for (const p of ["/", "/dashboard", "/course", "/course/a2-1", "/games", "/vocabulary/celebrations", "/try", "/privacy", null]) {
      expect(isQuestionScreen(p), String(p)).toBe(false);
    }
  });
});

describe("sitsInPage", () => {
  it("keeps the notice off the trial lesson's answer box, but still on the page", () => {
    expect(sitsInPage("/try")).toBe(true);
    expect(isQuestionScreen("/try")).toBe(false);
  });

  it("keeps it off the level check's answers", () => {
    expect(sitsInPage("/english-level-test")).toBe(true);
  });

  it("keeps it off the sign-up and login forms", () => {
    expect(sitsInPage("/signup")).toBe(true);
    expect(sitsInPage("/login")).toBe(true);
  });

  it("keeps it off the oral exam's clock", () => {
    expect(sitsInPage("/english-bagrut/oral")).toBe(true);
  });

  it("floats everywhere else", () => {
    for (const p of ["/", "/signup-something", "/english-bagrut", "/try-something", "/dashboard", null]) {
      expect(sitsInPage(p), String(p)).toBe(false);
    }
  });
});
