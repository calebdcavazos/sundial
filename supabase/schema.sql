create extension if not exists pgcrypto;

create table categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  color text not null,
  goal_minutes int not null default 60 check (goal_minutes between 30 and 600),
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_id uuid not null references categories(id) on delete cascade,
  date date not null,
  start_time timestamptz not null default now(),
  end_time timestamptz,
  duration_seconds int,
  created_at timestamptz not null default now()
);

create index sessions_user_date_idx on sessions (user_id, date);
create index sessions_category_idx on sessions (category_id);

alter table categories enable row level security;
alter table sessions enable row level security;

create policy "categories are owned by their user" on categories
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "sessions are owned by their user" on sessions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
