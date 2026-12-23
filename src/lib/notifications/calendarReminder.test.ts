import { describe, expect, it } from "vitest";
import { buildDailyReminderIcs, foldLine, googleCalendarUrl, parseReminderHour } from "./calendarReminder";

// 21 Dec 2026, 22:30 in Israel (20:30 UTC): "tomorrow" there is the 22nd.
const NOW = new Date("2026-12-21T20:30:00Z");

describe("parseReminderHour", () => {
  it("keeps an offered hour and falls back to 19 otherwise", () => {
    expect(parseReminderHour("8")).toBe(8);
    expect(parseReminderHour("3")).toBe(19);
    expect(parseReminderHour("abc")).toBe(19);
    expect(parseReminderHour(null)).toBe(19);
  });
});

describe("buildDailyReminderIcs", () => {
  const ics = buildDailyReminderIcs(19, NOW);
  const unfolded = ics.replace(/\r\n /g, "");

  it("repeats every day from tomorrow, Israel time", () => {
    expect(unfolded).toContain("DTSTART;TZID=Asia/Jerusalem:20261222T190000");
    expect(unfolded).toContain("RRULE:FREQ=DAILY");
    expect(unfolded).toContain("TRIGGER:PT0M");
  });

  it("links back to the dashboard", () => {
    expect(unfolded).toContain("URL:https://www.saylolearn.com/dashboard");
  });

  it("uses CRLF and keeps every line within 75 bytes", () => {
    expect(ics.endsWith("\r\n")).toBe(true);
    for (const line of ics.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });

  it("is the same event when added twice at the same hour", () => {
    expect(buildDailyReminderIcs(19, new Date("2027-01-05T08:00:00Z"))).toContain("UID:daily-practice-1900@saylolearn.com");
  });
});

describe("foldLine", () => {
  it("never splits a Hebrew letter", () => {
    const folded = foldLine("SUMMARY:" + "א".repeat(80));
    expect(folded.replace(/\r\n /g, "")).toBe("SUMMARY:" + "א".repeat(80));
  });
});

describe("googleCalendarUrl", () => {
  it("asks Google for a daily event at the chosen hour", () => {
    const url = new URL(googleCalendarUrl(8, NOW));
    expect(url.searchParams.get("dates")).toBe("20261222T080000/20261222T081000");
    expect(url.searchParams.get("recur")).toBe("RRULE:FREQ=DAILY");
    expect(url.searchParams.get("ctz")).toBe("Asia/Jerusalem");
  });
});
