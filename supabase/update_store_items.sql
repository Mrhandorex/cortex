-- Run once in Supabase > SQL Editor.
-- Server prices for every store item: legacy items, zodiac avatars and frames, gods of Egypt.
-- Without this, signed-in players get "unknown item" when they buy a new avatar.
create or replace function public.choose_item(p_kind text, p_value text) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  r public.profiles; price int; k text := p_kind || p_value;
  signs text[] := array['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  gods  text[] := array['anubis','horus','ra','thoth','bastet','sekhmet','set','wepwawet','bennu','khonsu','montu','wadjet'];
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_kind = 'avatar' and p_value = any (array['🦊','🐙','🚀','🧠','🐉','🦉']) then price := 50;
  elsif p_kind = 'avatar' and left(p_value, 2) = 'z-' and substr(p_value, 3) = any (signs) then price := 60;
  elsif p_kind = 'avatar' and left(p_value, 2) = 'e-' and substr(p_value, 3) = any (gods) then price := 90;
  elsif p_kind = 'frame' and p_value = any (array['#35d6e8','#a78bfa','#f5b94c','#48d6a0']) then price := 80;
  elsif p_kind = 'frame' and left(p_value, 2) = 'f-' and substr(p_value, 3) = any (signs) then price := 120;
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

revoke execute on function public.choose_item(text, text) from public, anon;
grant  execute on function public.choose_item(text, text) to authenticated;
