## Usuario

Necesito poder importar mis movimientos bancarios desde un CSV y que la app intente categorizarlos automáticamente.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Importar movimientos bancarios desde un CSV y categorizarlos automáticamente."}`
- `Bash: {"command": "git ls-files && echo --- && ls -R docs 2>/dev/null; echo ---; cat docs/pendientes.md docs/INDEX.md 2>/dev/null; ls docs/system 2>/dev/null; echo ---; cat package.json; for f in $(git ls-f`
- `AskUserQuestion: {"questions": [{"question": "¿Cómo es el CSV que exporta tu banco? Me sirven las columnas, el separador y el formato de fecha y de monto. Por ejemplo: `Fecha;Concepto;Importe` con `05/12/2026;SUPERMER`

Todavía no tengo el diseño: la primera pregunta quedó sin respuesta, así que freno acá. No escribí código ni spec.

**Pregunta pendiente: ¿cómo es el CSV de tu banco?** Esto define el importador. Me sirven 2 o 3 líneas reales con los datos sensibles cambiados, o que me digas cuál de estos casos es el tuyo:
- **Un solo banco con formato fijo:** el importador se ajusta solo a ese archivo.
- **Varios bancos con formatos distintos:** hace falta un mapeo de columnas configurable.
- **Un formato propio y simple** (`fecha,descripcion,monto`) que vos adaptás antes de importar.

**Lo que voy a preguntar después, también de a una:**
1. **Cómo se elige la categoría:** reglas por palabra clave en la descripción (por ejemplo «UBER» → Transporte), escritas a mano o aprendidas de lo que ya categorizaste. Lo que no coincida con ninguna regla, ¿va a `Otros` o queda marcado para revisar?
2. **Ingresos:** hoy `monto` positivo es gasto y la validación rechaza montos menores o iguales a cero. ¿Los créditos del CSV (sueldo, transferencias recibidas) se saltean o se importan?
3. **Duplicados:** si importás dos veces un CSV o dos que se solapan, ¿se detectan las repeticiones (misma fecha, descripción y monto) o se cargan igual?
4. **Filas mal formadas:** si una fila tiene un error, ¿se importa el resto y se informa cuál falló, o no se importa nada?
5. **Confirmación:** ¿se importa directo, o primero se muestra una vista previa con las categorías propuestas para que la confirmes?

Con esas respuestas te propongo uno o dos enfoques y el diseño para que lo apruebes. Después de eso, el paso siguiente es el spec (`specify`).

