-- CORTEX — all-time rankings of every player: solo points and online points. Only the AKA is shown (the username is the fallback when there is none).
-- Run once in Supabase > SQL Editor > New query > Run. Safe to run again.
-- Needs the online-play SQL (all_in_one.sql / online_drop4.sql) and daily_two.sql to be installed first.

-- Online points and wins of each player, all time (online matches themselves are cleaned after a day).
alter table public.profiles add column if not exists online_points int not null default 0;
alter table public.profiles add column if not exists online_wins int not null default 0;

-- claim_online now also adds the points it paid to the player's all-time online total.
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
  return public.submit_score('drop-four', sc);
end $$;

-- p_kind = 'solo'   : total of all the points scored in the solo games (not Drop Four, Dots & Boxes, Memory Duel).
-- p_kind = 'online' : total of the points won in online matches, with the number of wins.
drop function if exists public.global_leaderboard(text);
create function public.global_leaderboard(p_kind text)
returns table (username text, aka text, score int, wins int, coins int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with t as (
    select p.id, p.username, p.coins,
           case when p_kind = 'online' then p.online_points
                else coalesce((select sum(s.score) from public.scores s
                               where s.user_id = p.id and s.game_id not in ('drop-four','dots-boxes','memory-duel')), 0)::int end as pts,
           case when p_kind = 'online' then p.online_wins else null end as w
    from public.profiles p
  )
  select t.username,
         left(coalesce(u.raw_user_meta_data ->> 'aka', ''), 30),
         t.pts, t.w, t.coins, (t.id = auth.uid())
  from t left join auth.users u on u.id = t.id
  where t.pts > 0
  order by t.pts desc, t.coins desc, t.username
  limit 50;
$$;
revoke execute on function public.global_leaderboard(text) from public, anon;
grant  execute on function public.global_leaderboard(text) to authenticated;
