-- ============================================
-- MIGRATION 008: Colaboradores y Asignaciones
-- ============================================

-- ============================================
-- COLABORADORES TABLE
-- ============================================
create table if not exists colaboradores (
  id              uuid primary key default gen_random_uuid(),
  organizador_id  uuid not null references profiles(id) on delete cascade,
  nombre          text not null,
  telefono        text,
  email           text,
  notas           text,
  activo          boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists idx_colaboradores_organizador on colaboradores(organizador_id);

-- ============================================
-- ASIGNACIONES_LISTA TABLE
-- ============================================
create table if not exists asignaciones_lista (
  id                  uuid primary key default gen_random_uuid(),
  lista_id            uuid not null references listas_rifas(id) on delete cascade,
  colaborador_id      uuid not null references colaboradores(id) on delete cascade,
  numero_serie_desde  int not null,
  numero_serie_hasta  int not null,
  estado              text not null default 'asignado'
                      check (estado in ('asignado', 'devuelto', 'reasignado')),
  fecha_asignacion    timestamptz not null default now(),
  fecha_devolucion    timestamptz,
  devuelto_por        uuid references profiles(id),
  notas               text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  check (numero_serie_hasta >= numero_serie_desde)
);

create index if not exists idx_asignaciones_lista_lista on asignaciones_lista(lista_id);
create index if not exists idx_asignaciones_lista_colaborador on asignaciones_lista(colaborador_id);
create index if not exists idx_asignaciones_lista_estado on asignaciones_lista(estado);

-- ============================================
-- MODIFICAR numeros_lista
-- ============================================

-- Agregar colaborador_id
alter table numeros_lista
add column if not exists colaborador_id uuid references colaboradores(id) on delete set null;

create index if not exists idx_numeros_lista_colaborador on numeros_lista(colaborador_id);

-- Ampliar el CHECK de estado para incluir estados de venta física
alter table numeros_lista
drop constraint if exists numeros_lista_estado_check;

alter table numeros_lista
add constraint numeros_lista_estado_check
check (estado in ('disponible', 'reservado', 'pagado', 'vendido_fisico', 'pendiente_pago'));

-- ============================================
-- TRIGGERS updated_at
-- ============================================
create trigger colaboradores_updated_at
  before update on colaboradores
  for each row execute procedure update_updated_at();

create trigger asignaciones_lista_updated_at
  before update on asignaciones_lista
  for each row execute procedure update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
alter table colaboradores enable row level security;
alter table asignaciones_lista enable row level security;

-- Colaboradores: organizador ve/solo sus colaboradores, admin ve todos
drop policy if exists "Colaboradores viewable by owner or admin" on colaboradores;
create policy "Colaboradores viewable by owner or admin"
  on colaboradores for select
  using (auth.uid() = organizador_id or is_admin());

drop policy if exists "Organizadores can insert colaboradores" on colaboradores;
create policy "Organizadores can insert colaboradores"
  on colaboradores for insert
  with check (is_organizador() and auth.uid() = organizador_id);

drop policy if exists "Owners and admins can update colaboradores" on colaboradores;
create policy "Owners and admins can update colaboradores"
  on colaboradores for update
  using (auth.uid() = organizador_id or is_admin());

drop policy if exists "Owners and admins can delete colaboradores" on colaboradores;
create policy "Owners and admins can delete colaboradores"
  on colaboradores for delete
  using (auth.uid() = organizador_id or is_admin());

-- Asignaciones: organizador ve las de sus listas, admin ve todas
drop policy if exists "Asignaciones viewable by lista owner or admin" on asignaciones_lista;
create policy "Asignaciones viewable by lista owner or admin"
  on asignaciones_lista for select
  using (
    exists (
      select 1 from listas_rifas
      where listas_rifas.id = asignaciones_lista.lista_id
      and (listas_rifas.organizador_id = auth.uid() or is_admin())
    )
    or is_admin()
  );

drop policy if exists "Organizadores can insert asignaciones" on asignaciones_lista;
create policy "Organizadores can insert asignaciones"
  on asignaciones_lista for insert
  with check (
    exists (
      select 1 from listas_rifas
      where listas_rifas.id = asignaciones_lista.lista_id
      and (listas_rifas.organizador_id = auth.uid() or is_admin())
    )
  );

drop policy if exists "Owners and admins can update asignaciones" on asignaciones_lista;
create policy "Owners and admins can update asignaciones"
  on asignaciones_lista for update
  using (
    exists (
      select 1 from listas_rifas
      where listas_rifas.id = asignaciones_lista.lista_id
      and (listas_rifas.organizador_id = auth.uid() or is_admin())
    )
    or is_admin()
  );

drop policy if exists "Owners and admins can delete asignaciones" on asignaciones_lista;
create policy "Owners and admins can delete asignaciones"
  on asignaciones_lista for delete
  using (
    exists (
      select 1 from listas_rifas
      where listas_rifas.id = asignaciones_lista.lista_id
      and (listas_rifas.organizador_id = auth.uid() or is_admin())
    )
    or is_admin()
  );

-- Actualizar política de numeros_lista para permitir admin/org actualizar colaborador_id
drop policy if exists "Users can update own numeros lista" on numeros_lista;
create policy "Users can update own numeros lista"
  on numeros_lista for update
  using (
    auth.uid() = comprador_id
    or is_admin()
    or exists (
      select 1 from listas_rifas
      where listas_rifas.id = numeros_lista.lista_id
      and listas_rifas.organizador_id = auth.uid()
    )
  );
