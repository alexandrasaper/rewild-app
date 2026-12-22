-- ============================================================================
-- REWILD companion — database schema + security rules (Supabase / Postgres)
-- Run this once in Supabase → SQL Editor after creating your project.
-- The security rules ("RLS") are the important part: they enforce that each
-- guest sees only her own private details, and only hosts see everyone's.
-- ============================================================================

-- 1) HOSTS — the accounts allowed to post updates and read everyone's data.
create table if not exists public.hosts (
  user_id uuid primary key references auth.users on delete cascade
);
alter table public.hosts enable row level security;  -- no client policies: only the function below reads it

create or replace function public.is_host()
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.hosts h where h.user_id = auth.uid());
$$;

-- 2) ANNOUNCEMENTS
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  kind text not null default 'note' check (kind in ('note','reminder','schedule')),
  posted_at timestamptz not null default now()
);
alter table public.announcements enable row level security;

create policy "announcements readable by signed-in guests"
  on public.announcements for select to authenticated using (true);
create policy "only hosts can post announcements"
  on public.announcements for insert to authenticated with check (public.is_host());
create policy "only hosts can edit announcements"
  on public.announcements for update to authenticated using (public.is_host());
create policy "only hosts can delete announcements"
  on public.announcements for delete to authenticated using (public.is_host());

-- 3) PUBLIC PROFILES — shared with the whole group (the directory).
create table if not exists public.profiles_public (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  home_base text,
  does text,
  drew text,
  fun_fact text,
  photo text,
  updated_at timestamptz default now()
);
alter table public.profiles_public enable row level security;

create policy "public profiles readable by signed-in guests"
  on public.profiles_public for select to authenticated using (true);
create policy "guests manage their own public profile"
  on public.profiles_public for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- 4) PRIVATE PROFILES — flights, allergies, medical, emergency, insurance.
--    Readable ONLY by the owner and hosts. Writable ONLY by the owner.
create table if not exists public.profiles_private (
  id uuid primary key references auth.users on delete cascade,
  phone text,
  arrival text,
  departure text,
  dietary text,
  medical text,
  emergency text,
  health_insurance text,
  trip_insurance text,
  updated_at timestamptz default now()
);
alter table public.profiles_private enable row level security;

create policy "owner or host can read a private profile"
  on public.profiles_private for select to authenticated
  using (id = auth.uid() or public.is_host());
create policy "guests manage their own private profile"
  on public.profiles_private for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Done. Next: SETUP.md step 6 — make yourself a host.
