## Usuario

Necesito poder importar mis movimientos bancarios desde un CSV y que la app intente categorizarlos automáticamente.

## Asistente

- `Skill: {"skill": "goharness:brainstorming"}`
- `Bash: {"command": "git ls-files && cat docs/pendientes.md 2>/dev/null; cat package.json; for f in $(git ls-files 'src/*'); do echo \"== $f\"; cat $f; done; ls docs; find docs -type f | head -50", "descripti`

Miré el repo antes de preguntar. Hoy hay un `Movimiento` con `fecha`, `descripcion`, `monto` (siempre positivo, es un gasto) y una de 6 categorías fijas (`Comida`, `Transporte`, `Servicios`, `Ocio`, `Salud`, `Otros`). La CLI tiene `agregar` y `listar`, y los datos viven en un JSON. No existe `docs/pendientes.md`, así que no hay nada del backlog que se cruce con esto.

Voy a hacerte las preguntas de a una. La primera define casi todo lo demás:

**¿Cómo es el CSV que exporta tu banco?**

- **A)** Es de un banco concreto y su formato es fijo. Si podés, pegame la línea de encabezado y 2 o 3 filas de ejemplo con los datos cambiados, para ver columnas, separador (`,` o `;`), formato de fecha (`DD/MM/AAAA`?) y de montos (`1.234,56`?).
- **B)** Uso varios bancos con formatos distintos, así que la importación tiene que poder configurar qué columna es cada cosa.
- **C)** No lo sé todavía. Definamos un formato simple propio (`fecha,descripcion,monto`) y yo adapto el archivo.

Te recomiendo **A** si es un solo banco: sale un diseño mucho más chico y prueba con datos reales.
