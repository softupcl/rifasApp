-- ============================================
-- MIGRATION 006: Add premios column to rifas
-- ============================================

ALTER TABLE rifas
ADD COLUMN IF NOT EXISTS premios jsonb DEFAULT '[]'::jsonb;