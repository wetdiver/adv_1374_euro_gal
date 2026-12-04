-- Profile gallery: run this once in Supabase > SQL Editor.
-- Safe to re-run.
--
-- Security model:
--   * Row level security is ON for every table and there are NO policies,
--     so the public (anon) key can read or write nothing directly.
--   * The Next.js server uses the service-role key to read and write, and
--     decides itself what to show. WhatsApp, age, the yes/no answer and ID
--     photos are only ever sent to signed-in admins.
--   * Both storage buckets are private. Pictures are served with short-lived
--     signed links. ID photos are only linked on admin pages.

create extension if not exists pgcrypto;

-- Admins ---------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- Profiles -------------------------------------------------------------
do $$ begin
  create type public.profile_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id                 uuid primary key default gen_random_uuid(),
  screen_name        text not null check (char_length(screen_name) between 2 and 40),
  nationality        text not null,
  whatsapp           text not null,
  age                int  not null check (age between 18 and 99),
  works_with_females boolean not null,
  photo_paths        text[] not null
                     check (cardinality(photo_paths) between 1 and 2),
  id_photo_path      text,
  status             public.profile_status not null default 'pending',
  source             text not null default 'self' check (source in ('self', 'admin')),
  consent_at         timestamptz,
  reviewed_at        timestamptz,
  reviewed_by        uuid references auth.users (id) on delete set null,
  created_at         timestamptz not null default now()
);
alter table public.profiles enable row level security;

create index if not exists profiles_status_created_idx
  on public.profiles (status, created_at desc);

-- Storage buckets (both private) ---------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('photos',    'photos',    false, 6291456, array['image/jpeg','image/png','image/webp']),
  ('id-photos', 'id-photos', false, 6291456, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Make yourself an admin -----------------------------------------------
-- 1. Supabase > Authentication > Users > Add user (email + password, auto-confirm).
-- 2. Run, with your email:
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'you@example.com'
-- on conflict do nothing;
