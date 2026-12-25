import { describe, expect, it } from "vitest";
import { isQuestionScreen, sitsInPageOnPhones } from "./CookieNotice";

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

describe("sitsInPageOnPhones", () => {
  it("keeps the notice off the trial lesson's answer box, but still on the page", () => {
    expect(sitsInPageOnPhones("/try")).toBe(true);
    expect(isQuestionScreen("/try")).toBe(false);
  });

  it("floats everywhere else", () => {
    for (const p of ["/", "/signup", "/english-bagrut", "/try-something", "/dashboard", null]) {
      expect(sitsInPageOnPhones(p), String(p)).toBe(false);
    }
  });
});
