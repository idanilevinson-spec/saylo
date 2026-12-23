import "server-only";
import { supabaseAdmin } from "@/lib/supabase/adminClient";
import { sendPushNotification } from "@/lib/notifications/webpush";
import { sendApnsPush } from "@/lib/notifications/apns";
import { DAILY_PUSH_PAYLOAD, pickDailyPushTargets, type DailyPushProfile } from "@/lib/notifications/dailyPush";

// The daily practice push, for learners who turned it on and have no
// active streak (those get the streak push instead, sent just before).
// Skipped until migration 057 has added profiles.last_push_reminder_at.
export async function runDailyPushReminders(
  alreadyReminded: Set<string>,
  now = new Date(),
): Promise<{ sent: number; targets: number; skipped?: string }> {
  const today = now.toISOString().slice(0, 10);

  const { data: profiles, error } = await supabaseAdmin
    .from("profiles")
    .select("id, age_band, parental_consent_status, push_reminders_enabled, last_push_reminder_at")
    .eq("push_reminders_enabled", true);
  if (error) return { sent: 0, targets: 0, skipped: "profiles.last_push_reminder_at not available" };
  if (!profiles?.length) return { sent: 0, targets: 0 };

  const ids = profiles.map((p) => p.id);
  const [subs, devices, streaks] = await Promise.all([
    supabaseAdmin.from("push_subscriptions").select("*").in("profile_id", ids),
    supabaseAdmin.from("device_push_tokens").select("*").in("profile_id", ids),
    supabaseAdmin.from("streaks").select("profile_id, last_active_date").in("profile_id", ids),
  ]);

  const withDevice = new Set([
    ...(subs.data ?? []).map((s) => s.profile_id),
    ...(devices.data ?? []).map((d) => d.profile_id),
  ]);
  const practisedToday = new Set((streaks.data ?? []).filter((s) => s.last_active_date === today).map((s) => s.profile_id));

  const targets = pickDailyPushTargets({
    profiles: profiles as DailyPushProfile[],
    withDevice,
    practisedToday,
    alreadyReminded,
    today,
  });

  let sent = 0;
  for (const profileId of targets) {
    let delivered = false;
    for (const sub of (subs.data ?? []).filter((s) => s.profile_id === profileId)) {
      const result = await sendPushNotification(sub, DAILY_PUSH_PAYLOAD);
      if (result.ok) delivered = true;
      if (result.expired) await supabaseAdmin.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
    }
    for (const device of (devices.data ?? []).filter((d) => d.profile_id === profileId)) {
      const result = await sendApnsPush(device.token, DAILY_PUSH_PAYLOAD);
      if (result.ok) delivered = true;
      if (result.expired) await supabaseAdmin.from("device_push_tokens").delete().eq("token", device.token);
    }
    if (delivered) sent++;
    await supabaseAdmin.from("profiles").update({ last_push_reminder_at: now.toISOString() }).eq("id", profileId);
  }

  return { sent, targets: targets.length };
}
