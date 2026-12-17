-- L & A Original Gadgets — Customer Reviews & Testimonials Schema + Storage

-- 1. Reviews Table (Real uploaded buyer review screenshots only)
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  image_url text not null,
  tag text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reviews_active_order_idx
  on public.reviews (display_order asc, created_at desc, id desc)
  where is_active = true;

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

alter table public.reviews enable row level security;
alter table public.reviews force row level security;

drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read"
  on public.reviews
  for select
  to anon, authenticated
  using (is_active = true or (select private.is_admin()));

drop policy if exists "reviews_admin_insert" on public.reviews;
create policy "reviews_admin_insert"
  on public.reviews
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "reviews_admin_update" on public.reviews;
create policy "reviews_admin_update"
  on public.reviews
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "reviews_admin_delete" on public.reviews;
create policy "reviews_admin_delete"
  on public.reviews
  for delete
  to authenticated
  using ((select private.is_admin()));

-- Least-privilege table grants
grant select on public.reviews to anon;
grant select, insert, update, delete on public.reviews to authenticated;
grant usage, select on sequence public.reviews_id_seq to authenticated;

-- 2. Storage bucket for customer review screenshots
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'review-images',
  'review-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "review_images_public_read" on storage.objects;
create policy "review_images_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'review-images');

drop policy if exists "review_images_admin_insert" on storage.objects;
create policy "review_images_admin_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'review-images'
    and (select private.is_admin())
  );

drop policy if exists "review_images_admin_update" on storage.objects;
create policy "review_images_admin_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'review-images'
    and (select private.is_admin())
  )
  with check (
    bucket_id = 'review-images'
    and (select private.is_admin())
  );

drop policy if exists "review_images_admin_delete" on storage.objects;
create policy "review_images_admin_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'review-images'
    and (select private.is_admin())
  );

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
