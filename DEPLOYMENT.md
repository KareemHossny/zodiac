# Deployment

## 1. Supabase

1. Create a Supabase project.
2. Apply the SQL migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_catalog_and_orders.sql`
   - `supabase/migrations/003_remove_demo_catalog_and_orders.sql`
3. In Supabase, copy:
   - Project URL
   - anon public key
   - service role key

Keep the service role key server-only. Never expose it in browser code.

## 2. Vercel Environment Variables

Add these variables to the Vercel project for Production and Preview:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=
```

Set `NEXT_PUBLIC_SITE_URL` to the final Vercel or custom-domain URL.

## 3. Vercel Project Settings

Deploy from the repository root that contains `vercel.json`.

The included `vercel.json` uses:

```text
Install Command: pnpm install --frozen-lockfile
Build Command: pnpm --filter @workspace/web run build
Output Directory: apps/web/.next
```

## 4. Admin Setup

After creating your first admin user in Supabase Auth, update their profile role:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

Then sign in at `/admin/login`.

## 5. Final Checks

Run these before pushing:

```bash
pnpm --filter @workspace/web run typecheck
pnpm --filter @workspace/web run lint
pnpm --filter @workspace/web run build
```

The second migration only adds required Egypt governorate shipping rows. Add your real collections and products from the admin dashboard.

In production, test:

- product browsing
- add to cart
- checkout with different governorates
- admin product edits
- admin shipping price edits
