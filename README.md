# ChurchHub

A lightweight church management application built with **Next.js**, **TypeScript**, **Supabase**, and **shadcn/ui**. Manage members, groups, events, and attendance from a single dashboard.

## Features

- **Member management** — Create, view, update, and archive member profiles with search and filters
- **Group management** — Organize ministries and teams; assign members to groups
- **Event management** — Schedule services and activities; view upcoming and past events
- **Attendance tracking** — Record which members attended each event
- **Dashboard** — Key stats and upcoming events at a glance
- **Role-based access** — Admin (full access) and Member (read-only)

## Prerequisites

- Node.js 20+ (24 LTS recommended)
- A [Supabase](https://supabase.com) account (free tier works)

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Under **Authentication → Providers**, ensure **Email** is enabled.
3. Copy your **Project URL** and **anon public key** from **Settings → API**.

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run the database migration

1. Open your Supabase project **SQL Editor**.
2. Paste and run the contents of [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. Then run [`supabase/migrations/002_church_settings.sql`](supabase/migrations/002_church_settings.sql) to add the Church Details table.
4. Then run [`supabase/migrations/003_profile_role_management.sql`](supabase/migrations/003_profile_role_management.sql) to enable admin role management from the UI.
5. Then run [`supabase/migrations/004_member_assigned_role.sql`](supabase/migrations/004_member_assigned_role.sql) to allow pre-assigning admin access to members by email.
6. If you previously used the old "ChurchCRM" default name, run [`supabase/migrations/005_rename_to_churchhub.sql`](supabase/migrations/005_rename_to_churchhub.sql) (optional).

### 5. Create an admin user

1. Sign up in the app (the **Create one** link on the login page) or create a user in Supabase **Authentication → Users**.
2. Promote the **first** admin once via the **SQL Editor**:

```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';
```

After that, admins can manage everyone else's role from the in-app **Users** tab — no SQL needed.

> **Members vs Users:** the **Members** tab stores church people (contact records, no login). The **Users** tab manages app login accounts and their Admin/Member access.

### 6. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with your admin account.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.

## Project structure

```
src/
  app/
    (auth)/login/       # Login page
    (dashboard)/        # Protected app routes
  components/           # UI and feature components
  lib/
    actions/            # Server actions
    supabase/           # Supabase clients
    types/              # TypeScript types
supabase/migrations/    # SQL schema
```

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm run dev`  | Start development server |
| `npm run build`| Production build         |
| `npm run start`| Start production server  |
| `npm run lint` | Run ESLint               |

## Future enhancements

Donations, SMS/email campaigns, QR attendance, and multi-church support are out of scope for v1 but planned for future releases.

## License

MIT
