## Usuario

Necesito poder importar mis movimientos bancarios desde un CSV y que la app intente categorizarlos automáticamente.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Importar movimientos bancarios desde un CSV y categorizarlos automáticamente."}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-c0btyovm/finanzas; git ls-files; echo ---; ls docs docs/system 2>/dev/null; cat docs/INDEX.md docs/pendientes.m`
- `AskUserQuestion: {"questions": [{"question": "¿Qué forma tiene el CSV que exportás de tu banco? Lo que más define el importador es si las columnas son siempre las mismas.", "header": "Formato CSV", "multiSelect": fals`

No hay nadie para contestar en esta corrida, así que freno acá. Todavía no escribí ningún archivo ni código.

**Qué revisé:** el repo tiene los comandos `agregar` y `listar`. Cada movimiento lleva fecha, descripción, monto positivo (gasto) y una de seis categorías fijas: Comida, Transporte, Servicios, Ocio, Salud y Otros. Los datos se guardan en `data/movimientos.json`. No hay `docs/` ni `docs/pendientes.md`, así que no hay pendientes del backlog para sumar a esta feature.

**Qué falta decidir.** Necesito estas respuestas antes de proponer un diseño. Te las voy a preguntar de a una:

1. **Formato del CSV:** ¿siempre exportás del mismo banco con columnas fijas, de varios bancos, o preferís un formato propio y genérico? Si es un solo banco, pegame el encabezado y un par de filas con datos inventados.
2. **Cómo se categoriza:** ¿alcanza con reglas por palabra clave en la descripción (por ejemplo, «UBER» → Transporte)? ¿Las reglas van fijas en el código o en un archivo que vos editás? ¿O querés que aprenda de los movimientos que ya categorizaste?
3. **Lo que no se puede categorizar:** ¿se guarda como `Otros` o te pregunta en el momento?
4. **Signo e ingresos:** hoy un monto positivo es un gasto. ¿Qué hacemos con los créditos o ingresos del extracto: se ignoran o se rechazan?
5. **Duplicados:** si importás dos veces el mismo extracto, ¿hay que detectar los movimientos repetidos?
6. **Filas inválidas:** si una fila trae una fecha o un monto mal formado, ¿se aborta toda la importación o se saltea esa fila y se informa?
7. **Vista previa:** ¿la importación guarda directamente, o primero muestra el resultado y pide confirmación?

Cuando lo retomemos, arranco por la pregunta 1. Con las respuestas te propongo un diseño para aprobar, y recién después sigue `specify`.
