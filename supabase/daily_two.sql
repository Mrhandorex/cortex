-- CORTEX — two daily challenges (one solo game, one online game), each with its own ranking.
-- Run once in Supabase > SQL Editor > New query > Run. Safe to run again.
-- Needs the online-play SQL (online_drop4.sql / all_in_one.sql) to be installed first.

-- 1. Points of each player in a finished online game (written by claim_online, never by the browser).
alter table public.online_matches add column if not exists score1 int not null default 0;
alter table public.online_matches add column if not exists score2 int not null default 0;

-- 2. Solo ranking: now also returns the player's AKA and total coins.
drop function if exists public.daily_leaderboard(text);
create function public.daily_leaderboard(p_game text)
returns table (username text, aka text, score int, coins int, is_me boolean)
language sql stable security definer set search_path = public as $$
  select p.username,
         left(coalesce(u.raw_user_meta_data ->> 'aka', ''), 30),
         max(s.score)::int,
         p.coins,
         (s.user_id = auth.uid())
  from public.scores s
  join public.profiles p on p.id = s.user_id
  left join auth.users u on u.id = s.user_id
  where s.day = ((now() at time zone 'utc')::date) and s.game_id = p_game
  group by p.username, p.coins, u.raw_user_meta_data ->> 'aka', s.user_id
  order by 3 desc, 4 desc
  limit 20;
$$;
revoke execute on function public.daily_leaderboard(text) from public, anon;
grant  execute on function public.daily_leaderboard(text) to authenticated;

-- 3. Online ranking: points earned today in online games of this game (a win pays more than a loss), wins, total coins.
create or replace function public.daily_online_leaderboard(p_game text)
returns table (username text, aka text, score int, wins int, coins int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with r as (
    select p1 as uid, score1 as sc, (winner = 1) as w from public.online_matches
     where game = p_game and status = 'done' and claimed1 and score1 > 0
       and (last_move at time zone 'utc')::date = (now() at time zone 'utc')::date
    union all
    select p2, score2, (winner = 2) from public.online_matches
     where game = p_game and status = 'done' and claimed2 and score2 > 0
       and (last_move at time zone 'utc')::date = (now() at time zone 'utc')::date
  )
  select p.username,
         left(coalesce(u.raw_user_meta_data ->> 'aka', ''), 30),
         sum(r.sc)::int,
         (count(*) filter (where r.w))::int,
         p.coins,
         (r.uid = auth.uid())
  from r
  join public.profiles p on p.id = r.uid
  left join auth.users u on u.id = r.uid
  group by r.uid, p.username, p.coins, u.raw_user_meta_data ->> 'aka'
  order by 3 desc, 4 desc, 5 desc
  limit 20;
$$;
revoke execute on function public.daily_online_leaderboard(text) from public, anon;
grant  execute on function public.daily_online_leaderboard(text) to authenticated;

-- 4. claim_online now also records the points it paid.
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
  return public.submit_score('drop-four', sc);
end $$;
