create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  owner_email text,
  title text not null check (char_length(title) between 2 and 80),
  description text not null check (char_length(description) between 10 and 500),
  service_url text not null check (service_url ~* '^https?://'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_created_at_idx on public.projects (created_at desc);
create index if not exists projects_owner_id_idx on public.projects (owner_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at
before update on public.projects
for each row
execute function public.touch_updated_at();

create or replace function public.is_school_email(email text)
returns boolean
language sql
stable
as $$
  select email is not null
    and lower(email) like '%@your-school.ac.kr'
$$;

alter table public.projects enable row level security;

drop policy if exists "Anyone can view projects" on public.projects;
create policy "Anyone can view projects"
on public.projects
for select
to anon, authenticated
using (true);

drop policy if exists "Students can insert own projects" on public.projects;
create policy "Students can insert own projects"
on public.projects
for insert
to authenticated
with check (
  auth.uid() = owner_id
  and public.is_school_email(auth.jwt() ->> 'email')
);

drop policy if exists "Students can update own projects" on public.projects;
create policy "Students can update own projects"
on public.projects
for update
to authenticated
using (
  auth.uid() = owner_id
  and public.is_school_email(auth.jwt() ->> 'email')
)
with check (
  auth.uid() = owner_id
  and public.is_school_email(auth.jwt() ->> 'email')
);

drop policy if exists "Students can delete own projects" on public.projects;
create policy "Students can delete own projects"
on public.projects
for delete
to authenticated
using (
  auth.uid() = owner_id
  and public.is_school_email(auth.jwt() ->> 'email')
);
