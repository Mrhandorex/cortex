-- CORTEX — online play for Drop Four (random opponent, signed-in players only).
-- Run once: Supabase > SQL Editor > New query > paste > Run. Safe to run again.
-- Every rule is checked on the server: the browser can only ask to search, to drop a disc in a column, to resign or to claim the reward.
-- Needs the latest submit_score (new_games.sql) to be installed first.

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
