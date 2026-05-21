-- ============================================
-- MIGRATION 010: rifa_colaboradores (many-to-many)
-- ============================================

-- Puente many-to-many entre rifas/listas y colaboradores
create table if not exists rifa_colaboradores (
  id              uuid primary key default gen_random_uuid(),
  rifa_id         uuid references rifas(id) on delete cascade,
  lista_id        uuid references listas_rifas(id) on delete cascade,
  colaborador_id  uuid not null references colaboradores(id) on delete cascade,
  notas           text,
  activo          boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (
    (rifa_id is not null and lista_id is null) or
    (rifa_id is null and lista_id is not null)
  ),
  unique(rifa_id, lista_id, colaborador_id)
);

create index if not exists idx_rifa_colaboradores_rifa on rifa_colaboradores(rifa_id);
create index if not exists idx_rifa_colaboradores_lista on rifa_colaboradores(lista_id);
create index if not exists idx_rifa_colaboradores_colaborador on rifa_colaboradores(colaborador_id);

create trigger rifa_colaboradores_updated_at
  before update on rifa_colaboradores
  for each row execute procedure update_updated_at();

-- ============================================
-- RLS
-- ============================================
alter table rifa_colaboradores enable row level security;

drop policy if exists "Rif colab viewable by owner or admin" on rifa_colaboradores;
create policy "Rif colab viewable by owner or admin"
  on rifa_colaboradores for select
  using (
    exists (
      select 1 from rifas where id = rifa_colaboradores.rifa_id and organizador_id = auth.uid()
    )
    or exists (
      select 1 from listas_rifas where id = rifa_colaboradores.lista_id and organizador_id = auth.uid()
    )
    or is_admin()
  );

drop policy if exists "Rif colab insert by owner or admin" on rifa_colaboradores;
create policy "Rif colab insert by owner or admin"
  on rifa_colaboradores for insert
  with check (
    exists (
      select 1 from rifas where id = rifa_colaboradores.rifa_id and organizador_id = auth.uid()
    )
    or exists (
      select 1 from listas_rifas where id = rifa_colaboradores.lista_id and organizador_id = auth.uid()
    )
    or is_admin()
  );

drop policy if exists "Rif colab update by owner or admin" on rifa_colaboradores;
create policy "Rif colab update by owner or admin"
  on rifa_colaboradores for update
  using (
    exists (
      select 1 from rifas where id = rifa_colaboradores.rifa_id and organizador_id = auth.uid()
    )
    or exists (
      select 1 from listas_rifas where id = rifa_colaboradores.lista_id and organizador_id = auth.uid()
    )
    or is_admin()
  );

drop policy if exists "Rif colab delete by owner or admin" on rifa_colaboradores;
create policy "Rif colab delete by owner or admin"
  on rifa_colaboradores for delete
  using (
    exists (
      select 1 from rifas where id = rifa_colaboradores.rifa_id and organizador_id = auth.uid()
    )
    or exists (
      select 1 from listas_rifas where id = rifa_colaboradores.lista_id and organizador_id = auth.uid()
    )
    or is_admin()
  );
