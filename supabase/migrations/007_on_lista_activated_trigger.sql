-- ============================================
-- MIGRATION 007: Trigger to generate numbers when a list raffle is activated
-- ============================================

CREATE OR REPLACE FUNCTION trigger_generar_numeros_lista()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.estado = 'activa' AND OLD.estado = 'pendiente' THEN
    PERFORM generar_numeros_lista(NEW.id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_lista_activated ON listas_rifas;
CREATE TRIGGER on_lista_activated
  AFTER UPDATE OF estado ON listas_rifas
  FOR EACH ROW
  WHEN (NEW.estado = 'activa' AND OLD.estado = 'pendiente')
  EXECUTE PROCEDURE trigger_generar_numeros_lista();
