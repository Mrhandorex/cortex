-- CORTEX — invite a friend: both people get 1 Gold coin (= 1,000 Silver).
-- Run once: Supabase > SQL Editor > New query > paste > Run. (After schema.sql, harden.sql and update_streak.sql.)
--
-- How it works
--   * every player gets a personal code the first time they press "Share" (get_ref_code)
--   * the shared link looks like https://cortex-play.vercel.app/?ref=CODE
--   * the friend signs up through that link; claim_referral(code) credits both profiles
-- Rules, all checked on the server:
--   * the friend's account must be new (created in the last 7 days)
--   * one reward per friend, and nobody can use their own code
--   * one player can earn this reward for at most 50 friends (change max_refs below)

alter table public.profiles add column if not exists ref_code text unique;

create table if not exists public.referrals (
  referee    uuid primary key references public.profiles(id) on delete cascade,
  referrer   uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists referrals_referrer_idx on public.referrals (referrer);
alter table public.referrals enable row level security; -- no policies: the browser can never read or write it directly

create or replace function public.get_ref_code() returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select ref_code into c from public.profiles where id = auth.uid();
  if c is null then
    loop
      c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
      begin
        update public.profiles set ref_code = c where id = auth.uid();
        exit;
      exception when unique_violation then null; -- code already taken: draw another
      end;
    end loop;
  end if;
  return c;
end $$;

create or replace function public.claim_referral(p_code text) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  reward   constant int := 1000; -- 1 Gold coin
  max_refs constant int := 50;
  me public.profiles; friend uuid; r public.profiles;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into me from public.profiles where id = auth.uid() for update;
  if me.created_at < now() - interval '7 days' then raise exception 'new accounts only'; end if;
  if exists (select 1 from public.referrals where referee = auth.uid()) then raise exception 'already used'; end if;
  select id into friend from public.profiles where ref_code = upper(trim(coalesce(p_code, '')));
  if friend is null then raise exception 'unknown code'; end if;
  if friend = auth.uid() then raise exception 'own code'; end if;
  if (select count(*) from public.referrals where referrer = friend) >= max_refs then raise exception 'limit reached'; end if;
  insert into public.referrals (referee, referrer) values (auth.uid(), friend);
  update public.profiles set coins = coins + reward where id in (auth.uid(), friend);
  select * into r from public.profiles where id = auth.uid();
  return r;
end $$;

revoke execute on function public.get_ref_code()           from public, anon;
revoke execute on function public.claim_referral(text)     from public, anon;
grant  execute on function public.get_ref_code()           to authenticated;
grant  execute on function public.claim_referral(text)     to authenticated;
