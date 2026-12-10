-- Run once in Supabase > SQL Editor. Lets a signed-in player delete their own account
-- (Settings > Account > Delete the account).
-- Deleting the row in auth.users also removes the profile and every score (both are "on delete cascade").
-- The profile photo is removed by the website itself (Storage API) just before this function is called.

create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.delete_my_account() from public, anon;
grant  execute on function public.delete_my_account() to authenticated;
