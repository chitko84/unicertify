# UniCertify

UniCertify is a simple University Event & Certificate Management System for student club committees, event organizers, faculty staff, and student volunteers.

## Scripts

```bash
npm install
npm run dev
npm run build
```

## Supabase

Copy `.env.example` to `.env` and add your Supabase project URL and anon key when backend features are ready.

Run `supabase/schema.sql` in the Supabase SQL editor to create the core workflow tables:

- `events`
- `participants`
- `attendance`
- `certificates`

## Authentication

UniCertify uses simple Supabase email/password authentication.

In Supabase:

1. Open Authentication > Providers.
2. Enable Email provider.
3. For local testing, turn off Confirm email if you want signup to immediately create a session.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env`.

Auth routes:

- Public: `/`, `/login`, `/register`, `/verify`, `/verify/:certificateId`
- Protected: `/dashboard`, `/dashboard/events`, `/dashboard/participants`, `/dashboard/attendance`, `/dashboard/certificates`

To test:

1. Start the app with `npm run dev`.
2. Visit `/register`, create an account, and confirm it redirects to `/dashboard`.
3. Click Log out in the dashboard and confirm it redirects to `/login`.
4. Log in with the same email and password.
5. Visit `/verify` while logged out and confirm certificate verification remains public.
