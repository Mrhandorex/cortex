-- Riddle Lab levels: remembers how many levels a player has cleared, on the account, so progress survives
-- a long absence, a cleared browser or a new phone. Run once in Supabase > SQL Editor > New query > Run.
-- The highest number always wins, so progress can never go backwards.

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
