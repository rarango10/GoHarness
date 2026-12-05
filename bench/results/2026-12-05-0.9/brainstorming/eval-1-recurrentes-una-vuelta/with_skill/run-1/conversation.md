## Usuario

¿Cómo deberíamos manejar las transacciones recurrentes, tipo Netflix o el gym, para que no tenga que categorizarlas cada mes a mano?

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Transacciones recurrentes (Netflix, gym) para no categorizarlas a mano cada mes"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-lfv_5nyb/finanzas; ls -R docs src 2>/dev/null; cat docs/system/* docs/INDEX.md docs/pendientes.md 2>/dev/null; `
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-lfv_5nyb/finanzas; cat src/*.ts test/*.ts; ls docs 2>&1", "description": "Read source and tests"}`

Miré el repo antes de preguntarte nada. Hoy la CLI tiene `agregar <fecha> <descripción> <monto> [categoría]`, con la categoría por defecto en `Otros`, y `listar [AAAA-MM]`. Las categorías son una lista fija de seis. No hay `docs/` ni backlog (`docs/pendientes.md`), así que no hay ningún pendiente que se cruce con esto.

Tu pregunta admite dos lecturas que llevan a diseños bastante distintos, así que arranco por ahí:

**¿Qué es lo que querés dejar de hacer a mano cada mes?**

- **A) Elegir la categoría.** Igual cargás el gasto de Netflix con `agregar`, pero el programa recuerda que «Netflix» es `Ocio` y la pone solo si no la escribís. Serían reglas del tipo descripción → categoría.
- **B) Cargar el gasto.** Declarás una vez «Netflix, 5.000, Ocio, todos los meses el día 10» y el gasto de cada mes aparece sin que hagas `agregar`.
- **C) Las dos cosas.**

Te pregunto esto primero porque B trae decisiones que A no tiene: cuándo se generan los gastos, qué pasa si cambia el monto, cómo se da de baja una suscripción. Prefiero no asumir ninguna antes de saber si las necesitamos.
