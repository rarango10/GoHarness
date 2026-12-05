ALTER TABLE socios ADD COLUMN fecha_baja date;
ALTER TABLE socios DROP CONSTRAINT socios_documento_key;
CREATE UNIQUE INDEX socios_documento_key ON socios (documento) WHERE fecha_baja IS NULL;
