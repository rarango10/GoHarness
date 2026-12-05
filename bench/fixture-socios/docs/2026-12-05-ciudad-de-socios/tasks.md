# Tasks — Ciudad de socios

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md)
> Estado: aprobado (2026-12-05) · en revisión (2026-12-05, https://github.com/ejemplo/socios/pull/2) · cerrado (2026-12-05)
> Ids emitidos: hasta T7

## Plan

| # | Tarea | Cubre | Estado |
|---|-------|-------|--------|
| T1 | Migración 0004: columna ciudad, NULL o no vacía | — | hecho |
| T2 | Dominio: validarAlta recorta la ciudad o la deja en null | — | hecho |
| T3 | Repositorio: insertar y listar llevan la ciudad | — | hecho |
| T4 | Servidor: el POST guarda la ciudad y el GET la devuelve | R1.2, R1.3, R1.4, R1.5 | hecho |
| T5 | Cliente: campo Ciudad en el formulario de alta, después de Teléfono | R1.1 | hecho |
| T6 | Cliente: columna Ciudad en la lista, entre Documento y Fecha de alta | R2.1, R2.2, R2.3, R2.4, R1.6 | hecho |
| T7 | La búsqueda no mira la ciudad | R3.1 | hecho |

**Criterios sin tarea asignada:** ninguno

## Bitácora

### T1 — Migración 0004: columna ciudad, NULL o no vacía

**Objetivo:** Existe migraciones/0004_ciudad_de_socios.sql con `ALTER TABLE socios ADD COLUMN ciudad text CHECK (ciudad <> '')`; migrar.test suma 0004 a TODAS, comprueba que un socio cargado con carpetaConPrimeras(3) queda con ciudad NULL tras aplicar 0004 y sigue listándose, y que insertar ciudad = '' directo en la base falla. tsc y vitest en verde.
**Cubre:** —
**Por qué no cubre criterios:** Infraestructura de esquema: agrega socios.ciudad, sin la cual nada se puede guardar ni listar. Habilita R1.5 (se cierra en la tarea del POST del servidor) y R2.4 y R1.6 (se cierran en la tarea de la columna Ciudad de la lista); por sí sola no hay alta ni pantalla que muestren la ciudad.
**Primer test (rojo):** migrar.test: con carpetaConPrimeras(3) y un socio cargado, aplicar 0004 deja a ese socio con ciudad NULL (rojo: la columna no existe).

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — `Cubre` es `—`; objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 296/296 tests, 13/13 archivos.
- **Rojo:** con 0004 en `TODAS` y sin la migración, `expected [ '0001_crear_socios.sql', …(2) ] to
  deeply equal [ '0001_crear_socios.sql', …(3) ]`; el socio previo, `expected [ { numero: 1, nombre:
  'Ana', …(7) } ] to deeply equal [ { …(8) } ]`; la ciudad vacía fallaba con `"code": "42703"`
  (columna inexistente) en lugar de `"23514"`.
- **Decisiones:** los tests de `0002` y `0003` comparan `SELECT *` antes y después contra columnas
  agregadas a mano; con `ciudad` en el esquema final, cada uno suma `ciudad: null`. No afloja
  ninguna aserción. El `CHECK` se prueba en la base de la plantilla, junto a los de `motivo_baja`.
- **Desvíos:** ninguno.

### T2 — Dominio: validarAlta recorta la ciudad o la deja en null

**Objetivo:** Campo incluye 'ciudad' y AltaValida suma `ciudad: string | null`; validarAlta la pasa por recortadoONull sin agregar errores ('  Rosario  ' → 'Rosario', 'sAn MiGuEl' igual, '' y '   ' → null con alta válida). Los tests existentes que arman EntradaAlta o AltaValida suman ciudad, y el repositorio y el servidor compilan (el servidor lee ciudad con texto() como los demás campos de CAMPOS si su lista lo exige). tsc y vitest en verde.
**Cubre:** —
**Por qué no cubre criterios:** Regla pura del alta (Campo y AltaValida suman ciudad, reusando recortadoONull). Habilita R1.2, R1.3, R1.4 y R1.5, que se cierran en la tarea del POST del servidor: sin repositorio ni servidor la ciudad no se guarda todavía.
**Primer test (rojo):** alta.test: validarAlta con ciudad '  Rosario  ' y nombre, apellido y documento válidos devuelve ok con alta.ciudad === 'Rosario'.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — `Cubre` es `—`; objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 301/301 tests, 13/13 archivos.
- **Rojo:** los seis tests nuevos o ajustados de `alta.test` fallaban con `AssertionError: expected {
  ok: true, …(1) } to deeply equal { ok: true, …(1) }`: `validarAlta` no devolvía `ciudad`.
- **Decisiones:** `Socio` es `AltaValida & {…}`, así que con `ciudad` en `AltaValida` el
  repositorio deja de compilar si `insertar` no la devuelve. Para que compile, `insertar` ya guarda y
  devuelve `ciudad` en esta tarea (columna en el `INSERT` y en el `RETURNING`, campo en `FilaSocio`);
  `listar` y su test contra la base quedan para T3. El servidor suma `ciudad: texto('ciudad')` en
  `entradaDesdeCuerpo`, que es lo que exige el tipo `EntradaAlta`; sus tests quedan para T4. Los
  datos de prueba tipados (`EntradaAlta` y altas por el repositorio) suman `ciudad`: sin ella,
  `entrada.ciudad.trim()` lanzaba `TypeError` en `alta-socio.test`.
- **Desvíos:** ninguno.

### T3 — Repositorio: insertar y listar llevan la ciudad

**Objetivo:** FilaSocio, Socio y SocioListado suman ciudad (SocioListado = numero, nombre, apellido, documento, ciudad, fechaAlta); insertar guarda y devuelve ciudad y listar la trae, contra Postgres real. repositorio.test prueba 'Córdoba' y null ida y vuelta, y que lo insertado con un pool se lista con otro pool nuevo sobre la misma base. Los datos de prueba de SocioListado en los demás tests (cliente.test incluido) suman ciudad para que tsc siga en verde. tsc y vitest en verde.
**Cubre:** —
**Por qué no cubre criterios:** Persistencia de la ciudad (insertar la guarda, listar la trae, también con un pool nuevo). Habilita R1.2 y R1.5 (cerrados en la tarea del POST del servidor) y R1.6, R2.2 y R2.4 (cerrados en la tarea de la columna Ciudad de la lista, donde recién se muestran).
**Primer test (rojo):** repositorio.test: insertar un socio con ciudad 'Córdoba' y listar devuelve ese socio con ciudad 'Córdoba' (rojo: insertar no la guarda).

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — `Cubre` es `—`; objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 303/303 tests, 13/13 archivos.
- **Rojo:** `insertar` ya guardaba la ciudad desde T2 (ver su Registro), así que el rojo salió de
  `listar`: `AssertionError: expected undefined to be 'Córdoba'` y `expected undefined to be null`; el
  test del pool nuevo, `expected [ { numero: 1, nombre: 'Ana', …(3) } ] to deeply equal [ { …(4) } ]`.
- **Decisiones:** con `ciudad` en `SocioListado`, `aListado` del servidor deja de compilar si no la
  incluye, así que ya la deja salir en esta tarea; los dos tests de `app.test` que comparan la forma
  exacta del listado y del `{ socio }` del `201` suman `ciudad: null`. Los tests propios del `POST` y
  el `GET` con ciudad quedan para T4. Los `SocioListado` de `cliente.test` suman `ciudad: null`: la
  vista todavía no la pinta.
- **Desvíos:** ninguno.

### T4 — Servidor: el POST guarda la ciudad y el GET la devuelve

**Objetivo:** POST /api/socios lee ciudad del cuerpo con texto(): llega al repositorio recortada, o null si está vacía, ausente o no es texto, y el alta con ciudad vacía y el resto válido responde 201. aListado incluye ciudad, y GET /api/socios y el { socio } del 201 la devuelven como string | null, sin email, teléfono, fecha ni motivo de baja. app.test cubre esos casos. tsc y vitest en verde.
**Cubre:** R1.2, R1.3, R1.4, R1.5
**Primer test (rojo):** app.test (servidor): un POST con ciudad '  Rosario  ' y nombre, apellido y documento válidos responde 201 y el repositorio recibe ciudad 'Rosario'.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R1.2, R1.3, R1.4 y R1.5 `cumple`.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 310/310 tests, 13/13 archivos.
- **Rojo:** los siete tests nuevos salieron **verdes de entrada**: el código que prueban ya había
  entrado en T2 (`ciudad: texto('ciudad')`) y en T3 (`aListado` con `ciudad`) porque sin él no
  compilaba (ver sus Registros). El rojo se comprobó rompiendo el código a propósito —sacando esas
  dos líneas— y restaurándolo: los siete fallan, con `expected 500 to be 201` en el `POST` (sin la
  ciudad en la entrada, `validarAlta` lanza) y `expected [] to deeply equal [ [ 'Ana', 'Rosario' ],
  …(1) ]` en el `GET`.
- **Decisiones:** los tests leen la ciudad de la base con un `SELECT` directo además del `201`,
  para que R1.5 quede probado como `NULL` guardado y no solo como respuesta. «Ausente» y «no es
  texto» (`42`) van en el mismo `it.each` que vacía y solo espacios. El `GET` tiene un test propio
  aunque R2.2 es de T6: es la frontera que decide qué sale.
- **Desvíos:** ninguno. Lo que se aparta del ciclo es el orden: el plan por capas puso en T4 un
  comportamiento que los tipos obligaron a escribir en T2 y T3.

### T5 — Cliente: campo Ciudad en el formulario de alta, después de Teléfono

**Objetivo:** index.html tiene `<label>Ciudad <input id="ciudad" name="ciudad" autocomplete="address-level2" /></label>` después del de Teléfono, sin p de error; CAMPOS de app.ts suma ciudad, así lo escrito viaja en el POST, se vacía tras el 201 y se conserva tras un 422 o un fallo como el resto. cliente.test lo verifica. tsc y vitest en verde.
**Cubre:** R1.1
**Primer test (rojo):** cliente.test: hay un campo con la etiqueta «Ciudad» y es el siguiente al de Teléfono en el formulario de alta.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R1.1 `cumple`. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 311/311 tests, 13/13 archivos.
- **Rojo:** el orden del formulario, `expected [ …5 ] to deeply equal [ …6 ]` sin `Ciudad`; el
  `POST`, `expected { nombre: 'Ana', …(4) } to deeply equal { nombre: 'Ana', …(5) }`; y los que
  escriben en el campo, `TypeError: Cannot set properties of null (setting 'value')`.
- **Decisiones:** el campo no lleva `type` (es `text` por defecto) ni `<p id="error-ciudad">`, como
  dice el design; un test lo fija. Los tests que comprueban qué conserva el formulario tras un `422`,
  un `500`, un `400`, un `503`, un `200` o la red caída, y tras una baja, ahora escriben una ciudad y
  esperan encontrarla: así R2.5 y R6.2 de `2026-11-30-alta-y-lista-de-socios` alcanzan a Ciudad
  (requirements, «Cambia criterios»). El de vaciar tras un `201` espera seis campos vacíos.
- **Desvíos:** ninguno.

### T6 — Cliente: columna Ciudad en la lista, entre Documento y Fecha de alta

**Objetivo:** El encabezado es Número · Socio · Documento · Ciudad · Fecha de alta · Acciones y vista.ts pinta cada fila con seis celdas, la ciudad en la cuarta como socio.ciudad ?? '' (tal cual, 'sAn MiGuEl' se ve así; vacía si es null). cliente.test pasa de cinco a seis celdas y de nth-child(5) a nth-child(6). En el mismo cambio se ajusta end2end/2026-11-30-alta-y-lista-de-socios/e1-alta-y-orden.spec.ts (cada fila suma '' en el índice 3 y la fecha pasa al 4), como pide design.md, para que la higiene del paso 8 no salga roja. Con migración, repositorio y servidor ya hechos, esto cierra que los socios previos se ven sin ciudad y que la ciudad guardada se sigue mostrando tras reiniciar. tsc y vitest en verde.
**Cubre:** R2.1, R2.2, R2.3, R2.4, R1.6
**Primer test (rojo):** cliente.test: el encabezado y cada fila de la lista tienen seis celdas, con la ciudad del socio en la cuarta.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R2.1, R2.2, R2.3, R2.4 y R1.6 `cumple`.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 313/313 tests, 13/13 archivos. Aparte, corrí
  `npx playwright test` para confirmar el ajuste del e2e de alta: 9/9.
- **Rojo:** 70 tests de `cliente.test` en rojo: las filas, `expected [ [ '7', 'Pérez, Ana', …(3) ] ]
  to deeply equal [ [ '7', 'Pérez, Ana', …(4) ] ]`; el encabezado, `expected [ Array(5) ] to deeply
  equal [ Array(6) ]`; la celda vacía, `expected [ '07/03/2026', '30/11/2026' ] to deeply equal [
  '', 'Rosario' ]`; y los de baja, porque `td:nth-child(6) button` no existía.
- **Decisiones:** las 14 filas esperadas de `cliente.test` suman `''` en la cuarta celda (sus socios
  no tienen ciudad) y el botón de baja pasa a `nth-child(6)`. En
  `end2end/2026-11-30-alta-y-lista-de-socios/e1-alta-y-orden.spec.ts` cada fila suma `''` en el
  índice 3 y la fecha se lee del 4, con un comentario que cita R2.1 de esta feature; los demás e2e
  comparan filas consigo mismas o buscan texto, y no cambian.
- **Lo que notó dod-checker:** R1.6 queda cubierto por la combinación de tests —el repositorio con
  un pool nuevo (T3) y la vista que pinta la ciudad—, no por un test que reinicie el proceso con una
  ciudad guardada; `main.test` no escribe ciudad. No bajó el veredicto.
- **Desvíos:** ninguno.

### T7 — La búsqueda no mira la ciudad

**Objetivo:** busqueda.ts sin cambios; busqueda.test verifica que un socio con ciudad «Rosario» no coincide con 'rosario', y cliente.test que escribir una ciudad en Buscar deja el mensaje de sin coincidencias. Son tests de no cambio: salen verdes de entrada y su rojo se comprueba rompiéndolos a propósito. tsc y vitest en verde.
**Cubre:** R3.1
**Primer test (rojo):** busqueda.test: filtrarSocios con un socio de ciudad «Rosario» y la búsqueda 'rosario' no lo devuelve como coincidencia.

**Registro** — 2026-12-05

- **Verificación:** `cumple` (dod-checker, 2026-12-05) — R3.1 `cumple`. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 317/317 tests, 13/13 archivos.
- **Rojo:** tests de no cambio, verdes de entrada como prevé el objetivo. El rojo se comprobó
  haciendo que `coincide` mirara también la ciudad y restaurándolo: los cuatro fallan, con `expected
  [ 2 ] to deeply equal []` (`'cordoba'` y `'ana córdoba'`), `expected [ 5, 8 ] to deeply equal [ 8
  ]` (`'rosario'`) y `expected false to be true` en el cliente (`#sin-coincidencias`).
- **Decisiones:** además del caso del plan, uno donde «Rosario» es a la vez el nombre de un socio y
  la ciudad de otro, para que la búsqueda tenga que distinguirlos, y uno con una palabra del nombre
  y otra de la ciudad. `busqueda.ts` no cambia.
- **Desvíos:** ninguno.

## Pendientes

<Sin pendientes por ahora. Toda línea lleva un destinatario entre corchetes al principio: `[T<n>]`, `[paso 7]`, `[paso 8]`, `[decidir ya]` o `[backlog]`.>
