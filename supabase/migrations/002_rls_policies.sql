-- ============================================
-- MIGRATION 002: Row Level Security Policies
-- ============================================

-- ============================================
-- HELPER FUNCTION: is_admin
-- ============================================
create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

-- ============================================
-- HELPER FUNCTION: is_organizador
-- ============================================
create or replace function is_organizador()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('admin', 'organizador')
  );
$$ language sql security definer stable;

-- ============================================
-- PROFILES POLICIES
-- ============================================
drop policy if exists "Profiles are viewable by owner or admin" on profiles;
create policy "Profiles are viewable by owner or admin"
  on profiles for select
  using (auth.uid() = id or is_admin());

drop policy if exists "Users can update own profile" on profiles;
create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id or is_admin());

drop policy if exists "Admins can insert profiles" on profiles;
create policy "Admins can insert profiles"
  on profiles for insert
  with check (is_admin());

-- ============================================
-- RIFAS POLICIES
-- ============================================
drop policy if exists "Rifas are viewable by everyone (active) or owner/admin" on rifas;
create policy "Rifas are viewable by everyone (active) or owner/admin"
  on rifas for select
  using (
    estado = 'activa'
    or estado = 'sorteada'
    or estado = 'vendida'
    or auth.uid() = organizador_id
    or is_admin()
  );

drop policy if exists "Organizadores can create rifas" on rifas;
create policy "Organizadores can create rifas"
  on rifas for insert
  with check (is_organizador() and auth.uid() = organizador_id);

drop policy if exists "Owners and admins can update rifas" on rifas;
create policy "Owners and admins can update rifas"
  on rifas for update
  using (auth.uid() = organizador_id or is_admin());

drop policy if exists "Owners and admins can delete rifas" on rifas;
create policy "Owners and admins can delete rifas"
  on rifas for delete
  using (auth.uid() = organizador_id or is_admin());

-- ============================================
-- LISTAS_RIFAS POLICIES
-- ============================================
drop policy if exists "Listas are viewable by everyone (active) or owner/admin" on listas_rifas;
create policy "Listas are viewable by everyone (active) or owner/admin"
  on listas_rifas for select
  using (
    estado = 'activa'
    or estado = 'sorteada'
    or auth.uid() = organizador_id
    or is_admin()
  );

drop policy if exists "Organizadores can create listas" on listas_rifas;
create policy "Organizadores can create listas"
  on listas_rifas for insert
  with check (is_organizador() and auth.uid() = organizador_id);

drop policy if exists "Owners and admins can update listas" on listas_rifas;
create policy "Owners and admins can update listas"
  on listas_rifas for update
  using (auth.uid() = organizador_id or is_admin());

-- ============================================
-- NUMEROS_RIFA POLICIES
-- ============================================
drop policy if exists "Numeros rifa are viewable by everyone" on numeros_rifa;
create policy "Numeros rifa are viewable by everyone"
  on numeros_rifa for select
  using (true);

drop policy if exists "Users can update own numeros" on numeros_rifa;
create policy "Users can update own numeros"
  on numeros_rifa for update
  using (auth.uid() = comprador_id or is_admin());

-- ============================================
-- NUMEROS_LISTA POLICIES
-- ============================================
drop policy if exists "Numeros lista are viewable by everyone" on numeros_lista;
create policy "Numeros lista are viewable by everyone"
  on numeros_lista for select
  using (true);

drop policy if exists "Users can update own numeros lista" on numeros_lista;
create policy "Users can update own numeros lista"
  on numeros_lista for update
  using (auth.uid() = comprador_id or is_admin());

-- ============================================
-- COMPRAS POLICIES
-- ============================================
drop policy if exists "Compras are viewable by buyer or admin" on compras;
create policy "Compras are viewable by buyer or admin"
  on compras for select
  using (auth.uid() = comprador_id or is_admin());

drop policy if exists "Authenticated users can create compras" on compras;
create policy "Authenticated users can create compras"
  on compras for insert
  with check (auth.uid() = comprador_id or auth.uid() is not null);

drop policy if exists "Admins can update compras" on compras;
create policy "Admins can update compras"
  on compras for update
  using (is_admin());

-- ============================================
-- BANNERS POLICIES
-- ============================================
drop policy if exists "Active banners are viewable by everyone" on banners;
create policy "Active banners are viewable by everyone"
  on banners for select
  using (activo = true or is_admin());

drop policy if exists "Admins can manage banners" on banners;
create policy "Admins can manage banners"
  on banners for all
  using (is_admin());

-- ============================================
-- ENABLE RLS ON ALL TABLES
-- ============================================
alter table profiles enable row level security;
alter table rifas enable row level security;
alter table listas_rifas enable row level security;
alter table numeros_rifa enable row level security;
alter table numeros_lista enable row level security;
alter table compras enable row level security;
alter table banners enable row level security;