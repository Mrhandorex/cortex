-- MINDORA: allow saving Connect Logic scores (max 30 per level, one solve every 3 seconds).
-- Run once in Supabase > SQL Editor. Safe to run again; no data is changed.

create or replace function public.submit_score(p_game text, p_score int) returns public.profiles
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
