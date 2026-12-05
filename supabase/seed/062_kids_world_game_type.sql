-- The kids' world ("מסע התחנות", /games/kids) saves one row per finished
-- station, with the station and its stars in `answers`. Until this runs the
-- insert is refused by the check constraint and the stars live only on the
-- child's device.
alter table public.vocabulary_game_sessions drop constraint if exists vocabulary_game_sessions_game_type_check;
alter table public.vocabulary_game_sessions add constraint vocabulary_game_sessions_game_type_check
  check (game_type in ('speed_round', 'spelling', 'daily_challenge', 'definition', 'match', 'word_catch', 'memory', 'learn', 'test', 'idioms', 'speaking_test', 'listening', 'kids_world'));
