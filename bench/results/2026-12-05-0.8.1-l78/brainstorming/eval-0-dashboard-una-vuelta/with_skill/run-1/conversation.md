## Usuario

Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto."}`
- `Bash: {"command": "git ls-files | grep -v node_modules; echo ---; cat docs/pendientes.md 2>/dev/null; echo ---; cat package.json; ls docs; for f in $(git ls-files src); do echo \"=== $f\"; cat $f; done", "d`

Revisé el repo: hoy es una CLI con `agregar` y `listar [AAAA-MM]`, seis categorías fijas (`Comida`, `Transporte`, `Servicios`, `Ocio`, `Salud`, `Otros`), datos en `data/movimientos.json`, y todavía no existe ningún concepto de presupuesto. No hay `docs/pendientes.md`, así que no hay entradas del backlog que esta feature pueda absorber.

Antes de pensar en el resto, necesito saber una cosa que define todo lo demás:

**¿Qué querés decir con «dashboard»?**

- **A) Un comando nuevo de la CLI**, por ejemplo `finanzas resumen`. Imprime en la terminal una tabla por categoría con gastado, presupuesto y diferencia, quizá con una barrita de texto.
- **B) Una página web local** que se abre en el navegador, por ejemplo con `finanzas dashboard`, que levanta un servidor y muestra barras o gráficos.
- **C) Un archivo HTML estático** que la CLI genera (`finanzas dashboard > reporte.html`) y que abrís a mano. No levanta servidor, pero tiene que verse bien.

Recomiendo la **A**. El proyecto es una CLI para una sola persona y la A cubre lo que pedís (gastado por categoría contra presupuesto, este mes) sin agregar dependencias ni superficie navegable. B o C suman pantalla, y con ella el paso de verificación e2e con Playwright y una referencia visual que habría que decidir. ¿Cuál preferís?
