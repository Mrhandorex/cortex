-- CORTEX — choose your name in the Compete ranking.
-- Run once: Supabase > SQL Editor > New query > paste > Run.
-- Rules (checked on the server): 3 to 16 characters, no < > & " ` \ or control characters, unique (any letter case),
-- cannot start with admin / moderator / support / staff / official / cortex, and can be changed once a day.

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
