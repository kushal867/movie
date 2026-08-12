# KUSU

A Netflix-style movie streaming web app, built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

## Stack

- **Frontend**: React 19 + TypeScript + Vite, React Router, Tailwind CSS v4
- **Backend**: Supabase (Postgres + Auth + Storage) — no custom server required
- **Video**: Supabase Storage (`videos` bucket) streamed to a custom HTML5 player

## Getting started

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, and grab the **Project URL** and **anon public key** from Settings → API.

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

### 3. Set up the database schema

Open the Supabase SQL editor and run [`supabase/schema.sql`](supabase/schema.sql). This creates:

- `profiles`, `movies`, `watchlist`, `watch_progress` tables
- Row Level Security policies (public read for published movies, admin-only writes, users can only touch their own watchlist/progress)
- `videos` and `posters` Storage buckets (public read, admin-only write)
- A trigger that auto-creates a `profiles` row (role `user`) whenever someone signs up

### 4. Promote yourself to admin

Sign up once through the app, then in the SQL editor run:

```sql
update public.profiles set role = 'admin' where id = '<your-user-uuid>';
```

You can find your user's UUID in Authentication → Users, or by querying `public.profiles`.

### 5. Install & run

```bash
npm install
npm run dev
```

## Routes

| Route | Description |
| --- | --- |
| `/` | Home — hero banner + genre rows |
| `/movie/:id` | Movie detail page |
| `/watch/:id` | Custom video player, resumes from saved progress |
| `/browse/:genre` | Genre browsing grid |
| `/search` | Title search |
| `/my-list` | Saved watchlist (requires login) |
| `/login`, `/signup` | Email/password auth |
| `/profile` | Manage display name, view saved list |
| `/admin` | Dashboard overview (admin-only) |
| `/admin/upload` | Upload a new movie |
| `/admin/movies` | Manage/edit/delete movies |
| `/admin/movies/:id/edit` | Edit an existing movie |
| `/admin/users` | User list, promote/revoke admin |

## Notes

- Supabase Storage is fine for a small/medium library. For production-scale streaming with many large files and heavy traffic, consider a dedicated video host (Mux, Cloudflare Stream, Bunny.net) for adaptive bitrate streaming and lower bandwidth cost.
- Drafts (`is_published = false`) are only visible to admins; published movies are publicly readable.
