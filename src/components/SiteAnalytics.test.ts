import { describe, expect, it } from "vitest";
import type { BeforeSendEvent } from "@vercel/analytics/next";
import { scrub } from "./SiteAnalytics";

const view = (url: string) => scrub({ type: "pageview", url } as BeforeSendEvent)?.url;

describe("SiteAnalytics scrub", () => {
  it("hides the teacher key in a class link", () => {
    expect(view(`https://saylolearn.com/class/${"a".repeat(64)}`)).toBe("https://saylolearn.com/class/[id]");
  });

  it("still hides the older secret links", () => {
    expect(view("https://saylolearn.com/consent/abc123")).toBe("https://saylolearn.com/consent/[id]");
    expect(view("https://saylolearn.com/speaking/chat/xyz")).toBe("https://saylolearn.com/speaking/chat/[id]");
  });

  it("leaves ordinary pages and utm tags alone, drops other params", () => {
    expect(view("https://saylolearn.com/bagrut?utm_source=ig&ref=x")).toBe("https://saylolearn.com/bagrut?utm_source=ig");
  });

  it("never sends admin pages", () => {
    expect(scrub({ type: "pageview", url: "https://saylolearn.com/admin/x" } as BeforeSendEvent)).toBeNull();
  });
});
