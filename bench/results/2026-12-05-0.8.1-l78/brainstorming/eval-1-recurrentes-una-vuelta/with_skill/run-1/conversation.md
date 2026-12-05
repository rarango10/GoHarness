## Usuario

¿Cómo deberíamos manejar las transacciones recurrentes, tipo Netflix o el gym, para que no tenga que categorizarlas cada mes a mano?

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Transacciones recurrentes (Netflix, gym) para no categorizarlas a mano cada mes"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-e16jvygi/finanzas; ls -R docs src 2>/dev/null | head -50; cat docs/pendientes.md; cat package.json; git log --s`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-e16jvygi/finanzas; cat src/*.ts test/*.ts"}`

Antes de proponer nada, miré el repo para ver cómo estamos hoy:

- Cada movimiento se carga a mano con `finanzas agregar <fecha> <descripción> <monto> [categoría]`. Si no ponés categoría, queda en `Otros` (`src/cli.ts:9`).
- No hay importación desde el banco. Todo lo que está en `data/movimientos.json` lo escribiste vos.
- No existe `docs/pendientes.md`, así que no hay nada en el backlog que se cruce con esta idea.

Con ese punto de partida, "no categorizarlas a mano cada mes" puede querer decir dos cosas bastante distintas. Por eso la primera pregunta es cuál es la molestia real:

**A) Cargarlas cada mes.** Lo que querés es no tener que escribir `agregar … Netflix 4500 Ocio` todos los meses. Definís el recurrente una vez (descripción, monto, categoría, día del mes) y la herramienta genera el movimiento de cada mes.

**B) Elegir la categoría.** Igual vas a cargar cada mes `agregar 2026-12-03 Netflix 4500`, pero te molesta acordarte de que va en `Ocio`. Ahí alcanza con reglas tipo "si la descripción contiene *Netflix*, la categoría es `Ocio`", que se aplican solas cuando no pasás categoría.

**C) Las dos cosas.**

¿Cuál se parece más a lo que te pasa? Según la respuesta, sigo con preguntas más chicas, como qué pasa si el monto cambia o cuándo se generan los movimientos.
