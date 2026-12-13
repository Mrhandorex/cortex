-- CORTEX — new solo game "Cube Fold" (id: cube-net). Run once in Supabase > SQL Editor. Safe to run again.
-- Needs anti_cheat.sql installed first (it creates game_limits). cap = highest score of one round (10 nets),
-- base + rate x seconds = what the time played allows.
insert into public.game_limits (game_id, cap, base, rate) values
  ('cube-net', 2000, 100, 40)
on conflict (game_id) do update set cap = excluded.cap, base = excluded.base, rate = excluded.rate;
