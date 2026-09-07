-- NEOSTUDIO — initial schema
-- Run in the Supabase SQL editor, or: supabase db push
-- Safe to re-run.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- teams

create table if not exists public.teams (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  created_at  timestamptz not null default now()
);

-- -------------------------------------------------------------- members

create table if not exists public.members (
  id            uuid primary key default gen_random_uuid(),
  team_id       uuid not null references public.teams(id) on delete cascade,
  display_name  text not null,
  role          text not null default 'member' check (role in ('admin','member')),
  code_prefix   text not null unique,
  code_hash     text not null,
  avatar_url    text,
  is_active     boolean not null default true,
  last_login_at timestamptz,
  created_by    uuid references public.members(id) on delete set null,
  created_at    timestamptz not null default now()
);

create index if not exists members_team_idx on public.members(team_id);
create index if not exists members_active_idx on public.members(team_id, is_active);

-- Guard rail: a team must always keep at least one active admin.
create or replace function public.assert_admin_remains()
returns trigger language plpgsql as $$
begin
  if (old.role = 'admin' and (new.role <> 'admin' or new.is_active = false)) then
    if (select count(*) from public.members
        where team_id = old.team_id and role = 'admin'
          and is_active = true and id <> old.id) = 0 then
      raise exception 'Cannot demote or deactivate the last active admin';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists members_last_admin_guard on public.members;
create trigger members_last_admin_guard
  before update on public.members
  for each row execute function public.assert_admin_remains();

-- ------------------------------------------------------ member_profiles

create table if not exists public.member_profiles (
  member_id   uuid primary key references public.members(id) on delete cascade,
  headline    text,
  bio         text,
  skills      text[] not null default '{}',
  avatar_url  text,
  socials     jsonb not null default '{}'::jsonb,
  is_public   boolean not null default false,
  sort_order  int not null default 0
);

-- -------------------------------------------------------------- clients

create table if not exists public.clients (
  id            uuid primary key default gen_random_uuid(),
  team_id       uuid not null references public.teams(id) on delete cascade,
  name          text not null,
  company       text,
  contact_email text,
  status        text not null default 'lead'
                check (status in ('lead','active','paused','won','lost','archived')),
  accent_color  text not null default 'acid',
  notes         text,
  created_by    uuid references public.members(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists clients_team_status_idx on public.clients(team_id, status);

-- ------------------------------------------------------- client_messages

create table if not exists public.client_messages (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references public.clients(id) on delete cascade,
  member_id       uuid not null references public.members(id) on delete restrict,
  kind            text not null default 'text' check (kind in ('text','image','file','link')),
  body            text,
  attachment_path text,
  attachment_name text,
  attachment_mime text,
  attachment_size bigint,
  is_pinned       boolean not null default false,
  created_at      timestamptz not null default now(),
  edited_at       timestamptz,
  deleted_at      timestamptz,
  constraint message_has_content check (
    body is not null or attachment_path is not null
  )
);

create index if not exists messages_client_time_idx
  on public.client_messages(client_id, created_at desc);
create index if not exists messages_pinned_idx
  on public.client_messages(client_id) where is_pinned = true;

-- ------------------------------------------------------------- projects

create table if not exists public.projects (
  id           uuid primary key default gen_random_uuid(),
  team_id      uuid references public.teams(id) on delete cascade,
  slug         text not null unique,
  title        text not null,
  subtitle     text,
  summary      text,
  body_md      text,
  category     text,
  tags         text[] not null default '{}',
  cover_url    text,
  accent       text not null default 'acid',
  client_name  text,
  year         int,
  role         text,
  external_url text,
  is_published boolean not null default false,
  is_featured  boolean not null default false,
  sort_order   int not null default 0,
  created_by   uuid references public.members(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists projects_published_idx
  on public.projects(is_published, sort_order);

-- --------------------------------------------------------- project_media

create table if not exists public.project_media (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects(id) on delete cascade,
  storage_path text not null,
  public_url   text,
  alt_text     text,
  caption      text,
  kind         text not null default 'image' check (kind in ('image','video','embed')),
  width        int,
  height       int,
  sort_order   int not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists media_project_idx
  on public.project_media(project_id, sort_order);

-- ---------------------------------------------------------- site_content

create table if not exists public.site_content (
  key        text primary key,
  value      jsonb not null,
  updated_by uuid references public.members(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------ inquiries

create table if not exists public.inquiries (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null,
  email               text not null,
  company             text,
  budget              text,
  message             text not null,
  converted_client_id uuid references public.clients(id) on delete set null,
  created_at          timestamptz not null default now()
);

-- ------------------------------------------------------------ audit_log

create table if not exists public.audit_log (
  id         bigserial primary key,
  member_id  uuid references public.members(id) on delete set null,
  action     text not null,
  entity     text,
  entity_id  text,
  meta       jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_time_idx on public.audit_log(created_at desc);

-- ------------------------------------------------------- login_attempts

create table if not exists public.login_attempts (
  id          bigserial primary key,
  ip_hash     text not null,
  code_prefix text,
  succeeded   boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists login_ip_time_idx
  on public.login_attempts(ip_hash, created_at desc);

-- --------------------------------------------------- updated_at triggers

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists clients_touch on public.clients;
create trigger clients_touch before update on public.clients
  for each row execute function public.touch_updated_at();

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

-- ------------------------------------------------------------------ RLS
-- Enabled with NO permissive policies. This is deliberate: the anon key is
-- never shipped to a browser. All access is server-side via the service
-- role, which bypasses RLS. A leaked anon key therefore reads nothing.
-- Authorisation is enforced in src/lib/server/ — see docs/03-AUTH-SPEC.md.

alter table public.teams            enable row level security;
alter table public.members          enable row level security;
alter table public.member_profiles  enable row level security;
alter table public.clients          enable row level security;
alter table public.client_messages  enable row level security;
alter table public.projects         enable row level security;
alter table public.project_media    enable row level security;
alter table public.site_content     enable row level security;
alter table public.inquiries        enable row level security;
alter table public.audit_log        enable row level security;
alter table public.login_attempts   enable row level security;

revoke all on all tables in schema public from anon, authenticated;
