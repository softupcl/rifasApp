-- Migration: Create purchase verification codes table
create table if not exists compra_verificaciones (
  id                  uuid primary key default gen_random_uuid(),
  email               text not null,
  codigo              text not null,
  rifa_id             uuid references rifas(id),
  lista_id            uuid references listas_rifas(id),
  numeros             int[] not null,
  comprador_nombre    text not null,
  comprador_phone     text,
  metodo_pago         text not null,
  expires_at          timestamptz not null,
  created_at          timestamptz not null default now()
);

-- Enable RLS but restrict it only to system role/service_role
alter table compra_verificaciones enable row level security;
