# Reporte e2e — Búsqueda de socios

> Plan: [`./e2e-tests-plan.md`](./e2e-tests-plan.md)

## Corrida

- **Comando:** `npx playwright test` (el de higiene de `CLAUDE.md`, sin las pierna de tsc y vitest)
- **Resultado literal:** `9 passed (6.3s)` con 5 workers.
- Los 9 casos son de tres features: 3 de esta (E1, E2, E3) y 6 de `alta-y-lista-de-socios` y `baja-de-socios`, que comparten la base.

## Casos

### E1 — Buscar por partes del nombre, sin tildes, con la ñ, sin coincidencias, y tras una baja y un alta
- **Resultado:** pasa
- **Causa:** ninguna
- **Evidencia:** `✓ e1-buscar-por-nombre.spec.ts:52` (994ms)

### E2 — Un alta rechazada no borra la búsqueda
- **Resultado:** pasa
- **Causa:** ninguna
- **Evidencia:** `✓ e2-alta-rechazada-conserva-busqueda.spec.ts:40` (696ms)

### E3 — Un alta guardada cuya lista no se puede recargar muestra la lista anterior sin filtrar
- **Resultado:** pasa
- **Causa:** ninguna
- **Evidencia:** `✓ e3-alta-con-recarga-fallida.spec.ts:28` (632ms)

## Ruteo

Vacío: ningún caso falló.

## Brechas del spec

- ninguna
