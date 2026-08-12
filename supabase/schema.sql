-- ============================================================================
-- KUSU streaming app — Supabase schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.movies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  genre text[] not null default '{}',
  release_year int,
  duration_minutes int,
  cast_members text[] default '{}',
  poster_url text,
  backdrop_url text,
  video_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.watchlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  movie_id uuid not null references public.movies (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, movie_id)
);

create table if not exists public.watch_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  movie_id uuid not null references public.movies (id) on delete cascade,
  progress_seconds numeric not null default 0,
  duration_seconds numeric,
  updated_at timestamptz not null default now(),
  unique (user_id, movie_id)
);

create index if not exists movies_is_published_idx on public.movies (is_published);
create index if not exists movies_is_featured_idx on public.movies (is_featured);
create index if not exists watchlist_user_id_idx on public.watchlist (user_id);
create index if not exists watch_progress_user_id_idx on public.watch_progress (user_id);

-- ---------------------------------------------------------------------------
-- Helper: is the current user an admin?
-- SECURITY DEFINER + fixed search_path so it can be used safely inside RLS
-- policies without recursively hitting the profiles RLS it depends on.
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------------------
-- Auto-create a profile row whenever a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.movies enable row level security;
alter table public.watchlist enable row level security;
alter table public.watch_progress enable row level security;

-- profiles ------------------------------------------------------------------
drop policy if exists "profiles are readable by owner or admin" on public.profiles;
create policy "profiles are readable by owner or admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles are insertable by owner" on public.profiles;
create policy "profiles are insertable by owner"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles are updatable by owner" on public.profiles;
create policy "profiles are updatable by owner"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id or public.is_admin());

drop policy if exists "admins can update any profile" on public.profiles;
create policy "admins can update any profile"
  on public.profiles for update
  using (public.is_admin());

-- movies ----------------------------------------------------------------
drop policy if exists "published movies are readable by everyone" on public.movies;
create policy "published movies are readable by everyone"
  on public.movies for select
  using (is_published = true or public.is_admin());

drop policy if exists "admins can insert movies" on public.movies;
create policy "admins can insert movies"
  on public.movies for insert
  with check (public.is_admin());

drop policy if exists "admins can update movies" on public.movies;
create policy "admins can update movies"
  on public.movies for update
  using (public.is_admin());

drop policy if exists "admins can delete movies" on public.movies;
create policy "admins can delete movies"
  on public.movies for delete
  using (public.is_admin());

-- watchlist -------------------------------------------------------------
drop policy if exists "users manage their own watchlist" on public.watchlist;
create policy "users manage their own watchlist"
  on public.watchlist for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- watch_progress ----------------------------------------------------------
drop policy if exists "users manage their own watch progress" on public.watch_progress;
create policy "users manage their own watch progress"
  on public.watch_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Storage buckets
--
-- Only posters/backdrops live in Supabase Storage — small files, fine on the
-- free plan. Video files live in Cloudflare R2 instead (see
-- supabase/functions/r2), because Supabase's free-tier global upload cap
-- (50MB) is too small for movie files and can't be raised without a paid
-- plan. movies.video_url points at an R2 public URL, not this project.
--
-- The old "videos" bucket from an earlier setup is harmless to leave in
-- place (nothing references it anymore), but if you want it gone, delete it
-- manually from Storage → videos → bucket menu → Delete bucket in the
-- dashboard — Supabase blocks removing storage.buckets rows via raw SQL.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('posters', 'posters', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'image/avif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read for the posters bucket; only admins may write.
drop policy if exists "public read videos" on storage.objects;
drop policy if exists "admins write videos" on storage.objects;
drop policy if exists "admins update videos" on storage.objects;
drop policy if exists "admins delete videos" on storage.objects;

drop policy if exists "public read posters" on storage.objects;
create policy "public read posters"
  on storage.objects for select
  using (bucket_id = 'posters');

drop policy if exists "admins write posters" on storage.objects;
create policy "admins write posters"
  on storage.objects for insert
  with check (bucket_id = 'posters' and public.is_admin());

drop policy if exists "admins update posters" on storage.objects;
create policy "admins update posters"
  on storage.objects for update
  using (bucket_id = 'posters' and public.is_admin());

drop policy if exists "admins delete posters" on storage.objects;
create policy "admins delete posters"
  on storage.objects for delete
  using (bucket_id = 'posters' and public.is_admin());

-- ---------------------------------------------------------------------------
-- To promote a user to admin, run (after they've signed up once):
--   update public.profiles set role = 'admin' where id = '<user-uuid>';
-- ---------------------------------------------------------------------------
