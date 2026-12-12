## Usuario

Del brainstorm quedó aprobado esto para el dashboard: un comando de CLI que para un mes dado muestra por categoría gastado, presupuestado, % usado y una alerta si pasa el 100%; las categorías que tienen gasto pero no presupuesto (o al revés) se muestran igual marcadas como "sin definir"; el cálculo va en una función pura testeable, separada de la impresión. Pasemos a la spec.

## Usuario (botón)

«¿De dónde salen los presupuestos por categoría? Hoy el proyecto solo guarda movimientos; no existe ningún dato de presupuesto.» → Comando para definirlos

## Usuario (botón)

«¿El presupuesto de una categoría es el mismo para todos los meses, o se define mes a mes?» → Por mes: Cada mes tiene sus propios presupuestos; un mes sin presupuestos muestra todo como "sin definir".

## Usuario (botón)

«¿Qué pasa si se corre el dashboard sin mes, o con un mes mal escrito (que no es AAAA-MM)?» → Sin mes = mes actual

## Usuario (botón)

«¿Con qué precisión se muestra el % usado?» → Entero redondeado

## Usuario (botón)

«¿Aprobás el requirements.md del dashboard de presupuesto (R1–R5)?» → Aprobar y seguir al diseño

## Usuario (botón)

«Los movimientos pueden tener categorías fuera de la lista conocida (agregar no valida). ¿Cómo las trata el dashboard? Lo que elijas entra como criterio nuevo R2.9 en requirements.md.» → Al final, alfabético

## Usuario (botón)

«¿Aprobás el design.md del dashboard de presupuesto?» → Aprobar, sigo después

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pnfqog9n/finanzas; git ls-files | grep -v node_modules; cat package.json; ls docs; cat docs/pendientes.md 2>/de`
- `AskUserQuestion: {"questions": [{"question": "¿De dónde salen los presupuestos por categoría? Hoy el proyecto solo guarda movimientos; no existe ningún dato de presupuesto.", "header": "Origen", "multiSelect": false, `
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pnfqog9n/finanzas/docs/2026-12-12-dashboard-presupuesto/requirements.md", "content": "# Requirements — Dashboard`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás el requirements.md del dashboard de presupuesto (R1–R5)?", "header": "Aprobación", "multiSelect": false, "options": [{"label": "Aprobar y seguir al diseño", "desc`
- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-12)/' docs/2026-12-12-dashboard-presupuesto/requirements.md && head -3 docs/2026-12-12-dashboard-presupuesto/r`
- `AskUserQuestion: {"questions": [{"question": "Los movimientos pueden tener categorías fuera de la lista conocida (agregar no valida). ¿Cómo las trata el dashboard? Lo que elijas entra como criterio nuevo R2.9 en requi`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pnfqog9n/finanzas/docs/2026-12-12-dashboard-presupuesto && python3 - <<'EOF'\np='requirements.md'\ns=open(p).re`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pnfqog9n/finanzas && git add docs && git commit -q -m \"Enmienda dashboard-presupuesto: R2.9\n\nCo-Authored-By:`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pnfqog9n/finanzas/docs/2026-12-12-dashboard-presupuesto/design.md", "content": "# Design — Dashboard de presupue`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás el design.md del dashboard de presupuesto?", "header": "Aprobación", "multiSelect": false, "options": [{"label": "Aprobar y planear tareas", "description": "Regis`
- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-12)/' docs/2026-12-12-dashboard-presupuesto/design.md && grep -n \"^> Estado\" docs/2026-12-12-dashboard-presu`

Antes de escribir, leí el código actual (`movimientos.ts`, `almacen.ts`, `cli.ts`). Faltan algunos datos que el brainstorm no fijó y que cambian criterios testeables. Te los pregunto todos juntos:

Con eso alcanza. Escribo el `requirements.md`.

La spec del dashboard está aprobada y commiteada, con los dos documentos en `docs/2026-12-12-dashboard-presupuesto/`:

- **`requirements.md`** (`b56ca11`): cinco requirements, R1 a R5. R1 define el presupuesto por mes, R2 muestra el dashboard, R3 es la alerta, R4 marca las categorías "sin definir" y R5 elige el mes.
- **Criterio nuevo R2.9** (`8950416`): lo agregué durante el diseño, con tu respuesta. Como `agregar` no valida la categoría, puede haber gastos con categorías fuera de la lista; el dashboard las muestra al final, en orden alfabético.
- **`design.md`** (`ec6245d`): agrega dos comandos de CLI, `presupuesto` y `dashboard`. Los presupuestos van en su propio archivo, `data/presupuestos.json`. Todos los cálculos y el formato de la tabla son funciones puras, y los montos se suman en centavos enteros. Ningún criterio depende del e2e: el paso 7 no aplica porque es una CLI.

Como elegiste seguir después, me detuve acá. El próximo paso es **`planning-tasks`**, que lanza el workflow `tasks-fanout` para armar `tasks.md`. Se pide con «planeemos las tareas».
