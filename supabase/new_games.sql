-- CORTEX — accept scores from the new games Water Pour, Riddle Lab, Drop Four, Dots & Boxes and Memory Duel (Number Hunt and Mental Math Rush were removed).
-- Run once: Supabase > SQL Editor > New query > paste > Run. Safe to run again.
-- It replaces the score function so it knows the current game ids (max score: 3000 for Water Pour, 2000 for Riddle Lab).

create or replace function public.submit_score(p_game text, p_score int) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  -- Highest score one finished round can reach (Connect Logic: one level; the others: one whole game).
  caps constant jsonb := '{"connect":80,"odd-one-out":2000,"pattern-master":3000,"memory-flash":5000,"matchstick":3000,"water-pour":3000,"riddle-lab":2000,"drop-four":500,"dots-boxes":500,"memory-duel":500}';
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
