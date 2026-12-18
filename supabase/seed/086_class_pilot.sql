-- 086_class_pilot.sql: a class link for a school pilot.
--
-- A teacher gets two links: saylolearn.com/join/<join_code> for the pupils,
-- and saylolearn.com/class/<teacher_key> for themself. A pupil who signs up
-- (or signs in) after opening the join link is added to class_members.
-- The teacher page shows CLASS TOTALS ONLY (how many joined, practised,
-- practised this week); no names, answers or scores, by design.
--
-- Both tables are service-role only: RLS on, no policies. The app reads and
-- writes them from the server (src/app/api/class/join, src/app/class/[key]).
-- Safe to run twice.

create table if not exists public.class_groups (
  id uuid primary key default gen_random_uuid(),
  join_code text not null unique check (join_code ~ '^[A-Z0-9]{6}$'),
  teacher_key text not null unique
    default replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  class_id uuid not null references public.class_groups(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, profile_id)
);

create index if not exists class_members_profile_idx on public.class_members (profile_id);

alter table public.class_groups enable row level security;
alter table public.class_members enable row level security;
revoke all on public.class_groups, public.class_members from anon, authenticated;

-- To open a class for a pilot (change the code and the name):
--   insert into public.class_groups (join_code, name) values ('ABC123', 'י"א 3 – תיכון ...')
--   returning join_code, teacher_key;
-- Send the teacher: https://www.saylolearn.com/join/<join_code>
--               and https://www.saylolearn.com/class/<teacher_key>
