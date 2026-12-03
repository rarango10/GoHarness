## Usuario

Necesito poder importar mis movimientos bancarios desde un CSV y que la app intente categorizarlos automáticamente.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Importar movimientos bancarios desde un CSV y categorizarlos automáticamente"}`
- `Bash: {"command": "git ls-files; cat package.json docs/pendientes.md README.md 2>/dev/null; for f in $(git ls-files | grep -E '\\.ts$'); do echo \"== $f\"; cat $f; done; ls docs data 2>/dev/null", "descript`

Arranco por el paso 1 (brainstorming): acordamos el diseño en el chat y no escribo archivos ni código hasta que lo apruebes.

**Lo que ya vi en el repo**

- Un movimiento tiene `fecha`, `descripcion`, `monto` y `categoria`. Las categorías son fijas: Comida, Transporte, Servicios, Ocio, Salud y Otros.
- `monto` es siempre positivo y significa gasto; `validarMovimiento` rechaza cero y negativos. Un extracto bancario suele traer también ingresos, y hoy **no hay forma de representarlos**.
- Los movimientos no tienen identificador, así que hoy nada distingue un duplicado de dos compras iguales.
- No hay lector de CSV ni dependencias de runtime.
- `docs/pendientes.md` todavía no existe, así que no hay pendientes que cruzar.

**Lo que queda por decidir** (de a una pregunta por vez)

1. Formato del CSV: uno fijo o varios bancos.
2. Ingresos y otros movimientos que no son gastos: ignorarlos o modelarlos.
3. Cómo se categoriza: reglas por palabra clave, tu historial o un servicio externo (tus datos saldrían de tu máquina).
4. Qué pasa con lo que no se puede categorizar y cómo se corrige.
5. Reimportar el mismo archivo o uno que se solapa con otro: cómo se detectan los duplicados.
6. Filas mal formadas: rechazar todo el archivo o importar lo válido e informar el resto.
7. Si se guarda directo o hay vista previa antes de confirmar.

**Primera pregunta: ¿de dónde sale el CSV?**

- **a) Un solo banco, formato fijo.** Es lo que recomiendo si hoy usás uno solo: es lo más simple y no impide agregar otro después.
- **b) Dos o más bancos**, cada uno con su formato. Decime cuáles.
- **c) Formato configurable**, donde indicás qué columna es cada cosa. Es más flexible, pero también más para construir y configurar.

Con cualquiera de las tres, pegame **el encabezado y 3 o 4 filas con los datos cambiados**: sin nombres, números de cuenta ni montos reales, pero con el formato intacto. Así veo el separador, el formato de fecha, los decimales y cómo se distinguen débitos de créditos. Si podés, incluí un ingreso.
