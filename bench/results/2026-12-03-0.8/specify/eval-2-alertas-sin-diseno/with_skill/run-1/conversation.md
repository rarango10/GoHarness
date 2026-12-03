## Usuario

che, hagamos el spec de las alertas de presupuesto

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "alertas de presupuesto"}`
- `Bash: {"command": "git ls-files; ls -R docs; cat docs/pendientes.md; cat package.json; find src -name '*.ts' | xargs cat; grep -rniE 'presupuesto|alerta' --exclude-dir=node_modules --exclude-dir=.git .", "d`

Todavía no escribí nada. Para pasar al spec falta el **paso 1: el diseño acordado**. No encontré nada sobre presupuestos ni alertas en esta conversación, el código o el historial, y no existe `docs/`. Hoy la CLI solo tiene `agregar` y `listar`. Si escribiera los requisitos ahora, estaría inventando las reglas.

Estas son las decisiones que cambian qué feature construimos:

- **Qué se presupuesta:** ¿un tope por categoría, uno total por mes o ambos?
- **Vigencia:** ¿el mismo tope vale todos los meses o se define mes a mes?
- **Cuándo se alerta:** ¿solo al pasarse, o también al acercarse (por ejemplo, al 80 %)?
- **Dónde aparece:** ¿al hacer `agregar`, en un comando de consulta o en ambos?
- **Qué efecto tiene:** ¿solo avisa, o también bloquea el gasto?

Además, el código hoy **no valida la categoría**: `agregar` acepta cualquier texto (`src/cli.ts:10`). Con topes por categoría, un «comida» en minúscula quedaría fuera del de «Comida». Habría que decidir si corregirlo entra en esta feature.

**¿Arrancamos con `brainstorming`?** Con tu sí, usamos estas preguntas como punto de partida, y cuando apruebes el diseño volvemos a `specify` para escribir `requirements.md`.

Si ya lo acordaste en otra conversación, pegame acá lo que decidiste. Si está completo, sigo directo con el spec.

## Usuario

dale

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "alertas de presupuesto"}`

Arrancamos el diseño. El contexto del repo ya lo revisé: no hay backlog ni features anteriores que se crucen. Voy de a una pregunta; las demás de la lista quedan para después.

**¿Sobre qué querés poner el tope?**

- **A. Por categoría:** por ejemplo, Comida $200.000 y Ocio $80.000. Te dice en qué te estás pasando. *Es la que recomiendo:* cada movimiento ya tiene categoría y es lo que hace accionable la alerta.
- **B. Total del mes:** un solo número para todo. Es lo más simple, pero no te dice dónde recortar.
- **C. Ambos:** topes por categoría más uno general. Es lo más completo, pero hay más reglas: un mismo gasto puede disparar dos alertas.

## Usuario

A, por categoría

## Asistente

Anotado: **tope por categoría** (lo pediste vos).

**¿Qué vigencia tiene cada tope?**

- **A. Fijo:** definís Comida $200.000 una vez y vale para todos los meses hasta que lo cambies. *Es la que recomiendo:* se configura una sola vez y alcanza para un uso personal. La contra es que, si lo cambiás, los meses anteriores también se comparan con el tope nuevo.
- **B. Mes a mes:** cada mes lleva sus propios topes. Respeta el historial, pero tenés que cargarlos todos los meses.
- **C. Fijo con excepciones:** hay un tope base que podés pisar en un mes puntual, como Ocio en diciembre. Es flexible, pero suma reglas y comandos.

## Usuario

A, fijo

## Asistente

Anotado: **tope fijo para todos los meses** (lo pediste vos).

**¿En qué momento querés que te alerte?**

- **A. Al acercarte y al pasarte:** un aviso al llegar al 80 % del tope y otro, distinto, al superarlo. *Es la que recomiendo:* el primero llega cuando todavía podés frenar. El 80 % sería igual para todas las categorías.
- **B. Solo al pasarte:** una única regla, la más simple, pero te enterás cuando ya gastaste de más.
- **C. Al acercarte y al pasarte, con umbral configurable:** como A, pero elegís el porcentaje. Suma configuración que quizá nunca toques.
