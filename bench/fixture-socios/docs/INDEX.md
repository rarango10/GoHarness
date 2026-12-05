# Índice de features

Una línea por feature cerrada, la más nueva al final. `close-feature` escribe cada línea al cerrar;
las tres primeras las escribió `harness-init` el 2026-12-05, cuando apareció este archivo. Una línea
no se edita una vez escrita: si una feature posterior deja de hacer cierto el comportamiento de una
anterior, lo dice en su propia línea, en «Reemplazó».

Se lee después de `docs/system/` y antes de cualquier carpeta de feature: se abren solo las carpetas
cuyas líneas tocan la idea en curso.

| Fecha | Feature | Qué cambió en `docs/system/` | Reemplazó |
|---|---|---|---|
| 2026-12-02 | [`2026-11-30-alta-y-lista-de-socios`](./2026-11-30-alta-y-lista-de-socios/) — anotar socios con un formulario y verlos en una lista ordenada | `dominio.md`, `servidor.md`, `cliente.md` y `data.md`: todas nacen acá (`0001`) | — |
| 2026-12-03 | [`2026-12-02-baja-de-socios`](./2026-12-02-baja-de-socios/) — dar de baja a un socio con un motivo obligatorio; la lista muestra solo a los activos | `data.md` § Evolución (`0002`, `0003`) e Invariantes; `servidor.md` § Interfaces (`POST …/baja`); `cliente.md` (botón por fila y tres avisos); `dominio.md` (`baja.ts`) | `2026-11-30-alta-y-lista-de-socios` R3.4, R4.1 y R4.9: el documento repetido y la lista cuentan solo a los activos |
| 2026-12-04 | [`2026-12-04-busqueda-de-socios`](./2026-12-04-busqueda-de-socios/) — filtrar la lista por nombre o apellido mientras se escribe, en el cliente | `cliente.md` (campo Buscar, última lista y mensaje de sin coincidencias); `dominio.md` (`busqueda.ts`) | — |
| 2026-12-05 | [`2026-12-05-ciudad-de-socios`](./2026-12-05-ciudad-de-socios/) — guardar la ciudad de cada socio, opcional y de texto libre, y verla en una columna de la lista | `data.md` § Evolución (`0004`) e Invariantes; `dominio.md` (seis campos, `SocioListado` con `ciudad`, la búsqueda no la mira); `servidor.md` (`POST` con seis campos, `aListado` con `ciudad`); `cliente.md` (`#ciudad` y columna Ciudad) | `2026-11-30-alta-y-lista-de-socios` R4.2: la fila suma la ciudad entre el documento y la fecha |
| 2026-12-05 | [`2026-12-05-descarga-de-socios-csv`](./2026-12-05-descarga-de-socios-csv/) — descargar la lista de socios activos en un CSV que Excel en español abre con doble clic | `dominio.md` (`csv.ts`); `servidor.md` (`GET /api/socios.csv`, `aListado` también para el CSV); `cliente.md` (enlace `#descargar-csv`); `data.md` sin cambios | — |
