# Supabase Setup — L & A Original Gadgets

## 1. Apply Database Migrations & Seed Data

In your Supabase project **SQL Editor** (or via Supabase CLI `supabase db push`):

1. Run [`migrations/202612130001_initial_schema.sql`](./migrations/202612130001_initial_schema.sql)
2. Run [`migrations/202612130002_storage_and_grants.sql`](./migrations/202612130002_storage_and_grants.sql)
3. Run [`seed.sql`](./seed.sql)

## 2. Create Your First Admin User

1. In Supabase Dashboard → **Authentication → Users**, create (or invite) your admin user with email + password.
2. Copy the user's UUID and insert them into `public.admin_roles` using the SQL Editor:

```sql
insert into public.admin_roles (user_id, email, role)
values ('<AUTH_USER_UUID>', 'admin@lagadgetsdavao.com', 'super_admin')
on conflict (user_id) do update set role = excluded.role;
```

Because `public.admin_roles` has no public `INSERT`/`UPDATE`/`DELETE` policies, regular sign-ups cannot escalate themselves to admin.

## 3. Configure Frontend Environment

Copy `.env.example` to `.env` and fill in your Supabase Project URL and Anon Key:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```
