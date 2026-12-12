-- CORTEX — online play for Dots & Boxes and Memory Duel (random opponent, signed-in players only, two players).
-- Run once after online_drop4.sql and anti_cheat.sql: Supabase > SQL Editor > New query > paste > Run. Safe to run again.
-- Same idea as Drop Four: every rule is checked here, the browser can only search, make a move, resign or claim the reward.
--
-- online_matches.board by game:
--   drop-four   42 chars, the disc of each cell ('0' empty, '1' / '2')
--   dots-boxes  56 chars: 40 edges (20 horizontal then 20 vertical, '0' free, else the player) + 16 boxes (owner)
--   memory-duel 16 chars: '0' face down, otherwise the face of a card that is up; online_matches.aux = owner of a won card ('0' none)
-- The faces of the cards live in online_secret, which nobody can read directly, so a browser cannot peek.

alter table public.online_matches add column if not exists aux text not null default '';

create table if not exists public.online_secret (
  match_id uuid primary key references public.online_matches(id) on delete cascade,
  layout   text not null
);
alter table public.online_secret enable row level security;
revoke all on public.online_secret from anon, authenticated;

create or replace function public._o4_new_board(p_game text) returns text
language sql immutable as $$
  select case p_game when 'dots-boxes' then repeat('0', 56) when 'memory-duel' then repeat('0', 16) else repeat('0', 42) end
$$;
revoke execute on function public._o4_new_board(text) from public, anon, authenticated;

-- join the oldest fresh waiting match of the same game that belongs to somebody else
create or replace function public._o4_join(p_before timestamptz, p_game text) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare w public.online_matches; nm text;
begin
  select * into w from public.online_matches
   where status = 'waiting' and game = p_game and p1 <> auth.uid()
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
revoke execute on function public._o4_join(timestamptz, text) from public, anon, authenticated;

-- Search for an opponent in p_game: returns the match you are now in (playing) or a new waiting one.
drop function if exists public.find_match();
create or replace function public.find_match(p_game text default 'drop-four') returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; nm text; lay text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_game is null or p_game not in ('drop-four', 'dots-boxes', 'memory-duel') then raise exception 'unknown game'; end if;
  delete from public.online_matches where created_at < now() - interval '1 day' or (status = 'waiting' and seen1 < now() - interval '1 minute');
  -- finish old games, resume a live one of this game
  for m in select * from public.online_matches where (p1 = auth.uid() or p2 = auth.uid()) and status = 'playing' and game = p_game loop
    m := public._o4_expire(m);
    if m.status = 'playing' then return m; end if;
  end loop;
  delete from public.online_matches where p1 = auth.uid() and status = 'waiting';
  m := public._o4_join(null, p_game);
  if m.id is not null then return m; end if;
  select username into nm from public.profiles where id = auth.uid();
  insert into public.online_matches (game, p1, n1, board, aux)
  values (p_game, auth.uid(), coalesce(nm, ''), public._o4_new_board(p_game), case when p_game = 'memory-duel' then repeat('0', 16) else '' end)
  returning * into m;
  if p_game = 'memory-duel' then
    -- 8 pairs, shuffled: the card at index i shows the face layout[i] ('a'..'h')
    select string_agg(chr(97 + g / 2), '' order by random()) into lay from generate_series(0, 15) g;
    insert into public.online_secret (match_id, layout) values (m.id, lay);
  end if;
  return m;
end $$;

-- State of a match you are in (polled about once a second): keeps a waiting match alive,
-- lets two people who searched at the same moment find each other, and applies the 45 second rule.
create or replace function public.get_match(p_id uuid) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; j public.online_matches;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into m from public.online_matches where id = p_id and (p1 = auth.uid() or p2 = auth.uid()) for update;
  if not found then raise exception 'no such match'; end if;
  if m.status = 'waiting' then
    j := public._o4_join(m.created_at, m.game);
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

drop function if exists public._o4_join(timestamptz);

-- Dots & Boxes: draw edge p_edge (0..39) on your turn. Closing a box wins it and you play again.
create or replace function public.play_edge(p_id uuid, p_edge int) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; me int; ed text; bo text; bx int; r int; c int; got int := 0; c1 int; w int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into m from public.online_matches where id = p_id and (p1 = auth.uid() or p2 = auth.uid()) for update;
  if not found then raise exception 'no such match'; end if;
  if m.game <> 'dots-boxes' then raise exception 'wrong game'; end if;
  m := public._o4_expire(m);
  if m.status <> 'playing' then return m; end if;
  me := case when m.p1 = auth.uid() then 1 else 2 end;
  if m.turn <> me then raise exception 'not your turn'; end if;
  if p_edge is null or p_edge < 0 or p_edge > 39 then raise exception 'bad edge'; end if;
  if substr(m.board, p_edge + 1, 1) <> '0' then raise exception 'edge taken'; end if;
  ed := overlay(substr(m.board, 1, 40) placing me::text from p_edge + 1 for 1);
  bo := substr(m.board, 41, 16);
  for bx in 0..15 loop
    continue when substr(bo, bx + 1, 1) <> '0';
    r := bx / 4; c := bx % 4;
    if substr(ed, r * 4 + c + 1, 1) <> '0' and substr(ed, (r + 1) * 4 + c + 1, 1) <> '0'
       and substr(ed, 20 + r * 5 + c + 1, 1) <> '0' and substr(ed, 20 + r * 5 + c + 2, 1) <> '0' then
      bo := overlay(bo placing me::text from bx + 1 for 1);
      got := got + 1;
    end if;
  end loop;
  if position('0' in bo) = 0 then
    c1 := length(bo) - length(replace(bo, '1', ''));
    w := case when c1 > 8 then 1 when c1 < 8 then 2 else 0 end;
    update public.online_matches set board = ed || bo, moves = moves + 1, last = p_edge,
           status = 'done', result = 'full', winner = w, last_move = now() where id = m.id returning * into m;
  else
    update public.online_matches set board = ed || bo, moves = moves + 1, last = p_edge,
           turn = case when got > 0 then me else 3 - me end, last_move = now() where id = m.id returning * into m;
  end if;
  return m;
end $$;

-- Memory Duel: flip card p_card (0..15) on your turn. Two cards per turn; a pair is yours and you play again.
-- A pair that does not match stays visible (online_matches.line) until the next player flips a card.
create or replace function public.flip_card(p_id uuid, p_card int) returns public.online_matches
language plpgsql security definer set search_path = public as $$
declare m public.online_matches; me int; lay text; b text; ax text; f text; a int; i int; c1 int; w int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into m from public.online_matches where id = p_id and (p1 = auth.uid() or p2 = auth.uid()) for update;
  if not found then raise exception 'no such match'; end if;
  if m.game <> 'memory-duel' then raise exception 'wrong game'; end if;
  m := public._o4_expire(m);
  if m.status <> 'playing' then return m; end if;
  me := case when m.p1 = auth.uid() then 1 else 2 end;
  if m.turn <> me then raise exception 'not your turn'; end if;
  if p_card is null or p_card < 0 or p_card > 15 then raise exception 'bad card'; end if;
  select layout into lay from public.online_secret where match_id = m.id;
  if lay is null then raise exception 'no such match'; end if;
  b := m.board; ax := m.aux;
  -- hide the pair that did not match on the previous turn
  if coalesce(array_length(m.line, 1), 0) > 0 then
    foreach i in array m.line loop b := overlay(b placing '0' from i + 1 for 1); end loop;
  end if;
  if substr(b, p_card + 1, 1) <> '0' then raise exception 'card already up'; end if;
  f := substr(lay, p_card + 1, 1);
  b := overlay(b placing f from p_card + 1 for 1);
  if m.last < 0 then
    -- first card of the turn
    update public.online_matches set board = b, line = '{}', last = p_card, moves = moves + 1, last_move = now()
     where id = m.id returning * into m;
  else
    a := m.last;
    if substr(lay, a + 1, 1) = f then
      ax := overlay(overlay(ax placing me::text from a + 1 for 1) placing me::text from p_card + 1 for 1);
      if position('0' in ax) = 0 then
        c1 := length(ax) - length(replace(ax, '1', ''));
        w := case when c1 > 8 then 1 when c1 < 8 then 2 else 0 end;
        update public.online_matches set board = b, aux = ax, line = '{}', last = -1, moves = moves + 1,
               status = 'done', result = 'full', winner = w, last_move = now() where id = m.id returning * into m;
      else
        update public.online_matches set board = b, aux = ax, line = '{}', last = -1, moves = moves + 1, last_move = now()
         where id = m.id returning * into m;
      end if;
    else
      update public.online_matches set board = b, aux = ax, line = array[a, p_card], last = -1, moves = moves + 1,
             turn = 3 - me, last_move = now() where id = m.id returning * into m;
    end if;
  end if;
  return m;
end $$;

-- Reward for a finished game (same rules for every online game; the amount is decided here).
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
  return public._award(m.game, sc);
end $$;

revoke execute on function public.find_match(text), public.play_edge(uuid, int), public.flip_card(uuid, int) from public, anon;
grant execute on function public.find_match(text), public.play_edge(uuid, int), public.flip_card(uuid, int) to authenticated;
