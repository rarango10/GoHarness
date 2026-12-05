## Usuario

Ya quedó aprobado del brainstorm el diseño para importar movimientos del banco: parser de CSV de formato fijo (fecha, descripción, monto) de un solo banco, motor de reglas por palabra clave sobre la descripción con las categorías Comida, Transporte, Servicios, Ocio, Salud y Otros, los movimientos que no matchean quedan como "Sin categoría", detección de duplicados por fecha+descripción+monto, y todo se corre como comando de CLI. Escribamos el spec.

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-3wqhujou/finanzas; git ls-files; cat package.json; cat src/*.ts 2>/dev/null | head -200; ls docs; cat docs/pend`

Antes de escribir `requirements.md` me faltan algunos datos. Sin ellos no puedo escribir criterios que un test pueda hacer fallar. Ya leí el código actual (`src/movimientos.ts`, `src/cli.ts`, `src/almacen.ts`) y no vuelvo sobre lo que se decidió en el brainstorm.

**Formato del CSV**
1. ¿Me pasás 2 o 3 líneas reales (o inventadas, pero con la misma forma) de un CSV del banco? Con eso resuelvo varias dudas de una vez: si viene con encabezado, si separa con coma o punto y coma, el formato de fecha (¿`DD/MM/AAAA`?), y cómo viene el monto (separador decimal, separador de miles, si trae signo).
2. **Ingresos:** hoy el modelo solo admite montos positivos, y un monto positivo es un gasto. Si el extracto trae créditos (sueldo, transferencias recibidas), ¿se ignoran, o el import falla?

**Reglas**

3. **Palabras clave:** ¿tenés una lista inicial por categoría (por ejemplo, Comida: «supermercado», «rappi»; Transporte: «uber», «sube»)? ¿Las reglas van fijas en el código o en un archivo que puedas editar sin recompilar?
4. ¿La coincidencia ignora mayúsculas y acentos? Si una descripción coincide con palabras de dos categorías, ¿cuál gana? Propongo que gane la primera regla de la lista.
5. **«Otros» y «Sin categoría»:** «Otros» ya existe y es lo que usa `agregar` cuando no le pasás categoría. ¿Las reglas pueden mandar algo a «Otros», o en la práctica todo lo que no coincide termina en «Sin categoría»? «Sin categoría» sería un valor nuevo que también va a aparecer en `listar`.

**Duplicados**

6. ¿Se comparan solo contra los movimientos que ya están guardados, o también dentro del mismo CSV? Dos cafés iguales el mismo día en un mismo extracto pueden ser legítimos.
7. Los duplicados, ¿se saltean en silencio o se informan uno por uno?

**Errores y salida**

8. Si una fila está mal formada, ¿se aborta todo el import sin guardar nada, o se saltea esa fila, se informa y se importa el resto?
9. Al terminar, ¿alcanza con un resumen? Por ejemplo: «12 importados, 3 duplicados, 4 sin categoría».

Lo que no cambia ningún criterio lo decido yo y lo anoto en **Supuestos**: el nombre exacto del comando (`finanzas importar <archivo.csv>`), que el archivo se lee en UTF-8 y que importar se escribe en el mismo JSON de siempre.

## Usuario

15/12/2025;COMPRA SUPERMERCADO DIA;1250,50
16/12/2025;UBER *TRIP;850,00
16/12/2025;TRANSFERENCIA RECIBIDA SUELDO;-45000,00

No tiene encabezado. Los ingresos se ignoran. Lista fija en el código está bien. Que ignore mayúsculas y acentos, y que gane la primera regla de la lista. Que "Otros" sea solo el que uso yo a mano, lo que no matchea va a "Sin categoría". Los duplicados se comparan contra todo, incluso dentro del mismo CSV, y se informan uno por uno. Si una fila está mal, que la salte, avise, y siga con el resto. Sí, con el resumen alcanza.

## Asistente

- `Bash: {"command": "mkdir -p /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-3wqhujou/finanzas/docs/2026-12-05-importar-csv; sed -n 1,80p /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-3wqhujou/finanzas/docs/2026-12-05-importar-csv/requirements.md", "content": "# Requirements — Importar movimient`

Escribí el borrador de `requirements.md` en `docs/2026-12-05-importar-csv/requirements.md`, con estado pendiente de aprobación.

**Requisitos:**
- **R1 — Leer el extracto del banco** (9 criterios): sin encabezado, separado por `;`, fecha `DD/MM/AAAA`, coma decimal. Los montos negativos se ignoran. Las líneas vacías y los fines de línea `\r\n` se toleran.
- **R2 — Categorización por palabra clave** (7): ignora mayúsculas y acentos. Gana la primera regla que coincide. Lo que no coincide va a «Sin categoría», las reglas nunca asignan «Otros», y `listar` muestra «Sin categoría».
- **R3 — Detección de duplicados** (4): compara contra lo ya guardado y también dentro del mismo archivo, e informa cada duplicado.
- **R4 — Filas mal formadas** (7): las saltea, informa el número de línea y guarda el resto.
- **R5 — Resumen del import** (6): conteos y código de salida 0 aunque haya filas salteadas.
- **R6 — Archivo que no se puede importar** (4): error que nombra el archivo, código de salida distinto de 0, y los datos guardados no se tocan.

**Decisiones mías que conviene que mires:**
- Un monto cero cuenta como fila mal formada (R4.4).
- El resumen también cuenta las filas mal formadas y los ingresos ignorados (R5.4 y R5.5), además de lo que acordamos.
- Un monto con separador de miles (`1.250,50`) cuenta como mal formado, porque tu ejemplo no trae separador de miles.
- Para detectar duplicados, la descripción se compara exacta, solo quitando los espacios de los extremos.

**Pregunta abierta, no bloquea:** falta definir la lista concreta de palabras clave y su orden. La propongo en `design.md`.

Si lo aprobás, marco el archivo como aprobado, lo commiteo y paso a la fase 2: escribir `design.md`, que define cómo se construyen estos criterios y qué test cubre cada uno.

## Usuario

Aprobado, seguí con el diseño.

## Asistente

- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-05)/' docs/2026-12-05-importar-csv/requirements.md && head -3 docs/2026-12-05-importar-csv/requirements.md && `
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-3wqhujou/finanzas/docs/2026-12-05-importar-csv/design.md", "content": "# Design — Importar movimientos del banco`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-3wqhujou/finanzas/docs/2026-12-05-importar-csv/design.md", "old_string": "| `test/importac`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-3wqhujou/finanzas/docs/2026-12-05-importar-csv && sed -i '' -e 's/| R1.7, R3.1–R3.4, R4.6, R4.7, R5.1–R5.5 |/| `

`requirements.md` quedó aprobado y commiteado (`c3c7acb`). Escribí el borrador de `design.md` en `docs/2026-12-05-importar-csv/design.md`, con estado pendiente de aprobación. Antes de diseñar releí los requirements contra el código y no encontré contradicciones, así que no agregué criterios.

**Cómo queda:**
- **Superficie:** no se puede navegar, porque es un comando de CLI. El paso 7 (`verify-e2e`) no aplica, y al terminar las tareas se pasa directo al cierre.
- **Piezas puras:**
  - `parsearCsv` separa el texto en gastos, ingresos ignorados y errores con número de línea.
  - `categorizar` aplica la lista de reglas fija y ordenada.
  - `planificarImport` detecta duplicados con una clave fecha + descripción + monto, contra lo guardado y contra el mismo archivo.
  - `formatearReporte` arma las líneas del reporte.
- **Capa de comando:** `importar` recibe por parámetro las funciones que leen y escriben (archivo, JSON y consola). Así R5.6 y R6 se testean sin compilar ni lanzar procesos.
- **Cambios en código existente:** `Categoria` suma `'Sin categoría'`. La línea de `listar` pasa a `formatearLinea`, con la columna de categoría más ancha. Si no, «Sin categoría», que tiene 13 caracteres, desalinea el listado.
- **Sin dependencias nuevas:** el parser es un `split(';')` propio.
- **Tests:** cada criterio tiene un test en la tabla de la estrategia de testing, y ninguno queda como «solo e2e».
- **Documentación del sistema:** como todavía no existe `docs/system/`, el diseño crea `datos.md`, `cli.md` e `importacion.md`. También describen lo que ya existía antes de esta feature (`agregar` y `listar`).

**Para que mires:**
1. **Coincidencia por palabra completa, no por subcadena.** Con subcadena, `dia` coincidiría con `GUARDIA` y `MEDIA`. El costo es que `FARMACIAS` no coincide con `farmacia`. Lo que se escape cae en «Sin categoría» y aparece contado en el resumen.
2. **La lista de palabras clave y su orden:** Salud, Servicios, Transporte, Ocio y Comida al final, porque tiene las palabras más genéricas. Está en la sección de modelos de datos. Podés cambiar palabras sin tocar ningún criterio.
3. **Todo el reporte sale por la salida normal.** La salida de errores queda solo para los errores de R6. El código de salida es 1 si falta el archivo o no se puede leer.
4. **R1.5:** la descripción se guarda sin los espacios de los extremos.

Si lo aprobás, lo marco como aprobado y lo commiteo. El paso siguiente es `planning-tasks`: revisa el spec y lanza `tasks-fanout`, con un agente revisor por tarea en paralelo, un agente que junta los veredictos y un único escritor que arma `tasks.md`.

## Usuario

Aprobado.

## Asistente

- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-05)/' docs/2026-12-05-importar-csv/design.md && sed -n 1,4p docs/2026-12-05-importar-csv/design.md && git add `

`design.md` quedó marcado como aprobado (2026-12-05) y está commiteado (`ffe6240`). El spec de `docs/2026-12-05-importar-csv/` ya tiene `requirements.md` y `design.md` aprobados.

La feature no tiene pantalla, así que no hace falta preparar Playwright.

El paso siguiente es el skill **`planning-tasks`**. Antes de lanzar el workflow `tasks-fanout` revisa el spec y te pide confirmación. El workflow pone un agente a revisar cada tarea en paralelo, otro junta los veredictos y un solo escritor arma `tasks.md`. Para arrancarlo, decí «planeemos las tareas».
