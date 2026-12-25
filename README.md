# Arzu Oğulcan Hair & Makeup Studio

## Run locally
Node 20+: `npm install`, then `npm run dev`, open http://localhost:3000. Without keys it runs in demo mode.

## Supabase
1. Create a project and run `supabase/schema.sql` in the SQL editor.
2. Copy `.env.example` to `.env.local` and add the project URL and anon key (never the service-role key).
View and approve requests in the Supabase Table Editor.

## Deploy to Vercel
Push to GitHub, import the repo in Vercel, add the two environment variables, deploy.

## Before launch
- Fill in `lib/data.ts` (keep slot times in step with schema.sql).
- Replace the stock photos and placeholder reviews.
- Add spam protection to booking: anyone can submit requests and fill slots.

## Admin (/admin)
1. Run `supabase/admin.sql` after `schema.sql`.
2. In Supabase Authentication, turn off public sign-ups and add the owner as a user (email and password).
3. In the SQL editor: `insert into admins select id from auth.users where email='OWNER_EMAIL';`

Services, prices and hours are now edited in /admin (lib/data.ts values are only used in demo mode).
The list refreshes every minute. Times assume Europe/Istanbul.

## Limits
Each booking holds one start time; service length is not considered. No email or SMS notifications.
