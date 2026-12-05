# Requirements — Importar movimientos del banco

> Estado: aprobado (2026-12-05)

## Introducción

Hoy cada gasto se carga a mano con `agregar`, uno por uno, y eso hace que la carga se atrase o
quede incompleta. El banco exporta los movimientos de la cuenta como CSV. Esta feature permite
importar ese archivo con un comando de la CLI. Cada fila se convierte en un movimiento y se le
asigna una categoría según palabras clave de su descripción. Las filas que ya estaban cargadas no
se duplican.

Cuando funciona, la persona exporta el CSV del banco y corre un comando. Los gastos quedan visibles
en `listar` del mes, ya categorizados. Los que ninguna regla reconoce quedan marcados como
«Sin categoría», y al final se ve un resumen de lo que pasó con cada fila.

## Alcance

**Incluye**
- Un comando de CLI que importa un CSV de formato fijo (fecha, descripción, monto) de un solo banco.
- Categorización por palabra clave sobre la descripción, con las categorías Comida, Transporte,
  Servicios, Ocio, Salud y Otros.
- La categoría «Sin categoría» para los movimientos que no coinciden con ninguna regla.
- Detección de duplicados por fecha + descripción + monto contra lo ya guardado.
- Un resumen al terminar y el detalle de las filas descartadas por error.

**No incluye (por ahora)**
- Otros bancos u otros formatos de CSV: el brainstorm acordó un solo formato fijo.
- Reglas editables por la persona (archivo de configuración): por ahora las reglas son fijas.
- Recategorizar movimientos ya importados, o asignarles categoría a mano después de importar.
- Ingresos o créditos: la app registra solo gastos.
- Campos entre comillas o con separador adentro: no hacen falta en el formato asumido (ver Supuestos).

## Requirements

### R1 — Leer el CSV del banco

**User story:** Como persona que registra sus gastos, quiero importar el CSV que exporta mi banco,
para no cargar cada movimiento a mano.

#### Criterios de aceptación

1. WHEN la persona corre el comando de importación con la ruta de un archivo en el formato esperado
   THE SYSTEM SHALL crear un movimiento por cada fila de datos, con la fecha, la descripción y el
   monto de esa fila.
2. WHEN se importa un archivo
   THE SYSTEM SHALL tratar la primera línea como encabezado y no importarla.
3. WHEN el archivo tiene líneas vacías
   THE SYSTEM SHALL ignorarlas, sin contarlas como filas con error.
4. IF el archivo no existe en la ruta indicada
   THEN THE SYSTEM SHALL mostrar un mensaje de error que incluya esa ruta.
5. IF el archivo no existe en la ruta indicada
   THEN THE SYSTEM SHALL terminar con un código de salida distinto de 0.
6. IF una fila no tiene exactamente tres campos
   THEN THE SYSTEM SHALL descartarla y seguir con las demás filas.
7. IF la fecha de una fila no es una fecha con formato AAAA-MM-DD
   THEN THE SYSTEM SHALL descartarla y seguir con las demás filas.
8. IF el monto de una fila no es un número mayor que cero
   THEN THE SYSTEM SHALL descartarla y seguir con las demás filas.
9. IF la descripción de una fila está vacía
   THEN THE SYSTEM SHALL descartarla y seguir con las demás filas.
10. WHEN se descarta una fila por error
    THE SYSTEM SHALL informar su número de línea en el archivo.
11. WHEN se descarta una fila por error
    THE SYSTEM SHALL informar el motivo del descarte.

### R2 — Categorizar por palabra clave

**User story:** Como persona que registra sus gastos, quiero que los movimientos importados lleguen
ya categorizados, para poder ver en qué gasto sin clasificarlos uno por uno.

#### Criterios de aceptación

1. WHEN la descripción de un movimiento importado contiene una palabra clave de una categoría
   THE SYSTEM SHALL asignarle esa categoría.
2. WHEN se compara la descripción con las palabras clave
   THE SYSTEM SHALL no distinguir entre mayúsculas y minúsculas.
3. WHEN la descripción contiene palabras clave de más de una categoría
   THE SYSTEM SHALL asignarle la categoría cuya regla aparece primero en el orden de las reglas.
4. IF la descripción no contiene ninguna palabra clave
   THEN THE SYSTEM SHALL asignarle la categoría «Sin categoría».
5. WHEN la persona lista los movimientos de un mes que incluye movimientos sin categoría
   THE SYSTEM SHALL mostrarlos con la categoría «Sin categoría».

### R3 — No duplicar movimientos

**User story:** Como persona que importa el extracto todos los meses, quiero que lo ya cargado no se
repita, para poder importar archivos que se solapan sin preocuparme.

#### Criterios de aceptación

1. IF una fila tiene la misma fecha, la misma descripción y el mismo monto que un movimiento ya
   guardado
   THEN THE SYSTEM SHALL no importarla.
2. WHEN se importa dos veces el mismo archivo
   THE SYSTEM SHALL no agregar ningún movimiento en la segunda importación.
3. WHEN el archivo trae dos filas idénticas que no estaban guardadas
   THE SYSTEM SHALL importar las dos.

### R4 — Guardar e informar el resultado

**User story:** Como persona que importa el extracto, quiero ver qué pasó con el archivo, para saber
si algo quedó afuera o sin categorizar.

#### Criterios de aceptación

1. WHEN termina una importación
   THE SYSTEM SHALL dejar los movimientos importados disponibles en el listado, junto con los que ya
   estaban guardados.
2. WHEN termina una importación
   THE SYSTEM SHALL informar cuántos movimientos importó.
3. WHEN termina una importación
   THE SYSTEM SHALL informar cuántas filas descartó por duplicadas.
4. WHEN termina una importación
   THE SYSTEM SHALL informar cuántas filas descartó por error.
5. WHEN termina una importación
   THE SYSTEM SHALL informar cuántos de los movimientos importados quedaron con «Sin categoría».
6. WHEN termina una importación de un archivo que se pudo leer, aunque haya filas descartadas
   THE SYSTEM SHALL terminar con código de salida 0.

## Supuestos

El formato del banco no se pudo ver: el archivo no estaba a mano. Cada punto de formato se fijó con
la opción más simple, y si el archivo real es distinto, cambia R1 (ver Preguntas abiertas).

- **Encabezado:** la primera línea del archivo es un encabezado y se saltea (R1.2).
- **Separador:** coma (`,`). Los campos no vienen entre comillas y la descripción no contiene comas.
  Por eso una fila con un número distinto de tres campos es una fila con error (R1.6).
- **Orden de las columnas:** fecha, descripción, monto.
- **Fecha:** formato `AAAA-MM-DD`, el mismo que usa la app internamente.
- **Monto:** punto como separador decimal, sin separador de miles, y los gastos en positivo, que es
  la misma convención de la app. Un monto cero o negativo (un crédito, por ejemplo) se descarta como
  error (R1.8). No se importan ingresos.
- **Filas con error:** se descartan, se informan y se sigue con el resto. No se aborta el archivo
  (R1.6–R1.11, R4.6).
- **Reglas:** son fijas, viven en el código, y la lista inicial de palabras clave por categoría se
  propone en `design.md`. Se busca la palabra en cualquier parte de la descripción, sin distinguir
  mayúsculas. Las tildes sí cuentan: `cafe` no coincide con `café`.
- **Prioridad entre categorías:** el orden de las reglas es el de la lista Comida, Transporte,
  Servicios, Ocio, Salud, Otros.
- **Duplicados:** se comparan solo contra lo ya guardado, no dentro del mismo archivo. Dos cafés
  iguales el mismo día son dos gastos reales (R3.3). Las tres partes se comparan exactas, salvo los
  espacios al principio y al final de la descripción.
- **«Sin categoría»:** es un valor nuevo que se guarda, distinto de `Otros`. `agregar` no lo acepta
  como argumento: es solo el resultado de una importación sin coincidencias.
- **Salida:** al terminar se muestra un resumen con conteos más una línea por cada fila descartada
  por error. Los duplicados se cuentan pero no se detallan.
- **Archivo inexistente:** el comando termina con error y no modifica lo guardado.

## Preguntas abiertas

- **¿El formato real del banco coincide con los Supuestos?** Lo decidís vos cuando tengas un export
  a mano. Bloquea la tarea del parser: conviene confirmarlo antes de implementarla. Si difiere
  (separador `;`, fecha `DD/MM/AAAA`, coma decimal, gastos en negativo), entra como enmienda corta a
  R1 y a la sección de formato del diseño. El resto del spec (reglas, duplicados, resumen) no depende
  del formato.

## Enmiendas
