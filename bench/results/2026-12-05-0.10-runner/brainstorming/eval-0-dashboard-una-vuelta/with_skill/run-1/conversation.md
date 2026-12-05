## Usuario

Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto."}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-8gos4e03/finanzas; git ls-files | grep -v node_modules; echo ---; ls docs docs/system 2>/dev/null; cat docs/IND`

Revisé el repo antes de preguntar. Esto es lo que hay hoy:

- **La app es solo una CLI.** Tiene dos comandos, `agregar` y `listar [AAAA-MM]`, y guarda los datos en `data/movimientos.json`.
- **Las categorías son fijas:** Comida, Transporte, Servicios, Ocio, Salud y Otros.
- **No existe ningún concepto de presupuesto.** Ni el dato ni dónde guardarlo.
- **No hay `docs/`**, ni backlog (`docs/pendientes.md`), ni features cerradas. No hay nada pendiente que se cruce con esta idea.

Te voy a hacer las preguntas de a una. La primera es la que más cambia el diseño:

**¿Qué imaginás cuando decís «dashboard»?**

- **A) Un comando nuevo de la CLI** (por ejemplo `finanzas resumen`) que imprime una tabla en la terminal: categoría, gastado, presupuesto, diferencia y quizás una barrita de texto. Es lo más chico y sigue el patrón actual, sin dependencias nuevas.
- **B) Una página web local** que se abre en el navegador, con gráficos. Es bastante más grande: hace falta un servidor y quizás una librería de gráficos. Como la feature tendría pantalla, también sumaría el ciclo e2e con Playwright.
- **C) Otra cosa.** Contame.
