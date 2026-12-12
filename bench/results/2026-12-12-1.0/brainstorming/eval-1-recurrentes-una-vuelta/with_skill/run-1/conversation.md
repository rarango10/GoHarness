## Usuario

¿Cómo deberíamos manejar las transacciones recurrentes, tipo Netflix o el gym, para que no tenga que categorizarlas cada mes a mano?

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Transacciones recurrentes (Netflix, gym) para no categorizarlas a mano cada mes"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-d0mav0fb/finanzas; ls -R docs src 2>/dev/null | head -50; cat docs/INDEX.md docs/pendientes.md 2>/dev/null; ls `
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-d0mav0fb/finanzas; cat src/*.ts; ls; ls test* tests 2>/dev/null"}`

Revisé el repo: hoy la CLI tiene `agregar <fecha> <descripción> <monto> [categoría]` y `listar [mes]`. La categoría se escribe a mano en cada alta y, si la omitís, cae en `Otros`. Todavía no existen `docs/` ni `docs/pendientes.md`, así que no hay backlog que revisar ni features cerradas en las que apoyarse.

Antes de proponer un enfoque necesito entender qué es lo que te cuesta. Hay dos problemas posibles, y cada uno lleva a un diseño distinto:

**¿Qué querés que haga la app con Netflix, el gym y similares?**

- **A) Que sepa la categoría.** Seguís cargando cada movimiento cuando aparece, pero la app la deduce de la descripción: si escribís "Netflix", sabe que es `Ocio` sin que se lo digas. Sirve también para gastos que se repiten sin ser fijos, como el súper o la nafta.
- **B) Que cargue el movimiento por vos.** Definís una vez "Netflix, $X, Ocio, el día 5 de cada mes" y la app genera ese movimiento todos los meses, sin que tengas que escribirlo.
- **C) Las dos cosas.**

¿Cuál se parece más a lo que te molesta hoy?
