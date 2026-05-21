-- ============================================
-- MIGRATION 005: Venta Física PDF para Listas
-- ============================================

-- Agregar modo_venta a listas_rifas
-- digital: solo venta online
-- fisica: solo venta física (PDF)
-- ambos: venta online y física
alter table listas_rifas
add column modo_venta text not null default 'digital'
check (modo_venta in ('digital', 'fisica', 'ambos'));

-- Agregar datos_pdf para almacenar configuración del PDF
-- Este campo guarda los datos editables por el organizador para el PDF
alter table listas_rifas
add column datos_pdf jsonb default '{
  "nombre_organizador": "",
  "telefono": "",
  "premios": [],
  "datos_adicionales": ""
}';

-- Agregar url_pdf para guardar la referencia al PDF generado y almacenado
alter table listas_rifas
add column url_pdf text;

-- Índices para las nuevas columnas
create index if not exists idx_listas_rifas_modo_venta on listas_rifas(modo_venta);