## Usuario

Del brainstorm quedó aprobado esto para el dashboard: un comando de CLI que para un mes dado muestra por categoría gastado, presupuestado, % usado y una alerta si pasa el 100%; las categorías que tienen gasto pero no presupuesto (o al revés) se muestran igual marcadas como "sin definir"; el cálculo va en una función pura testeable, separada de la impresión. Pasemos a la spec.

## Usuario (botón)

«Hoy el sistema no guarda presupuestos en ningún lado. ¿Cómo se cargan los presupuestos por categoría que va a leer el dashboard?» → Comando de CLI (Recomendado)

## Usuario (botón)

«¿El presupuesto de una categoría es el mismo para todos los meses, o se define mes a mes?» → Fijo mensual

## Usuario (botón)

«Si una categoría no tiene gasto en el mes NI presupuesto, ¿se muestra en el dashboard?» → No se muestra

## Usuario (botón)

«Si se corre el dashboard sin indicar el mes, ¿qué hace?» → Usa el mes actual

## Usuario (botón)

«¿Aprobás requirements.md del dashboard de presupuesto (R1–R4, en docs/2026-12-05-dashboard-presupuesto/)?» → Aprobar y seguir con diseño

## Usuario (botón)

«La alerta del dashboard se calcula sobre el % ya redondeado a entero, así que gastar 1004 con un presupuesto de 1000 (100,4%) no alerta. ¿Cómo debería decidirse la alerta?» → Gastado > presupuestado (Recomendado)

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas; git status --short; ls -R docs src 2>/dev/null | head -50; cat package.json; cat docs/pendie`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas; ls -a docs . ; cat src/*.ts; ls test* tests 2>/dev/null; git show --stat HEAD~1 | head -20"}`
- `AskUserQuestion: {"questions": [{"question": "Hoy el sistema no guarda presupuestos en ningún lado. ¿Cómo se cargan los presupuestos por categoría que va a leer el dashboard?", "header": "Presupuestos", "multiSelect":`
- `Bash: {"command": "sed -n 1,400p /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/plugin/skills/specify/references/ears-patterns.md | head -120"}`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas/docs/2026-12-05-dashboard-presupuesto/requirements.md", "content": "# Requirements — Dashboard`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas/docs/2026-12-05-dashboard-presupuesto/requirements.md", "old_string": " `
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas; sed -i '' 's/«Sin definir» se aplica a toda la fila en los dos casos del brainstorm (R2.8, R`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás requirements.md del dashboard de presupuesto (R1–R4, en docs/2026-12-05-dashboard-presupuesto/)?", "header": "Aprobación", "multiSelect": false, "options": [{"lab`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas; f=docs/2026-12-05-dashboard-presupuesto/requirements.md; sed -i '' 's/^> Estado: pendiente d`
- `AskUserQuestion: {"questions": [{"question": "La alerta del dashboard se calcula sobre el % ya redondeado a entero, así que gastar 1004 con un presupuesto de 1000 (100,4%) no alerta. ¿Cómo debería decidirse la alerta?`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas; f=docs/2026-12-05-dashboard-presupuesto/requirements.md; grep -n \"^6\\. WHEN\\|^7\\. WHEN\\`
- `Read: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas/docs/2026-12-05-dashboard-presupuesto/requirements.md", "offset": 76, "limit": 15}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas; f=docs/2026-12-05-dashboard-presupuesto/requirements.md\npython3 - \"$f\" <<'EOF'\nimport sy`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas/docs/2026-12-05-dashboard-presupuesto/design.md", "content": "# Design — Dashboard de presupue`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas/docs/2026-12-05-dashboard-presupuesto/design.md", "old_string": "Ocio   `
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás design.md del dashboard de presupuesto (docs/2026-12-05-dashboard-presupuesto/design.md)?", "header": "Aprobación", "multiSelect": false, "options": [{"label": "A`

Con eso alcanza. Escribo el `requirements.md`.

Paso de relectura buscando conjunciones: R2.8 juntaba tres comportamientos y R2.9 dos. Los separo.

Enmienda commiteada aparte (`fba7a55`). Ahora el diseño. No existe `docs/system/` ni hay features cerradas, así que este diseño crea sus primeras áreas.

Corrijo el ejemplo de salida, que en la fila de Ocio dejaba afuera la marca.

La spec del dashboard está escrita, pero el diseño espera tu aprobación. La pregunta de aprobación no llegó a tu pantalla, así que me detuve antes de seguir.

- **Requisitos:** aprobados y commiteados (`e090e48`), en `docs/2026-12-05-dashboard-presupuesto/requirements.md`. Hay cuatro grupos: definir el presupuesto, calcular el resumen del mes, el comando de dashboard y los códigos de error.
- **Un cambio a los requisitos:** al pasar al diseño vi que, con el % redondeado, gastar 1004 sobre 1000 (100,4%) no daba alerta. Elegiste que la alerta compare lo gastado contra lo presupuestado. Lo registré como enmienda en un commit aparte (`fba7a55`): R2.6 y R2.7 quedan marcados como obsoletos y los reemplazan R2.12 y R2.13.
- **Diseño:** escrito en `docs/2026-12-05-dashboard-presupuesto/design.md`, todavía sin commit.
  - Hay dos comandos nuevos: `finanzas presupuesto <categoría> <monto>` y `finanzas dashboard [AAAA-MM]`.
  - El cálculo y el formato son funciones puras, separadas de los archivos y de la consola.
  - Los presupuestos van en un archivo aparte, `data/presupuestos.json`.
  - No se agregan dependencias y `agregar` y `listar` no cambian.
  - Cada criterio tiene al menos un test asignado.
  - Como no hay interfaz, el paso 7 (e2e) no aplica.
- **Fuera de esta feature:** hoy `agregar` acepta cualquier categoría. El dashboard muestra esas categorías como «sin definir», y propongo anotar el arreglo en `docs/pendientes.md`.

Para seguir, contestá una de estas tres:
- **Aprobar y planear tareas:** registro la aprobación, hago el commit y arranco `planning-tasks`, que lanza varios agentes para armar `tasks.md`.
- **Aprobar, sigo después:** registro la aprobación, hago el commit y paro ahí.
- **Pedir cambios:** decime qué querés cambiar y te lo vuelvo a traer.

## Usuario

Aprobar, sigo después

## Asistente

- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-y1kcs5tq/finanzas; f=docs/2026-12-05-dashboard-presupuesto/design.md; sed -i '' 's/^> Estado: pendiente de apro`

El diseño quedó aprobado y commiteado (`062cefd`), y el repo no tiene cambios pendientes. Con eso la spec del dashboard está completa: requisitos y diseño, los dos aprobados.

El próximo paso es armar el plan de tareas con `planning-tasks`, que genera `tasks.md` lanzando varios agentes. Cuando quieras seguir, pedilo con «planeemos las tareas».

