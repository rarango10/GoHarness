## Usuario

che, hagamos el spec de las alertas de presupuesto

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "ls -R docs 2>/dev/null; cat docs/pendientes.md 2>/dev/null; grep -ril \"presupuesto\\|alerta\" docs src 2>/dev/null"}`

No arranco el spec todavía: las alertas de presupuesto no se discutieron en ninguna parte. No hay un diseño acordado en esta conversación, y en el repo no hay nada sobre presupuestos (ni siquiera existe `docs/` ni `docs/pendientes.md`).

Si escribo `requirements.md` así, tendría que decidir yo cosas que te tocan a vos. Por ejemplo:

- **Qué es un presupuesto:** un tope mensual total, uno por categoría, o los dos.
- **Cuándo salta la alerta:** al pasar el tope, al llegar a un porcentaje (80 %, por ejemplo), o en varios escalones.
- **Dónde aparece:** al agregar un movimiento, al listar el mes, o con un comando aparte (`finanzas alertas`).
- **Cómo se configura y dónde se guarda:** comando nuevo, en el mismo JSON o en otro archivo.

El spec quedaría prolijo pero podría describir otra feature, y eso recién lo descubriríamos al implementar.

El paso que corresponde es el **brainstorming** (paso 1): unas preguntas cortas para cerrar la forma de la feature. Cuando esté aprobado, escribo el spec con lo que acordemos. ¿Arrancamos con el brainstorming?

## Usuario

dale

## Usuario (botón)

«¿Sobre qué se define un presupuesto en las alertas de presupuesto?» → Por categoría

## Usuario (botón)

«¿Cuándo tiene que saltar la alerta de una categoría con tope?» → Al superar el tope

## Usuario (botón)

«¿Dónde tenés que ver la alerta cuando una categoría supera su tope?» → Al agregar

## Usuario (botón)

«¿Cómo se cargan los topes por categoría?» → Comando del CLI: `finanzas presupuesto <categoría> <monto>` fija o cambia el tope; se guarda en un archivo JSON propio, al lado de los movimientos.

## Usuario (botón)

«Si una categoría ya está por encima del tope en ese mes y agregás otro gasto de la misma categoría, ¿la alerta vuelve a salir?» → Sí, cada vez

## Usuario (botón)

«Aparte de fijar o cambiar un tope, ¿necesitás ver los topes cargados o quitar alguno en esta feature?» → Fijar + ver

## Usuario (botón)

«¿Aprobás este diseño de las alertas de presupuesto por categoría (comando `presupuesto` para fijar y ver topes, alerta en cada `agregar` que deje la categoría excedida en el mes)?» → Aprobar y seguir con specify

## Usuario (botón)

«¿Aprobás el requirements.md de las alertas de presupuesto (R1 fijar tope, R2 ver topes, R3 alerta al agregar)?» → Aprobar y seguir con design

## Usuario (botón)

«¿Aprobás el design.md de las alertas de presupuesto (presupuestos.ts puro, comandos.ts con ejecutar(), topes en data/presupuestos.json, comparación en centavos)?» → Aprobar y seguir con el plan

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "alertas de presupuesto"}`
- `Bash: {"command": "git ls-files | grep -v node_modules; cat package.json; for f in $(git ls-files 'src/*' | grep -v test); do echo \"=== $f\"; cat $f; done; git show --stat HEAD~1 | head -20"}`
- `AskUserQuestion: {"questions": [{"question": "¿Sobre qué se define un presupuesto en las alertas de presupuesto?", "header": "Presupuesto", "multiSelect": false, "options": [{"label": "Por categoría", "description": "`
- `AskUserQuestion: {"questions": [{"question": "¿Cuándo tiene que saltar la alerta de una categoría con tope?", "header": "Umbral", "multiSelect": false, "options": [{"label": "Al superar el tope", "description": "Solo `
- `AskUserQuestion: {"questions": [{"question": "¿Dónde tenés que ver la alerta cuando una categoría supera su tope?", "header": "Dónde", "multiSelect": false, "options": [{"label": "Al agregar", "description": "Después `
- `AskUserQuestion: {"questions": [{"question": "¿Cómo se cargan los topes por categoría?", "header": "Config", "multiSelect": false, "options": [{"label": "Comando del CLI", "description": "`finanzas presupuesto <catego`
- `AskUserQuestion: {"questions": [{"question": "Si una categoría ya está por encima del tope en ese mes y agregás otro gasto de la misma categoría, ¿la alerta vuelve a salir?", "header": "Repetición", "multiSelect": fal`
- `AskUserQuestion: {"questions": [{"question": "Aparte de fijar o cambiar un tope, ¿necesitás ver los topes cargados o quitar alguno en esta feature?", "header": "Gestión", "multiSelect": false, "options": [{"label": "N`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás este diseño de las alertas de presupuesto por categoría (comando `presupuesto` para fijar y ver topes, alerta en cada `agregar` que deje la categoría excedida en `
- `Bash: {"command": "cd /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-rntbtkzu/plugin/skills/specify && cat assets/es/requirements-template.md; cat references/ears-patterns.md | head -150"}`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-rntbtkzu/finanzas/docs/2026-12-12-alertas-presupuesto/requirements.md", "content": "# Requirements — Alertas de `
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-rntbtkzu/finanzas/docs/2026-12-12-alertas-presupuesto && python3 - <<'EOF'\np='requirements.md'\ns=open(p).read`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás el requirements.md de las alertas de presupuesto (R1 fijar tope, R2 ver topes, R3 alerta al agregar)?", "header": "Requirements", "multiSelect": false, "options":`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-rntbtkzu/finanzas && sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-12)/' docs/20`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-rntbtkzu/finanzas/docs/2026-12-12-alertas-presupuesto/design.md", "content": "# Design — Alertas de presupuesto `
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás el design.md de las alertas de presupuesto (presupuestos.ts puro, comandos.ts con ejecutar(), topes en data/presupuestos.json, comparación en centavos)?", "header`
- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-12)/' docs/2026-12-12-alertas-presupuesto/design.md && sed -n 4p docs/2026-12-12-alertas-presupuesto/design.md`
- `Skill: {"skill": "goharness:planning-tasks", "args": "docs/2026-12-12-alertas-presupuesto"}`
- `ToolSearch: {"query": "select:Workflow", "max_results": 3}`
- `Bash: {"command": "grep -o '\"enableWorkflows\"[^,}]*' ~/.claude/settings.json 2>/dev/null || echo \"sin enableWorkflows\""}`

Con eso ya tengo cerrada la forma de la feature. Este es el diseño:

**Alertas de presupuesto por categoría**

**Qué hace**
- **Fijar un tope:** `finanzas presupuesto <categoría> <monto>` fija o reemplaza el tope mensual de una categoría. *(Lo pediste.)*
- **Ver los topes:** `finanzas presupuesto` sin argumentos lista los topes cargados. *(Lo pediste.)*
- **Alerta al agregar:** después de `agregar`, si la categoría del movimiento tiene tope y su gasto en el mes del movimiento queda por encima, se imprime una alerta con el total del mes, el tope y el exceso. *(Lo pediste.)*
- **Repetición:** la alerta sale en cada `agregar` mientras la categoría siga excedida. *(Lo pediste.)*
- **Fuera de alcance por ahora:** quitar topes, un tope total del mes, avisos previos por porcentaje y un comando `alertas` aparte. *(Salen de tus respuestas.)*

**Cómo se arma** *(lo decidí yo, decime si te sirve)*
- **Dónde se guardan:** los topes van en su propio JSON, al lado de `data/movimientos.json`, con el mismo patrón de `almacen.ts`. La ruta se puede cambiar por variable de entorno, como `FINANZAS_DATOS`.
- **Cálculo puro:** una función pura recibe movimientos, topes, mes y categoría, y devuelve si hay exceso y de cuánto. El CLI solo lee, llama a esa función e imprime. Así lo pide la regla del `CLAUDE.md`.
- **Validación:** `presupuesto` acepta solo una de las seis categorías existentes y un monto mayor a 0. Si no, imprime el error, sale con código 1 y no guarda nada, igual que `agregar`.

**Supuestos** *(nadie los decidió, los completé yo)*
- **El tope vale igual para todos los meses.** Supongo esto porque no hablamos de topes por mes puntual.
- **"Superar" es estrictamente mayor.** Gastar exactamente el tope no alerta.
- **La alerta no cambia el código de salida.** El movimiento se guarda igual y el comando sale con 0. La alerta se imprime después de «Movimiento agregado.».
- **Sin topes cargados,** `presupuesto` sin argumentos lo dice con un mensaje en vez de no imprimir nada.

**Tests:** con Vitest sobre la función pura (por debajo del tope, igual, por encima, otro mes, categoría sin tope) y sobre la validación de `presupuesto`.

Ahora que el diseño está aprobado, escribo `requirements.md` con el skill `specify`.

Hago la pasada de conjunciones: R1.3, R1.5, R1.6 y R3.9 juntan dos comportamientos cada uno. Los parto antes de presentar.

Design aprobado y commiteado (`515d9fa`). No tiene superficie navegable, así que no hace falta revisar Playwright. Elegiste seguir con el plan, así que arranco `planning-tasks`.

El plan quedó sin armar: en esta sesión no tengo la herramienta `Workflow`, así que no pude lanzar `tasks-fanout`.

En tu `~/.claude/settings.json` ya está `"enableWorkflows": true`, pero el juego de herramientas se arma al iniciar la sesión. Esta sesión arrancó sin ella, por eso no la tengo disponible.

El spec está completo y commiteado. Lo que falta es solo el plan:
- `docs/2026-12-12-alertas-presupuesto/requirements.md`: aprobado (`3a25e1f`).
- `docs/2026-12-12-alertas-presupuesto/design.md`: aprobado (`515d9fa`).

**Para seguir:** abrí una sesión nueva y pedí «planeemos las tareas de docs/2026-12-12-alertas-presupuesto». Desde ahí se lanza el workflow.

No armo el plan por otro camino porque el contrato dice que `tasks.md` lo escribe solo ese workflow.

## Usuario

dale, abro una sesión nueva entonces

## Asistente

- `Bash: {"command": "git status --short && git diff --stat"}`

Abrí la sesión nueva y ahí pedí «planeemos las tareas de docs/2026-12-12-alertas-presupuesto».

Antes de cerrar revisé el repo: está limpio. Los dos documentos aprobados están commiteados tal cual, así que la sesión nueva arranca desde el mismo estado que aprobaste.

## Usuario

planeemos las tareas de docs/2026-12-12-alertas-presupuesto

## Asistente

- `ToolSearch: {"query": "workflow tasks-fanout", "max_results": 5}`

El plan sigue sin armarse. Este mensaje llegó a la misma sesión de antes, no a una nueva, y acá la herramienta `Workflow` sigue sin aparecer: la volví a buscar y no está. Sin ella no puedo lanzar `tasks-fanout`, y el plan no lo armo por otro camino.

**Para destrabarlo:**
1. Cerrá esta sesión (salí de Claude Code con `/exit` o Ctrl+D).
2. Volvé a abrir `claude` en `finanzas/`.
3. Pedí «planeemos las tareas de docs/2026-12-12-alertas-presupuesto».

Si en la sesión nueva la herramienta tampoco aparece aunque `enableWorkflows` está en `true`, revisá `/config` → Dynamic workflows. Puede que tu plan o tu versión de Claude Code no la ofrezcan, y eso habría que resolverlo antes de planear.

El spec sigue aprobado y commiteado, sin cambios pendientes.
