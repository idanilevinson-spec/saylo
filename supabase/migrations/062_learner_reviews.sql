-- 062_learner_reviews.sql
--
-- Learners can write a review of Saylo from /profile/review, on the site and
-- in the iPhone app (which loads the same page). One review per learner; they
-- can edit or delete it at any time, and it goes when the account goes.
--
-- Nothing here publishes a review. No page shows reviews to other people:
-- a review is readable by its writer and by an admin only (RLS below).
-- may_publish records whether the learner agreed that it may be published
-- without their name, and is off unless they turned it on themselves.
--
-- The trigger is the real boundary, whatever a request sends:
--   - a minor whose guardian hasn't approved the account can't write one
--     (same rule as needsGuardianConsentForApp in src/lib/auth/consentGate.ts);
--   - a minor's review is never marked as publishable;
--   - publish_consent_at is set by the database, not by the browser, and is
--     renewed when the review changes, because the learner agreed to publish
--     that text and not an earlier one.
--
-- Deploy order: this migration first, then the app. Safe to run twice.

create table if not exists public.learner_reviews (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) between 1 and 1000),
  may_publish boolean not null default false,
  publish_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.learner_reviews is
  'A learner''s own review of Saylo. Never public by itself; may_publish is the writer''s permission, always false for minors.';

create or replace function public.guard_learner_review()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile record;
begin
  select age_band, parental_consent_status, guardian_consent_waived_at
    into v_profile
    from public.profiles
   where id = new.profile_id;

  if v_profile.age_band is distinct from 'adult'::age_band then
    if v_profile.parental_consent_status is distinct from 'granted'
       and v_profile.guardian_consent_waived_at is null then
      raise exception 'a guardian has to approve this account first' using errcode = '42501';
    end if;
    new.may_publish := false;
  end if;

  new.body := nullif(btrim(new.body), '');
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.publish_consent_at := case when new.may_publish then now() end;
  else
    new.created_at := old.created_at;
    new.publish_consent_at := case
      when not new.may_publish then null
      when old.may_publish and new.rating = old.rating and new.body is not distinct from old.body
        then old.publish_consent_at
      else now()
    end;
  end if;
  return new;
end;
$$;

-- Trigger functions run without this; it only stops direct calls.
revoke all on function public.guard_learner_review() from public, anon, authenticated;

drop trigger if exists guard_learner_review on public.learner_reviews;
create trigger guard_learner_review
  before insert or update on public.learner_reviews
  for each row execute function public.guard_learner_review();

alter table public.learner_reviews enable row level security;

revoke all on public.learner_reviews from anon, authenticated;
grant select, delete on public.learner_reviews to authenticated;
grant insert (profile_id, rating, body, may_publish) on public.learner_reviews to authenticated;
-- profile_id is included because an upsert sets every column it sends; the
-- update policy keeps it equal to the caller's own id.
grant update (profile_id, rating, body, may_publish) on public.learner_reviews to authenticated;

drop policy if exists "learners and admins read a review" on public.learner_reviews;
create policy "learners and admins read a review"
  on public.learner_reviews for select to authenticated
  using ((select auth.uid()) = profile_id or public.is_admin((select auth.uid())));

drop policy if exists "learners write their own review" on public.learner_reviews;
create policy "learners write their own review"
  on public.learner_reviews for insert to authenticated
  with check ((select auth.uid()) = profile_id);

drop policy if exists "learners edit their own review" on public.learner_reviews;
create policy "learners edit their own review"
  on public.learner_reviews for update to authenticated
  using ((select auth.uid()) = profile_id)
  with check ((select auth.uid()) = profile_id);

drop policy if exists "learners delete their own review" on public.learner_reviews;
create policy "learners delete their own review"
  on public.learner_reviews for delete to authenticated
  using ((select auth.uid()) = profile_id);

-- Check: should return one row, true.
select relrowsecurity from pg_class where oid = 'public.learner_reviews'::regclass;
