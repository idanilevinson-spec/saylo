import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/adminClient";
import { sendStreakReminderEmail } from "@/lib/notifications/resend";
import { sendPushNotification } from "@/lib/notifications/webpush";
import { sendApnsPush } from "@/lib/notifications/apns";
import { runComebackEmails } from "@/lib/notifications/comebackJob";
import { runDailyPushReminders } from "@/lib/notifications/dailyPushJob";
import { requiresParentalConsent } from "@/lib/auth/consentGate";
import { isStreakAtRisk } from "@/lib/gamification/streakRules";

// Daily job (see vercel.json) — reminds anyone with an active streak who
// hasn't practiced yet today, at most once per day. Runs with the
// service-role client since it must read across every user, not just the
// caller's own row.
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const today = new Date().toISOString().slice(0, 10);

  const { data: streakRows } = await supabaseAdmin
    .from("streaks")
    .select("profile_id, current_streak, last_active_date, last_reminder_sent_at, freeze_count")
    .gt("current_streak", 0)
    .neq("last_active_date", today);

  // Only streaks that can still be saved today. A stale count from a streak
  // broken long ago used to qualify too, so those learners got "N days in a
  // row" every evening instead of the daily practice push.
  const candidates = (streakRows ?? []).filter(
    (s) => isStreakAtRisk(s, today) && (!s.last_reminder_sent_at || s.last_reminder_sent_at.slice(0, 10) !== today)
  );

  let remindedEmail = 0;
  const pushedByStreak = new Set<string>();
  let remindedPush = 0;

  for (const streak of candidates) {
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("display_name, age_band, parental_consent_status, email_reminders_enabled, push_reminders_enabled")
      .eq("id", streak.profile_id)
      .maybeSingle();
    if (!profile) continue;

    if (profile.email_reminders_enabled) {
      const { data: userData } = await supabaseAdmin.auth.admin.getUserById(streak.profile_id);
      const email = userData?.user?.email;
      if (email && (await sendStreakReminderEmail(email, profile.display_name))) {
        remindedEmail++;
      }
    }

    // A minor's phone gets no push from us until a guardian has consented.
    if (profile.push_reminders_enabled && !requiresParentalConsent(profile)) {
      pushedByStreak.add(streak.profile_id);
      const pushPayload = {
        title: "הרצף שלכם מחכה להיום",
        body: `${streak.current_streak} ימים ברצף. 5 דקות היום, והרצף נשמר.`,
        url: "/dashboard",
      };

      const { data: subs } = await supabaseAdmin
        .from("push_subscriptions")
        .select("*")
        .eq("profile_id", streak.profile_id);

      for (const sub of subs ?? []) {
        const result = await sendPushNotification(sub, pushPayload);
        if (result.ok) remindedPush++;
        if (result.expired) {
          await supabaseAdmin.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
        }
      }

      // Web Push doesn't work inside the iOS app's WKWebView — this is the
      // separate APNs path for device tokens registered from there.
      const { data: deviceTokens } = await supabaseAdmin
        .from("device_push_tokens")
        .select("*")
        .eq("profile_id", streak.profile_id);

      for (const device of deviceTokens ?? []) {
        const result = await sendApnsPush(device.token, pushPayload);
        if (result.ok) remindedPush++;
        if (result.expired) {
          await supabaseAdmin.from("device_push_tokens").delete().eq("token", device.token);
        }
      }
    }

    await supabaseAdmin
      .from("streaks")
      .update({ last_reminder_sent_at: new Date().toISOString() })
      .eq("profile_id", streak.profile_id);
  }

  // Then the come-back emails, for opted-in learners without a streak. A
  // failure there never costs the streak reminders already sent above.
  const comeback = await runComebackEmails().catch(() => ({ sent: 0, checked: 0, skipped: "failed" }));

  // The daily practice push for learners who turned it on and have no
  // streak at risk (those were pushed above).
  const dailyPush = await runDailyPushReminders(pushedByStreak).catch(() => ({ sent: 0, targets: 0, skipped: "failed" }));

  const summary = { candidates: candidates.length, remindedEmail, remindedPush, comeback, dailyPush };
  // Counts only, no personal details: the run's outcome in the Vercel logs.
  console.info("[cron/reminders]", JSON.stringify(summary));
  return NextResponse.json(summary);
}
