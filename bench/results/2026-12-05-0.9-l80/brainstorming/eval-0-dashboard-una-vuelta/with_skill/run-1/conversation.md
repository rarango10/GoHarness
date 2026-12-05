## Usuario

Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto."}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-6m7rryvk/finanzas; git log --stat | head -50; find . -path ./node_modules -prune -o -type f -not -path './.git/`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-6m7rryvk/finanzas; cat src/*.ts test/*.ts vitest.config.ts; grep -n -i forge CLAUDE.md"}`

Revisé el repo antes de preguntarte nada. Esto es lo que hay hoy:

- Una CLI con dos comandos, `agregar` y `listar [AAAA-MM]`. Los datos se guardan en `data/movimientos.json`.
- Las categorías son fijas: Comida, Transporte, Servicios, Ocio, Salud y Otros. Los montos son en pesos y siempre positivos.
- **El presupuesto todavía no existe en ningún lado.** Hay que decidir dónde vive y cómo se carga.
- No existe `docs/`: ni `docs/system/`, ni `INDEX.md`, ni `docs/pendientes.md`. No hay ítems del backlog que se crucen con esto, y como no hay ninguna feature cerrada, no hace falta reconstruir docs del sistema.

Antes de diseñar, la pregunta que más cambia todo: **¿qué te imaginás cuando decís «dashboard»?**

- **A) Un comando más en la CLI**, por ejemplo `finanzas resumen [AAAA-MM]`. Imprime en la terminal una tabla con categoría, gastado, presupuesto, restante y %, quizás con una barrita de texto. No suma dependencias y sigue el mismo estilo de la app.
- **B) Una página web local**, por ejemplo `finanzas dashboard` que levanta un servidor y abrís en el navegador, con barras o gráficos. Agrega una interfaz al proyecto. Eso implica un servidor HTTP, más código de cliente, y suma el paso 7 (e2e con Playwright) al ciclo de esta feature.
- **C) Otra cosa.** Contame cuál.

Te recomiendo la **A**, aunque esto es criterio mío y no algo que hayas pedido. Responde la pregunta real («¿cuánto llevo gastado por categoría contra el presupuesto este mes?») con mucho menos trabajo y sin dependencias nuevas. Si después querés la versión web, se puede montar sobre los mismos cálculos puros. Igual, si al decir «dashboard» pensabas en algo visual en el navegador, es mejor saberlo ahora.
