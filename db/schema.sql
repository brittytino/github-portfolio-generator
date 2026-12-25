create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  github_id text not null unique,
  username text not null unique,
  name text not null,
  bio text,
  avatar_url text not null,
  email text,
  location text,
  skills jsonb not null default '[]'::jsonb,
  links jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  theme text not null default 'midnight-inferno',
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  description text,
  github_url text,
  live_url text,
  tech_stack jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists portfolio_views (
  id uuid primary key default gen_random_uuid(),
  portfolio_user_id uuid not null references users(id) on delete cascade,
  viewed_at timestamptz not null default now()
);

create index if not exists idx_users_username_lower on users (lower(username));
create index if not exists idx_portfolios_user_published on portfolios(user_id, is_published);
create index if not exists idx_projects_user_id on projects(user_id);
create index if not exists idx_projects_user_updated_at on projects(user_id, updated_at desc);
create unique index if not exists uq_projects_user_github_url
on projects (user_id, github_url)
where github_url is not null;
create index if not exists idx_portfolio_views_user on portfolio_views(portfolio_user_id);

-- ---------------------------------------------------------------------------
-- v2: additive, idempotent migrations. Safe to run on an existing database.
-- (Keep each statement free of inner semicolons: db:setup splits on them.)
-- ---------------------------------------------------------------------------

alter table users add column if not exists headline text;
alter table users add column if not exists experience jsonb not null default '[]'::jsonb;
alter table users add column if not exists education jsonb not null default '[]'::jsonb;
alter table users add column if not exists certifications jsonb not null default '[]'::jsonb;
alter table users add column if not exists testimonials jsonb not null default '[]'::jsonb;

alter table portfolios add column if not exists template text;
alter table portfolios add column if not exists accent text;
alter table portfolios add column if not exists settings jsonb not null default '{}'::jsonb;

alter table projects add column if not exists image_url text;
alter table projects add column if not exists stars integer not null default 0;
alter table projects add column if not exists is_featured boolean not null default false;
alter table projects add column if not exists is_hidden boolean not null default false;
alter table projects add column if not exists sort_order integer not null default 0;

alter table portfolio_views add column if not exists visitor_hash text;
alter table portfolio_views add column if not exists referrer text;
alter table portfolio_views add column if not exists device text;
alter table portfolio_views add column if not exists country text;
create index if not exists idx_portfolio_views_user_time on portfolio_views(portfolio_user_id, viewed_at desc);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  sender_name text not null,
  sender_email text not null,
  subject text not null,
  body text not null,
  sender_hash text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_messages_user_time on messages(user_id, created_at desc);
