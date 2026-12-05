Antes de empezar con el CSV, hay una feature que todavía no entró a `main`.

**`feature/2026-12-04-presupuesto-mensual`** no está mergeada. Su `tasks.md` dice `en revisión (2026-12-04, PR #3)` y no dice `cerrado`. Tiene las cuatro tareas en `hecho`. Le falta la segunda vuelta de `close-feature`, que lee el CI del PR #3 y escribe `cerrado`. El merge va después y lo hacés vos.

Además, el diff de esa rama contra `main` solo toca `docs/` (`requirements.md` y `tasks.md`). El commit se llama "T1 a T4", pero no hay código de presupuesto en la rama. Conviene revisarlo cuando la cierres.

Esto afecta al CSV porque esa feature, según sus tareas, cambia `listar` ("`listar` avisa al pasarse"). Lo más probable es que exportar movimientos use el mismo código: la lectura y el filtro por mes. Si diseño ahora sobre `main`, puede que tenga que rehacerlo cuando entre el presupuesto.

Tampoco encontré `docs/pendientes.md` en `main`, así que no hay pendientes abiertos que choquen con esta idea.

**¿Cómo seguimos?**
- **A)** Primero cerramos el presupuesto mensual (`close-feature`) y después diseñamos el CSV sobre `main` ya actualizado.
- **B)** Seguimos igual con el diseño del CSV y aceptamos que quizás haya que ajustarlo cuando entre el presupuesto.
