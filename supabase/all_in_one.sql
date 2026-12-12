-- CORTEX — ALL IN ONE. Paste the whole thing in Supabase > SQL Editor > New query > Run (once).
-- It brings the server up to date in a single step: security lock-down, streak, store, account deletion,
-- invites, Compete name, Riddle Lab levels, the scoring of every game, and online play for Drop Four.
-- Safe to run again: running it twice changes nothing the second time.
-- (The password command is separate: it needs your own password, see the chat.)
-- 1. Columns, limits ------------------------------------------------------------------------
alter table public.profiles add column if not exists days int not null default 0;
alter table public.profiles add column if not exists last_day date;
alter table public.profiles add column if not exists streak int not null default 0;
alter table public.profiles add column if not exists best_streak int not null default 0;
alter table public.profiles alter column avatar set default '';

update public.profiles p set
  days     = coalesce((select count(distinct s.day) from public.scores s where s.user_id = p.id), 0),
  last_day = (select max(s.day) from public.scores s where s.user_id = p.id);

alter table public.scores drop constraint if exists scores_score_check;
alter table public.scores add constraint scores_score_check check (score between 0 and 5000);
update public.profiles set avatar = '' where avatar = 'm-mindora';
update public.profiles set frame = '' where frame like 'a-%';
update public.profiles set streak = 1, best_streak = greatest(best_streak, 1)
  where streak = 0 and last_day >= (now() at time zone 'utc')::date - 1;

-- 2. Core functions (store, new accounts, scoring for every game) ---------------------------
create or replace function public.choose_item(p_kind text, p_value text) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  r public.profiles; price int; k text := p_kind || p_value;
  signs text[] := array['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  gods  text[] := array['khnum','anubis','thoth','bastet','horus','set','ra','osiris','isis','tefnut','bes','ptah'];
  frames text[] := array['etheric','emotional','mental','astral','etheric-template','celestial','ketheric','golden','rainbow','white','indigo','pranic'];
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into r from public.profiles where id = auth.uid() for update;

  if p_kind = 'avatar' and p_value = any (array['🦊','🐙','🚀','🧠','🐉','🦉']) then price := 50;
  elsif p_kind = 'avatar' and left(p_value, 2) = 'z-' and substr(p_value, 3) = any (signs) then price := 60;
  elsif p_kind = 'avatar' and left(p_value, 2) = 'e-' and substr(p_value, 3) = any (gods) then price := 90;
  elsif p_kind = 'frame' and p_value = any (array['#35d6e8','#a78bfa','#f5b94c','#48d6a0']) then price := 80;
  elsif p_kind = 'frame' and left(p_value, 2) = 'f-' and substr(p_value, 3) = any (frames) then price := 120;
  else raise exception 'unknown item'; end if;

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

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username)
  values (new.id, 'Player' || (floor(random() * 9000) + 1000)::int);
  return new;
end $$;

create or replace function public.submit_score(p_game text, p_score int) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  -- Highest score one finished round can reach (Connect Logic: one level; the others: one whole game).
  caps constant jsonb := '{"connect":80,"odd-one-out":2000,"pattern-master":3000,"memory-flash":5000,"matchstick":3000,"water-pour":3000,"riddle-lab":2000,"mini-sudoku":3000,"drop-four":500,"dots-boxes":500,"memory-duel":500}';
  today date := (now() at time zone 'utc')::date;
  r public.profiles; new_streak int; bonus int := 0;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if (caps ->> p_game) is null then raise exception 'unknown game'; end if;
  if p_score is null or p_score < 0 or p_score > (caps ->> p_game)::int then raise exception 'invalid score'; end if;
  if exists (select 1 from public.scores where user_id = auth.uid()
             and created_at > now() - (case when p_game = 'connect' then interval '3 seconds' else interval '10 seconds' end)) then
    raise exception 'too fast';
  end if;
  if (select count(*) from public.scores where user_id = auth.uid() and day = today) >= 300 then
    raise exception 'daily limit reached';
  end if;

  select * into r from public.profiles where id = auth.uid() for update;
  -- Daily streak: days in a row with at least one finished game, plus a coin bonus at 3, 7, 14 and 30 days.
  new_streak := case when r.last_day = today then r.streak when r.last_day = today - 1 then r.streak + 1 else 1 end;
  if r.last_day is distinct from today then
    bonus := case new_streak when 3 then 20 when 7 then 50 when 14 then 100 when 30 then 200 else 0 end;
  end if;

  insert into public.scores (user_id, game_id, score) values (auth.uid(), p_game, p_score);
  update public.profiles set
    coins       = coins + p_score / 10 + bonus,
    xp          = xp + p_score,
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

-- 3. Locks: the browser can only read its own rows; avatars bucket rules ---------------------
-- 4. Table and function permissions -------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.scores   enable row level security;
revoke insert, update, delete, truncate on public.profiles from anon, authenticated;
revoke insert, update, delete, truncate on public.scores   from anon, authenticated;
revoke all on public.profiles, public.scores from anon;

revoke execute on function public.handle_new_user()          from public, anon, authenticated;
revoke execute on function public.submit_score(text, int)    from public, anon;
revoke execute on function public.choose_item(text, text)    from public, anon;
revoke execute on function public.daily_leaderboard(text)    from public, anon;
grant  execute on function public.submit_score(text, int)    to authenticated;
grant  execute on function public.choose_item(text, text)    to authenticated;
grant  execute on function public.daily_leaderboard(text)    to authenticated;

-- 5. Profile photos: only "<your id>/avatar.jpg", JPEG only, 512 KB max -------------------------
update storage.buckets set file_size_limit = 524288, allowed_mime_types = array['image/jpeg'] where id = 'avatars';

drop policy if exists "mindora avatars: own file (insert)" on storage.objects;
drop policy if exists "mindora avatars: own file (update)" on storage.objects;
drop policy if exists "mindora avatars: own file (delete)" on storage.objects;
drop policy if exists "cortex avatars: own file (insert)" on storage.objects;
drop policy if exists "cortex avatars: own file (update)" on storage.objects;
drop policy if exists "cortex avatars: own file (delete)" on storage.objects;
-- "restrictive" = added on top of the existing rules: they can only make access narrower, never wider.
create policy "cortex avatars: own file (insert)" on storage.objects as restrictive for insert to public
  with check (bucket_id <> 'avatars' or name = auth.uid()::text || '/avatar.jpg');
create policy "cortex avatars: own file (update)" on storage.objects as restrictive for update to public
  using (bucket_id <> 'avatars' or name = auth.uid()::text || '/avatar.jpg')
  with check (bucket_id <> 'avatars' or name = auth.uid()::text || '/avatar.jpg');
create policy "cortex avatars: own file (delete)" on storage.objects as restrictive for delete to public
  using (bucket_id <> 'avatars' or name = auth.uid()::text || '/avatar.jpg');

-- 4. Account deletion ------------------------------------------------------------------------
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.delete_my_account() from public, anon;
grant  execute on function public.delete_my_account() to authenticated;

-- 5. Invites and daily ranks -----------------------------------------------------------------
alter table public.profiles add column if not exists ref_code text unique;

create table if not exists public.referrals (
  referee    uuid primary key references public.profiles(id) on delete cascade,
  referrer   uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists referrals_referrer_idx on public.referrals (referrer);
alter table public.referrals enable row level security; -- no policies: the browser can never read or write it directly

create or replace function public.get_ref_code() returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select ref_code into c from public.profiles where id = auth.uid();
  if c is null then
    loop
      c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
      begin
        update public.profiles set ref_code = c where id = auth.uid();
        exit;
      exception when unique_violation then null; -- code already taken: draw another
      end;
    end loop;
  end if;
  return c;
end $$;

create or replace function public.claim_referral(p_code text) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  reward   constant int := 1000; -- 1 Gold coin
  max_refs constant int := 50;
  me public.profiles; friend uuid; r public.profiles;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into me from public.profiles where id = auth.uid() for update;
  if me.created_at < now() - interval '7 days' then raise exception 'new accounts only'; end if;
  if exists (select 1 from public.referrals where referee = auth.uid()) then raise exception 'already used'; end if;
  select id into friend from public.profiles where ref_code = upper(trim(coalesce(p_code, '')));
  if friend is null then raise exception 'unknown code'; end if;
  if friend = auth.uid() then raise exception 'own code'; end if;
  if (select count(*) from public.referrals where referrer = friend) >= max_refs then raise exception 'limit reached'; end if;
  insert into public.referrals (referee, referrer) values (auth.uid(), friend);
  update public.profiles set coins = coins + reward where id in (auth.uid(), friend);
  select * into r from public.profiles where id = auth.uid();
  return r;
end $$;

revoke execute on function public.get_ref_code()           from public, anon;
revoke execute on function public.claim_referral(text)     from public, anon;
grant  execute on function public.get_ref_code()           to authenticated;
grant  execute on function public.claim_referral(text)     to authenticated;

-- Profile page: how many friends joined through my link (the inviter earned 1 Gold = 1,000 Silver for each one).
create or replace function public.my_referrals() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('count', count(*), 'coins', count(*) * 1000)
  from public.referrals where referrer = auth.uid();
$$;

-- Profile page: my rank today in each game I played, and my best rank ever (only days with at least 2 players count).
-- Rank = 1 + the number of players whose best score that day was higher.
create or replace function public.my_ranks() returns jsonb
language sql stable security definer set search_path = public as $$
  with mine as (
    select day, game_id, max(score) s from public.scores where user_id = auth.uid() group by day, game_id
  ), per as (
    select sc.day, sc.game_id, sc.user_id, max(sc.score) s
    from public.scores sc join mine m on m.day = sc.day and m.game_id = sc.game_id
    group by sc.day, sc.game_id, sc.user_id
  ), ranked as (
    select m.day, m.game_id,
      (select count(*) from per p where p.day = m.day and p.game_id = m.game_id and p.s > m.s) + 1 as rank,
      (select count(*) from per p where p.day = m.day and p.game_id = m.game_id) as players
    from mine m
  )
  select jsonb_build_object(
    'today', coalesce((select jsonb_object_agg(game_id, jsonb_build_object('rank', rank, 'players', players))
                       from ranked where day = (now() at time zone 'utc')::date), '{}'::jsonb),
    'best', (select jsonb_build_object('rank', rank, 'game', game_id, 'day', day, 'players', players)
             from ranked where players >= 2 order by rank asc, players desc, day desc limit 1)
  );
$$;

revoke execute on function public.my_referrals() from public, anon;
revoke execute on function public.my_ranks()     from public, anon;
grant  execute on function public.my_referrals() to authenticated;
grant  execute on function public.my_ranks()     to authenticated;

-- 6. Compete name ----------------------------------------------------------------------------
alter table public.profiles add column if not exists username_changed_at timestamptz;

-- one name, one player (skipped with a notice if two old random names happen to be equal; the function still checks)
do $$
begin
  create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));
exception when unique_violation then
  raise notice 'duplicate names already exist: unique index skipped';
end $$;

create or replace function public.set_username(p_name text) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  n text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
  r public.profiles;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if char_length(n) < 3 or char_length(n) > 16 then raise exception 'name must be 3 to 16 characters'; end if;
  if n ~ '[<>&"]' or n ~ '[[:cntrl:]]' or position(chr(92) in n) > 0 or position(chr(96) in n) > 0 then
    raise exception 'name contains characters that are not allowed';
  end if;
  if lower(n) ~ '^(admin|moderator|support|staff|official|cortex)' then raise exception 'this name is reserved'; end if;

  select * into r from public.profiles where id = auth.uid() for update;
  if r.username = n then return r; end if; -- nothing to change
  if r.username_changed_at is not null and r.username_changed_at > now() - interval '1 day' then
    raise exception 'you can change your name once a day';
  end if;
  if exists (select 1 from public.profiles where lower(username) = lower(n) and id <> auth.uid()) then
    raise exception 'this name is already taken';
  end if;
  update public.profiles set username = n, username_changed_at = now() where id = auth.uid() returning * into r;
  return r;
exception when unique_violation then
  raise exception 'this name is already taken';
end $$;

revoke execute on function public.set_username(text) from public, anon;
grant  execute on function public.set_username(text) to authenticated;

-- 7. Riddle Lab levels on the account --------------------------------------------------------
alter table public.profiles add column if not exists progress jsonb not null default '{}'::jsonb;

create or replace function public.save_progress(p_key text, p_val int) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  maxes constant jsonb := '{"riddle-lab":30}';
  r public.profiles;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if (maxes ->> p_key) is null then raise exception 'unknown game'; end if;
  if p_val is null or p_val < 0 or p_val > (maxes ->> p_key)::int then raise exception 'invalid level'; end if;
  update public.profiles
     set progress = jsonb_set(coalesce(progress, '{}'::jsonb), array[p_key],
                              to_jsonb(greatest(coalesce((progress ->> p_key)::int, 0), p_val)))
   where id = auth.uid()
  returning * into r;
  return r;
end $$;

revoke execute on function public.save_progress(text, int) from public, anon;
grant  execute on function public.save_progress(text, int) to authenticated;

-- 8. Online play: Drop Four ------------------------------------------------------------------
create table if not exists public.online_matches (
  id         uuid primary key default gen_random_uuid(),
  game       text not null default 'drop-four',
  p1         uuid not null references public.profiles(id) on delete cascade,
  p2         uuid references public.profiles(id) on delete cascade,
  n1         text not null default '',
  n2         text not null default '',
  board      text not null default repeat('0', 42),   -- 7 columns x 6 rows, row 0 on top, '0' empty, '1' / '2' = player
  turn       int  not null default 1,                  -- whose move it is (1 or 2)
  status     text not null default 'waiting' check (status in ('waiting','playing','done')),
  winner     int  not null default 0,                  -- 0 draw / nobody yet, 1 or 2
  result     text not null default '',                 -- '' | line | full | resign | timeout
  moves      int  not null default 0,
  last       int  not null default -1,                 -- cell of the last disc
  line       int[] not null default '{}',              -- winning cells
  seen1      timestamptz not null default now(),
  last_move  timestamptz not null default now(),
  claimed1   boolean not null default false,
  claimed2   boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists online_matches_wait_idx on public.online_matches (status, created_at);
create index if not exists online_matches_p1_idx on public.online_matches (p1);
create index if not exists online_matches_p2_idx on public.online_matches (p2);

-- nobody reads or writes the table directly; everything goes through the functions below
alter table public.online_matches enable row level security;
revoke all on public.online_matches from anon, authenticated;

-- true when the disc at (r,c) completes a line of four or more; fills p_line with the cells
create or replace function public._o4_line(b text, r int, c int) returns int[]
language plpgsql immutable as $$
declare
  p text := substr(b, r * 7 + c + 1, 1);
  dirs constant int[] := array[0,1, 1,0, 1,1, 1,-1];
  d int; dr int; dc int; k int; s int; rr int; cc int; cells int[];
begin
  if p = '0' then return null; end if;
  for d in 0..3 loop
    dr := dirs[d * 2 + 1]; dc := dirs[d * 2 + 2];
    cells := array[r * 7 + c];
    for s in -1..1 loop
      continue when s = 0;
      for k in 1..3 loop
        rr := r + dr * k * s; cc := c + dc * k * s;
        exit when rr < 0 or rr > 5 or cc < 0 or cc > 6 or substr(b, rr * 7 + cc + 1, 1) <> p;
        cells := cells || (rr * 7 + cc);
      end loop;
    end loop;
    if array_length(cells, 1) >= 4 then return cells; end if;
  end loop;
  return null;
end $$;

-- a player who lets 45 seconds pass without moving loses
create or replace function public._o4_expire(m public.online_matches) returns public.online_matches
language plpgsql security definer set search_path = public as $$
begin
  if m.status = 'playing' and m.last_move < now() - interval '45 seconds' then
    update public.online_matches
       set status = 'done', result = 'timeout', winner = 3 - m.turn, last_move = now()
     where id = m.id and status = 'playing'
    returning * into m;
  end if;
  return m;
end $$;
revoke execute on function public._o4_expire(public.online_matches) from public, anon, authenticated;

-- join the oldest fresh waiting match of somebody else; p_before limits it to matches created before that moment
create or replace function public._o4_join(p_before timestamptz) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare w public.online_matches; nm text;
begin
  select * into w from public.online_matches
   where status = 'waiting' and game = 'drop-four' and p1 <> auth.uid()
     and seen1 > now() - interval '6 seconds'
     and (p_before is null or created_at < p_before)
   order by created_at limit 1 for update skip locked;
  if not found then return null; end if;
  select username into nm from public.profiles where id = auth.uid();
  update public.online_matches
     set p2 = auth.uid(), n2 = coalesce(nm, ''), status = 'playing', turn = 1, last_move = now()
   where id = w.id
  returning * into w;
  return w;
end $$;
revoke execute on function public._o4_join(timestamptz) from public, anon, authenticated;

-- Search for an opponent: returns the match you are now in (playing) or a new waiting one.
create or replace function public.find_match() returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; nm text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.online_matches where created_at < now() - interval '1 day' or (status = 'waiting' and seen1 < now() - interval '1 minute');
  -- finish old games, resume a live one
  for m in select * from public.online_matches where (p1 = auth.uid() or p2 = auth.uid()) and status = 'playing' loop
    m := public._o4_expire(m);
    if m.status = 'playing' then return m; end if;
  end loop;
  delete from public.online_matches where p1 = auth.uid() and status = 'waiting';
  m := public._o4_join(null);
  if m.id is not null then return m; end if;
  select username into nm from public.profiles where id = auth.uid();
  insert into public.online_matches (p1, n1) values (auth.uid(), coalesce(nm, '')) returning * into m;
  return m;
end $$;

-- State of a match you are in. Polled about once a second: it keeps a waiting match alive,
-- lets two people who searched at the same moment find each other, and applies the 45 second rule.
create or replace function public.get_match(p_id uuid) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; j public.online_matches;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into m from public.online_matches where id = p_id and (p1 = auth.uid() or p2 = auth.uid()) for update;
  if not found then raise exception 'no such match'; end if;
  if m.status = 'waiting' then
    j := public._o4_join(m.created_at);
    if j.id is not null then
      delete from public.online_matches where id = m.id;
      return j;
    end if;
    update public.online_matches set seen1 = now() where id = m.id returning * into m;
  else
    m := public._o4_expire(m);
  end if;
  return m;
end $$;

-- Stop searching. If somebody joined at the very same moment the match is returned (and kept).
create or replace function public.cancel_match(p_id uuid) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into m from public.online_matches where id = p_id and p1 = auth.uid() for update;
  if not found then return null; end if;
  if m.status = 'waiting' then
    delete from public.online_matches where id = m.id;
    return null;
  end if;
  return m;
end $$;

-- Drop a disc in column p_col (0..6) on your turn.
create or replace function public.play_move(p_id uuid, p_col int) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; me int; r int; i int; b text; ln int[];
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into m from public.online_matches where id = p_id and (p1 = auth.uid() or p2 = auth.uid()) for update;
  if not found then raise exception 'no such match'; end if;
  m := public._o4_expire(m);
  if m.status <> 'playing' then return m; end if;
  me := case when m.p1 = auth.uid() then 1 else 2 end;
  if m.turn <> me then raise exception 'not your turn'; end if;
  if p_col is null or p_col < 0 or p_col > 6 then raise exception 'bad column'; end if;
  r := -1;
  for i in reverse 5..0 loop
    if substr(m.board, i * 7 + p_col + 1, 1) = '0' then r := i; exit; end if;
  end loop;
  if r < 0 then raise exception 'column full'; end if;
  b := overlay(m.board placing me::text from r * 7 + p_col + 1 for 1);
  ln := public._o4_line(b, r, p_col);
  if ln is not null then
    update public.online_matches set board = b, moves = moves + 1, last = r * 7 + p_col, line = ln,
           status = 'done', result = 'line', winner = me, last_move = now() where id = m.id returning * into m;
  elsif position('0' in b) = 0 then
    update public.online_matches set board = b, moves = moves + 1, last = r * 7 + p_col,
           status = 'done', result = 'full', winner = 0, last_move = now() where id = m.id returning * into m;
  else
    update public.online_matches set board = b, moves = moves + 1, last = r * 7 + p_col,
           turn = 3 - me, last_move = now() where id = m.id returning * into m;
  end if;
  return m;
end $$;

-- Give up.
create or replace function public.resign_match(p_id uuid) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; me int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into m from public.online_matches where id = p_id and (p1 = auth.uid() or p2 = auth.uid()) for update;
  if not found then raise exception 'no such match'; end if;
  if m.status = 'playing' then
    me := case when m.p1 = auth.uid() then 1 else 2 end;
    update public.online_matches set status = 'done', result = 'resign', winner = 3 - me, last_move = now()
     where id = m.id returning * into m;
  end if;
  return m;
end $$;

-- Reward for a finished game, once per game and decided here, not by the browser:
-- win 150, draw 75, loss 20. A game that ended by resignation or timeout before 8 discs were dropped pays nothing,
-- and at most 20 rewarded online games count per day.
alter table public.profiles add column if not exists online_points int not null default 0;
alter table public.profiles add column if not exists online_wins int not null default 0;
alter table public.online_matches add column if not exists score1 int not null default 0;
alter table public.online_matches add column if not exists score2 int not null default 0;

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

revoke execute on function public.find_match(), public.get_match(uuid), public.cancel_match(uuid), public.play_move(uuid, int),
  public.resign_match(uuid), public.claim_online(uuid) from public, anon;
grant execute on function public.find_match(), public.get_match(uuid), public.cancel_match(uuid), public.play_move(uuid, int),
  public.resign_match(uuid), public.claim_online(uuid) to authenticated;
