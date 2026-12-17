-- L & A Original Gadgets — Admin-Controlled Default Customer Theme

alter table public.store_settings
  add column if not exists default_theme text not null default 'light'
  check (default_theme in ('light', 'dark'));

-- Refresh PostgREST schema cache
notify pgrst, 'reload schema';
