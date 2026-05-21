-- ============================================
-- MIGRATION 001: Initial Schema
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- ============================================
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  phone       text,
  avatar_url  text,
  role        text not null default 'user' check (role in ('admin', 'organizador', 'user')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Auto create profile on user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- RIFAS TABLE
-- ============================================
create table if not exists rifas (
  id              uuid primary key default gen_random_uuid(),
  organizador_id  uuid not null references profiles(id) on delete cascade,
  titulo          text not null,
  descripcion     text,
  imagen_url      text,
  precio_numero   numeric(10,2) not null check (precio_numero > 0),
  total_numeros   int not null check (total_numeros between 1 and 10000),
  estado          text not null default 'borrador'
                  check (estado in ('borrador', 'pendiente', 'activa', 'vendida', 'sorteada', 'cancelada')),
  fecha_sorteo    timestamptz,
  winner_numero   int,
  winner_id       uuid references profiles(id),
  premio          text,
  notas           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ============================================
-- LISTAS_RIFAS TABLE
-- ============================================
create table if not exists listas_rifas (
  id                  uuid primary key default gen_random_uuid(),
  organizador_id      uuid not null references profiles(id) on delete cascade,
  titulo              text not null,
  descripcion         text,
  imagen_url          text,
  precio_numero       numeric(10,2) not null check (precio_numero > 0),
  numeros_por_lista   int not null check (numeros_por_lista between 1 and 1000),
  total_listas        int not null check (total_listas between 1 and 500),
  estado              text not null default 'borrador'
                      check (estado in ('borrador', 'pendiente', 'activa', 'sorteada', 'cancelada')),
  fecha_sorteo        timestamptz,
  premio              text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ============================================
-- NUMEROS_RIFA TABLE
-- ============================================
create table if not exists numeros_rifa (
  id              uuid primary key default gen_random_uuid(),
  rifa_id         uuid not null references rifas(id) on delete cascade,
  numero          int not null,
  estado          text not null default 'disponible'
                  check (estado in ('disponible', 'reservado', 'pagado')),
  comprador_id   uuid references profiles(id),
  comprador_nombre text,
  comprador_email  text,
  comprador_phone  text,
  compra_id       uuid,
  reservado_hasta  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique(rifa_id, numero)
);

-- ============================================
-- NUMEROS_LISTA TABLE
-- ============================================
create table if not exists numeros_lista (
  id              uuid primary key default gen_random_uuid(),
  lista_id        uuid not null references listas_rifas(id) on delete cascade,
  numero_serie    int not null,
  numero_valor    int not null,
  estado          text not null default 'disponible'
                  check (estado in ('disponible', 'reservado', 'pagado')),
  comprador_id    uuid references profiles(id),
  comprador_nombre text,
  comprador_email  text,
  comprador_phone  text,
  compra_id       uuid,
  reservado_hasta  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique(lista_id, numero_serie, numero_valor)
);

-- ============================================
-- COMPRAS TABLE
-- ============================================
create table if not exists compras (
  id                  uuid primary key default gen_random_uuid(),
  tipo                text not null check (tipo in ('rifa', 'lista')),
  rifa_id             uuid references rifas(id),
  lista_id            uuid references listas_rifas(id),
  comprador_id        uuid references profiles(id),
  comprador_nombre    text not null,
  comprador_email     text not null,
  comprador_phone     text,
  cantidad_numeros    int not null,
  monto_total         numeric(10,2) not null,
  estado_pago         text not null default 'pendiente'
                      check (estado_pago in ('pendiente', 'confirmado', 'rechazado', 'reembolsado')),
  metodo_pago         text,
  comprobante_url    text,
  notas               text,
  confirmado_por      uuid references profiles(id),
  confirmado_at       timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ============================================
-- BANNERS TABLE (for hero carousel)
-- ============================================
create table if not exists banners (
  id          uuid primary key default gen_random_uuid(),
  titulo      text not null,
  subtitulo   text,
  imagen_url  text not null,
  rifa_id     uuid references rifas(id) on delete set null,
  enlace      text,
  orden       int not null default 0,
  activo      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================
-- TIMESTAMPS TRIGGER
-- ============================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on profiles
  for each row execute procedure update_updated_at();

create trigger rifas_updated_at
  before update on rifas
  for each row execute procedure update_updated_at();

create trigger listas_rifas_updated_at
  before update on listas_rifas
  for each row execute procedure update_updated_at();

create trigger numeros_rifa_updated_at
  before update on numeros_rifa
  for each row execute procedure update_updated_at();

create trigger numeros_lista_updated_at
  before update on numeros_lista
  for each row execute procedure update_updated_at();

create trigger compras_updated_at
  before update on compras
  for each row execute procedure update_updated_at();

create trigger banners_updated_at
  before update on banners
  for each row execute procedure update_updated_at();

-- ============================================
-- INDEXES
-- ============================================
create index if not exists idx_rifas_estado on rifas(estado);
create index if not exists idx_rifas_organizador on rifas(organizador_id);
create index if not exists idx_rifas_fecha_sorteo on rifas(fecha_sorteo);

create index if not exists idx_numeros_rifa_rifa_id on numeros_rifa(rifa_id);
create index if not exists idx_numeros_rifa_estado on numeros_rifa(estado);
create index if not exists idx_numeros_rifa_comprador on numeros_rifa(comprador_id);

create index if not exists idx_compras_rifa_id on compras(rifa_id);
create index if not exists idx_compras_comprador_id on compras(comprador_id);
create index if not exists idx_compras_estado_pago on compras(estado_pago);

create index if not exists idx_banners_activo_orden on banners(activo, orden);