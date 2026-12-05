CREATE TABLE socios (
  numero     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     text NOT NULL CHECK (nombre <> ''),
  apellido   text NOT NULL CHECK (apellido <> ''),
  documento  text NOT NULL UNIQUE CHECK (documento ~ '^[0-9]+$'),
  email      text,
  telefono   text,
  fecha_alta date NOT NULL
);
