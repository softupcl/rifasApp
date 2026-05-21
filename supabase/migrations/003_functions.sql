-- ============================================
-- MIGRATION 003: Functions and Triggers
-- ============================================

-- ============================================
-- FUNCTION: Clean expired reservations
-- ============================================
create or replace function limpiar_reservas_expiradas()
returns void as $$
begin
  -- Clean expired numeros_rifa reservations
  update numeros_rifa
  set
    estado = 'disponible',
    comprador_id = null,
    comprador_nombre = null,
    comprador_email = null,
    comprador_phone = null,
    compra_id = null,
    reservado_hasta = null
  where estado = 'reservado'
    and reservado_hasta < now();

  -- Clean expired numeros_lista reservations
  update numeros_lista
  set
    estado = 'disponible',
    comprador_id = null,
    comprador_nombre = null,
    comprador_email = null,
    comprador_phone = null,
    compra_id = null,
    reservado_hasta = null
  where estado = 'reservado'
    and reservado_hasta < now();
end;
$$ language plpgsql security definer;

-- ============================================
-- FUNCTION: Generate numeros for a rifa
-- ============================================
create or replace function generar_numeros_rifa(rifa_uuid uuid)
returns void as $$
declare
  total_nums int;
  i int;
begin
  -- Get total numeros for this rifa
  select total_numeros into total_nums from rifas where id = rifa_uuid;

  -- Generate numbers from 1 to total_numeros
  for i in 1..total_nums loop
    insert into numeros_rifa (rifa_id, numero)
    values (rifa_uuid, i);
  end loop;
end;
$$ language plpgsql security definer;

-- ============================================
-- FUNCTION: Generate numeros for a lista
-- ============================================
create or replace function generar_numeros_lista(lista_uuid uuid)
returns void as $$
declare
  lista_row listas_rifas%rowtype;
  serie int;
  numero int;
begin
  -- Get lista details
  select * into lista_row from listas_rifas where id = lista_uuid;

  -- Generate series and numbers
  for serie in 1..lista_row.total_listas loop
    for numero in 1..lista_row.numeros_por_lista loop
      insert into numeros_lista (lista_id, numero_serie, numero_valor)
      values (lista_uuid, serie, numero);
    end loop;
  end loop;
end;
$$ language plpgsql security definer;

-- ============================================
-- FUNCTION: Reserve numeros during purchase
-- ============================================
create or replace function reservar_numeros(
  p_rifa_id uuid,
  p_numeros int[],
  p_comprador_nombre text,
  p_comprador_email text,
  p_comprador_phone text,
  p_compra_id uuid
)
returns void as $$
begin
  update numeros_rifa
  set
    estado = 'reservado',
    comprador_nombre = p_comprador_nombre,
    comprador_email = p_comprador_email,
    comprador_phone = p_comprador_phone,
    compra_id = p_compra_id,
    reservado_hasta = now() + interval '15 minutes'
  where rifa_id = p_rifa_id
    and numero = any(p_numeros)
    and estado = 'disponible';
end;
$$ language plpgsql security definer;

-- ============================================
-- FUNCTION: Confirm payment and mark numeros as paid
-- ============================================
create or replace function confirmar_pago_compra(p_compra_id uuid, p_confirmado_por uuid)
returns void as $$
declare
  compra_record compras%rowtype;
begin
  -- Get compra details
  select * into compra_record from compras where id = p_compra_id;

  -- Update compra status
  update compras
  set
    estado_pago = 'confirmado',
    confirmado_por = p_confirmado_por,
    confirmado_at = now()
  where id = p_compra_id;

  -- Update numeros_rifa if rifa type
  if compra_record.tipo = 'rifa' and compra_record.rifa_id is not null then
    update numeros_rifa
    set estado = 'pagado'
    where rifa_id = compra_record.rifa_id
      and compra_id = p_compra_id;

    -- Check if all numbers are paid to update rifa estado
    update rifas
    set estado = 'vendida'
    where id = compra_record.rifa_id
      and not exists (
        select 1 from numeros_rifa
        where rifa_id = compra_record.rifa_id and estado != 'pagado'
      );
  end if;

  -- Update numeros_lista if lista type
  if compra_record.tipo = 'lista' and compra_record.lista_id is not null then
    update numeros_lista
    set estado = 'pagado'
    where lista_id = compra_record.lista_id
      and compra_id = p_compra_id;
  end if;
end;
$$ language plpgsql security definer;

-- ============================================
-- FUNCTION: Perform raffle
-- ============================================
create or replace function realizar_sorteo(p_rifa_id uuid)
returns int as $$
declare
  winner_num int;
begin
  -- Select a random paid number
  select numero into winner_num
  from numeros_rifa
  where rifa_id = p_rifa_id and estado = 'pagado'
  order by random()
  limit 1;

  -- If no paid numbers, select from reserved
  if winner_num is null then
    select numero into winner_num
    from numeros_rifa
    where rifa_id = p_rifa_id and estado = 'reservado'
    order by random()
    limit 1;
  end if;

  -- Update rifa with winner
  update rifas
  set
    winner_numero = winner_num,
    estado = 'sorteada'
  where id = p_rifa_id;

  -- Update winner numero record
  update numeros_rifa
  set estado = 'pagado'
  where rifa_id = p_rifa_id and numero = winner_num;

  return winner_num;
end;
$$ language plpgsql security definer;

-- ============================================
-- TRIGGER: Auto generate numeros on rifa creation
-- ============================================
create or replace function trigger_generar_numeros_rifa()
returns trigger as $$
begin
  if new.estado = 'activa' and old.estado = 'pendiente' then
    perform generar_numeros_rifa(new.id);
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_rifa_activated on rifas;
create trigger on_rifa_activated
  after update of estado on rifas
  for each row
  when (new.estado = 'activa' and old.estado = 'pendiente')
  execute procedure trigger_generar_numeros_rifa();

-- ============================================
-- Enable pg_cron extension (for scheduling)
-- ============================================
-- Note: This requires pg_cron extension to be enabled in Supabase
-- Uncomment the following line if pg_cron is available:
-- create extension if not exists pg_cron;

-- Schedule reservation cleanup every minute (if pg_cron is enabled)
-- select cron.schedule('limpiar-reservas', '* * * * *', 'select limpiar_reservas_expiradas()');