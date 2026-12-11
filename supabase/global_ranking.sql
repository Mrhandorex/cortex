-- CORTEX — all-time rankings of every player: by points (xp) or by coins.
-- Run once in Supabase > SQL Editor > New query > Run. Safe to run again.
-- Returns only the display name, the AKA, the points and the coins (never e-mail, phone or other details).
create or replace function public.global_leaderboard(p_by text)
returns table (username text, aka text, score int, coins int, is_me boolean)
language sql stable security definer set search_path = public as $$
  select p.username,
         left(coalesce(u.raw_user_meta_data ->> 'aka', ''), 30),
         p.xp::int,
         p.coins::int,
         (p.id = auth.uid())
  from public.profiles p
  left join auth.users u on u.id = p.id
  where case when p_by = 'coins' then p.coins > 0 else p.xp > 0 end
  order by case when p_by = 'coins' then p.coins else p.xp end desc,
           case when p_by = 'coins' then p.xp else p.coins end desc,
           p.username
  limit 50;
$$;
revoke execute on function public.global_leaderboard(text) from public, anon;
grant  execute on function public.global_leaderboard(text) to authenticated;
