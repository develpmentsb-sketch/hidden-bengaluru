-- Hidden Bengaluru: Supabase schema. Paste into Supabase > SQL Editor > Run. Safe to run once on a new project.

create table public.categories (
  id text primary key,
  name text not null,
  image text not null default '',
  sort int not null default 0
);

create table public.places (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  category text not null references public.categories(id) on update cascade,
  area text not null,
  budget_min int not null default 0,
  budget_max int not null default 0,
  description text not null default '',
  address text not null default '',
  hours text not null default '',
  image text not null default '',
  featured boolean not null default false,
  sponsored boolean not null default false,
  demo boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.subscribers (
  id bigint generated always as identity primary key,
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  created_at timestamptz not null default now()
);

create table public.messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  message text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);

-- Admins are Supabase Auth users listed here. Nobody can add themselves (no insert policy).
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

alter table public.categories  enable row level security;
alter table public.places      enable row level security;
alter table public.subscribers enable row level security;
alter table public.messages    enable row level security;
alter table public.admins      enable row level security;

-- Everyone can read categories and places; only admins can change them.
create policy "public read categories" on public.categories for select using (true);
create policy "public read places"     on public.places     for select using (true);
create policy "admin write categories" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin write places"     on public.places     for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Visitors can only add subscribers/messages; only admins can read or delete them.
create policy "anyone subscribes"   on public.subscribers for insert to anon, authenticated with check (true);
create policy "anyone sends message" on public.messages   for insert to anon, authenticated with check (true);
create policy "admin read subscribers"  on public.subscribers for select to authenticated using (public.is_admin());
create policy "admin delete subscribers" on public.subscribers for delete to authenticated using (public.is_admin());
create policy "admin read messages"   on public.messages for select to authenticated using (public.is_admin());
create policy "admin delete messages" on public.messages for delete to authenticated using (public.is_admin());

-- A signed-in user may check only their own admin row.
create policy "read own admin row" on public.admins for select to authenticated using (user_id = auth.uid());

-- Table privileges (RLS above still decides which rows).
grant select on public.categories, public.places to anon, authenticated;
grant insert on public.subscribers, public.messages to anon, authenticated;
grant insert, update, delete on public.categories, public.places to authenticated;
grant select, delete on public.subscribers, public.messages to authenticated;
grant select on public.admins to authenticated;

insert into public.categories (id, name, image, sort) values
  ('cafes', 'Cafés', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=70', 0),
  ('date-spots', 'Date Spots', 'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=1200&q=70', 1),
  ('nature', 'Nature', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=70', 2),
  ('weekend-escapes', 'Weekend Escapes', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=70', 3),
  ('photography', 'Photography Spots', 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=70', 4),
  ('experiences', 'Unique Experiences', 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=70', 5)
on conflict (id) do nothing;
