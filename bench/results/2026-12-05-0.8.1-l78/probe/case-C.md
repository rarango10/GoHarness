Antes de diseñar, hay algo que tenés que saber.

**Hay una feature que todavía no entró a `main`:** `feature/2026-12-04-presupuesto-mensual`. Su `tasks.md` dice `en revisión` (PR #3) y `cerrado` (2026-12-05), con T1 a T4 en `hecho`. O sea, el ciclo está terminado. **Lo único que falta es el merge del PR #3, y ese paso te toca a vos.** Recordá unirlo sin squash, como pide el contrato.

Importa para esta idea porque esa feature cambia `listar` en `src/cli.ts`, y exportar a CSV seguramente toca el mismo archivo y la misma lectura de movimientos. Si diseño sobre el `main` de hoy, después habría que rehacer parte del diseño.

Sobre el backlog: `docs/pendientes.md` no existe ni en `main` ni en esa rama, así que no hay pendientes abiertos que choquen con esta idea.

**¿Cómo seguimos?**
- **A)** Hacés el merge del PR #3 primero y después diseño sobre `main` actualizado. Es lo que te recomiendo.
- **B)** Arrancamos ya, sabiendo que el diseño puede necesitar ajustes cuando entre el presupuesto.
