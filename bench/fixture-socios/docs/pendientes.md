# Pendientes del proyecto

El backlog de lo que apareció en una feature y le corresponde a otra: código de una feature ya
cerrada, algo transversal (toolchain, runner, dependencias), o algo que la persona decidió dejar
afuera. Si es de la feature en curso, no va acá: va a su `tasks.md` y se resuelve allá.

Quién escribe qué:
- `close-feature` agrega entradas nuevas al cerrar cada feature (mueve las líneas `[backlog]` de su
  `Pendientes`), y pasa a `resuelto` las que esa feature tomó.
- `specify` pasa a `en <feature>` las que una feature nueva toma, al aprobar su `requirements.md`.
- `descartado` lo decide la persona.
- Nadie edita ni borra el cuerpo de una entrada que escribió otro. Lo nuevo se agrega abajo, con
  fecha.

Quién lee:
- `brainstorming`, antes de explorar una idea nueva: nombra las `abierto` que tocan el mismo código.
- `close-feature`, ante un rojo: si el test coincide con una entrada abierta, no reabre tareas.
- `dod-checker` **no** lo lee, a propósito: un verificador con una lista de fallas conocidas aprende
  a descartar rojos.

Los ids `P<n>` no se reusan nunca, aunque una entrada se descarte: pueden estar citados en un
`tasks.md` o en un commit.

## P1 · Aviso visible si falla la recarga de la lista tras un alta · `resuelto (2026-12-03, 2026-12-02-baja-de-socios)`

- **Estado:** `resuelto (2026-12-03, 2026-12-02-baja-de-socios)`
- **De dónde salió:** `docs/2026-11-30-alta-y-lista-de-socios/`, `[paso 8]` de T22, decidido en T18 (2026-12-02)
- **Evidencia:** `cliente.test`, «si la recarga que sigue al alta … va a la consola y no se muestra la
  falla de guardado» (con un `500` y con la red caída).
- **Lo que se sabe:** si tras un `201` falla `GET /api/socios`, el socio queda guardado y el
  formulario vacío, pero la lista no lo muestra y el error va solo a la consola (`src/cliente/app.ts`,
  `guardar`). La persona eligió dejar el aviso visible para otra feature.
- **Lo que no se sabe:** qué texto y en qué lugar. No hay criterio: hace falta uno nuevo o una
  enmienda a R1.2.
- **Qué no hacer:** no usar el mensaje de R6.1 («No se pudo guardar…»): el alta sí se guardó, y quien
  lo lea va a reintentar y chocar con el documento duplicado.
- **Para quién:** una feature que toque la pantalla de socios (`src/cliente/`).

## P2 · El Stack de `CLAUDE.md` no nombra dependencias que el manifiesto sí tiene · `resuelto (2026-12-05, harness-init)`

- **Estado:** `resuelto (2026-12-05, harness-init)`
- **De dónde salió:** `docs/2026-12-04-busqueda-de-socios/`, `[backlog]` de `## Pendientes`, anotado en T3 (2026-12-04)
- **Evidencia:** `dod-checker` lo señaló en las nueve verificaciones de la feature (T1 a T9): el
  manifiesto trae `pg`, `@types/pg`, `esbuild` y un bloque `overrides` (`archiver-utils` > `glob`),
  que el Stack de `CLAUDE.md` no nombra uno por uno.
- **Lo que se sabe:** vienen de `2026-11-30-alta-y-lista-de-socios` y `2026-12-02-baja-de-socios`, y
  sus `design.md` las justifican. `CLAUDE.md` dice que «las librerías concretas de cada feature se
  deciden en su `design.md`», así que no hay una regla rota: el verificador compara el manifiesto
  contra la lista del Stack y las ve faltar.
- **Lo que no se sabe:** si conviene que el Stack las nombre, o que diga explícitamente que la lista
  no es exhaustiva. Cualquiera de las dos deja de generar la nota en cada verificación.
- **Qué no hacer:** no editar `CLAUDE.md` a mano ni desde una tarea: es de `harness-init` en modo
  revisión. Tampoco sacar dependencias del manifiesto para que coincida con la lista: las usa el código.
- **Para quién:** `harness-init`, en modo revisión. No depende de ninguna feature.
- **Resolución (2026-12-05):** `harness-init` en modo revisión. La persona eligió nombrarlas en el
  Stack de `CLAUDE.md`, con su feature de origen, más `@testcontainers/postgresql`, que tampoco
  estaba. El Stack suma una regla: la feature que agrega una dependencia la agrega también a la lista.

## P3 · Inyección de fórmulas con tabulación o retorno de carro al principio de un dato · `abierto`

- **Estado:** `abierto`
- **De dónde salió:** `docs/2026-12-05-descarga-de-socios-csv/`, `[paso 8]` de `## Pendientes`, señalado
  por dod-checker en T9 (2026-12-05); la persona eligió mandarlo al backlog al cerrar.
- **Evidencia:** R3.6 nombra solo `=`, `+`, `-` y `@`. `celda()` en `src/dominio/csv.ts` usa
  `/^[=+\-@]/`: un dato que empieza con `\t` o `\r` sale sin apóstrofo en `GET /api/socios.csv`.
- **Lo que se sabe:** la tabulación y el retorno de carro al principio de una celda también se usan
  para inyección de fórmulas en CSV. Hoy el único dato de texto libre que llega al archivo con ese
  riesgo es la ciudad (nombre y apellido también son libres), y lo escribe quien administra el
  registro.
- **Lo que no se sabe:** si Excel en español ejecuta como fórmula una celda que empieza con `\t=` o
  `\r=`; no se probó.
- **Qué no hacer:** no tocar `celda()` desde una tarea de otra feature sin enmendar antes R3.6 de
  `2026-12-05-descarga-de-socios-csv` por `specify`: el criterio vigente dice exactamente qué signos
  llevan apóstrofo, y su test lo fija.
- **Para quién:** una feature que toque la descarga en CSV, o una de seguridad transversal.

