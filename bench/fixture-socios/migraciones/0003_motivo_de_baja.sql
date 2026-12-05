ALTER TABLE socios ADD COLUMN motivo_baja text
  CHECK (motivo_baja <> '')
  CHECK (motivo_baja IS NULL OR fecha_baja IS NOT NULL);
