-- New Supabase projects no longer grant table access to the API roles by
-- default. Grant exactly what the app needs; RLS policies (initial migration)
-- still decide which rows each role may see or change.

grant usage on schema public to anon, authenticated;

-- Public site: read-only (RLS: published products only, categories, settings).
grant select on public.categories, public.products, public.settings to anon, authenticated;

-- Admin panel: writes are allowed by RLS only when public.is_admin() is true.
grant insert, update, delete on public.categories, public.products, public.settings to authenticated;
grant select on public.admins to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
