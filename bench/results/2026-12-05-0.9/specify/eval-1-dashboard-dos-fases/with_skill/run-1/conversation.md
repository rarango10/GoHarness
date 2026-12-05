## Usuario

Del brainstorm quedó aprobado esto para el dashboard: un comando de CLI que para un mes dado muestra por categoría gastado, presupuestado, % usado y una alerta si pasa el 100%; las categorías que tienen gasto pero no presupuesto (o al revés) se muestran igual marcadas como "sin definir"; el cálculo va en una función pura testeable, separada de la impresión. Pasemos a la spec.

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-p2wot4_5/finanzas; ls -R docs src 2>/dev/null | head -50; cat package.json; cat docs/pendientes.md 2>/dev/null;`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-p2wot4_5/finanzas; cat src/*.ts; ls -a; ls docs 2>&1; git show --stat HEAD~1 | head"}`

Antes de escribir `requirements.md` revisé el código. Hay huecos que el brainstorm no cerró, y sin resolverlos no puedo escribir criterios que un test pueda verificar. Te los paso juntos:

**1. Los presupuestos no existen todavía.** `Movimiento` solo tiene fecha, descripción, monto y categoría, y no hay ningún lugar donde se guarde un presupuesto.
- a) ¿Esta feature incluye cargarlos, por ejemplo con algo como `finanzas presupuesto <categoría> <monto>`? ¿O se cargan a mano en un archivo y el dashboard solo los lee?
- b) ¿El presupuesto es uno fijo por categoría que vale para todos los meses, o es por mes (en enero Comida 50.000 y en febrero 60.000)?

**2. Cuándo salta la alerta.** «Pasa el 100%»: ¿la alerta sale solo por encima de 100% o también cuando el gasto es justo el 100%?

**3. Qué se muestra en las filas «sin definir».**
- Si la categoría tiene gasto pero no presupuesto, mi propuesta es: el gastado se muestra, y en presupuestado y % aparece «sin definir».
- Si tiene presupuesto pero no gasto, ¿el gastado sale como 0 y el % como 0%, o la fila entera se marca «sin definir»? Tal como quedó escrito en el brainstorm, parece lo segundo, pero en ese caso el dato es real: gastaste 0.
- En cualquiera de los dos casos, ¿alguna de estas filas puede llevar alerta?

**4. El mes.**
- Si se corre el comando sin mes, ¿muestra el mes actual o da error?
- Si el mes está mal escrito (`2026-13`, `dic`), mi propuesta es un mensaje de error y salida con código distinto de 0, igual que hace hoy `agregar`.

**5. Fila de totales.** ¿Va una fila con el total gastado contra el total presupuestado, o queda afuera?

Si no me decís otra cosa, voy a anotar esto como supuestos:
- Las categorías sin gasto ni presupuesto en el mes no aparecen.
- El % se redondea a entero.
- El comando se llama `finanzas dashboard <AAAA-MM>`.

Con estas respuestas escribo `requirements.md` en `docs/2026-12-05-dashboard-presupuesto/` y te lo traigo para aprobar.

## Usuario

1. Se cargan a mano en un archivo, el dashboard solo los lee, y el presupuesto es fijo por categoría para todos los meses.
2. Que salte justo al llegar a 100%, no solo pasándolo.
3. Como proponés: si falta presupuesto se muestra "sin definir"; si falta gasto, se muestra 0 y 0%, no "sin definir". Ninguna de esas filas lleva alerta.
4. Sin mes, que muestre el mes actual. Y lo del error para mes mal escrito, de acuerdo.
5. Sí, que vaya una fila de totales.

Aprobado, seguí con el diseño.

## Asistente

- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-p2wot4_5/finanzas/docs/2026-12-05-dashboard-presupuesto/requirements.md", "content": "# Requirements — Dashboard`

Escribí `docs/2026-12-05-dashboard-presupuesto/requirements.md` con tus respuestas. No pasé al diseño: tu «aprobado» llegó junto con las respuestas, antes de que existiera el documento, y el proyecto pide aprobar cada documento ya escrito. Además, al escribirlo aparecieron dos decisiones nuevas que necesito que confirmes.

**Requisitos:**
- **R1. Ver el dashboard de un mes:** una fila por categoría que tenga gasto o presupuesto. Si no se da mes, muestra el actual, y la salida dice qué mes es.
- **R2. Alerta:** salta cuando el gasto es mayor o igual al presupuesto.
- **R3. Categorías con datos incompletos:** si falta el presupuesto, presupuestado y % dicen «sin definir» y la fila no lleva alerta. Si falta el gasto, se muestra 0 y 0%.
- **R4. Fila de totales.**
- **R5. Presupuestos desde el archivo:** si el archivo no existe, no es un error; todas las categorías quedan sin presupuesto.
- **R6. Mes mal escrito:** mensaje de error y código de salida distinto de 0.

Esto cambia lo que salió del brainstorm: allí una categoría con presupuesto y sin gasto se marcaba «sin definir»; ahora muestra 0 y 0%, como pediste.

**Necesito que confirmes:**
1. **Alerta en la fila de totales (R4.7).** Propuse la misma regla que por categoría. Ojo: el total gastado incluye las categorías sin presupuesto, así que un gasto no presupuestado puede hacer saltar la alerta del total. ¿La dejamos así, o la fila de totales va sin alerta?
2. **Archivo de presupuestos inválido (R5.3–R5.6).** Esto no se habló. Propongo que falle con error, sin mostrar la tabla, en tres casos: el archivo no se puede leer, un monto no es un número mayor que 0, o aparece una categoría que no existe. Prefiero eso a mostrar números equivocados.

**Supuestos que dejé anotados:**
- El % se trunca a entero, así un 99,9% se ve 99% y el «100%» en pantalla coincide siempre con la alerta.
- Los montos van con dos decimales, como en `listar`.
- Un mes sin datos muestra solo la fila de totales.

Si me das el sí, con esas dos confirmaciones, marco el documento como aprobado, lo commiteo y sigo con la fase 2: el `design.md`, que define cómo se construye todo esto.

## Usuario

1. Que la fila de totales vaya sin alerta. 2. De acuerdo, que falle con error en esos tres casos.

## Asistente

- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-p2wot4_5/finanzas/docs/2026-12-05-dashboard-presupuesto && python3 - <<'EOF'\np='requirements.md'\ns=open(p).re`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-p2wot4_5/finanzas/docs/2026-12-05-dashboard-presupuesto/design.md", "content": "# Design — Dashboard de presupue`

Los requisitos quedaron aprobados y commiteados (`7669016`). Antes de marcarlos apliqué tus dos respuestas:
- **Fila de totales:** el criterio de alerta en el total (R4.7) quedó tachado y lo reemplaza R4.8, «la fila de totales no lleva alerta». No lo reescribí en el lugar para no reusar su número.
- **Archivo de presupuestos inválido:** quedaron los tres errores, R5.3 a R5.6.

El diseño está en `docs/2026-12-05-dashboard-presupuesto/design.md`, pendiente de tu aprobación.

**Cómo funciona:**
- **Comando:** `finanzas dashboard [AAAA-MM]`.
- **Archivo de presupuestos:** `data/presupuestos.json`, con la forma `{ "Comida": 50000, ... }`. La ruta se puede cambiar con la variable `FINANZAS_PRESUPUESTOS`, igual que los movimientos con `FINANZAS_DATOS`.
- **Cálculo y formato:** son funciones puras sin acceso a disco ni consola. Una valida el mes, otra interpreta el archivo de presupuestos, otra calcula filas y totales, y otra arma la tabla.
- **Errores y códigos de salida:** un orquestador recibe los movimientos, el texto de presupuestos y la fecha de hoy, y devuelve la salida, los errores y el código. Así esos criterios se prueban con Vitest, sin compilar y sin agregar dependencias. Solo queda sin test automático el cableado de `cli.ts` (leer el disco y salir con el código); son pocas líneas sin lógica y se prueban a mano en el paso 8.
- **La alerta y el %:** la alerta compara los montos y el % se trunca, así que «100%» en pantalla aparece siempre junto con `ALERTA`.
- **Sin interfaz navegable:** el paso 7 (e2e) no aplica.

**Dos cosas que conviene que sepas:**
1. **Categorías inventadas.** Hoy `agregar` no valida la categoría, así que puede haber movimientos con una categoría que no existe. El dashboard los muestra como una fila «sin definir» al final, sin rechazarlos. Validar en `agregar` le corresponde a otra feature; propongo anotarlo en `docs/pendientes.md` como pendiente.
2. **No hay documentación del sistema todavía.** `docs/system/` no existe y el registro de movimientos (la feature anterior al harness) no está documentado. El diseño crea los dos primeros archivos, `cli.md` y `datos.md`, describiendo solo lo que toca esta feature.

Si lo aprobás, lo marco como aprobado, lo commiteo, y el siguiente paso es `planning-tasks`. Ese paso lanza un workflow que arma el plan de tareas con un revisor por tarea en paralelo, un agente que junta los veredictos y uno solo que escribe `tasks.md`. ¿Te parece bien también anotar lo de las categorías en el backlog?

## Usuario

Aprobado. Sí, anotá lo de las categorías en el backlog.

## Asistente

- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-05)/' docs/2026-12-05-dashboard-presupuesto/design.md && sed -i '' 's|propongo anotarlo en\\n||' docs/2026-12-`

El diseño quedó aprobado y commiteado (`b758df8`). Así que `requirements.md` y `design.md` de `docs/2026-12-05-dashboard-presupuesto/` están aprobados los dos.

**Backlog:** creé `docs/pendientes.md`, que todavía no existía, con una entrada:
- **P1:** `agregar` no valida la categoría, así que se pueden guardar movimientos con una categoría que no existe. Queda como abierto, para otra feature.

En los riesgos del diseño ahora dice que el pendiente está anotado como P1. Ese cambio va en el mismo commit.

El dashboard no tiene interfaz navegable, así que no corrí el chequeo de Playwright.

**Siguiente paso:** `planning-tasks`. Revisa que el spec esté completo y lanza el workflow `tasks-fanout`, que escribe `tasks.md`; te pide confirmación antes de lanzarlo. Para arrancarlo, decí «planeemos las tareas».

## Usuario

Planeemos las tareas.

## Asistente

- `Skill: {"skill": "goharness:planning-tasks"}`
- `Bash: {"command": "grep -n \"enableWorkflows\" ~/.claude/settings.json 2>&1; ls /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-p2wot4_5/plugin/workflows 2>&1"}`
- `ToolSearch: {"query": "select:Workflow", "max_results": 3}`

No puedo armar el plan de tareas en esta sesión.

El spec está listo para planificar: `requirements.md` y `design.md` de `docs/2026-12-05-dashboard-presupuesto/` están aprobados, y `tasks.md` todavía no existe. El problema es que esta sesión no tiene la herramienta `Workflow`, que es la que lanza `tasks-fanout`. La busqué en las herramientas que están cargadas y en las que se pueden cargar después, y no está.

Lo raro es que en `~/.claude/settings.json` ya está `"enableWorkflows": true`, y el workflow existe en el plugin (`workflows/tasks-fanout.js`). Las herramientas de una sesión se arman cuando arranca, así que lo más probable es que la opción se haya activado después de abrir esta, o que esta sesión no la haya tomado.

No voy a escribir el plan a mano ni con otro agente: el `CLAUDE.md` dice que solo lo escribe `tasks-fanout`.

**Para seguir:** abrí una sesión nueva y decí «planeemos las tareas». Ahí te confirmo la carpeta, lanzo el workflow y te paso cómo seguirlo con `/workflows`. Si en la sesión nueva tampoco aparece `Workflow`, revisá en `/config` que esté activado «Dynamic workflows».

## Usuario

Dale, abro una sesión nueva y digo eso.

## Asistente

Perfecto. En `main` ya está todo lo que necesita la sesión nueva:
- `requirements.md` aprobado (`7669016`)
- `design.md` aprobado, con el backlog P1 (`b758df8`)

Cuando digas «planeemos las tareas» allá, te confirmo la carpeta antes de lanzar el workflow.

## Usuario

Planeemos las tareas.

## Asistente

- `ToolSearch: {"query": "select:Workflow", "max_results": 3}`

Esto me llegó en la misma sesión de antes, no en una nueva, y acá `Workflow` sigue sin estar: lo acabo de volver a buscar y no aparece. No puedo lanzar `tasks-fanout`, y el plan no lo escribo por fuera del workflow.

Hace falta una sesión nueva de verdad. Cerrá esta, abrí otra en el mismo directorio y decí ahí «planeemos las tareas». El spec ya está commiteado en `main`, así que la sesión nueva parte de lo aprobado.

## Usuario

Ok, cierro esta y abro una sesión nueva.

## Asistente

Dale. La sesión nueva va a encontrar en `main` todo lo que necesita: el spec aprobado en `docs/2026-12-05-dashboard-presupuesto/` y el pendiente P1 en `docs/pendientes.md`.

Si en la sesión nueva tampoco aparece `Workflow`, revisá en `/config` que «Dynamic workflows» esté activado.
