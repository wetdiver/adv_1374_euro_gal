# Euro Gallery

A night-themed, phone-first member gallery.

- **Gallery (`/`)**: one photo per approved member. Tap to open a lightbox (swipe between photos) with screen name and nationality.
- **Join (`/join`)**: members sign up with a screen name, 2 photos, nationality, WhatsApp, age (18+), "works with females? yes/no" and an ID photo. Every sign-up waits for admin approval.
- **Admin (`/admin`)**: sign in, review pending profiles (including the private ID photo), approve, reject, hide or delete, and add members yourself.

WhatsApp, age, the yes/no answer and ID photos are only ever shown on admin pages.

Stack: Next.js 16 (App Router, server actions) + Supabase (Postgres, Auth, private Storage).

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste [`supabase/schema.sql`](supabase/schema.sql) and run it. This creates the tables and two **private** storage buckets (`photos`, `id-photos`).
3. **Authentication → Users → Add user**: create your admin login (email + password, tick auto-confirm).
4. Back in **SQL Editor**, make that user an admin:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```
5. **Authentication → Sign In / Providers**: turn off "Allow new users to sign up" (members don't need logins; only admins sign in).
6. **Project Settings → API**: copy the Project URL, the anon/publishable key and the service_role/secret key.

## 2. Environment variables

Copy `.env.example` to `.env.local` for local work, and add the same values in your host's settings:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key (**server only, never share**) |
| `NEXT_PUBLIC_SITE_NAME` | Optional site title |

## 3. Run locally

```bash
npm install
npm run dev     # http://localhost:3000
```

## 4. Deploy on GoDaddy Node.js hosting

- Connect this GitHub repo and branch `main`.
- Node version: **20.9 or newer** (22 recommended).
- Install/build command: `npm ci && npm run build`
- Start command: `npm start` (listens on `$PORT`, default 3000).
- Add the environment variables above in the hosting settings, then redeploy (the `NEXT_PUBLIC_*` values are read at build time).

- Health check URL (if the host asks for one): `/api/health`. It always answers 200 and doesn't touch Supabase.
- If the gallery says "temporarily unavailable", open the Runtime Logs and look for a `[gallery]` line. It usually means `supabase/schema.sql` hasn't been run yet or a key is wrong.
- GoDaddy's own `DB_*` variables aren't used by this app and can stay as they are.

If the host can't run `next start`, tell us: the fallback plan is a small Node + Express server with the same Supabase setup.

## Security notes

- Row level security is on for every table with no public policies, so the public key can't read data directly. The server reads with the service-role key and only sends public columns to the gallery.
- Both buckets are private. Photos are shown through signed links that expire after an hour; ID photo links expire after 10 minutes and only appear on admin pages.
- Photos are shrunk in the browser (max 1600 px; 2000 px for ID) before upload, so sign-up works on mobile data.
- The sign-up form has a hidden honeypot field against simple bots.
