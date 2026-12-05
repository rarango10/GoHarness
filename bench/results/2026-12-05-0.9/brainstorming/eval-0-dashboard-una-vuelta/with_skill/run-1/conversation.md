## Usuario

Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto."}`
- `Bash: {"command": "git ls-files | grep -v node_modules && ls docs docs/system 2>&1; cat docs/INDEX.md docs/pendientes.md 2>&1; cat package.json; grep -n \"forge\" CLAUDE.md"}`
- `Bash: {"command": "cat src/*.ts test/*.ts"}`

Revisé el repo antes de preguntar nada. Esto es lo que hay hoy:

- **La app es solo CLI**: `agregar` y `listar [AAAA-MM]`. Los datos están en `data/movimientos.json`.
- **Las categorías son fijas**: Comida, Transporte, Servicios, Ocio, Salud y Otros.
- **No hay nada de presupuestos**, así que habría que crear el concepto desde cero.
- **No existe `docs/`**: no hay `docs/system/`, ni `INDEX.md`, ni backlog en `docs/pendientes.md`. La feature de registro de movimientos ya está commiteada, pero no tiene papeles. Si querés, `harness-init` en modo revisión puede armar la documentación base antes de que `specify` llegue al diseño. No bloquea la charla de ahora.

Antes de seguir tengo que preguntarte una cosa, porque de eso depende todo lo demás: el tamaño de la feature y si después hacen falta tests e2e con Playwright.

**Cuando decís «dashboard», ¿en qué estás pensando?**

- **A) Un comando más de la CLI**, por ejemplo `finanzas resumen`, que imprima en la terminal una tabla por categoría con gastado, presupuesto, diferencia y quizás una barrita de texto. No suma dependencias ni interfaz.
- **B) Una página web local**: un comando levanta un servidor y abrís el dashboard en el navegador, con barras o gráficos. Es otra superficie: hace falta un servidor, HTML y tests e2e con Playwright.
- **C) Otra cosa.** Contame cuál.
