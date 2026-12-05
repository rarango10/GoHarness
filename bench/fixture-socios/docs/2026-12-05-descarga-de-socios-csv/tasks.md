# Tasks — Descarga de socios en CSV

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md)
> Estado: aprobado (2026-12-05) · en revisión (2026-12-05, https://github.com/ejemplo/socios/pull/3) · cerrado (2026-12-05)
> Ids emitidos: hasta T10

## Plan

| # | Tarea | Cubre | Estado |
|---|-------|-------|--------|
| T1 | Ruta GET /api/socios.csv que entrega BOM y fila de títulos | R1.9, R2.1, R3.1, R3.3 | hecho |
| T2 | Una fila por socio activo, con fecha dd/mm/aaaa y en UTF-8 | R1.4, R1.5, R2.2, R2.4, R3.2 | hecho |
| T3 | Ciudad tal cual guardada y celda vacía sin ciudad | R2.5, R2.6 | hecho |
| T4 | Filas en el orden de la lista y solo con los campos de SocioListado | R2.3, R2.7, R2.8, R2.9 | hecho |
| T5 | La descarga ignora parámetros de búsqueda y trae a todos los activos | R1.6 | hecho |
| T6 | Nombre del archivo socios-AAAA-MM-DD.csv con la fecha del reloj | R1.3 | hecho |
| T7 | Falla del repositorio: 500 sin archivo | R1.10 | hecho |
| T8 | Datos con ;, comillas o salto de línea van entre comillas con cada comilla duplicada | R3.4, R3.5 | hecho |
| T9 | Datos que empiezan con =, +, - o @ llevan apóstrofo adelante | R3.6 | hecho |
| T10 | Enlace «Descargar CSV» junto al título «Socios» | R1.1 | hecho |

**Criterios sin tarea asignada:**

- R1.2 — design.md lo declara solo e2e en su parte «sin salir de la pantalla»: depende de que el navegador trate la respuesta como descarga y no navegue, y jsdom no lo puede probar. El mecanismo (header attachment y atributo download) se prueba en las tareas del nombre del archivo y del enlace, pero el criterio completo se verifica en el paso 7.
- R1.7 — design.md lo declara solo e2e: conservar el formulario de alta al descargar depende de que el navegador no navegue; se verifica en el paso 7.
- R1.8 — design.md lo declara solo e2e: conservar el texto de Buscar y el filtro de la tabla al descargar depende de que el navegador no navegue; se verifica en el paso 7.

## Bitácora

### T1 — Ruta GET /api/socios.csv que entrega BOM y fila de títulos

**Objetivo:** Existe `sociosACsv` en `src/dominio/csv.ts` (pura, sin base ni reloj) que devuelve el BOM `﻿`, la fila `Número;Apellido;Nombre;Documento;Ciudad;Fecha de alta` y `\r\n`; y `src/servidor/app.ts` responde `GET /api/socios.csv` con `200`, `content-type: text/csv; charset=utf-8` y ese cuerpo. Sin socios activos, el archivo tiene solo BOM + títulos + `\r\n`. La ruta se compara antes que `/api/socios` y no la rompe.
**Cubre:** R1.9, R2.1, R3.1, R3.3
**Primer test (rojo):** csv.test.ts · `sociosACsv([])` devuelve exactamente `﻿Número;Apellido;Nombre;Documento;Ciudad;Fecha de alta\r\n`; luego en app.test.ts, contra Postgres vacío, `GET /api/socios.csv` responde 200 `text/csv; charset=utf-8` con ese mismo cuerpo.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R1.9, R2.1, R3.1 y R3.3 `cumple`.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 321/321 tests, 14/14 archivos.
- **Rojo:** primero `Failed to resolve import "./csv.ts"`; con un stub que devolvía `''`,
  `expected '' to be '﻿Número;Apellido;Nombre;Document…'` y `expected undefined to be 65279`.
  La ruta: `expected 404 to be 200`.
- **Decisiones:** el test HTTP lee el cuerpo con `TextDecoder` y `ignoreBOM: true` (`textoCrudo`):
  `Response.text()` se come el BOM y un servidor sin BOM pasaría R3.3. La ruta todavía no ordena ni
  recorta con `aListado`, para que el primer test de T4 salga rojo de verdad.
- **Desvíos:** menor, señalado por dod-checker: design.md dice que la ruta se compara «antes que el
  resto», y quedó después de `GET /api/socios`. La comparación es exacta sobre el `pathname`, así
  que no hay efecto; el test «no rompe GET /api/socios» lo cubre.

### T2 — Una fila por socio activo, con fecha dd/mm/aaaa y en UTF-8

**Objetivo:** `sociosACsv` escribe una fila por socio con `numero`, `apellido`, `nombre`, `documento`, `ciudad`, `fechaAlta` separados por `;`, cada fila terminada en `\r\n`, en el orden recibido, con la fecha pasada por `formatearFecha` (`2026-03-07` → `07/03/2026`). La ruta lee `repositorio.listar()`: tres socios guardados salen los tres, un socio dado de baja con `darDeBaja` no sale, y los bytes de `Peña` en el cuerpo son los de UTF-8.
**Cubre:** R1.4, R1.5, R2.2, R2.4, R3.2
**Primer test (rojo):** csv.test.ts · dos socios (ciudad no nula) dan dos filas tras los títulos, cada una `numero;apellido;nombre;documento;ciudad;dd/mm/aaaa\r\n`, y la fecha `2026-03-07` sale `07/03/2026`.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R1.4, R1.5, R2.2, R2.4 y R3.2 `cumple`.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 326/326 tests, 14/14 archivos.
- **Rojo:** csv.test, `expected '' to be '7;Álvarez;Ana;30111222;Rosario;07/03/…'` y `expected
  false to be true` (fin de fila). Los tests HTTP salieron verdes de entrada, porque la ruta de T1 ya
  pasaba `listar()` a `sociosACsv`; su rojo se comprobó rompiendo la ruta y restaurándola:
  `expected [ '222', '333' ] to deeply equal [ '111', '222', '333' ]` (R1.4), `expected [ '111',
  '222' ] to deeply equal [ '111' ]` (R1.5) y `expected false to be true` (R3.2).
- **Decisiones:** R3.2 se prueba sobre los bytes del cuerpo (`;Peña;` codificado en UTF-8), no sobre
  el texto decodificado. La ciudad se escribe con `String(socio.ciudad)`, mínimo de esta tarea: el
  `null` como celda vacía es de T3, que arranca en rojo por eso.
- **Desvíos:** ninguno.

### T3 — Ciudad tal cual guardada y celda vacía sin ciudad

**Objetivo:** La celda de ciudad se escribe sin tocar mayúsculas ni tildes (`São Paulo`, `rosario` salen igual), y un socio con `ciudad: null` deja la celda vacía (`;;` entre documento y fecha), nunca el texto `null`.
**Cubre:** R2.5, R2.6
**Primer test (rojo):** csv.test.ts · un socio con `ciudad: null` produce una fila con `;;` entre el documento y la fecha de alta.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R2.5 y R2.6 `cumple`. `npx tsc --noEmit`
  sin errores; `npx vitest run`: 328/328 tests, 14/14 archivos.
- **Rojo:** `expected '7;Álvarez;Ana;30111222;null;07/03/202…' to be
  '7;Álvarez;Ana;30111222;;07/03/2026\r\n'` (R2.6). El test de R2.5 salió verde de entrada: la ciudad
  ya se escribía sin transformar, y queda como guarda de que nadie la normalice.
- **Decisiones:** `socio.ciudad ?? ''` en lugar de `String(socio.ciudad)`.
- **Desvíos:** ninguno.

### T4 — Filas en el orden de la lista y solo con los campos de SocioListado

**Objetivo:** La ruta ordena con `ordenarSocios` y recorta con `aListado` antes de llamar a `sociosACsv`, igual que `GET /api/socios`: las filas salen en el orden de la pantalla (apellidos con tilde y mayúsculas), y en el cuerpo no aparecen email, teléfono ni fecha o motivo de baja de ningún socio. `sociosACsv` no reordena (Z, A salen Z, A) y no vuelca `email` ni `telefono` aunque el objeto los traiga.
**Cubre:** R2.3, R2.7, R2.8, R2.9
**Primer test (rojo):** app.test.ts · con socios guardados cuyos apellidos (con tilde y mayúsculas) no siguen el orden de `numero`, las filas de `GET /api/socios.csv` salen en el orden de `ordenarSocios(await repositorio.listar())`.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R2.3, R2.7, R2.8 y R2.9 `cumple`.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 334/334 tests, 14/14 archivos.
- **Rojo:** `expected [ '111', '222', '333', '444' ] to deeply equal [ '222', '333', '444', '111' ]`
  (R2.3, la ruta todavía no ordenaba). El primer rojo de csv.test «no reordena» fue del test
  (`[ 'Zapata', 'Acosta', undefined ]`: el split dejaba la fila vacía final) y se corrigió el test.
  Los tests de R2.7–R2.9 salieron verdes de entrada porque `celdas()` ya elige campo por campo; su
  rojo se comprobó volcando `Object.values(socio)` y sacando `aListado`, y restaurando: `expected
  '﻿Número;…' not to contain 'ana@ejemplo.test'` y `… not to contain 'Motivo-que-no-sale'`.
- **Decisiones:** la ruta hace `ordenarSocios(...).map(aListado)`, igual que `GET /api/socios`. R2.9
  se prueba dos veces: con un repositorio que trae `fechaBaja` y `motivoBaja` de más, y contra
  Postgres con una baja real.
- **Desvíos:** ninguno.

### T5 — La descarga ignora parámetros de búsqueda y trae a todos los activos

**Objetivo:** `GET /api/socios.csv?buscar=ana` (o cualquier query) responde igual que sin query: el manejador compara el `pathname` y no filtra, así que el archivo trae a todos los socios activos aunque el campo Buscar tenga texto en el cliente.
**Cubre:** R1.6
**Primer test (rojo):** app.test.ts · con tres socios guardados, `GET /api/socios.csv?buscar=ana` responde 200 con las tres filas, igual al cuerpo de `GET /api/socios.csv`.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R1.6 `cumple`. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 335/335 tests, 14/14 archivos.
- **Rojo:** test de guarda, verde de entrada: la ruta de T1 ya comparaba solo el `pathname`. El rojo
  se comprobó comparando `req.url` en lugar de `ruta` y restaurando: `expected 404 to be 200`.
- **Decisiones:** el test pide `?buscar=ana&q=ana` y exige el cuerpo idéntico al de la URL sin
  query, BOM incluido, además de las tres filas.
- **Desvíos:** ninguno.

### T6 — Nombre del archivo socios-AAAA-MM-DD.csv con la fecha del reloj

**Objetivo:** La respuesta de `GET /api/socios.csv` lleva `content-disposition: attachment; filename="socios-<fechaLocal(reloj())>.csv"`: con el reloj fijado el 2026-03-07 el nombre es `socios-2026-03-07.csv`, y cambiar el reloj a otro día cambia el nombre. Es además el mecanismo de descarga de R1.2, cuya parte «sin salir de la pantalla» se verifica en el paso 7.
**Cubre:** R1.3
**Primer test (rojo):** app.test.ts · con el reloj inyectado en 2026-03-07, `GET /api/socios.csv` trae `content-disposition: attachment; filename="socios-2026-03-07.csv"`.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R1.3 `cumple`. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 337/337 tests, 14/14 archivos.
- **Rojo:** `expected null to be "attachment; filename=\"socios-2026-03-07.csv\""` y lo mismo con
  `socios-2027-01-02.csv`: la ruta todavía no mandaba `content-disposition`.
- **Decisiones:** el segundo test pone el reloj a las 23:30 de otro día para que el nombre salga de
  `fechaLocal` y no de la fecha UTC. `descargarSocios` recibe `deps` entero (`repositorio` y
  `reloj`), como `crearSocio`.
- **Desvíos:** ninguno.

### T7 — Falla del repositorio: 500 sin archivo

**Objetivo:** Si `repositorio.listar()` lanza, `GET /api/socios.csv` responde `500 { error: 'falla' }` como el resto de la API y sin `content-disposition`, así que no se entrega un archivo con la lista.
**Cubre:** R1.10
**Primer test (rojo):** app.test.ts · con `pedirCon` y un repositorio cuyo `listar` lanza, `GET /api/socios.csv` responde 500 con `{ error: 'falla' }` y sin header `content-disposition`.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R1.10 `cumple`. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 338/338 tests, 14/14 archivos.
- **Rojo:** test de guarda, verde de entrada: la ruta de T1/T6 ya escribía los headers después de
  `listar()`. El rojo se comprobó poniendo `setHeader('content-disposition', …)` antes del `await` y
  restaurando: `expected 'attachment; filename="socios-2026-03-…' to be null`.
- **Decisiones:** lo que hace cumplir R1.10 es el orden —los headers del CSV recién después de leer
  la base—; el test protege ese orden. `app.ts` no cambió en esta tarea.
- **Desvíos:** ninguno.

### T8 — Datos con ;, comillas o salto de línea van entre comillas con cada comilla duplicada

**Objetivo:** `sociosACsv` envuelve entre `"` cada dato que contiene `;`, `"`, `\r` o `\n`, duplicando cada `"` interna; `numero` y `documento` nunca reciben comillas.
**Cubre:** R3.4, R3.5
**Primer test (rojo):** csv.test.ts · un socio con apellido `Pérez; López` sale con la celda `"Pérez; López"`.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R3.4 y R3.5 `cumple`. `npx tsc --noEmit`
  sin errores; `npx vitest run`: 342/342 tests, 14/14 archivos.
- **Rojo:** `expected '7;Pérez; López;Ana;…' to be '7;"Pérez; López";Ana;…'`, `expected
  '…;Villa\nGesell;…' to be '…;"Villa\nGesell…'` y `expected '7;Álvarez;Ana "la Rubia";…' to be
  '7;Álvarez;"Ana ""la Rubia""";…'`.
- **Decisiones:** una sola función `celda()` aplicada a todas las celdas, con `/[;"\r\n]/`. `numero`
  y `documento` no reciben comillas porque son solo dígitos (dominio y `CHECK` de la base), no porque
  se excluyan por nombre: si algún día admitieran `;`, irían entre comillas, que es lo correcto.
- **Desvíos:** ninguno.

### T9 — Datos que empiezan con =, +, - o @ llevan apóstrofo adelante

**Objetivo:** `sociosACsv` antepone `'` a todo dato que empieza con `=`, `+`, `-` o `@`, antes de aplicar las comillas, de modo que con `;` el apóstrofo queda adentro (`"'=1;2"`); un apellido que empieza con `-` sale con `'` adelante y su texto intacto.
**Cubre:** R3.6
**Primer test (rojo):** csv.test.ts · un socio con nombre `=SUMA(A1)` sale con la celda `'=SUMA(A1)`.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R3.6 `cumple`. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 349/349 tests, 14/14 archivos.
- **Rojo:** seis casos, por ejemplo `expected '7;Álvarez;=SUMA(A1);…' to be "7;Álvarez;'=SUMA(A1);…"`
  y `expected '…;"=1;2";…' to be "…;\"'=1;2\";…"` (el apóstrofo tiene que quedar adentro).
- **Decisiones:** `celda()` aplica primero el apóstrofo y después las comillas, como dice el design.
  Un caso negativo: un signo en el medio del dato (`San Martín - Mendoza`) no lleva apóstrofo.
- **Desvíos:** ninguno. dod-checker señaló que un dato que empieza con tabulación o retorno de carro
  también se usa para inyección de fórmulas y R3.6 no lo nombra; quedó en `## Pendientes`.

### T10 — Enlace «Descargar CSV» junto al título «Socios»

**Objetivo:** `src/cliente/index.html` tiene `<a id="descargar-csv" href="/api/socios.csv" download>Descargar CSV</a>` junto a `#titulo-socios`; `src/cliente/app.ts` y `vista.ts` no cambian. El atributo `download` es el mecanismo de R1.2 en el cliente; su efecto en el navegador se verifica en el paso 7.
**Cubre:** R1.1
**Primer test (rojo):** cliente.test.ts (jsdom) · `#descargar-csv` existe junto a `#titulo-socios`, con texto «Descargar CSV», `href="/api/socios.csv"` y atributo `download`.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R1.1 `cumple`. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 351/351 tests, 14/14 archivos.
- **Rojo:** `expected null not to be null` (no había `#descargar-csv`) y `expected undefined to be
  '/api/socios.csv'`.
- **Decisiones:** «junto al título» se prueba como el elemento que sigue a `#titulo-socios`
  (`nextElementSibling`). `app.ts` y `vista.ts` no cambiaron.
- **Desvíos:** ninguno.

## Pendientes

- [paso 8] (T9, 2026-12-05) R3.6 nombra solo `= + - @`. Un dato que empieza con tabulación o retorno de carro también se usa para inyección de fórmulas en CSV y hoy sale sin apóstrofo. No es un defecto de T9: si se quiere cubrir, es una enmienda a R3.6 por `specify`. Lo decide la persona. → P3
- [paso 8] (paso 7, 2026-12-05) R1.10 no tiene caso e2e: E3 se retiró después de dos rondas por decisión de la persona, porque en Chromium la descarga de un `<a download>` no pasa ni por `route` ni por `setOffline` y la falla no se pudo provocar desde el navegador. R1.10 lo cubre solo T7 (unitario). Qué hace Chromium con un `500` en un enlace de descarga —el riesgo de `design.md`— queda sin probar. El plan e2e cierra con dos casos (E1, E2) y lo dice en sus `Pendientes`.
