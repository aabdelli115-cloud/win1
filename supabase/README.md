# Supabase migrations

Initial core schema: `migrations/20260718110000_initial_core_schema.sql`

Tables: `profiles`, `stores`, `products`, `orders` (with RLS, triggers, helper functions).

## Apply to remote project

Project ref: `xopebwtqlfzkaercflcg`

```bash
# 1. Authenticate (opens browser)
npx supabase login

# 2. Link project (you will be prompted for the database password)
npx supabase link --project-ref xopebwtqlfzkaercflcg

# 3. Push migrations
npx supabase db push

# 4. Regenerate TypeScript types
npx supabase gen types typescript --project-id xopebwtqlfzkaercflcg \
  > infrastructure/supabase/database.types.ts
```

**Alternative:** paste the migration SQL into [Supabase Dashboard → SQL Editor](https://supabase.com/dashboard/project/xopebwtqlfzkaercflcg/sql/new).

After applying, add `SUPABASE_SERVICE_ROLE_KEY` to root `.env.local` (Settings → API in the dashboard).

## Google OAuth

1. Supabase Dashboard → **Authentication** → **Providers** → enable **Google**.
2. Add your Google OAuth client ID and secret from [Google Cloud Console](https://console.cloud.google.com/).
3. Authentication → **URL Configuration** → add redirect URLs:
   - `http://localhost:3000/auth/callback` (local)
   - `https://your-production-domain/auth/callback` (production)
4. Set `NEXT_PUBLIC_APP_URL` in `.env.local` to match your dev server URL (including port).
5. Add **every** callback URL you use to Authentication → **URL Configuration** → Redirect URLs, e.g.:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3001/auth/callback` (if port 3000 is taken)
