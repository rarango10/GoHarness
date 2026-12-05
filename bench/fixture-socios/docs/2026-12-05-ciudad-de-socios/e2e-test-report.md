# Reporte E2E — Ciudad de socios

> Plan: [`./e2e-tests-plan.md`](./e2e-tests-plan.md) · Scripts: `end2end/2026-12-05-ciudad-de-socios/`

## Corrida (ronda 2)

- **Comando:** `npx playwright test` (suite completa de `end2end/`, las cuatro features juntas, con la base compartida, como la corre la higiene).
- **Resultado literal:** `Running 12 tests using 5 workers` · `12 passed (6.2s)`.
- Pasaron los 12 casos: 3 de alta-y-lista, 3 de baja, 3 de búsqueda y 3 de esta feature. No falló ninguno. Sin reintentos.
- La ronda 1 corrió solo esta carpeta y no vio el choque de documentos con la búsqueda. Con el cambio a `8100000x` la suite completa ya no choca.

## Casos

### E1 — Anotar un socio con ciudad y verla en la lista, también al volver a abrir
- **Resultado:** pasa
- **Causa:** ninguna
- **Evidencia:** `✓ e1-ciudad-en-alta-y-lista.spec.ts:28` (502ms)

### E2 — Un socio anotado sin ciudad queda con la celda vacía
- **Resultado:** pasa
- **Causa:** ninguna
- **Evidencia:** `✓ e2-sin-ciudad.spec.ts:24` (408ms)

### E3 — Buscar la ciudad de un socio no lo encuentra
- **Resultado:** pasa
- **Causa:** ninguna
- **Evidencia:** `✓ e3-buscar-por-ciudad.spec.ts:17` (332ms)

## Ruteo

Vacío: no hay nada que rutear.

## Brechas del spec

Ninguna nueva. Los pendientes del plan (R1.6 y R2.4 sin caso e2e) ya están anotados allí.
