-- Restores read access for signed-in users on their own rows.
-- The RLS policies "read own profile" and "read own scores" already limit what each user can see,
-- but without the table-level SELECT grant every client read returned 403.
-- Already applied to the live project as the migration "restore_select_profiles_scores".
grant select on public.profiles to authenticated;
grant select on public.scores to authenticated;
