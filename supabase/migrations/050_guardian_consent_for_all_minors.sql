-- 050_guardian_consent_for_all_minors.sql
--
-- Until now a guardian's consent was asked only before the voice and
-- AI-teacher features, so a minor could sign up and practise everything else
-- without any parent being asked (a 14-year-old did on 16.12.2026). The app
-- now keeps every learner under 18 on a consent screen until a guardian
-- approves (src/lib/access/appAccess.ts). This migration backs that up in the
-- database:
--
-- 1. profiles.guardian_consent_waived_at: the owner's exception for one
--    account (for example a minor the owner knows personally). Only the SQL
--    editor, service-role code or an admin can set it. It lets the account
--    use the app without a guardian's consent; it does NOT open the voice or
--    AI-teacher features, which still need a real "granted".
--
-- 2. guard_profile_privileged_columns (from 031/048), plus:
--    - age_band is derived from age in the database when a learner creates
--      their profile, instead of trusting what the browser sent. A request
--      with age 14 and age_band 'adult' becomes 'teen'.
--    - age, age_band and guardian_consent_waived_at can't be changed by the
--      learner afterwards (no screen changes them; this stops a minor from
--      "turning 18" through a direct request).
--
-- Deploy order: this migration first, then the app. The app reads the new
-- column with select("*"), so it also works for the minutes in between.
-- Safe to run twice.

alter table public.profiles
  add column if not exists guardian_consent_waived_at timestamptz;

comment on column public.profiles.guardian_consent_waived_at is
  'Owner exception: this minor may use the app without a guardian consent. Does not open voice/AI-teacher features. Set from the SQL editor only.';

create or replace function public.guard_profile_privileged_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Not SECURITY DEFINER on purpose: current_user is the role that issued the
  -- statement, so only direct client requests (authenticated/anon) are checked.
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  if public.is_admin(auth.uid()) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.is_admin := false;
    new.is_test_account := false;
    new.guardian_consent_waived_at := null;
    -- Same thresholds as deriveAgeBand in src/lib/auth/ageBand.ts.
    new.age_band := case
      when new.age < 13 then 'child'
      when new.age < 18 then 'teen'
      else 'adult'
    end::age_band;
    -- 'not_required' only describes adults. A minor starts here too because
    -- 'pending' would tell the consent screen that an email was already
    -- sent; the gate keys on age_band, so a minor is still held until a
    -- guardian approves.
    new.parental_consent_status := 'not_required';
    return new;
  end if;

  if new.is_admin is distinct from old.is_admin
     or new.is_test_account is distinct from old.is_test_account
     or new.age is distinct from old.age
     or new.age_band is distinct from old.age_band
     or new.parental_consent_status is distinct from old.parental_consent_status
     or new.guardian_consent_waived_at is distinct from old.guardian_consent_waived_at then
    raise exception 'is_admin, is_test_account, age, age_band, parental_consent_status and guardian_consent_waived_at cannot be changed directly'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_profile_privileged_columns on public.profiles;
create trigger guard_profile_privileged_columns
  before insert or update on public.profiles
  for each row execute function public.guard_profile_privileged_columns();

-- Check: should return one row, timestamptz.
select column_name, data_type from information_schema.columns
 where table_schema = 'public' and table_name = 'profiles' and column_name = 'guardian_consent_waived_at';
