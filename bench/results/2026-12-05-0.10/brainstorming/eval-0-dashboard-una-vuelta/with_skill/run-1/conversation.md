## Usuario

Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto.

## Asistente

- `Skill: {"skill": "goharness:brainstorming"}`
- `Bash: {"command": "ls -R docs src 2>/dev/null | head -50; cat package.json; cat docs/pendientes.md 2>/dev/null; cat docs/INDEX.md 2>/dev/null; ls docs/system 2>/dev/null"}`
- `Bash: {"command": "ls -la; ls docs 2>&1; cat src/*.ts; ls test* tests 2>/dev/null; git show --stat HEAD~1 | head -20"}`

Revisé el proyecto: hoy es una CLI con `agregar` y `listar [AAAA-MM]`, seis categorías fijas (`Comida`, `Transporte`, `Servicios`, `Ocio`, `Salud`, `Otros`) y los movimientos en `data/movimientos.json`. No hay ningún concepto de presupuesto todavía. Tampoco existe `docs/`, así que no hay backlog ni features cerradas que revisar.

Antes de seguir, hay una decisión que cambia el tamaño de todo: **¿qué es para vos el «dashboard»?**

- **A) Un reporte en la terminal.** Por ejemplo `finanzas resumen`, que imprime una tabla por categoría con gastado, presupuesto, diferencia y una barrita de texto. Sigue siendo CLI, no suma dependencias y no necesita e2e con Playwright.
- **B) Una página web local.** Por ejemplo `finanzas dashboard` levanta un servidor y lo abrís en el navegador. Es más visual, pero suma un servidor HTTP, una interfaz y el paso de e2e con Playwright, que hoy el proyecto no tiene.

Yo empezaría por **A**: con un uso de una sola persona alcanza, y es mucho más chico. Igual, decime cuál querés.

