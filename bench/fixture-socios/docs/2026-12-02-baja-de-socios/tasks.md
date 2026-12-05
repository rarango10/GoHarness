# Tasks — Baja de socios

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md)
> Estado: aprobado (2026-12-03) · cerrado (2026-12-03)
> Ids emitidos: hasta T24

## Plan

| # | Tarea | Cubre | Estado |
|---|-------|-------|--------|
| T1 | La migración 0002 agrega la fecha de baja y deja activos a los socios previos | R2.5 | hecho |
| T2 | Texto del cuadro de baja con pedido de motivo | — | hecho |
| T3 | El repositorio da de baja a un socio y conserva sus datos | — | hecho |
| T4 | Una segunda baja, repetida o simultánea, conserva la primera fecha | — | hecho |
| T5 | Caso de uso de la baja con la fecha local del reloj | — | hecho |
| T6 | La API registra la baja en POST /api/socios/<número>/baja | R1.5, R1.6, R4.4, R4.7 | hecho |
| T18 | La migración 0003 agrega el motivo y deja igual a las bajas previas | — | hecho |
| T19 | Recortar y validar el motivo | — | hecho |
| T20 | La API exige el motivo de la baja | — | hecho |
| T21 | La baja guarda el motivo recortado | R1.15 | hecho |
| T22 | Una segunda baja, repetida o simultánea, conserva el motivo | R4.14, R4.15 | hecho |
| T7 | La lista trae solo a los socios activos | R2.1, R2.2, R2.4 | hecho |
| T8 | Reingreso: el documento de un socio de baja se puede anotar de nuevo | R3.1, R3.2, R3.5, R3.6 | hecho |
| T9 | Dos altas simultáneas de un reingreso: se guarda una sola | R3.3, R3.4 | hecho |
| T10 | Dar de baja desde la fila de la lista, con prompt del motivo y recarga | R1.1, R1.4, R1.11, R1.12, R1.13, R1.14, R2.3, R4.10 | hecho |
| T11 | Tras la baja el foco va al título y el formulario queda intacto | R1.8, R1.9, R1.10 | hecho |
| T12 | Aviso de baja fallida, con la lista sin cambios | R4.1, R4.2, R4.3, R4.6 | hecho |
| T13 | El aviso de baja fallida se quita al reintentar | R4.8, R4.9 | hecho |
| T23 | Motivo vacío: no se da de baja y se avisa arriba de la lista | R4.11, R4.12, R4.13 | hecho |
| T24 | El aviso de motivo vacío se quita al aceptar una baja con motivo o al guardar | R4.16, R4.17 | hecho |
| T14 | Aviso de lista desactualizada tras un alta | R5.1, R5.3 | hecho |
| T15 | Aviso de lista desactualizada tras una baja, con la lista como estaba | R5.2, R5.4, R5.9 | hecho |
| T16 | La falla de una recarga vieja no muestra el aviso | R5.5 | hecho |
| T17 | El aviso de lista desactualizada se va solo con una recarga exitosa | R5.6, R5.10 | hecho |

**Criterios sin tarea asignada:**

- R1.2 — Obsoleto: lo reemplaza R1.12 (enmienda 2026-12-02).
- R1.3 — Obsoleto: lo reemplaza R1.13 (enmienda 2026-12-02).
- R1.7 — Obsoleto: lo reemplaza R1.11 (enmienda 2026-12-02).
- R4.5 — Obsoleto: lo reemplaza R4.10 (enmienda 2026-12-02).
- R5.7 — Obsoleto: lo reemplaza R5.10 (enmienda 2026-12-02).
- R5.8 — Obsoleto: lo reemplaza R5.10 (enmienda 2026-12-02).

## Bitácora

### T1 — La migración 0002 agrega la fecha de baja y deja activos a los socios previos

**Objetivo:** Existe `migraciones/0002_baja_de_socios.sql` como la define design.md: columna `fecha_baja` nullable e índice único parcial `socios_documento_key` solo de activos, con ese mismo nombre. Los socios cargados antes quedan con `fecha_baja` NULL, siguen en `listar` y su documento sigue sin poder repetirse. `0001` no se edita. La lista de migraciones registradas que espera `migrar.test` suma `0002`.
**Cubre:** R2.5
**Primer test (rojo):** `migrar.test`: sobre una base vacía, con una carpeta temporal que tiene solo `0001`, se cargan dos socios; al aplicar después la carpeta real, los dos tienen `fecha_baja` NULL y `listar` los trae.

**Registro** — 2026-12-02

- **Verificación:** `cumple` (dod-checker) — R2.5 cumple. `npx tsc --noEmit` sin errores;
  `npx vitest run`: 118/118 tests, 10/10 archivos.
- **Rojo:** en `migrar.test`, R2.5 falló con `AssertionError: expected [ …(2) ] to deeply equal
  [ …(2) ]` porque a cada fila le faltaba `"fecha_baja": null`. El de unicidad, con
  `column "fecha_baja" of relation "socios" does not exist`.
- **Decisiones:** se sumó un test de que la unicidad abarca solo a los activos y de que el error
  conserva el nombre `socios_documento_key`. Corre en la base copiada de la plantilla para no
  depender de lo que deja el test de R2.5.
- **Desvíos:** ninguno.

### T2 — Texto del cuadro de baja con pedido de motivo

**Objetivo:** `textoConfirmacion` en `src/dominio/baja.ts` devuelve el texto exacto de R1.12, «¿Dar de baja a Apellido, Nombre (socio N)? Escribí el motivo.», a partir de número, nombre y apellido, sin leer DOM ni base.
**Cubre:** —
**Por qué no cubre criterios:** Habilita R1.12: escribe la función pura del texto, pero el criterio pide el cuadro de diálogo. Se cierra en T10.
**Nota:** Reabierta por la enmienda del motivo: el `cumple` registrado se apoyaba en el texto de R1.2, hoy obsoleto. La reapertura vale con la aprobación de este plan.
**Primer test (rojo):** `baja.test`: con número 12, nombre «Ana» y apellido «Pérez» da «¿Dar de baja a Pérez, Ana (socio 12)? Escribí el motivo.».

**Registro** — 2026-12-03 (primera ronda: 2026-12-02)

- **Verificación:** `cumple` (dod-checker, 2026-12-03) — sin criterios (Cubre: —), objetivo cumplido
  con el texto de R1.12. `npx tsc --noEmit` sin errores; `npx vitest run`: 141/141 tests, 12/12
  archivos.
- **Rojo (2026-12-03):** con el código de la primera ronda: `Expected: "¿Dar de baja a Pérez, Ana
  (socio 12)? Escribí el motivo."` / `Received: "¿Dar de baja a Pérez, Ana (socio 12)?"`.
- **Verificación previa (superada):** enmienda R1.2 → R1.12 (2026-12-02): el texto del cuadro cambió.
  Reabierta el 2026-12-03 con el sí de la persona. Era: `cumple` (dod-checker) — sin criterios (Cubre: —), objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 119/119 tests, 11/11 archivos.
- **Rojo (primera ronda):** con una versión provisional que devolvía `''`: `AssertionError: expected '' to be
  '¿Dar de baja a Pérez, Ana (socio 12)?'`.
- **Desvíos:** ninguno.

### T3 — El repositorio da de baja a un socio y conserva sus datos

**Objetivo:** `Repositorio.darDeBaja(numero, fechaBaja)` fija la fecha solo en la fila de ese número, deja iguales las demás columnas y filas y devuelve `true`; con un número inexistente devuelve `false` y no cambia ninguna fila. Los repositorios falsos de los tests siguen tipando.
**Cubre:** —
**Por qué no cubre criterios:** Habilita R1.3, R1.5, R1.6 y R4.3: es la operación de base, todavía sin nada que la invoque. R1.5 y R1.6 se cierran en la tarea de la ruta de baja; R1.3, en la del botón; R4.3, en la del aviso de baja fallida.
**Primer test (rojo):** `repositorio.test`: con dos socios, `darDeBaja` del primero con '2026-12-02' da `true`; leyendo las filas, la primera tiene esa `fecha_baja` y todo lo demás igual, y la segunda no cambió. Después, el número inexistente da `false` sin cambios.

**Registro** — 2026-12-02

- **Verificación:** `cumple` (dod-checker) — sin criterios (Cubre: —), objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 121/121 tests, 11/11 archivos.
- **Rojo:** con una versión provisional que devolvía `true` sin tocar la base: `- "fecha_baja":
  "2026-12-02"` / `+ "fecha_baja": null`, y con el número inexistente `AssertionError: expected true
  to be false`.
- **Decisiones:** el `UPDATE` pone la fecha sin `COALESCE`, que es el objetivo de T4. Los cinco
  repositorios falsos de `alta-socio.test` suman `darDeBaja`; sin eso, `tsc` daba TS2741.
- **Desvíos:** ninguno. El `COALESCE` de design.md llega en T4.

### T4 — Una segunda baja, repetida o simultánea, conserva la primera fecha

**Objetivo:** `darDeBaja` de un socio ya de baja devuelve `true` y conserva la fecha. Si otra transacción retiene la fila con la primera fecha, la segunda baja espera y la conserva.
**Cubre:** —
**Por qué no cubre criterios:** Habilita R4.4 y R4.7 en el repositorio (COALESCE en un solo UPDATE). Se cierran en la tarea de la ruta de baja, donde la baja se puede pedir al sistema.
**Primer test (rojo):** `repositorio.test`: `darDeBaja` con '2026-12-02' y luego con '2026-12-03' da `true` las dos veces y la fila queda con '2026-12-02'. Después, el caso simultáneo: con dos pools, una transacción abierta fija la primera fecha, se lanza la segunda baja, se confirma la primera y queda la primera fecha.

**Registro** — 2026-12-02

- **Verificación:** `cumple` (dod-checker) — sin criterios (Cubre: —), objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 123/123 tests, 11/11 archivos.
- **Rojo:** con el `UPDATE` de T3, los dos tests fallaron con `AssertionError: expected [ { numero: 1,
  nombre: 'Ana', …(6) } ] to match object [ { fecha_baja: '2026-12-02' } ]`.
- **Comprobación:** una versión que lee y después escribe pasa el test de la repetida y falla el
  simultáneo: el test detecta la carrera.
- **Decisiones:** el test simultáneo espera en `pg_stat_activity` a que la segunda baja esté frenada
  por el bloqueo, en lugar de dormir un rato fijo.
- **Desvíos:** ninguno.

### T5 — Caso de uso de la baja con la fecha local del reloj

**Objetivo:** `darDeBaja` en `src/aplicacion/baja-socio.ts` usa `fechaLocal(reloj())`; devuelve `hecha` (también si ya estaba de baja) o `inexistente`, y propaga las fallas del repositorio.
**Cubre:** —
**Por qué no cubre criterios:** Habilita R1.3, R1.5, R4.3 y R4.4: calcula la fecha y traduce el resultado, pero nada en la app lo llama todavía. R1.5 y R4.4 se cierran en la tarea de la ruta de baja; R1.3, en la del botón; R4.3, en la del aviso de baja fallida.
**Primer test (rojo):** `baja-socio.test` contra la base real: con `TZ` fija y el reloj inyectado a las 23:30 locales (ya el día siguiente en UTC), devuelve `hecha` y la fila queda con el día local. Después: repetida, inexistente y falla propagada.

**Registro** — 2026-12-02

- **Verificación:** `cumple` (dod-checker) — sin criterios (Cubre: —), objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 127/127 tests, 12/12 archivos.
- **Rojo:** con una versión provisional que tomaba el día en UTC y devolvía siempre `hecha`:
  `AssertionError: expected [ '2026-12-03' ] to deeply equal [ '2026-12-02' ]` y `expected 'hecha' to
  be 'inexistente'`. Los casos de la repetida y de la falla propagada nacieron en verde.
- **Decisiones:** el test de la fecha lleva una guarda (`getHours()` es 23), porque en una máquina
  UTC−5 pasaría aunque `TZ` no se aplicara. También pasa con `TZ=Asia/Tokyo` en el entorno.
- **Desvíos:** ninguno.

### T6 — La API registra la baja en POST /api/socios/<número>/baja

**Objetivo:** La ruta, con el reloj que ya recibe `crearManejador`, responde `204` si la baja se hizo o ya estaba, `404` si el número no existe o no son solo dígitos, o con otro método, y `500 { error: 'falla' }` ante otra falla, incluido un número que no entra en `integer`. Pedida por HTTP, la baja deja la fecha local, los demás datos sin cambios y, si se repite o llegan dos a la vez, la primera fecha.
**Cubre:** R1.5, R1.6, R4.4, R4.7
**Primer test (rojo):** `app.test`: con un socio guardado y el reloj fijo, el POST de su baja responde `204` y la fila queda con el día local y los demás datos iguales; repetido con el reloj un día después, `204` y la misma fecha. Después, los casos `404` y `500`.

**Registro** — 2026-12-02

- **Verificación:** `cumple` (dod-checker) — R1.5, R1.6, R4.4 y R4.7 cumplen. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 141/141 tests, 12/12 archivos.
- **Rojo:** sin la ruta, `AssertionError: expected 404 to be 204` (baja y día local), `expected []
  to have a length of 1 but got +0` (R4.7: nada esperaba el bloqueo) y `expected 404 to be 500` (los
  dos casos de falla). Los que esperan `404` nacieron en verde: la ruta no existía.
- **Decisiones:** el reloj del servidor de test lee una variable que `beforeEach` restaura, para
  pedir dos bajas en días distintos a la misma app.
- **Desvíos:** ninguno.

### T18 — La migración 0003 agrega el motivo y deja igual a las bajas previas

**Objetivo:** Existe `migraciones/0003_motivo_de_baja.sql` como la define design.md: `motivo_baja text` con sus dos CHECK. Una baja anterior queda con su fecha y sin motivo. `0001` y `0002` no se editan. En `migrar.test`, la lista de migraciones registradas suma `0003` y el test de R2.5 espera también `motivo_baja` NULL.
**Cubre:** —
**Por qué no cubre criterios:** Habilita R1.14 y R4.14: es la columna, todavía sin nada que la escriba. R1.14 se cierra en T10 y R4.14 en T22.
**Primer test (rojo):** `migrar.test`: con una carpeta temporal que tiene `0001` y `0002` y un socio de baja, aplicar después la carpeta real deja la fila igual y con `motivo_baja` NULL.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — sin criterios (Cubre: —), objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 144/144 tests, 12/12 archivos.
- **Rojo:** sin `0003`, la baja previa y R2.5 dieron `AssertionError: expected [ …(2) ] to deeply
  equal [ …(2) ]` (falta `motivo_baja: null`); los `CHECK`, `expected error: column "motivo_baja" of
  relation "… to match object { code: '23514' }`; y la lista de migraciones, dos en lugar de tres.
- **Decisiones:** se sumó un test por cada `CHECK`. La carpeta temporal con las primeras migraciones
  pasa a una función que usan los dos tests de datos previos. Los tests sobre la plantilla arrancan
  de un `TRUNCATE`.
- **Desvíos:** ninguno.

### T19 — Recortar y validar el motivo

**Objetivo:** `validarMotivo` en `src/dominio/baja.ts`, pura, recorta los bordes y devuelve `{ ok: true, motivo }`, o `{ ok: false }` si queda vacío. `MOTIVO_OBLIGATORIO` tiene el texto exacto de R4.12.
**Cubre:** —
**Por qué no cubre criterios:** Habilita R1.15, R4.11 y R4.12: es la regla, todavía sin nada que la use. R1.15 se cierra en T21; R4.11 y R4.12, en T23.
**Primer test (rojo):** `baja.test`: `'  Se mudó  '` da `'Se mudó'`; `''` y `'   '` dan `{ ok: false }`.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — sin criterios (Cubre: —), objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 149/149 tests, 12/12 archivos.
- **Rojo:** con una versión provisional que no recortaba ni validaba: `- "motivo": "Se mudó  a otra
  ciudad"` / `+ "motivo": "  Se mudó  a otra ciudad "`, y `expected { ok: true, motivo: '   ' } to
  deeply equal { ok: false }`.
- **Decisiones:** el primer test usa `'  Se mudó  a otra ciudad '` en lugar de `'  Se mudó  '`, para
  probar también que los espacios de adentro se conservan. Un tab o un salto de línea solos cuentan
  como vacío (`trim`).
- **Desvíos:** ninguno.

### T20 — La API exige el motivo de la baja

**Objetivo:** La ruta de baja lee el cuerpo JSON `{ motivo }`: `400` si no es JSON; `422 { errores: { motivo } }` si el motivo está vacío, falta o no es texto, sin tocar la base en ninguno de los dos casos. El caso de uso recibe el motivo, lo valida con `validarMotivo` y devuelve `sin-motivo` si está vacío. La firma del repositorio todavía no cambia. Las bajas de `baja-socio.test` y `app.test` pasan a mandar motivo, y lo que verificaban sigue igual.
**Cubre:** —
**Por qué no cubre criterios:** Habilita R1.13 y R4.11: el servidor rechaza la baja sin motivo, pero los criterios hablan de aceptar el cuadro. Se cierran en T10 y T23.
**Primer test (rojo):** `app.test`: el POST de la baja con motivo de solo espacios responde `422` y el socio sigue activo. Después: ausente y no texto, `422`; cuerpo no JSON, `400`; con motivo, `204`; y en `baja-socio.test` vacío da `sin-motivo` sin cambiar la fila.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — sin criterios (Cubre: —), objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 159/159 tests, 12/12 archivos.
- **Rojo:** en `app.test`, `AssertionError: expected 204 to be 422` (seis formas de motivo vacío) y
  `expected 204 to be 400` (dos cuerpos que no son JSON). En `baja-socio.test`, los seis tests fallaron
  por la firma nueva (`TypeError: Cannot read properties of undefined (reading 'darDeBaja')`).
- **Decisiones:** la lectura de un campo del cuerpo sale de `entradaDesdeCuerpo` a `textoDelCuerpo`, que
  comparten el alta y la baja. El cuerpo se valida antes que la existencia del socio: con un cuerpo no
  JSON o un motivo vacío y un número inexistente responde `400` o `422`, no `404`.
- **Desvíos:** ninguno.

### T21 — La baja guarda el motivo recortado

**Objetivo:** `Repositorio.darDeBaja` pasa a recibir `{ fecha, motivo }` y guarda el motivo en la fila de ese número, sin tocar lo demás; el caso de uso le pasa el motivo recortado. Pedida por HTTP, la baja guarda el motivo sin espacios en los bordes. Los tests de `repositorio.test` y los repositorios falsos de `alta-socio.test` y los demás toman la firma nueva en el mismo cambio. Que una segunda baja conserve el motivo es de T22.
**Cubre:** R1.15
**Por qué no cubre criterios:** También habilita R1.14, que habla de lo que escribe el usuario y se cierra en T10.
**Primer test (rojo):** `repositorio.test`: `darDeBaja` con `{ fecha: '2026-12-02', motivo: 'Se mudó' }` deja la fila con esa fecha y ese motivo y los demás datos iguales. Después, en `baja-socio.test` y `app.test`, `'  Se mudó  '` queda guardado como `'Se mudó'`.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R1.15 cumple, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 161/161 tests, 12/12 archivos.
- **Rojo:** con la firma nueva y sin escribir el motivo, cuatro tests fallaron; en `baja-socio.test`,
  `AssertionError: expected [ { motivo_baja: null } ] to deeply equal [ { motivo_baja: 'Se mudó' } ]`,
  y en `app.test` (R1.15), `- "motivo_baja": "Se mudó  lejos"` / `+ "motivo_baja": null`.
- **Decisiones:** el recorte lo hace solo `validarMotivo`; el caso de uso guarda el texto que esa
  función devuelve. Con el motivo original en su lugar (mutación), fallan dos tests. Hasta T22, una
  segunda baja pisa el motivo.

### T22 — Una segunda baja, repetida o simultánea, conserva el motivo

**Objetivo:** El UPDATE fija el motivo solo si el socio sigue activo (`CASE` sobre `fecha_baja`, como en design.md), en una sola sentencia. Repetida, también por HTTP, la baja conserva el primer motivo; una baja con fecha y sin motivo sigue sin motivo; y la segunda de dos simultáneas conserva la fecha y el motivo de la primera.
**Cubre:** R4.14, R4.15
**Primer test (rojo):** `repositorio.test`: una segunda baja con otro motivo da `true` y la fila conserva el primero. Después: una fila con fecha y sin motivo sigue sin motivo; el caso simultáneo con una transacción que retiene la fila; y en `app.test`, repetida con otro motivo y simultánea, `204` y el primer motivo.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R4.14 y R4.15 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 164/164 tests, 12/12 archivos.
- **Rojo:** con el UPDATE de T21 fallaron seis tests. Repetida y simultánea:
  `- "motivo_baja": "Se mudó"` / `+ "motivo_baja": "No pagó"`; con fecha y sin motivo:
  `- "motivo_baja": null` / `+ "motivo_baja": "Se mudó"`.
- **Decisiones:** ninguna fuera del design. Mutaciones: con `COALESCE(motivo_baja, $3)` fallan los dos
  tests de fecha sin motivo; leyendo la fila antes del UPDATE, los dos de bajas simultáneas.

### T7 — La lista trae solo a los socios activos

**Objetivo:** `listar` filtra por `fecha_baja IS NULL`: `GET /api/socios`, que alimenta la pantalla, trae a todos los activos y a ninguno de baja, también con otro pool sobre la misma base.
**Cubre:** R2.1, R2.2, R2.4
**Primer test (rojo):** `repositorio.test`: con tres socios y uno dado de baja, `listar` trae exactamente a los otros dos. Después: con otro pool sigue igual, y en `app.test` tras el `204` de la baja el socio no está en `GET /api/socios`.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R2.1, R2.2 y R2.4 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 166/166 tests, 12/12 archivos.
- **Rojo:** en `repositorio.test` y en `app.test`,
  `AssertionError: expected [ '111', '222', '333' ] to deeply equal [ '111', '333' ]`.
- **Decisiones:** el reinicio de R2.4 se prueba con otro servidor y otro pool sobre la misma base, no
  reiniciando el proceso.

### T8 — Reingreso: el documento de un socio de baja se puede anotar de nuevo

**Objetivo:** `existeDocumento` mira solo a los activos. El alta con el documento de un socio de baja crea otro con número mayor que todos y deja igual la fila vieja. Con el documento de un activo, normalizado, se sigue rechazando aunque haya además uno de baja, y el cliente muestra el mensaje exacto debajo de Documento.
**Cubre:** R3.1, R3.2, R3.5, R3.6
**Primer test (rojo):** `alta-socio.test`: con un socio dado de baja, `darDeAlta` con su documento da `creado`. Después: número mayor y fila vieja intacta (`repositorio.test`); con uno activo y otro de baja, el documento con puntos da `documentoDuplicado`; y en `cliente.test` un `422` pinta «Ya hay un socio con ese documento.» debajo de Documento.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R3.1, R3.2, R3.5 y R3.6 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 171/171 tests, 12/12 archivos.
- **Rojo:** en `alta-socio.test`, `- "tipo": "creado"` / `+ "tipo": "invalido"`; en `repositorio.test`
  (`existeDocumento`), `AssertionError: expected true to be false`.
- **Nacidos en verde:** el test de `insertar` de `repositorio.test`, porque el índice parcial es de T1.
  Falla si `insertar` borra la fila vieja o reusa números (mutaciones).
- **Decisiones:** no se agregó test en `cliente.test`: el `422` con «Ya hay un socio con ese documento.»
  debajo de Documento ya lo prueban los de «errores por campo» de la feature anterior. Con
  `existeDocumento` siempre falso (mutación) lo detectan sus tests directos y el de R3.2 con otro campo
  en error; con los demás campos bien, el índice da la misma respuesta.

### T9 — Dos altas simultáneas de un reingreso: se guarda una sola

**Objetivo:** Con un socio de baja y ningún activo con ese documento, de dos altas a la vez por pools distintos se guarda una; la otra recibe `documentoDuplicado`, que la pantalla muestra debajo de Documento. Puede nacer en verde por el índice parcial: comprobar que el test es capaz de fallar (por ejemplo, quitando el índice en la base del test) antes de darlo por bueno.
**Cubre:** R3.3, R3.4
**Primer test (rojo):** `repositorio.test`: con una fila de baja con ese documento, dos `insertar` simultáneos por dos pools: uno entra y el otro lanza `DocumentoDuplicado`, con un solo activo guardado. Después, en `alta-socio.test`, uno `creado` y el otro `invalido` con `documentoDuplicado`.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker, sobre el commit 9d6c4f0) — R3.3 y R3.4 cumplen, objetivo
  cumplido. `npx tsc --noEmit` sin errores; `npx vitest run`: 175/175 tests, 12/12 archivos.
- **Verificación previa (superada):** `cumple-parcial` (dod-checker, segunda ronda) — R3.3 cumple; R3.4 sin evidencia,
  objetivo no cumplido. `npx tsc --noEmit` sin errores; `npx vitest run`: 175/175 tests, 12/12 archivos.
- **Faltaba (segunda ronda):** el motivo del veredicto es que los tests nuevos de R3.4 estaban sin commitear. Anotó además
  que el de pantalla usa un `fetch` falso, y que R3.4 pasaría a cumplir una vez commiteados. El ciclo
  verifica antes del commit; se verificó de nuevo sobre el commit, sin cambiar nada.
- **Segunda ronda:** un test en `app.test` (dos altas a la vez por HTTP: `201` y `422` con el mensaje) y
  otro en `cliente.test` (el `422` se ve debajo de Documento). Nacieron en verde; pueden fallar: sin
  traducir el error, `expected [ 201, 500 ] to deeply equal [ 201, 422 ]`; sin el índice, `[ 201, 201 ]`;
  sin pintar, `expected '' to be 'Ya hay un socio con ese documento.'`.
- **Verificación previa (superada):** `cumple-parcial` (dod-checker) — R3.3 cumple; R3.4 sin evidencia, objetivo no cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 173/173 tests, 12/12 archivos.
- **Faltaba (primera ronda):** R3.4 pide mostrar el mensaje y se prueba hasta el caso de uso (`documentoDuplicado`). El
  `422` en pantalla lo prueban los tests de «errores por campo» de la feature anterior, sin el
  escenario del reingreso.
- **Rojo:** ninguno: nacieron en verde por el índice parcial de T1, como avisaba el Objetivo. Pueden
  fallar: sin el índice, `expected [ 'creado', 'creado' ] to deeply equal [ 'creado', 'invalido' ]`; con
  un único total, `expected [ 'invalido', 'invalido' ] to deeply equal [ 'creado', 'invalido' ]`; sin
  traducir `DocumentoDuplicado`, el error se propaga.
- **Decisiones:** los dos tests simultáneos que ya existían se parametrizan con y sin un socio de baja.
  No hubo que cambiar código.

### T10 — Dar de baja desde la fila de la lista, con prompt del motivo y recarga

**Objetivo:** La tabla suma la columna «Acciones» y cada fila una quinta celda con el botón «Dar de baja». Al apretarlo se llama a `prompt` con el texto del socio de esa fila y valor inicial vacío. Si se cancela (`null`) no se pide nada. Si se acepta con motivo no vacío se hace el POST de la baja de esa fila con `{ motivo }` y, con `204`, se recarga la lista sin recargar la página. Si no quedan activos se ve «Todavía no hay socios anotados.». Otra respuesta o un rechazo van por ahora a la consola, sin recargar. El motivo vacío es de T23; hasta entonces lo rechaza el servidor. Los tests de cuatro celdas pasan a cinco. El spec e2e de la feature anterior no se toca acá: lo ajusta el paso 7.
**Cubre:** R1.1, R1.4, R1.11, R1.12, R1.13, R1.14, R2.3, R4.10
**Primer test (rojo):** `cliente.test`: con dos socios, cada fila tiene su botón; al apretar el de la segunda con `prompt` devolviendo un motivo, `prompt` recibe el texto de ese socio y `''`, el POST es el de ese socio con ese motivo y, tras `204`, su fila desaparece. Después: cancelar (`null`) no hace POST y la lista sigue igual; la baja del único activo deja «Todavía no hay socios anotados.»; y un `204` de un socio que ya estaba de baja también lo saca.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R1.1, R1.4, R1.11, R1.12, R1.13, R1.14, R2.3 y R4.10
  cumplen, objetivo cumplido. `npx tsc --noEmit` sin errores; `npx vitest run`: 186/186 tests, 12/12
  archivos.
- **Rojo:** fallaron 24 tests de `cliente.test`: los de baja con
  `TypeError: Cannot read properties of null (reading 'click')`, el del encabezado con
  `expected [ Array(4) ] to deeply equal [ Array(5) ]` y los que comparan filas, por la quinta celda.
- **Decisiones:** hasta T23 el motivo se manda tal como se escribió. El botón se llama «Dar de baja» en
  todas las filas, sin el nombre del socio, como pide R1.1. Cinco mutaciones (ignorar Cancelar, socio
  equivocado, no recargar, botón de envío, aceptar un `200`) hacen fallar algún test.
- **Aviso:** el e2e E1 de la feature anterior espera cuatro celdas y queda en rojo hasta el paso 7.

### T11 — Tras la baja el foco va al título y el formulario queda intacto

**Objetivo:** Con `204` el foco queda en `#titulo-socios` (`tabindex="-1"`), y lo escrito en el formulario y sus mensajes de error siguen como estaban.
**Cubre:** R1.8, R1.9, R1.10
**Primer test (rojo):** `cliente.test`: tras un `204`, `document.activeElement` es el título «Socios». Después: con campos escritos y errores de un `422` a la vista, la baja los conserva.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R1.8, R1.9 y R1.10 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 193/193 tests, 12/12 archivos.
- **Rojo:** en R1.10, con la recarga que sale bien, `AssertionError: expected <body><h1></h1>…` (el foco
  se iba con el botón); con la que falla, `expected <button type="button"></button> to be null`.
- **Nacidos en verde:** los de R1.8 y R1.9, porque la baja no tocaba el formulario. Fallan si la baja
  limpia los avisos o vacía el formulario (mutaciones).
- **Decisiones:** se entiende que los mensajes de R1.9 incluyen la falla general, como dice el flujo del
  design. El foco se mueve antes de recargar, así que queda en el título aunque la recarga falle.

### T12 — Aviso de baja fallida, con la lista sin cambios

**Objetivo:** Si la baja responde algo distinto de `204` o `fetch` se rechaza, `#falla-baja` (entre el título y la tabla o el mensaje de lista vacía, `role="alert"`) muestra el texto exacto y la lista no se recarga ni cambia. Vale para el `404` del número inexistente. Un socio ya de baja (`204`) no muestra el aviso.
**Cubre:** R4.1, R4.2, R4.3, R4.6
**Primer test (rojo):** `cliente.test`: con un `500` en la baja se ve «No se pudo dar de baja, probá de nuevo.» entre el título y la tabla, las filas siguen iguales y no hay otro GET. Después: lo mismo con `404` y con red caída; y con `204` no se ve.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R4.1, R4.2, R4.3 y R4.6 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 198/198 tests, 12/12 archivos.
- **Rojo:** ocho tests de `cliente.test`, porque `#falla-baja` no existía:
  `TypeError: Cannot read properties of null (reading 'closest')`. La lista sin cambios y sin otro GET ya
  se cumplía desde T10; la protege una mutación que recarga tras la falla.
- **Decisiones:** cualquier respuesta que no sea `204` es una baja fallida, también `422` y `200`.
  Tratar el `404` como hecha, o mostrar el aviso si falla la recarga, hace fallar un test (mutaciones).
  `#falla-baja` toma el estilo de `#falla-general`.

### T13 — El aviso de baja fallida se quita al reintentar

**Objetivo:** Aceptar la confirmación de una baja, o apretar Guardar, oculta `#falla-baja` antes de que responda el pedido nuevo.
**Cubre:** R4.8, R4.9
**Primer test (rojo):** `cliente.test`: con el aviso a la vista, al aceptar otra baja con su POST pendiente el aviso ya no se ve. Después, lo mismo al apretar Guardar con el POST del alta pendiente.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R4.8 y R4.9 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 201/201 tests, 12/12 archivos.
- **Rojo:** en los tests de R4.8 y R4.9, con el pedido nuevo pendiente,
  `AssertionError: expected true to be false` (el aviso seguía a la vista).
- **Decisiones:** cancelar el cuadro deja el aviso, porque no hubo un intento nuevo. Ocultar antes de
  mirar si se canceló, no ocultar al aceptar o no ocultar al guardar hacen fallar un test (mutaciones).

### T23 — Motivo vacío: no se da de baja y se avisa arriba de la lista

**Objetivo:** Tras aceptar el `prompt`, el cliente pasa lo escrito por `validarMotivo`. Vacío o solo espacios: no hay POST, `#falta-motivo` (entre el título y la tabla o el mensaje de lista vacía, `role="alert"`) muestra `MOTIVO_OBLIGATORIO` y la lista no cambia. Con motivo, el POST lo manda recortado. Aceptar con motivo vacío sigue quitando el aviso de baja fallida (R4.8).
**Cubre:** R4.11, R4.12, R4.13
**Primer test (rojo):** `cliente.test`: con `prompt` devolviendo `''` y luego `'   '`, no hay POST, se ve «Escribí el motivo de la baja.» entre el título y la tabla y las filas siguen iguales. Después: con el aviso de baja fallida a la vista, un motivo vacío lo quita.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R4.11, R4.12 y R4.13 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 209/209 tests, 12/12 archivos.
- **Rojo:** ocho tests de `cliente.test`; con el motivo vacío,
  `AssertionError: expected "vi.fn()" to be called 1 times, but got 2 times` (se hacía el POST), y con
  motivo, `expected { motivo: '  Se mudó  lejos ' } to deeply equal { motivo: 'Se mudó  lejos' }`.
- **Decisiones:** el foco queda en el botón, porque la lista no se repinta. Mandar sin recortar, avisar
  pero pedir igual, no quitar la baja fallida o avisar al cancelar hacen fallar un test (mutaciones).
  El aviso de motivo vacío todavía no se quita: es de T24.

### T24 — El aviso de motivo vacío se quita al aceptar una baja con motivo o al guardar

**Objetivo:** Aceptar una baja con motivo no vacío, o apretar Guardar, oculta `#falta-motivo` antes de que responda el pedido nuevo. Aceptar otra vez con motivo vacío lo deja.
**Cubre:** R4.16, R4.17
**Primer test (rojo):** `cliente.test`: con el aviso a la vista, al aceptar una baja con motivo y su POST pendiente el aviso ya no se ve. Después, lo mismo al apretar Guardar con el POST del alta pendiente; y una baja con motivo vacío lo deja.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R4.16 y R4.17 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 213/213 tests, 12/12 archivos.
- **Rojo:** en los tests de R4.16 y R4.17, con el pedido nuevo pendiente,
  `AssertionError: expected true to be false` (el aviso seguía a la vista).
- **Decisiones:** cancelar el cuadro deja el aviso, igual que con la baja fallida. No ocultar al aceptar,
  no ocultar al guardar, ocultar al cancelar o al repetir el motivo vacío hacen fallar un test
  (mutaciones).

### T14 — Aviso de lista desactualizada tras un alta

**Objetivo:** Si se guardó un alta y falla la recarga, `#lista-desactualizada` (entre el título y la tabla) muestra el texto exacto, sin la falla de guardado; el error va a la consola. La carga al abrir no usa el aviso. El test existente de P1 pasa a esperarlo.
**Cubre:** R5.1, R5.3
**Primer test (rojo):** `cliente.test`: alta con `201` y recarga con `500`: se ve «La lista puede estar desactualizada, recargá la página.» y no «No se pudo guardar, probá de nuevo.». Después, lo mismo con red caída.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R5.1 y R5.3 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 215/215 tests, 12/12 archivos.
- **Rojo:** siete tests de `cliente.test`, porque `#lista-desactualizada` no existía:
  `TypeError: Cannot read properties of null (reading 'closest')`.
- **Decisiones:** un `200` cuyo cuerpo no es JSON también es una recarga fallida y tiene su caso. El
  aviso lo muestra `guardar`, no `cargarLista`, que también usa la carga al abrir. Mostrar además la
  falla de guardado, o avisar al abrir, hacen fallar un test (mutaciones).

### T15 — Aviso de lista desactualizada tras una baja, con la lista como estaba

**Objetivo:** La baja usa la misma recarga que el alta: si falla, se ve el aviso de lista desactualizada, no el de baja fallida, y la tabla no cambia.
**Cubre:** R5.2, R5.4, R5.9
**Primer test (rojo):** `cliente.test`: baja con `204` y recarga con `500`: se ve el aviso de lista desactualizada, no el de baja fallida, y la fila del socio sigue. Después, lo mismo con red caída.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R5.2, R5.4 y R5.9 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 217/217 tests, 12/12 archivos.
- **Rojo:** los tres casos nuevos (500, red caída y un `200` que no es JSON),
  `AssertionError: expected false to be true` (el aviso no se veía). R5.4 y R5.9 ya se cumplían; los
  protegen mutaciones que muestran la baja fallida, vacían la lista o sacan la fila antes de recargar.
- **Decisiones:** `recargarLista` reúne la recarga de `guardar` y de `pedirBaja`; la carga al abrir sigue
  aparte. El test de T10 sobre la recarga fallida de una baja pasa a ser este.

### T16 — La falla de una recarga vieja no muestra el aviso

**Objetivo:** Si falla una recarga cuando ya se pidió otra más nueva, el error va solo a la consola.
**Cubre:** R5.5
**Primer test (rojo):** `cliente.test`: dos altas seguidas con sus recargas pendientes; la segunda sale bien y después la primera falla: el aviso no se ve. También si la primera falla con la segunda todavía pendiente.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R5.5 cumple, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 227/227 tests, 12/12 archivos.
- **Rojo:** siete casos de R5.5 (la vieja falla después de que la nueva salió bien, con la nueva
  pendiente, y la de una baja con un alta más nueva), `AssertionError: expected true to be false`.
- **Decisiones:** `cargarLista` recibe el número de pedido, que toma quien la llama, y el éxito y la
  falla comparan el mismo. Si falla la más nueva con la vieja pendiente, el aviso se ve: lo fija un test
  aparte. Invertir la comparación o no registrar la falla vieja hacen fallar tests (mutaciones).

### T17 — El aviso de lista desactualizada se va solo con una recarga exitosa

**Objetivo:** Una recarga exitosa que es la más nueva oculta `#lista-desactualizada`; una vieja no. Un alta o una baja nuevas que no llegan a una recarga exitosa lo mantienen, aun conviviendo con el aviso de baja fallida.
**Cubre:** R5.6, R5.10
**Primer test (rojo):** `cliente.test`: con el aviso a la vista, un alta con `201` y recarga exitosa lo quita. Después: una recarga exitosa vieja no lo quita; y un alta con `422` y una baja aceptada con `500` tampoco.

**Registro** — 2026-12-03

- **Verificación:** `cumple` (dod-checker) — R5.6 y R5.10 cumplen, objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 237/237 tests, 12/12 archivos.
- **Rojo:** los dos tests de R5.6 con recarga exitosa (tras un alta y tras una baja),
  `AssertionError: expected true to be false` (el aviso seguía a la vista).
- **Nacidos en verde:** los de R5.10 y el de la recarga vieja, porque nada quitaba el aviso. Fallan si lo
  quita una recarga vieja, Guardar, aceptar una baja o el solo pedir la recarga (mutaciones).
- **Decisiones:** el aviso se oculta en `cargarLista`, junto con el pintado y con la misma condición.

## Pendientes

- `[decidir ya]` T2 (texto de la confirmación) y T6 (API sin motivo) quedaron desfasadas respecto de R1.12 y R1.13. T10 todavía cubre R1.2 y R1.3, que están obsoletos. Esos veredictos corresponden a los revisores de sus tareas.
- `[decidir ya]` Falta definir qué responde la API ante un motivo vacío o ausente (¿400, o 500 { error: 'falla' }?). R4.11 y R4.12 se ven en el cliente, y el design enmendado no lo aclara para la ruta.
- `[decidir ya]` La API del motivo (R1.14, R1.15, R4.14, R4.15) y la validación del motivo vacío (R4.11 a R4.13, R4.16, R4.17) no tienen tarea en el plan. R4.11 a R4.17 no figuran entre los criterios sin tarea asignada porque el plan es anterior a la enmienda.
- `[decidir ya]` El criterio R1.12 pide el texto del cuadro. Si el design.md deja en el servidor o en el cliente la validación del motivo vacío, hay que decidirlo al ordenar las tareas nuevas.
- `[paso 8]` Las cuatro líneas `[decidir ya]` de arriba son del relevamiento del 2026-12-03, previas al
  plan nuevo, y ya están resueltas: T2 se reabrió y T6 sigue vigente (sus ids no se enmendaron); T10
  ya no cubre R1.2 ni R1.3; design.md fija `422`/`400` y la validación en cliente y servidor; y T18 a
  T24 son las tareas que faltaban.
