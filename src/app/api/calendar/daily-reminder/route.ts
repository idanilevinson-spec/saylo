import { buildDailyReminderIcs, parseReminderHour } from "@/lib/notifications/calendarReminder";

// The daily practice event as a calendar file. Opening it on an iPhone shows
// the "add to calendar" sheet; on Android and desktop it opens the calendar
// app. Holds nothing about the learner, so it needs no sign-in.
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const hour = parseReminderHour(new URL(request.url).searchParams.get("hour"));
  return new Response(buildDailyReminderIcs(hour), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="saylo-daily-practice.ics"',
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
