-- Daily practice push notifications are opt-in, like the email reminders
-- (migration 030): nothing is on until the learner turns it on themselves.
-- push_reminders_enabled was created `default true` in migration 008, which
-- did no harm only because almost nobody had a device registered. From now
-- on it is true only for a learner who allowed notifications from the
-- reminder card or the profile, and false for everyone else.
-- Safe to re-run.

alter table public.profiles alter column push_reminders_enabled set default false;

-- Keep it on only where the learner actually registered a device or browser
-- (that registration was their own choice); switch it off for everyone else.
update public.profiles p
set push_reminders_enabled = false
where p.push_reminders_enabled
  and not exists (select 1 from public.push_subscriptions s where s.profile_id = p.id)
  and not exists (select 1 from public.device_push_tokens d where d.profile_id = p.id);

-- When the daily job last sent this learner a practice push, so it sends at
-- most one a day.
alter table public.profiles add column if not exists last_push_reminder_at timestamptz;
