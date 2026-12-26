-- 087: the free trial starts with the first practice, and waits until then.
--
-- Before: sign-up wrote trial_ends_at = now() + 3 days (migration 032), and
-- the learner's first XP then moved it to 3 days from that moment (seed
-- 060). Someone who never practised in those first 3 days met the payment
-- screen without having used a single day, although the site says the days
-- count from the first practice.
--
-- After: a new trial has no end date (trial_ends_at is null, "not started
-- yet"), and the first practice of any kind sets it, once, to 3 days later.
--
-- ORDER: deploy the app code that reads "trialing with no end date" as an
-- open trial FIRST, then run this. The other way round, new sign-ups would
-- be sent to the payment screen until the code is live. To go back, run
-- migration 032 and seed 060 again, then give the rows still without an end
-- date one: update public.subscriptions set trial_ends_at = now() + interval
-- '3 days' where status = 'trialing' and trial_ends_at is null;
--
-- Keep '3 days' in step with TRIAL_DAYS in src/lib/subscriptions/plans.ts.
-- Safe to run twice. Run after seed 060, whose function it replaces.

begin;

-- Sign-up: as in migration 032, everything in a row the browser inserts is
-- set here and not by the browser. Only trial_ends_at changed.
create or replace function public.set_trial_period_on_client_insert()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Not SECURITY DEFINER on purpose: current_user is the role that issued the
  -- statement.
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  new.status := 'trialing';
  new.trial_ends_at := null;
  new.plan_id := null;
  new.current_period_end := null;
  new.stripe_customer_id := null;
  new.stripe_subscription_id := null;
  new.cancel_at_period_end := false;
  new.billing_provider := 'stripe';
  return new;
end;
$$;

-- First practice: sets the end date of a trial that has none, and nothing
-- else. A trial that is running or over, and a paid, ended or canceled
-- subscription, are never touched, so practising again (or deleting old XP
-- rows) can't restart it. Runs as the owner because learners may not update
-- subscriptions themselves.
create or replace function public.start_trial_on_first_practice()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.subscriptions
     set trial_ends_at = now() + interval '3 days',
         updated_at = now()
   where profile_id = new.profile_id
     and status = 'trialing'
     and trial_ends_at is null;
  return new;
end;
$$;

revoke all on function public.start_trial_on_first_practice() from public, anon, authenticated;

-- The same for the signed-in learner, called by the app when a practice
-- begins that writes no row until its end: the first answer, mark or text in
-- a Bagrut set, and the first recording in the oral exam
-- (src/lib/subscriptions/trialClock.ts). Without it a set left one question
-- short could be practised for free for good.
create or replace function public.start_my_trial()
returns void
language sql
security definer
set search_path = public
as $$
  update public.subscriptions
     set trial_ends_at = now() + interval '3 days',
         updated_at = now()
   where profile_id = auth.uid()
     and status = 'trialing'
     and trial_ends_at is null;
$$;

revoke all on function public.start_my_trial() from public, anon;
grant execute on function public.start_my_trial() to authenticated;

-- A conversation counts from the first thing the learner says. Its own row is
-- written as soon as a scenario is tapped, which is not practice yet.
create or replace function public.start_trial_on_first_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.subscriptions s
     set trial_ends_at = now() + interval '3 days',
         updated_at = now()
    from public.conversations c
   where c.id = new.conversation_id
     and s.profile_id = c.profile_id
     and s.status = 'trialing'
     and s.trial_ends_at is null;
  return new;
end;
$$;

revoke all on function public.start_trial_on_first_message() from public, anon, authenticated;

drop trigger if exists start_trial_on_first_message on public.conversation_messages;
create trigger start_trial_on_first_message
  after insert on public.conversation_messages
  for each row
  when (new.role = 'user')
  execute function public.start_trial_on_first_message();

-- Every other table a practice writes to, not only XP. The level test writes
-- to none of these and does not start the trial.
do $$
declare
  t text;
begin
  foreach t in array array[
    'xp_events',
    'exercise_attempts',
    'vocabulary_game_sessions',
    'writing_submissions',
    'reading_responses',
    'bagrut_unit_progress',
    'pronunciation_attempts'
  ] loop
    execute format('drop trigger if exists start_trial_on_first_practice on public.%I', t);
    execute format(
      'create trigger start_trial_on_first_practice after insert on public.%I
         for each row execute function public.start_trial_on_first_practice()', t);
  end loop;
end;
$$;

-- AI feedback on an answer the learner gave, where no other row is written.
-- Other features in this log (the level test's summary, support chat, topic
-- introductions, questions prepared for a speaking test) are not practice.
drop trigger if exists start_trial_on_first_practice on public.ai_usage_log;
create trigger start_trial_on_first_practice
  after insert on public.ai_usage_log
  for each row
  when (new.feature in ('bagrut_oral_grade', 'bagrut_writing_check', 'speaking_test_response', 'reading_exam_summary'))
  execute function public.start_trial_on_first_practice();

-- Trials running right now whose owner has not practised yet: give the days
-- back by waiting for the first practice. Trials that already ended stay
-- ended.
update public.subscriptions s
   set trial_ends_at = null,
       updated_at = now()
 where s.status = 'trialing'
   and s.trial_ends_at > now()
   and not exists (select 1 from public.xp_events x where x.profile_id = s.profile_id)
   and not exists (select 1 from public.exercise_attempts a where a.profile_id = s.profile_id)
   and not exists (select 1 from public.vocabulary_game_sessions g where g.profile_id = s.profile_id)
   and not exists (
     select 1 from public.conversations c join public.conversation_messages m on m.conversation_id = c.id
      where c.profile_id = s.profile_id and m.role = 'user')
   and not exists (select 1 from public.writing_submissions w where w.profile_id = s.profile_id)
   and not exists (select 1 from public.bagrut_unit_progress b where b.profile_id = s.profile_id);

commit;

-- Check: 9 rows, one trigger per practice table.
select tgrelid::regclass as on_table from pg_trigger where tgname like 'start_trial_on_first_%' order by 1;
