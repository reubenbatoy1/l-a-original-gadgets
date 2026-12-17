-- L & A Original Gadgets — Storage Bucket & Least-Privilege Grants

-- Allow Postgres RLS policies on public tables to evaluate private.is_admin()
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;

-- Least-privilege table grants (RLS still enforces row-level access)
grant usage on schema public to anon, authenticated;
revoke all on all tables in schema public from public;

grant select on public.categories, public.branches, public.products, public.store_settings to anon;
grant select on public.admin_roles, public.categories, public.branches, public.products, public.store_settings to authenticated;
grant insert, update, delete on public.categories, public.branches, public.products, public.store_settings to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Storage bucket for product photos (Front & Back views)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and (select private.is_admin())
  );

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and (select private.is_admin())
  )
  with check (
    bucket_id = 'product-images'
    and (select private.is_admin())
  );

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and (select private.is_admin())
  );
