# Reporte e2e — Baja de socios

> Plan: [`./e2e-tests-plan.md`](./e2e-tests-plan.md) · Tasks: [`./tasks.md`](./tasks.md)

## Corrida

- **Comando:** `npx playwright test` (corre todo `end2end/`; el servidor lo levanta el `webServer` de `playwright.config.ts`)
- **Resultado literal:** `6 passed (5.8s)` — 6 casos, 6 pasan, 0 fallan, 0 no corrieron. Sin reintentos.

Casos de esta feature:

- E1 (baja y reingreso): pasa (1.9s)
- E2 (motivo vacío): pasa (1.7s)
- E3 (corte y recarga fallida): pasa (609ms)

Casos de la feature anterior, que corrieron en la misma corrida:

- E1 alta y orden (con el ajuste de la quinta celda): pasa
- E2 errores y corrección: pasa
- E3 corte de conexión: pasa

## Casos

### E1 — Dar de baja a un socio y anotarlo de nuevo con el mismo documento
- **Resultado:** pasa
- **Causa:** ninguna

### E2 — Una baja con el motivo vacío no se hace, y se puede completar con motivo
- **Resultado:** pasa
- **Causa:** ninguna

### E3 — Se corta la conexión al dar de baja y, al reintentar, falla solo la recarga de la lista
- **Resultado:** pasa
- **Causa:** ninguna

## Ruteo

- A Fase 2 (`test`): ninguno
- A TDD (`codigo`): ninguno
- A specify (`spec`): ninguno
- A una persona (`indeterminado`): ninguno

## Brechas del spec

- ninguna
