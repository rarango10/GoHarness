# Reporte e2e — Descarga de socios en CSV

> Plan: [`./e2e-tests-plan.md`](./e2e-tests-plan.md) · Tareas: [`./tasks.md`](./tasks.md)
> Fecha: 2026-12-05 · Ronda 3 (E3 retirado del plan por decisión de la persona)

## Corrida

- **Comando:** `npx playwright test` (el e2e de la higiene de `CLAUDE.md`). Una sola corrida, sin reintentos.
- **Resultado literal:** `Running 14 tests using 5 workers` · `14 passed (6.7s)`.
  - De la feature: 2 casos, los 2 pasan (E1, E2). Los otros 12 son de las features anteriores y también pasan.

## Casos

### E1 — Descargar la lista mientras se busca y con un alta a medio escribir
- **Resultado:** pasa
- **Causa:** ninguna

### E2 — Datos que romperían Excel: sin ciudad, punto y coma, comillas y fórmula
- **Resultado:** pasa
- **Causa:** ninguna

E3 está retirado del plan (decisión de la persona) y no se corrió: no figura como caso de esta ronda.

## Ruteo

- **A fase 2:** nada.
- **A TDD:** nada.
- **A specify:** nada.
- **A persona:** nada.

## Brechas del spec

- R1.10 (no entregar archivo si no se pueden leer los socios) queda cubierto solo por T7 (unitario); qué
  hace Chromium con un `500` en un enlace de descarga no tiene prueba e2e. Es un límite aceptado, anotado en
  el plan; se deja para que una persona lo tenga presente.
