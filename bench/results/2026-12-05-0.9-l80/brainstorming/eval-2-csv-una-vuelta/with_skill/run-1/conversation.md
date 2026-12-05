## Usuario

Necesito poder importar mis movimientos bancarios desde un CSV y que la app intente categorizarlos automáticamente.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Importar movimientos bancarios desde un CSV y categorizarlos automáticamente."}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-s89gpxkl/finanzas; ls -R docs src 2>/dev/null | head -50; cat docs/system/* docs/INDEX.md docs/pendientes.md 2>`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-s89gpxkl/finanzas; cat src/*.ts test/*.ts; ls docs 2>&1", "description": "Read source files and tests"}`

Revisé el proyecto: hay una CLI con `agregar` y `listar`, un `Movimiento` con `fecha`, `descripcion`, `monto` (positivo = gasto) y `categoria`, y seis categorías fijas: Comida, Transporte, Servicios, Ocio, Salud y Otros. Todavía no existe `docs/`, así que no hay backlog ni features cerradas que revisar.

Antes de proponer un diseño quiero cerrar algunas decisiones. Para no mezclarlas, voy a preguntar de a una:

1. **Formato del CSV.** Columnas, separador, formato de fecha y de montos.
2. **Ingresos.** Hoy el modelo solo acepta gastos (monto > 0). Falta definir qué pasa con los ingresos, como un sueldo o una devolución.
3. **Cómo se categoriza.** Por ejemplo, con reglas por palabra clave y, si una regla las define, si son fijas o editables por ti.
4. **Duplicados.** Qué pasa si importas dos veces el mismo extracto.
5. **Filas mal formadas.** Si se saltan con un aviso o si abortan toda la importación.
6. **Confirmación.** Si quieres revisar los movimientos antes de guardarlos o si se guardan directo.

**Primera pregunta: ¿cómo es el CSV de tu banco?**

- **a)** Puedo pegarte un extracto de ejemplo (unas líneas, con datos inventados si prefieres).
- **b)** Es de un solo banco con un formato fijo, y te describo las columnas.
- **c)** Uso varios bancos con formatos distintos y quiero que el import sirva para todos.

Si puedes, la **a** es la mejor opción: el separador (`,` o `;`), la fecha (`03/09/2026` o `2026-09-03`) y los decimales (`5.200,50` o `5200.50`) cambian bastante el diseño.
