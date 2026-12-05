# Datos

## Qué hace

Guarda los socios en Postgres 16, en una sola tabla, `socios`. El repositorio es la única puerta a
la base: consulta, inserta, lista y da de baja. Un runner propio aplica las migraciones al arrancar
la app y antes de cada corrida de tests. Un socio dado de baja no se borra: queda con su fecha y su
motivo, y deja de contar para la lista y para el documento repetido.

## Unidades

| Unidad | Dónde | Responsabilidad |
|---|---|---|
| Repositorio | `src/datos/repositorio.ts` | `existeDocumento`, `insertar`, `listar` y `darDeBaja`. Traduce la violación de unicidad a `DocumentoDuplicado`. |
| Runner de migraciones | `src/datos/migrar.ts` | Aplica en orden de nombre los `.sql` de `migraciones/` que falten, cada uno en su transacción, y los registra en la tabla `migraciones`. |
| Postgres de uso a mano | `compose.yaml` | Para `npm start`, con un volumen para que los socios sobrevivan a un reinicio. Los tests no lo usan. |
| Postgres de los tests | `test/postgres.global.ts` | Uno descartable por corrida, con una base `plantilla` ya migrada desde cero; cada archivo copia la suya de ahí. |

## Interfaces

```ts
interface Repositorio {
  existeDocumento(documento: string): Promise<boolean>            // entre los activos
  insertar(alta: AltaValida & { fechaAlta: string }): Promise<Socio> // lanza DocumentoDuplicado
  listar(): Promise<SocioListado[]>                                // solo activos, sin orden
  darDeBaja(numero: number, baja: { fecha: string; motivo: string }): Promise<boolean> // false si no existe
}
crearRepositorio(pool: pg.Pool): Repositorio
aplicarMigraciones(pool: pg.Pool, carpeta?: string): Promise<void>
```

`DATABASE_URL` dice dónde está la base; `.env.example` trae la del `compose.yaml`.

## Invariantes

- Activo es `fecha_baja IS NULL`: `2026-12-02-baja-de-socios` R2.1.
- A lo sumo un socio **activo** por documento, garantizado por un índice único parcial. Los de baja
  no cuentan, así que una persona que vuelve se anota con un número nuevo:
  `2026-12-02-baja-de-socios` R3.1–R3.4.
- El índice se llama `socios_documento_key`, y `esDocumentoRepetido` lo reconoce por ese nombre.
  Con otro nombre, un alta simultánea con documento repetido daría `500` en lugar de `422`.
- `numero` lo pone la base (`GENERATED ALWAYS AS IDENTITY`): crece, nunca se reusa y puede tener
  huecos: `2026-11-30-alta-y-lista-de-socios` R1.5.
- El documento guardado son siempre solo dígitos; los `CHECK` repiten las reglas del dominio como
  red de seguridad.
- Las columnas `date` viajan como texto `AAAA-MM-DD`: el repositorio registra un parser de `pg` para
  ellas. Sin él, en zonas horarias negativas se vería el día anterior.
- La baja es una sola sentencia que conserva la primera fecha y el primer motivo: dos bajas
  simultáneas o repetidas no los pisan, y repetir una baja anterior a `0003` no le agrega motivo:
  `2026-12-02-baja-de-socios` R4.4, R4.7, R4.14, R4.15.
- `motivo_baja` puede ser `NULL` con fecha de baja: son las bajas anteriores a `0003`.
- La ciudad es `NULL` o texto no vacío, nunca `''`; los socios anteriores a `0004` quedan en `NULL`:
  `2026-12-05-ciudad-de-socios` R1.5, R2.4.

## Evolución

El esquema vive en `migraciones/`; se aplica en orden de nombre de archivo.

- `0001_crear_socios.sql` · `2026-11-30-alta-y-lista-de-socios` · crea `socios` con número por
  identidad y documento único.
- `0002_baja_de_socios.sql` · `2026-12-02-baja-de-socios` · agrega `fecha_baja` y cambia la unicidad
  del documento por un índice solo de activos, con el mismo nombre.
- `0003_motivo_de_baja.sql` · `2026-12-02-baja-de-socios` · agrega `motivo_baja`, no vacío y solo con
  fecha de baja.
- `0004_ciudad_de_socios.sql` · `2026-12-05-ciudad-de-socios` · agrega `ciudad`, `NULL` o no vacía.
