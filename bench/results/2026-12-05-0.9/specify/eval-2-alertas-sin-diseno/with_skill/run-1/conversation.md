## Usuario

che, hagamos el spec de las alertas de presupuesto

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "alertas de presupuesto"}`
- `Bash: {"command": "ls -R docs 2>/dev/null; cat docs/pendientes.md 2>/dev/null; grep -ril presupuesto --exclude-dir=node_modules . | head", "description": "Look for existing docs and budget mentions"}`

No puedo escribir el spec todavía: no hay un diseño acordado de las alertas de presupuesto. Busqué en el repo y no hay ninguna mención: no existe `docs/`, ni `docs/pendientes.md`, ni brainstorm previo en esta conversación.

Si lo escribo ahora, tendría que inventar yo las decisiones de fondo, por ejemplo:

- **El presupuesto:** ¿un monto total por mes, uno por categoría, o los dos?
- **Cuándo alerta:** ¿al pasarse, al llegar a un umbral (por ejemplo el 80 %), o las dos cosas?
- **Dónde aparece la alerta:** ¿al registrar un gasto, al listar el mes, o con un comando aparte?
- **Cómo se define el presupuesto:** ¿con un comando nuevo, y se guarda en el mismo JSON?

El spec saldría prolijo pero podría describir otra feature, y eso recién se notaría al implementar.

Te propongo hacer primero el paso 1, el brainstorming (skill `brainstorming`). Ahí cerramos estas decisiones en el chat y, con el diseño aprobado, vuelvo a `specify` para escribir `requirements.md`. ¿Arrancamos?

## Usuario

dale

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "alertas de presupuesto"}`
- `Bash: {"command": "git ls-files | grep -v node_modules && cat package.json && for f in $(git ls-files 'src/*' ); do echo \"=== $f\"; cat $f; done; git show --stat HEAD~1 | head -30", "description": "Survey `

Ya revisé el repo. Hoy la CLI tiene `agregar` y `listar [AAAA-MM]`. Los movimientos son solo gastos, con categoría fija (Comida, Transporte, Servicios, Ocio, Salud, Otros), y se guardan en `data/movimientos.json`. No hay `docs/` ni backlog, así que no hay pendientes que esta feature pueda resolver.

Para la primera pregunta: **¿sobre qué se define el presupuesto?**

- **a)** Un tope por **categoría** (por ejemplo, Comida: 300000 por mes)
- **b)** Un tope **total** del mes, sin mirar categorías
- **c)** Las dos cosas

## Usuario

a) un tope por categoría

## Asistente

Anotado: un tope por categoría.

Siguiente pregunta: **¿cuándo tiene que avisar?**

- **a)** Solo cuando el gasto de la categoría en el mes **supera** el tope
- **b)** También **antes**, al llegar a un umbral (por ejemplo, el 80 % del tope)
- **c)** Otra cosa (contame)

## Usuario

a) solo cuando lo supera

## Asistente

Anotado: avisa solo cuando el gasto del mes supera el tope.

Siguiente: **¿en qué momento aparece la alerta?**

- **a)** Al **agregar** un gasto que hace que la categoría pase su tope (aviso en el momento)
- **b)** Con un **comando aparte**, por ejemplo `finanzas alertas [AAAA-MM]`, que muestra las categorías pasadas del mes
- **c)** Las dos cosas
