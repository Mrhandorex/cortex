-- CORTEX — anti-cheat for solo scores.
-- Run once: Supabase > SQL Editor > New query > paste > Run. Safe to run again.
-- Needs the latest submit_score (new_games_2.sql) and the online-play SQL to be installed first.
--
-- How it works:
--  * The app calls start_game(game) when a round begins. The server remembers the time.
--  * submit_score(game, score) needs that round. A score higher than the time played allows
--    (base + rate x seconds, never above the game cap) is lowered to what the time allows.
--  * One player can earn at most 40000 points of coins/xp per day (scores are still recorded).
--  * Online Drop Four pays through _award (server-checked moves), so it does not need a round.
-- To add a game or tune it, edit its row in game_limits (cap = max score, base + rate = points allowed per second played).

create table if not exists public.game_limits (
  game_id text primary key,
  cap  int not null check (cap > 0),
  base int not null default 0,
  rate int not null check (rate > 0)
);
alter table public.game_limits enable row level security;
revoke all on public.game_limits from anon, authenticated;

insert into public.game_limits (game_id, cap, base, rate) values
  ('connect', 80, 20, 5),
  ('odd-one-out', 2000, 50, 20),
  ('pattern-master', 3000, 50, 20),
  ('memory-flash', 5000, 50, 20),
  ('matchstick', 3000, 50, 20),
  ('water-pour', 3000, 50, 20),
  ('riddle-lab', 2000, 50, 20),
  ('mini-sudoku', 3000, 50, 20),
  ('drop-four', 500, 100, 25),
  ('dots-boxes', 500, 100, 25),
  ('memory-duel', 500, 100, 25)
on conflict (game_id) do update set cap = excluded.cap, base = excluded.base, rate = excluded.rate;

create table if not exists public.game_runs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  game_id text not null,
  started_at timestamptz not null default now()
);
alter table public.game_runs enable row level security;
revoke all on public.game_runs from anon, authenticated;

create or replace function public.start_game(p_game text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if not exists (select 1 from public.game_limits where game_id = p_game) then raise exception 'unknown game'; end if;
  insert into public.game_runs (user_id, game_id, started_at) values (auth.uid(), p_game, now())
  on conflict (user_id) do update set game_id = excluded.game_id, started_at = excluded.started_at;
end $$;
revoke execute on function public.start_game(text) from public, anon;
grant  execute on function public.start_game(text) to authenticated;

-- The old submit_score body, now reading its caps from game_limits and limiting the daily coins. Not callable from the app.
create or replace function public._award(p_game text, p_score int) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  daily_points constant int := 40000;
  cap_v int;
  today date := (now() at time zone 'utc')::date;
  r public.profiles; new_streak int; bonus int := 0; used int; paid int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select cap into cap_v from public.game_limits where game_id = p_game;
  if cap_v is null then raise exception 'unknown game'; end if;
  if p_score is null or p_score < 0 or p_score > cap_v then raise exception 'invalid score'; end if;
  if exists (select 1 from public.scores where user_id = auth.uid()
             and created_at > now() - (case when p_game = 'connect' then interval '3 seconds' else interval '10 seconds' end)) then
    raise exception 'too fast';
  end if;
  if (select count(*) from public.scores where user_id = auth.uid() and day = today) >= 300 then
    raise exception 'daily limit reached';
  end if;

  select * into r from public.profiles where id = auth.uid() for update;
  new_streak := case when r.last_day = today then r.streak when r.last_day = today - 1 then r.streak + 1 else 1 end;
  if r.last_day is distinct from today then
    bonus := case new_streak when 3 then 20 when 7 then 50 when 14 then 100 when 30 then 200 else 0 end;
  end if;

  select coalesce(sum(score), 0)::int into used from public.scores where user_id = auth.uid() and day = today;
  paid := greatest(0, least(p_score, daily_points - used));

  insert into public.scores (user_id, game_id, score) values (auth.uid(), p_game, p_score);
  update public.profiles set
    coins       = coins + paid / 10 + bonus,
    xp          = xp + paid,
    played      = played + 1,
    days        = days + (case when last_day is distinct from today then 1 else 0 end),
    streak      = new_streak,
    best_streak = greatest(best_streak, new_streak),
    last_day    = today,
    best        = jsonb_set(best, array[p_game], to_jsonb(greatest(coalesce((best ->> p_game)::int, 0), p_score)))
  where id = auth.uid()
  returning * into r;
  return r;
end $$;
revoke execute on function public._award(text, int) from public, anon, authenticated;

-- Online Drop Four pays through _award: its moves are checked by the server.
create or replace function public.claim_online(p_id uuid) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; me int; sc int; r public.profiles; n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into m from public.online_matches where id = p_id and (p1 = auth.uid() or p2 = auth.uid()) for update;
  if not found then raise exception 'no such match'; end if;
  if m.status <> 'done' then raise exception 'game not finished'; end if;
  me := case when m.p1 = auth.uid() then 1 else 2 end;
  if (me = 1 and m.claimed1) or (me = 2 and m.claimed2) then raise exception 'already claimed'; end if;
  select count(*) into n from public.online_matches
   where created_at >= (now() at time zone 'utc')::date
     and ((p1 = auth.uid() and claimed1) or (p2 = auth.uid() and claimed2));
  sc := case when m.winner = me then 150 when m.winner = 0 then 75 else 20 end;
  if m.result in ('resign','timeout') and m.moves < 8 then sc := 0; end if;
  if n >= 20 then sc := 0; end if;
  if me = 1 then update public.online_matches set claimed1 = true, score1 = sc where id = m.id;
  else update public.online_matches set claimed2 = true, score2 = sc where id = m.id; end if;
  if sc = 0 then
    select * into r from public.profiles where id = auth.uid();
    return r;
  end if;
  update public.profiles set online_points = online_points + sc, online_wins = online_wins + (case when m.winner = me then 1 else 0 end) where id = auth.uid();
  return public._award('drop-four', sc);
end $$;

-- submit_score: needs a started round (start_game) and lowers a score that is too high for the time played.
create or replace function public.submit_score(p_game text, p_score int) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare g public.game_limits; rn public.game_runs; secs numeric; eff int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into g from public.game_limits where game_id = p_game;
  if not found then raise exception 'unknown game'; end if;
  if p_score is null or p_score < 0 or p_score > g.cap then raise exception 'invalid score'; end if;
  delete from public.game_runs where user_id = auth.uid() and game_id = p_game returning * into rn;
  if not found then raise exception 'start a game first'; end if;
  secs := extract(epoch from (now() - rn.started_at));
  eff := least(p_score, least(g.cap, g.base + floor(g.rate * secs))::int);
  return public._award(p_game, eff);
end $$;
revoke execute on function public.submit_score(text, int) from public, anon;
grant  execute on function public.submit_score(text, int) to authenticated;
