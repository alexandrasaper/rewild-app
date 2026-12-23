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

-- 6) GUEST ALLOWLIST — only invited emails may create an account.
--    Sign-in is passwordless OTP with self-signup, so without this ANYONE with
--    the URL could make a guest account. This gate restricts account creation to
--    emails on the list. IMPORTANT: the emails themselves are guest data and are
--    loaded separately in the Supabase SQL editor — they are NEVER committed here.
create table if not exists public.allowed_emails (
  email text primary key,
  founder boolean not null default false  -- true for the Founding Circle (first 10 bookings)
);
alter table public.allowed_emails enable row level security;  -- no client policies; only the functions below (security definer) read it

-- Is the signed-in guest part of the Founding Circle?
create or replace function public.is_founder()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.allowed_emails a
    where a.email = lower(auth.email()) and a.founder
  );
$$;

create or replace function public.enforce_email_allowlist()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.allowed_emails a where a.email = lower(new.email)) then
    raise exception 'not_on_guest_list';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_email_allowlist on auth.users;
create trigger enforce_email_allowlist
  before insert on auth.users
  for each row execute function public.enforce_email_allowlist();

-- 7) PACKING LISTS — each guest's packing checkboxes, saved to their account.
create table if not exists public.packing_lists (
  user_id uuid primary key references auth.users on delete cascade,
  items jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table public.packing_lists enable row level security;
create policy "owner manages own packing list"
  on public.packing_lists for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Done. Hosts and allowed emails are loaded separately (never committed).
