-- MINDORA — server update + hardening. Run once in Supabase > SQL Editor > New query > Run.
-- Safe to run again. Replaces update_connect.sql and update_store_items.sql (no need to run those).
--
-- What it does:
--  1. Score limits that fit the new, longer games (the old limits rejected high scores).
--  2. A daily cap on submissions, and a count of the different days each player has played.
--  3. The free MINDORA avatar for everyone, and achievement frames checked on the server.
--  4. Locks the tables: the browser can only read its own rows, never write them.
--  5. Locks the "avatars" storage bucket: each player can only write their own small JPEG.

-- 1+2. Profiles and scores -------------------------------------------------------------------
alter table public.profiles add column if not exists days int not null default 0;
alter table public.profiles add column if not exists last_day date;
alter table public.profiles alter column avatar set default 'm-mindora';

update public.profiles p set
  days     = coalesce((select count(distinct s.day) from public.scores s where s.user_id = p.id), 0),
  last_day = (select max(s.day) from public.scores s where s.user_id = p.id);

alter table public.scores drop constraint if exists scores_score_check;
alter table public.scores add constraint scores_score_check check (score between 0 and 5000);

create or replace function public.submit_score(p_game text, p_score int) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  -- Highest score one finished round can reach (Connect Logic: one level; the others: one whole game).
  caps constant jsonb := '{"connect":80,"odd-one-out":2000,"pattern-master":3000,"memory-flash":5000,"matchstick":3000}';
  today date := (now() at time zone 'utc')::date;
  r public.profiles;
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
  insert into public.scores (user_id, game_id, score) values (auth.uid(), p_game, p_score);
  update public.profiles set
    coins    = coins + p_score / 10,
    xp       = xp + p_score,
    played   = played + 1,
    days     = days + (case when last_day is distinct from today then 1 else 0 end),
    last_day = today,
    best     = jsonb_set(best, array[p_game], to_jsonb(greatest(coalesce((best ->> p_game)::int, 0), p_score)))
  where id = auth.uid()
  returning * into r;
  return r;
end $$;

-- 3. Store: prices and achievement rules live here, never in the browser ----------------------
create or replace function public.choose_item(p_kind text, p_value text) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  r public.profiles; price int; k text := p_kind || p_value; ok boolean;
  signs text[] := array['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  gods  text[] := array['anubis','horus','ra','thoth','bastet','sekhmet','set','wepwawet','bennu','khonsu','montu','wadjet'];
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into r from public.profiles where id = auth.uid() for update;

  if p_kind = 'avatar' and p_value = 'm-mindora' then price := 0;
  elsif p_kind = 'avatar' and p_value = any (array['🦊','🐙','🚀','🧠','🐉','🦉']) then price := 50;
  elsif p_kind = 'avatar' and left(p_value, 2) = 'z-' and substr(p_value, 3) = any (signs) then price := 60;
  elsif p_kind = 'avatar' and left(p_value, 2) = 'e-' and substr(p_value, 3) = any (gods) then price := 90;
  elsif p_kind = 'frame' and p_value = any (array['#35d6e8','#a78bfa','#f5b94c','#48d6a0']) then price := 80;
  elsif p_kind = 'frame' and left(p_value, 2) = 'f-' and substr(p_value, 3) = any (signs) then price := 120;
  elsif p_kind = 'frame' and left(p_value, 2) = 'a-' then
    price := 0;
    ok := case p_value
      when 'a-first'     then r.played >= 1
      when 'a-regular'   then r.played >= 25
      when 'a-veteran'   then r.played >= 100
      when 'a-allround'  then (select bool_and(coalesce((r.best ->> g)::int, 0) > 0)
                               from unnest(array['connect','odd-one-out','pattern-master','memory-flash','matchstick']) g)
      when 'a-week'      then r.days >= 7
      when 'a-brain'     then r.xp >= 5000
      when 'a-collector' then coalesce(array_length(r.owned, 1), 0) >= 10
      else null end;
    if ok is null then raise exception 'unknown item'; end if;
    if not ok then raise exception 'achievement locked'; end if;
  else raise exception 'unknown item'; end if;

  -- Free items are never added to "owned", so they don't count for the Collector achievement.
  if price > 0 and not (k = any (r.owned)) then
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

-- New accounts start with the free MINDORA avatar.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, avatar)
  values (new.id, 'Player' || (floor(random() * 9000) + 1000)::int, 'm-mindora');
  return new;
end $$;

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
-- "restrictive" = added on top of the existing rules: they can only make access narrower, never wider.
create policy "mindora avatars: own file (insert)" on storage.objects as restrictive for insert to public
  with check (bucket_id <> 'avatars' or name = auth.uid()::text || '/avatar.jpg');
create policy "mindora avatars: own file (update)" on storage.objects as restrictive for update to public
  using (bucket_id <> 'avatars' or name = auth.uid()::text || '/avatar.jpg')
  with check (bucket_id <> 'avatars' or name = auth.uid()::text || '/avatar.jpg');
create policy "mindora avatars: own file (delete)" on storage.objects as restrictive for delete to public
  using (bucket_id <> 'avatars' or name = auth.uid()::text || '/avatar.jpg');
