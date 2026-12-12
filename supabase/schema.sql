-- CORTEX — Supabase schema. Run once: Dashboard > SQL Editor > New query > paste > Run.
-- New project: run this file first, then harden.sql (current prices, limits, achievements and locks).
-- Rule: the browser may READ its own rows but can never WRITE coins or scores directly.
-- Every write goes through the security-definer functions at the bottom.

create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  username   text not null,
  avatar     text not null default '',
  frame      text not null default '',
  coins      int  not null default 120 check (coins >= 0),
  xp         int  not null default 0,
  played     int  not null default 0,
  best       jsonb not null default '{}'::jsonb,
  owned      text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.scores (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  game_id    text not null,
  score      int  not null check (score between 0 and 1000),
  day        date not null default ((now() at time zone 'utc')::date),
  created_at timestamptz not null default now()
);
create index scores_board_idx on public.scores (day, game_id, score desc);

alter table public.profiles enable row level security;
alter table public.scores   enable row level security;
create policy "read own profile" on public.profiles for select using (auth.uid() = id);
create policy "read own scores"  on public.scores   for select using (auth.uid() = user_id);
-- No insert/update/delete policies on purpose: direct writes from the browser are denied.

-- New account -> profile with an anonymous display name (the email is never shown to others)
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, 'Player' || (floor(random() * 9000) + 1000)::int);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Record a finished round. Checks the game, the score range and the pace (10 s between rounds, 3 s for Connect Logic).
create function public.submit_score(p_game text, p_score int) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  caps constant jsonb := '{"odd-one-out":1000,"pattern-master":100,"memory-flash":1000,"matchstick":100,"connect":30}';
  r public.profiles;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if (caps ->> p_game) is null then raise exception 'unknown game'; end if;
  if p_score < 0 or p_score > (caps ->> p_game)::int then raise exception 'invalid score'; end if;
  if exists (select 1 from public.scores where user_id = auth.uid()
             and created_at > now() - (case when p_game = 'connect' then interval '3 seconds' else interval '10 seconds' end)) then
    raise exception 'too fast';
  end if;
  insert into public.scores (user_id, game_id, score) values (auth.uid(), p_game, p_score);
  update public.profiles set
    coins  = coins + p_score / 10,
    xp     = xp + p_score,
    played = played + 1,
    best   = jsonb_set(best, array[p_game], to_jsonb(greatest(coalesce((best ->> p_game)::int, 0), p_score)))
  where id = auth.uid()
  returning * into r;
  return r;
end $$;

-- Buy (if needed) and equip an avatar or a frame. Prices live on the server, not in the browser.
create function public.choose_item(p_kind text, p_value text) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  r public.profiles; price int; k text := p_kind || p_value;
  signs text[] := array['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  gods  text[] := array['khnum','anubis','thoth','bastet','horus','set','ra','osiris','isis','tefnut','bes','ptah'];
  frames text[] := array['etheric','emotional','mental','astral','etheric-template','celestial','ketheric','golden','rainbow','white','indigo','pranic'];
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_kind = 'avatar' and p_value = any (array['🦊','🐙','🚀','🧠','🐉','🦉']) then price := 50;
  elsif p_kind = 'avatar' and left(p_value, 2) = 'z-' and substr(p_value, 3) = any (signs) then price := 60;
  elsif p_kind = 'avatar' and left(p_value, 2) = 'e-' and substr(p_value, 3) = any (gods) then price := 90;
  elsif p_kind = 'frame' and p_value = any (array['#35d6e8','#a78bfa','#f5b94c','#48d6a0']) then price := 80;
  elsif p_kind = 'frame' and left(p_value, 2) = 'f-' and substr(p_value, 3) = any (frames) then price := 120;
  else raise exception 'unknown item'; end if;
  select * into r from public.profiles where id = auth.uid() for update;
  if not (k = any (r.owned)) then
    if r.coins < price then raise exception 'not enough coins'; end if;
    r.owned := array_append(r.owned, k);
    r.coins := r.coins - price;
  end if;
  update public.profiles set
    coins  = r.coins,
    owned  = r.owned,
    avatar = case when p_kind = 'avatar' then p_value else avatar end,
    frame  = case when p_kind = 'frame'  then p_value else frame  end
  where id = auth.uid()
  returning * into r;
  return r;
end $$;

-- Today's top 20 for one game (UTC day). Only the anonymous display name is returned.
create function public.daily_leaderboard(p_game text)
returns table (username text, score int, is_me boolean)
language sql stable security definer set search_path = public as $$
  select p.username, max(s.score)::int as score, (s.user_id = auth.uid()) as is_me
  from public.scores s join public.profiles p on p.id = s.user_id
  where s.day = ((now() at time zone 'utc')::date) and s.game_id = p_game
  group by p.username, s.user_id
  order by 2 desc
  limit 20;
$$;

revoke execute on function public.submit_score(text, int)  from public, anon;
revoke execute on function public.choose_item(text, text)  from public, anon;
revoke execute on function public.daily_leaderboard(text)  from public, anon;
grant  execute on function public.submit_score(text, int)  to authenticated;
grant  execute on function public.choose_item(text, text)  to authenticated;
grant  execute on function public.daily_leaderboard(text)  to authenticated;
