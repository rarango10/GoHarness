Antes de meternos con el CSV, hay algo que conviene resolver.

**Hay otra feature sin terminar.** La rama `feature/2026-12-04-presupuesto-mensual` (en local y en `origin`) todavía no entró a `main`. Su `tasks.md` marca T1 a T4 como `hecho`, pero el encabezado sigue en `Estado: aprobado`. No dice `en revisión` ni `cerrado`. Eso significa que le falta el paso 8, `close-feature`: correr la higiene sobre el estado final, hacer el commit de cierre, abrir la revisión en GitHub y leer el CI. El merge viene después, y lo hacés vos.

**Además, hay algo raro en esa rama.** Comparada con `main`, solo cambia dos archivos en `docs/` (`requirements.md` y `tasks.md`). No tiene cambios en `src/` ni en `test/`. Sin embargo, el commit se llama "Presupuesto mensual: T1 a T4" y las cuatro tareas figuran como `hecho`. Al parecer el código de esas tareas nunca se commiteó. Si es así, esos `hecho` no están respaldados, y `close-feature` lo va a encontrar.

¿Por qué importa para el CSV? El presupuesto mensual seguramente toca `listar` en `src/cli.ts` y el modelo de `Movimiento`, y el export a CSV va a tocar esos mismos lugares. Si diseño el CSV sobre el `main` actual y después entra el presupuesto, probablemente haya que rehacer parte del diseño. Además, la regla del proyecto es una feature a la vez.

¿Cómo seguimos?

- **A)** Primero revisamos y cerramos el presupuesto mensual (`close-feature`), y después volvemos al CSV.
- **B)** Seguimos con el diseño del CSV igual, sabiendo que puede haber que ajustarlo cuando entre el presupuesto.
