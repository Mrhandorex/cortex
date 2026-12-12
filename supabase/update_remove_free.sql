-- Run once in Supabase > SQL Editor (after harden.sql). Removes the free brain avatar and the achievement frames.
-- Players who were using them go back to no avatar / no frame. Nothing else changes.

alter table public.profiles alter column avatar set default '';
update public.profiles set avatar = '' where avatar = 'm-mindora';
update public.profiles set frame = '' where frame like 'a-%';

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
