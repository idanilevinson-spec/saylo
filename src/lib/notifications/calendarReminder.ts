// A daily "come practise" event the learner adds to their own phone
// calendar. Unlike the email reminders (opt-in by law, see migration 030)
// and push (needs a registered device), this sends nothing from us: the
// learner's own calendar fires the alert every day, so it works on any
// phone, for anyone, with no consent or device token involved.

export const REMINDER_URL = "https://www.saylolearn.com/dashboard";
const TITLE = "5 דקות אנגלית בסיילו";
const DESCRIPTION = `תרגול קצר להיום: ${REMINDER_URL}`;

// Hours a learner can pick; anything else falls back to the default.
export const REMINDER_HOURS = [7, 8, 12, 16, 17, 18, 19, 20, 21, 22] as const;
export const DEFAULT_REMINDER_HOUR = 19;

export function parseReminderHour(value: string | null | undefined): number {
  const hour = Number(value);
  return (REMINDER_HOURS as readonly number[]).includes(hour) ? hour : DEFAULT_REMINDER_HOUR;
}

const pad = (n: number) => String(n).padStart(2, "0");

// The first occurrence: tomorrow in Israel, so a learner who adds it in the
// evening isn't pinged a minute later for a practice they just finished.
function startDate(now: Date): string {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jerusalem",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now); // YYYY-MM-DD
  const [y, m, d] = today.split("-").map(Number);
  const tomorrow = new Date(Date.UTC(y, m - 1, d + 1));
  return `${tomorrow.getUTCFullYear()}${pad(tomorrow.getUTCMonth() + 1)}${pad(tomorrow.getUTCDate())}`;
}

function escapeText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

// RFC 5545 3.1: lines longer than 75 octets are folded. Hebrew is 2 bytes a
// letter in UTF-8, so this counts bytes and never splits a character.
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export function buildDailyReminderIcs(hour: number, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Saylo//Daily practice reminder//HE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    // Israel: +03 from the Friday before the last Sunday of March, +02 from
    // the last Sunday of October, both at 02:00.
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Jerusalem",
    "BEGIN:DAYLIGHT",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0300",
    "TZNAME:IDT",
    "DTSTART:19700327T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=FR;BYMONTHDAY=23,24,25,26,27,28,29",
    "END:DAYLIGHT",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0300",
    "TZOFFSETTO:+0200",
    "TZNAME:IST",
    "DTSTART:19701025T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    // Stable per hour: adding it twice updates the same event instead of
    // stacking two daily alerts.
    `UID:daily-practice-${pad(hour)}00@saylolearn.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Jerusalem:${startDate(now)}T${pad(hour)}0000`,
    "DURATION:PT10M",
    "RRULE:FREQ=DAILY",
    `SUMMARY:${escapeText(TITLE)}`,
    `DESCRIPTION:${escapeText(DESCRIPTION)}`,
    `URL:${REMINDER_URL}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(TITLE)}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

// Google Calendar's own "add event" page, for Android phones where a
// downloaded .ics may land in Files instead of the calendar.
export function googleCalendarUrl(hour: number, now = new Date()): string {
  const day = startDate(now);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: TITLE,
    details: DESCRIPTION,
    dates: `${day}T${pad(hour)}0000/${day}T${pad(hour)}1000`,
    ctz: "Asia/Jerusalem",
    recur: "RRULE:FREQ=DAILY",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
