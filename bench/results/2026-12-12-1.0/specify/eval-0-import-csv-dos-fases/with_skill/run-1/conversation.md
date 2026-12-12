## Usuario

Ya quedó aprobado del brainstorm el diseño para importar movimientos del banco: parser de CSV de formato fijo (fecha, descripción, monto) de un solo banco, motor de reglas por palabra clave sobre la descripción con las categorías Comida, Transporte, Servicios, Ocio, Salud y Otros, los movimientos que no matchean quedan como "Sin categoría", detección de duplicados por fecha+descripción+monto, y todo se corre como comando de CLI. Escribamos el spec.

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-qkwmznhm/finanzas; git ls-files; cat package.json; ls docs docs/*; cat docs/pendientes.md 2>/dev/null; cat src/`
- `Bash: {"command": "cat /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-qkwmznhm/plugin/skills/specify/references/ears-patterns.md"}`

Antes de escribir `requirements.md` leí el código actual: `Movimiento` con `fecha` AAAA-MM-DD, `monto` positivo para gasto, `categoria` sin "Sin categoría", y los datos en el JSON de `FINANZAS_DATOS`. El brainstorm dejó clara la forma de la feature. Faltan algunos datos sin los cuales no puedo escribir criterios que se puedan testear. Te dejo todo junto, cada uno con una propuesta; podés contestar «ok a todo» o corregir solo los que no te sirvan.

**Formato del CSV**
1. **Fecha en el archivo:** ¿`DD/MM/AAAA`? (propuesta: sí, y se guarda convertida a AAAA-MM-DD)
2. **Separador de columnas y decimal:** ¿`;` entre columnas y `,` decimal (`1234,56`)? ¿O `,` y `.`? ¿Los montos traen separador de miles (`1.234,56`)?
3. **Encabezado:** ¿la primera línea es un encabezado que se ignora? (propuesta: sí)
4. **Signo del monto:** ¿cómo vienen los gastos: negativos (`-1500,00`) o positivos? ¿Y los créditos (sueldo, reintegros)? Propuesta: el banco exporta los gastos en negativo, se guardan como monto positivo, y **los créditos se ignoran** y se cuentan en el resumen, porque hoy el modelo solo tiene gastos.

**Reglas de categorización**
5. **Origen de las reglas:** ¿las palabras clave quedan fijas en el código o en un archivo que editás vos? Propuesta: archivo JSON editable, con un set inicial. Si van fijas, decime las palabras de cada categoría, o las propongo yo y las revisás.
6. **Cómo se compara:** propuesta: no distingue mayúsculas de minúsculas ni tildes, y la palabra puede estar en cualquier parte de la descripción.
7. **Si matchean varias reglas:** propuesta: gana la primera en el orden del archivo.

**Duplicados**
8. **Contra qué se compara:** ¿contra lo ya guardado y también entre filas repetidas del mismo archivo? Propuesta: las dos cosas. Dentro del archivo se queda la primera aparición.
9. **Comparación de la descripción:** ¿exacta o ignorando mayúsculas y espacios de más? Propuesta: exacta después de recortar los espacios de los bordes.

**Errores y salida**
10. **Fila inválida** (fecha mal, monto no numérico, columnas de menos): ¿se saltea y se informa al final, o se aborta todo sin guardar nada? Propuesta: se aborta todo y se informa número de línea y motivo, así nunca queda un import a medias.
11. **Resumen al terminar:** propuesta: cantidad de importados, de duplicados salteados, de créditos ignorados y de "Sin categoría".
12. **Código de salida:** propuesta: 0 si importó (aunque haya cero nuevos por duplicados) y distinto de 0 ante archivo inexistente o fila inválida. Si no te importa el valor exacto, lo dejo como supuesto.

Con tus respuestas escribo `docs/2026-12-12-importar-csv/requirements.md` y te lo traigo para aprobar.

## Usuario

Ok a todo.

## Usuario (botón)

«¿Aprobás requirements.md de la importación de CSV (R1–R6, 49 criterios)?» → Aprobar y seguir con el diseño

## Usuario (botón)

«¿Agrego R3.15 a requirements.md? (Si no definiste reglas propias, la primera importación escribe el conjunto inicial en el lugar donde las editás.)» → Sí, agregarlo

## Usuario (botón)

«¿Aprobás design.md de la importación de CSV?» → Aprobar, sigo después

## Asistente

- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-qkwmznhm/finanzas/docs/2026-12-12-importar-csv/requirements.md", "content": "# Requirements — Importar movimient`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-qkwmznhm/finanzas/docs/2026-12-12-importar-csv && python3 - <<'EOF'\np='requirements.md'; s=open(p).read()\ns=s`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás requirements.md de la importación de CSV (R1–R6, 49 criterios)?", "header": "Requisitos", "multiSelect": false, "options": [{"label": "Aprobar y seguir con el dis`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-qkwmznhm/finanzas && sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-12)/' docs/20`
- `AskUserQuestion: {"questions": [{"question": "¿Agrego R3.15 a requirements.md? (Si no definiste reglas propias, la primera importación escribe el conjunto inicial en el lugar donde las editás.)", "header": "R3.15", "m`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-qkwmznhm/finanzas/docs/2026-12-12-importar-csv && python3 - <<'EOF'\np='requirements.md'; s=open(p).read()\ns=s`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-qkwmznhm/finanzas/docs/2026-12-12-importar-csv/design.md", "content": "# Design — Importar movimientos del banco`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás design.md de la importación de CSV?", "header": "Diseño", "multiSelect": false, "options": [{"label": "Aprobar y planear tareas", "description": "Registro y commi`
- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-12)/' docs/2026-12-12-importar-csv/design.md && grep -n \"^> Estado\" docs/2026-12-12-importar-csv/design.md &`

Repaso de conjunciones: R1.5, R3.8 y R3.9 juntan más de un comportamiento cada uno. Los parto antes de presentar. Todavía nadie cita esos ids, así que puedo reordenar.

El diseño está escrito en `docs/2026-12-12-importar-csv/design.md`. Antes hice dos commits: la aprobación de requirements y la enmienda que agrega R3.15.

**Cómo se arma:**
- **Comando:** `finanzas importar <archivo.csv>`. Todo se calcula en memoria con funciones puras y se escribe una sola vez al final, solo si no hubo errores. Eso da la atomicidad de R5.
- **Piezas nuevas:**
  - `csv-banco.ts` (puro): lee el CSV y valida las filas.
  - `reglas.ts` (puro): conjunto inicial, validación y categorización.
  - `importar.ts` (puro): duplicados y resumen.
  - `comando-importar.ts`: hace la lectura y escritura de archivos y devuelve código, salida y errores sin tocar `process`. Así los códigos de salida se prueban con archivos temporales, sin build.
- **Archivos que se extienden:** `almacen.ts`, `movimientos.ts` (suma "Sin categoría" como `CategoriaGuardada`, aparte de las seis categorías que una regla puede usar) y `cli.ts`.
- **Reglas:** un array JSON en `data/reglas.json` (lo podés cambiar con `FINANZAS_REGLAS`); el orden del array es la prioridad. Si no existe, se crea con el conjunto inicial. La tabla de palabras está en el design y conviene que la revises: Otros arranca sin palabras.
- **Duplicados:** se comparan fecha + descripción recortada + monto en centavos, para que los decimales no fallen.
- **Sin interfaz navegable:** no hay paso 7 (e2e); al terminar las tareas se pasa directo al cierre.
- **Sin dependencias nuevas.**

**Tests:** la tabla de testing cubre los 50 criterios, de R1.1 a R6.5, más R3.15.

**`docs/system/`:** todavía no existe. El design propone crear `cli.md`, `datos.md` e `importacion.md`, que se escriben al cerrar la feature.

**Riesgos anotados:**
- Si el proceso se corta a mitad de la escritura, el JSON de movimientos puede quedar truncado. Ya pasa hoy con `agregar` y ningún criterio lo pide.
- La búsqueda por subcadena puede dar falsos positivos.
- "Sin categoría" desalineaba `listar`; el design sube el ancho de esa columna para corregirlo.

Los requisitos y el diseño de la importación están aprobados, cada uno con su commit en `main`. Los dos documentos están en `docs/2026-12-12-importar-csv/`:

- `requirements.md`: 6 requisitos y 50 criterios. Quedó aprobado con un criterio agregado después: R3.15, que hace que la primera importación escriba el archivo de reglas iniciales para que lo puedas editar.
- `design.md`: describe cómo se arma. La feature no tiene interfaz navegable, así que no lleva verificación e2e: al terminar las tareas pasa directo al cierre.

Commits: `538a114` (requirements), `141b19a` (R3.15), `3ce6422` (design).

Antes de planear conviene que revises la tabla de palabras clave iniciales del design. Las elegí yo, y Otros arranca sin ninguna.

El próximo paso es el plan de tareas: cuando quieras, decí «planeemos las tareas».
