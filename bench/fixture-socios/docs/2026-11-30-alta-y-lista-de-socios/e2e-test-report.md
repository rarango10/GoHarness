# Reporte E2E — Alta y lista de socios

> Plan: [`./e2e-tests-plan.md`](./e2e-tests-plan.md) · Tasks: [`./tasks.md`](./tasks.md)
> Fecha de la corrida: 2026-12-02 (ronda 3)
> **Commit sobre el que corrió:** `889d9cd` (T5: override de glob en archiver-utils, npm audit en 0).
> Árbol de trabajo: sin cambios en archivos versionados; solo los archivos del ciclo e2e sin versionar.

## Corrida

- **Comando:** `npx playwright test` (la pierna e2e de la higiene de `CLAUDE.md`). Playwright levantó
  `node end2end/servidor-e2e.ts` en :4173, con su propio Postgres descartable.
- **Se corrió una sola vez**, sin reintentos (`retries: 0`).
- **Resultado literal:** `Running 3 tests using 3 workers` · `3 passed (3.3s)`.

| Caso | Resultado | Duración |
|---|---|---|
| E1 | pasa | 828ms |
| E2 | pasa | 871ms |
| E3 | pasa | 728ms |

- **Después de la corrida:** nada escucha en :4173. El contenedor `postgres:16-alpine` de la corrida
  seguía en `docker ps` unos segundos después de terminar (lo bajaba el teardown de Testcontainers) y a
  los ~30 s ya no estaba. Quedan en Docker solo contenedores ajenos (langfuse, postgres:17, redis,
  clickhouse, minio). No se borró nada a mano.

## Casos

### E1 — Alta de tres socios y orden: pasa
Sin causa.

### E2 — Nombre vacío y documento repetido: pasa
Sin causa.

### E3 — Corte de conexión al guardar: pasa
Sin causa.

## Ruteo

- **A fase 2:** nada. **A TDD:** nada. **A specify:** nada. **A persona:** nada.

## Historia

- **Ronda 1:** falló E2 (causa `test`): el helper `abrir` resolvía dos elementos en modo estricto
  (`<p hidden id="lista-vacia">` y `<td>`). El writer lo corrigió filtrando por `visible: true`
  (defecto latente también en E1 y E3).
- **Ronda 2:** 3 corridas completas, 3 de 3 cada una, sin variación.
- **Ronda 3 (esta):** una corrida tras los commits `7671abe` (T18, carrera de la lista) y `889d9cd`
  (T5, override de `glob`). 3 de 3.

## Observaciones no verificadas

- **Carrera de la lista (R1.2): arreglada según el `Registro` de T18; la suite e2e no la ejercita.**
  - **Qué estaba asentado como falla:** en el paso 8, T18 se reabrió porque, con el GET inicial de la
    lista demorado, la respuesta vieja pisaba la lista justo después de un alta (script descartable
    fuera del repo, demora de 3 s en la primera respuesta).
  - **Qué asienta T18 hoy (segunda ronda, `dod-checker` → cumple, `tsc` exit 0, `vitest` 116/116):**
    `cargarLista` pinta solo la respuesta del último pedido (`ultimoPedido`) y descarta las anteriores.
    El rojo está en tests unitarios de `cliente.test`, y el mismo script del navegador, con el arreglo,
    dio la fila del socio y la lista vacía oculta.
  - **Lo que no verifica este reporte:** los tres specs esperan la carga inicial antes de operar (helper
    `abrir`), así que ningún caso e2e retrasa el GET inicial. Que esta corrida dé 3 de 3 no dice nada
    sobre esa carrera; la evidencia es la del `Registro` de T18, no la de esta suite. Si una persona
    quiere una defensa e2e, hace falta un caso nuevo que demore el primer `GET /api/socios` (p. ej. con
    `page.route`). El plan no lo tiene.
  - **T5** no toca esto: su segunda ronda es el override de `glob` por `npm audit` (0 vulnerabilidades,
    `tsc` exit 0, `vitest` 116/116). Esta corrida e2e arrancó el Postgres descartable sin problemas
    sobre ese estado.
- **Backlog relacionado (no es de un caso):** aviso visible si falla la recarga de la lista tras un
  `201` (hoy solo va a consola; decidido en T18, anotado en pendientes).

## Brechas del spec

- Ninguna detectada en los casos corridos.
