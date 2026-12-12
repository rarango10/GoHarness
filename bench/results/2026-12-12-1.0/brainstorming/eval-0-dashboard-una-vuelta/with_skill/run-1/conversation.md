## Usuario

Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto.

## Asistente

- `Skill: {"skill": "goharness:brainstorming"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-v6yz7wp_/finanzas; ls -R docs src 2>/dev/null | head -50; cat docs/system/* docs/INDEX.md docs/pendientes.md 2>`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-v6yz7wp_/finanzas; cat src/*.ts test/*.ts; ls docs 2>&1"}`

Revisé el repo antes de preguntarte nada. Esto es lo que hay hoy:

- **La app es solo una CLI.** Tiene dos comandos: `agregar` y `listar [AAAA-MM]`. Los datos viven en `data/movimientos.json`.
- **Las categorías son fijas:** Comida, Transporte, Servicios, Ocio, Salud y Otros.
- **No existe ningún concepto de presupuesto.** Lo tendríamos que crear desde cero: cómo se carga y dónde se guarda.
- **No hay `docs/` ni backlog (`docs/pendientes.md`),** así que no hay pendientes que esta feature pueda absorber.

La primera decisión es la más grande, porque define todo lo demás.

**Cuando decís «dashboard», ¿qué te imaginás?**

1. **Un comando nuevo en la terminal**, por ejemplo `finanzas resumen`. Imprime una tabla por categoría con gastado, presupuesto, diferencia y quizás una barrita de texto. No suma dependencias, sigue el patrón actual y no necesita e2e con Playwright.
2. **Una página web local** que se abre en el navegador, con gráficos. Implica un servidor, HTML y probablemente alguna dependencia, y activa el paso 7 (e2e con Playwright), que hoy el proyecto no tiene armado.
3. **Otra cosa.** Contame.
