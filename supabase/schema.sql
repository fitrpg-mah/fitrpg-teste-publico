-- FitRPG pública de teste — schema Supabase (Postgres, plano grátis)
-- Rode no SQL Editor do seu projeto Supabase, nesta ordem.
-- RLS: cada usuário lê/escreve o próprio perfil; dados sociais
-- (amigos, treino conjunto, rankings) são legíveis por usuários
-- autenticados, para que Mah e Ramiro Jr se vejam.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  hero_name text not null default 'Herói',
  base text not null default 'feminina' check (base in ('feminina','masculina')),
  class_id text not null default 'guerreiro',
  level int not null default 1,
  total_xp int not null default 0,
  coins int not null default 0,
  streak int not null default 0,
  plan text not null default 'free' check (plan in ('free','pro_monthly','pro_annual','pro_lifetime')),
  pro_test bool not null default false,
  code text unique,
  chapter int not null default 1,
  cycle int not null default 1,
  boss_id text not null default 'desmotivacao',
  boss_hp int not null default 300,
  avatar jsonb not null default '{"hair":0,"hairColor":0,"eye":0,"eyeColor":0,"skin":0,"mouth":0,"brows":0,"baseColor":0}'::jsonb,
  equipped jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.routines (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  name text not null, exercises jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  routine_name text, date date not null default current_date,
  xp int not null default 0, volume_kg numeric not null default 0,
  cardio_min int not null default 0, cardio_km numeric not null default 0,
  sets jsonb not null default '[]'::jsonb,
  boss_damage int not null default 0, boss_defeated bool not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.boss_defeats (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  boss_id text not null, chapter int not null, cycle int not null,
  defeated_at timestamptz not null default now()
);
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, friend_id)
);
create table if not exists public.joint_workouts (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles(id) on delete cascade,
  guest_id uuid not null references public.profiles(id) on delete cascade,
  routine_name text not null, exercises jsonb not null default '[]'::jsonb,
  status text not null default 'open',
  created_at timestamptz not null default now()
);
create table if not exists public.joint_sets (
  id uuid primary key default gen_random_uuid(),
  joint_id uuid not null references public.joint_workouts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id text not null, reps int, weight_kg numeric, duration_s int, distance_km numeric,
  created_at timestamptz not null default now()
);
create table if not exists public.measurements (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  date date not null default current_date, weight_kg numeric, waist_cm numeric,
  source text not null default 'manual'
);
create table if not exists public.loot_items (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  loot_id text not null, used bool not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.medals (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  medal_id text not null, month text not null, showcase bool not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.routines enable row level security;
alter table public.workouts enable row level security;
alter table public.boss_defeats enable row level security;
alter table public.friendships enable row level security;
alter table public.joint_workouts enable row level security;
alter table public.joint_sets enable row level security;
alter table public.measurements enable row level security;
alter table public.loot_items enable row level security;
alter table public.medals enable row level security;
-- Perfil próprio: ler/escrever. Perfis de outros: ler (para Social/ranking).
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "read others profiles" on public.profiles for select using (auth.role() = 'authenticated');
create policy "own routines" on public.routines for all using (auth.uid() = owner) with check (auth.uid() = owner);
create policy "own workouts" on public.workouts for all using (auth.uid() = owner) with check (auth.uid() = owner);
create policy "own defeats" on public.boss_defeats for all using (auth.uid() = owner) with check (auth.uid() = owner);
create policy "own friendships" on public.friendships for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "read friendships" on public.friendships for select using (auth.role() = 'authenticated');
create policy "joint participants" on public.joint_workouts for all using (auth.uid() = host_id or auth.uid() = guest_id) with check (auth.uid() = host_id or auth.uid() = guest_id);
create policy "joint sets participants" on public.joint_sets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own measurements" on public.measurements for all using (auth.uid() = owner) with check (auth.uid() = owner);
create policy "own loot" on public.loot_items for all using (auth.uid() = owner) with check (auth.uid() = owner);
create policy "own medals" on public.medals for all using (auth.uid() = owner) with check (auth.uid() = owner);

-- Permissões de tabela (obrigatório: sem GRANT, o PostgREST devolve 42501
-- "permission denied" mesmo com RLS habilitado e políticas criadas).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.routines to authenticated;
grant select, insert, update, delete on public.workouts to authenticated;
grant select, insert, update, delete on public.boss_defeats to authenticated;
grant select, insert, update, delete on public.friendships to authenticated;
grant select, insert, update, delete on public.joint_workouts to authenticated;
grant select, insert, update, delete on public.joint_sets to authenticated;
grant select, insert, update, delete on public.measurements to authenticated;
grant select, insert, update, delete on public.loot_items to authenticated;
grant select, insert, update, delete on public.medals to authenticated;
