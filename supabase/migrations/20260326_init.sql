create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  tracking_enabled boolean not null default true,
  idle_timeout_seconds integer not null default 120,
  export_format text not null default 'json' check (export_format in ('json', 'csv')),
  hide_analytics_on_shared_screens boolean not null default false,
  extension_sync_token_hash text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  url text not null,
  description text not null,
  category text not null check (category in ('AI', 'School', 'Business', 'Communication', 'Finance', 'Other')),
  icon text not null,
  favorite boolean not null default false,
  domains text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  tool_id uuid references public.tools (id) on delete set null,
  tracked_date date not null,
  domain text not null,
  page_title text,
  seconds integer not null default 0 check (seconds >= 0),
  source text not null default 'extension' check (source in ('sample', 'extension', 'manual')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, tracked_date, domain)
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.tools enable row level security;
alter table public.usage_events enable row level security;

create policy "profiles_select_own"
on public.profiles for select
using (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles for update
using (auth.uid() = id);

create policy "profiles_insert_own"
on public.profiles for insert
with check (auth.uid() = id);

create policy "tools_manage_own"
on public.tools for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "usage_manage_own"
on public.usage_events for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
