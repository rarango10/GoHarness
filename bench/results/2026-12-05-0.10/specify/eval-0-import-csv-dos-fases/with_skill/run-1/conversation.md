## Usuario

Ya quedó aprobado del brainstorm el diseño para importar movimientos del banco: parser de CSV de formato fijo (fecha, descripción, monto) de un solo banco, motor de reglas por palabra clave sobre la descripción con las categorías Comida, Transporte, Servicios, Ocio, Salud y Otros, los movimientos que no matchean quedan como "Sin categoría", detección de duplicados por fecha+descripción+monto, y todo se corre como comando de CLI. Escribamos el spec.

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "git ls-files && ls docs; cat docs/pendientes.md 2>/dev/null; cat package.json; for f in $(git ls-files 'src/*'); do echo \"== $f\"; cat $f; done; ls docs/*/ ; cat docs/INDEX.md 2>/dev/nul`
- `Bash: {"command": "cd /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-ou1kzctk/plugin/skills/specify && cat assets/es/requirements-template.md references/ears-patterns.md"}`

Antes de escribir `requirements.md` me faltan algunos datos. Sin ellos no puedo escribir criterios que se puedan testear. Leí el código: hoy un movimiento tiene `fecha` AAAA-MM-DD, `descripcion`, `monto` positivo = gasto y `categoria` entre las 6 que nombraste. Estas son las preguntas:

**Formato del CSV**
1. **Encabezado:** ¿la primera línea es un encabezado que hay que saltear, o son datos desde la primera fila?
2. **Separador:** ¿`,` o `;`? ¿Las descripciones pueden venir entre comillas con el separador adentro?
3. **Fecha:** ¿en qué formato viene? Por ejemplo `DD/MM/AAAA` o `AAAA-MM-DD`.
4. **Monto:** ¿el separador decimal es `.` o `,`? ¿Trae separador de miles? ¿Los gastos vienen en negativo, como suelen exportar los bancos, o en positivo? Si el archivo trae ingresos (créditos), ¿se ignoran o se importan?
   Te pido una fila de ejemplo tal cual la exporta el banco, con datos inventados. Eso contesta las cuatro de una.

**Filas con problemas**
5. Si una fila está mal (fecha inválida, monto no numérico, columnas de menos), ¿se saltea, se informa y se sigue con el resto? ¿O se aborta todo el archivo sin importar nada?

**Reglas por palabra clave**
6. **Palabras clave:** ¿las tenés definidas? Por ejemplo: Comida → `supermercado`, `rappi`; Transporte → `uber`, `sube`. ¿Las propongo yo como punto de partida?
7. **Dónde viven las reglas:** ¿fijas en el código, o en un archivo que puedas editar sin tocar código?
8. **Coincidencias:** asumo que no distingue mayúsculas de minúsculas y que busca la palabra en cualquier parte de la descripción. Si una descripción coincide con dos categorías, ¿gana la primera regla en el orden definido?

**Duplicados**
9. ¿Un movimiento cuenta como duplicado solo frente a lo ya guardado, o también dentro del mismo archivo? Si el CSV trae dos filas idénticas, ¿se importa una o las dos? Puede haber dos cafés iguales el mismo día.

**«Sin categoría» y la salida**
10. Hoy `agregar` usa `Otros` por defecto. «Sin categoría» sería un valor nuevo que se guarda, distinto de `Otros`, y que aparece así en `listar`. ¿Es así?
11. Al terminar, ¿alcanza con un resumen de importados, duplicados salteados, filas con error y sin categoría? ¿O querés ver también el detalle de cada movimiento?

Si algo te da igual, decímelo: elijo la opción razonable y la anoto en **Supuestos**.

## Usuario

Che, no tengo el archivo del banco a mano ahora. Elegí vos lo más simple para cada punto y anotalo en Supuestos, y seguí con el diseño técnico.

## Usuario (botón)

«¿Aprobás requirements.md de 'Importar movimientos del banco' (R1 leer CSV, R2 categorizar, R3 duplicados, R4 guardar e informar), con los supuestos de formato anotados?» → Aprobar y seguir con el diseño

## Usuario (botón)

«¿Aprobás design.md de 'Importar movimientos del banco' (funciones puras parsearCsv/categorizar/importar, comandoImportar en el borde, 'Sin categoría' en el tipo, sin dependencias nuevas)?» → Aprobar, sigo después

## Asistente

- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-ou1kzctk/finanzas/docs/2026-12-05-importar-csv/requirements.md", "content": "# Requirements — Importar movimient`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-ou1kzctk/finanzas/docs/2026-12-05-importar-csv/requirements.md", "old_string": "    THE SY`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-ou1kzctk/finanzas/docs/2026-12-05-importar-csv/requirements.md", "old_string": "(R1.6–R1.1`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás requirements.md de 'Importar movimientos del banco' (R1 leer CSV, R2 categorizar, R3 duplicados, R4 guardar e informar), con los supuestos de formato anotados?", `
- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-05)/' docs/2026-12-05-importar-csv/requirements.md && head -3 docs/2026-12-05-importar-csv/requirements.md && `
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-ou1kzctk/finanzas/docs/2026-12-05-importar-csv/design.md", "content": "# Design — Importar movimientos del banco`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás design.md de 'Importar movimientos del banco' (funciones puras parsearCsv/categorizar/importar, comandoImportar en el borde, 'Sin categoría' en el tipo, sin depen`
- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-05)/' docs/2026-12-05-importar-csv/design.md && sed -n 3,4p docs/2026-12-05-importar-csv/design.md && git add `

Escribí `requirements.md` con las opciones más simples, como pediste. Antes de pasar al diseño técnico te pido que lo apruebes: el diseño se apoya en estos criterios y vos todavía no los viste.

**Archivo:** `docs/2026-12-05-importar-csv/requirements.md`

**Requisitos:**
- **R1 — Leer el CSV del banco** (11 criterios): una fila del archivo da un movimiento. El encabezado y las líneas vacías se saltean. Si el archivo no existe, el comando muestra la ruta y termina con error. Las filas mal formadas se descartan y se informan con su número de línea y el motivo.
- **R2 — Categorizar por palabra clave** (5): sin distinguir mayúsculas. Si coinciden dos categorías, gana la primera de la lista. Lo que no coincide queda como «Sin categoría», y `listar` lo muestra así.
- **R3 — No duplicar** (3): se compara contra lo ya guardado. Importar dos veces el mismo archivo no agrega nada. Dos filas idénticas dentro del mismo archivo se importan las dos.
- **R4 — Guardar e informar** (6): al terminar muestra cuántos importó, cuántos duplicados salteó, cuántas filas descartó por error y cuántos quedaron sin categoría. Si el archivo se pudo leer, sale con código 0.

**Supuestos principales** (están todos en el archivo):
- El CSV viene con encabezado y separador `,`, sin comillas.
- Las columnas son fecha, descripción y monto.
- La fecha viene como `AAAA-MM-DD`.
- El monto usa punto decimal, sin miles, y los gastos vienen en positivo. Un crédito se descarta como error.
- Las reglas son fijas en el código. La lista de palabras clave la propongo en el diseño.
- «Sin categoría» es un valor nuevo que se guarda, distinto de `Otros`.

**Pregunta abierta:** estos supuestos de formato no salen del archivo real del banco. Cuando tengas un export a mano, conviene compararlo antes de implementar la tarea del parser. Si es distinto (`;`, `DD/MM/AAAA`, coma decimal, gastos en negativo), se corrige R1 con una enmienda corta. Reglas, duplicados y resumen no dependen del formato.

Lo registré en `requirements.md` y lo commiteé (`e7fa8fe`). Paso al diseño. `docs/system/` no existe y todavía no hay ninguna feature cerrada, así que este diseño arma sus primeras áreas.

El spec de la importación ya está aprobado: `requirements.md` y `design.md`, cada uno con su commit (`e7fa8fe` y `972b416`). Los dos están en `docs/2026-12-05-importar-csv/`.

Como pediste, elegí la opción más simple para cada dato que faltaba y lo anoté en **Supuestos**. Lo más importante: el formato del CSV se definió sin ver un export real del banco. Supuse que viene con encabezado, separado por `,`, con fecha `AAAA-MM-DD` y los gastos en positivo. Cuando tengas un archivo a mano, conviene compararlo antes de implementar la tarea del parser. Si es distinto, se corrige con una enmienda corta y el cambio queda dentro de `src/csv.ts` y sus tests.

Quedan dos cosas sin hacer porque necesitan tu sí:
- **Corregir un supuesto:** `requirements.md` dice que `agregar` no acepta «Sin categoría», pero hoy acepta cualquier texto como categoría. Se arregla cambiando la redacción, sin tocar ningún criterio.
- **Anotar en `docs/pendientes.md`** que `agregar` no valida la categoría. No es parte de esta feature.

El siguiente paso es el plan de tareas con `planning-tasks`: decí «planeemos las tareas» cuando quieras seguir. No hace falta el chequeo de Playwright, porque es una CLI y no tiene pantalla.

