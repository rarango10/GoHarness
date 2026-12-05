# Requirements — Importar movimientos del banco

> Estado: aprobado (2026-12-05)

## Introducción

Hoy cada gasto se carga a mano con `agregar`, uno por uno. El banco ya entrega esos mismos
movimientos en un extracto CSV, así que cargarlos a mano es trabajo repetido y una fuente de
errores de tipeo.

Esta feature deja importar ese extracto con un comando de la CLI. Los gastos quedan guardados junto
a los que ya existen y se categorizan solos por palabras clave de la descripción. Lo que ya estaba
cargado no se vuelve a guardar. Las filas que no se pueden leer se informan sin frenar el resto.
Cuando funciona, importar el extracto del mes es un solo comando, y `listar` muestra después esos
gastos con su categoría.

## Alcance

**Incluye**
- Leer el CSV de formato fijo de un único banco: sin encabezado, separado por `;`, con
  `fecha;descripción;monto`.
- Guardar como movimientos los gastos (monto positivo) e ignorar los ingresos (monto negativo).
- Categorizar con una lista fija de reglas por palabra clave para Comida, Transporte, Servicios, Ocio
  y Salud. Lo que no coincide con ninguna queda en «Sin categoría».
- Detectar duplicados por fecha + descripción + monto, contra lo ya guardado y dentro del mismo
  archivo.
- Saltear e informar las filas mal formadas sin cortar el import.
- Mostrar un resumen al terminar.

**No incluye (por ahora)**
- Otros bancos u otros formatos de CSV: no hay un segundo formato real que soportar.
- Reglas editables por la persona: se acordó una lista fija en el código.
- Registrar ingresos: el modelo actual solo representa gastos.
- Recategorizar a mano los movimientos «Sin categoría» después del import: es otra feature.
- Deshacer un import.
- Asignar «Otros» automáticamente: queda solo para la carga manual.

## Requirements

### R1 — Leer el extracto del banco

**User story:** Como persona que registra sus gastos, quiero importar el CSV que me da el banco,
para no cargar cada movimiento a mano.

#### Criterios de aceptación

1. WHEN la persona importa un archivo con filas `fecha;descripción;monto`
   THE SYSTEM SHALL guardar un movimiento por cada fila con monto positivo.
2. THE SYSTEM SHALL tratar la primera línea del archivo como una fila de datos.
3. WHEN una fila trae la fecha como `DD/MM/AAAA`
   THE SYSTEM SHALL guardar el movimiento con esa misma fecha de calendario.
4. WHEN una fila trae el monto con coma decimal (`1250,50`)
   THE SYSTEM SHALL guardar el monto con ese mismo valor numérico (1250.50).
5. THE SYSTEM SHALL guardar la descripción con el texto que trae la fila.
6. IF una fila trae un monto negativo
   THEN THE SYSTEM SHALL ignorarla sin guardar un movimiento.
7. WHEN termina el import
   THE SYSTEM SHALL conservar los movimientos que ya estaban guardados.
8. IF el archivo tiene líneas vacías
   THEN THE SYSTEM SHALL ignorarlas sin informarlas como filas mal formadas.
9. WHEN el archivo usa fin de línea `\r\n`
   THE SYSTEM SHALL leer las filas igual que con `\n`.

### R2 — Categorización por palabra clave

**User story:** Como persona que revisa sus gastos por categoría, quiero que los movimientos
importados ya vengan categorizados, para no tener que clasificarlos uno por uno.

#### Criterios de aceptación

1. WHEN la descripción de una fila contiene una palabra clave de una regla
   THE SYSTEM SHALL asignarle al movimiento la categoría de esa regla.
2. THE SYSTEM SHALL comparar las palabras clave sin distinguir mayúsculas de minúsculas.
3. THE SYSTEM SHALL comparar las palabras clave sin distinguir letras acentuadas de no acentuadas.
4. WHEN la descripción coincide con más de una regla
   THE SYSTEM SHALL asignar la categoría de la primera regla de la lista que coincide.
5. IF la descripción no coincide con ninguna regla
   THEN THE SYSTEM SHALL asignarle la categoría «Sin categoría».
6. THE SYSTEM SHALL asignar por reglas solo Comida, Transporte, Servicios, Ocio o Salud.
7. WHEN la persona lista un mes que tiene movimientos «Sin categoría»
   THE SYSTEM SHALL mostrar «Sin categoría» como la categoría de esos movimientos.

### R3 — Detección de duplicados

**User story:** Como persona que puede importar extractos que se superponen, quiero que un
movimiento ya cargado no se guarde dos veces, para que mis totales no se inflen.

#### Criterios de aceptación

1. IF una fila tiene la misma fecha, descripción y monto que un movimiento ya guardado
   THEN THE SYSTEM SHALL no guardarla.
2. IF una fila tiene la misma fecha, descripción y monto que una fila anterior del mismo archivo
   THEN THE SYSTEM SHALL no guardarla.
3. WHEN dos filas difieren en la fecha, la descripción o el monto
   THE SYSTEM SHALL tratarlas como movimientos distintos.
4. WHEN el sistema descarta una fila por duplicada
   THE SYSTEM SHALL informar la fecha, la descripción y el monto de esa fila.

### R4 — Filas mal formadas

**User story:** Como persona que importa un archivo que no controlo, quiero que una fila rota no
arruine el import entero, para quedarme con todo lo que sí se pudo leer.

#### Criterios de aceptación

1. IF una fila no tiene exactamente tres campos
   THEN THE SYSTEM SHALL saltearla.
2. IF la fecha de una fila no es una fecha de calendario válida en formato `DD/MM/AAAA`
   THEN THE SYSTEM SHALL saltearla.
3. IF el monto de una fila no es un número
   THEN THE SYSTEM SHALL saltearla.
4. IF el monto de una fila es cero
   THEN THE SYSTEM SHALL saltearla.
5. IF la descripción de una fila está vacía
   THEN THE SYSTEM SHALL saltearla.
6. WHEN el sistema saltea una fila mal formada
   THE SYSTEM SHALL informar el número de línea de esa fila.
7. WHEN el archivo tiene filas mal formadas
   THE SYSTEM SHALL guardar igual las filas válidas del archivo.

### R5 — Resumen del import

**User story:** Como persona que acaba de importar, quiero ver un resumen de lo que pasó, para saber
si tengo que revisar algo.

#### Criterios de aceptación

1. WHEN termina el import
   THE SYSTEM SHALL informar cuántos movimientos guardó.
2. WHEN termina el import
   THE SYSTEM SHALL informar cuántas filas descartó por duplicadas.
3. WHEN termina el import
   THE SYSTEM SHALL informar cuántos de los movimientos guardados quedaron «Sin categoría».
4. WHEN termina el import
   THE SYSTEM SHALL informar cuántas filas salteó por mal formadas.
5. WHEN termina el import
   THE SYSTEM SHALL informar cuántas filas ignoró por ser ingresos.
6. WHEN termina el import, aunque haya salteado filas
   THE SYSTEM SHALL terminar con código de salida 0.

### R6 — Archivo que no se puede importar

**User story:** Como persona que usa la CLI, quiero un error claro si el archivo no se puede leer,
para no creer que importé algo que no se importó.

#### Criterios de aceptación

1. IF el archivo indicado no existe o no se puede leer
   THEN THE SYSTEM SHALL mostrar un mensaje de error que nombra el archivo.
2. IF el archivo indicado no existe o no se puede leer
   THEN THE SYSTEM SHALL terminar con un código de salida distinto de 0.
3. IF el archivo indicado no existe o no se puede leer
   THEN THE SYSTEM SHALL dejar sin cambios los movimientos guardados.
4. IF la persona corre el import sin indicar un archivo
   THEN THE SYSTEM SHALL mostrar cómo se usa el comando.

## Supuestos

- El comando es `finanzas importar <archivo.csv>`. El nombre no lo fija nada externo.
- El archivo viene en UTF-8.
- Los movimientos importados se guardan en el mismo lugar que los cargados con `agregar`.
- El monto no trae separador de miles (el extracto de ejemplo muestra `45000,00`). Un `1.250,50`
  cuenta como monto mal formado (R4.3).
- La descripción se compara de forma exacta para detectar duplicados, después de quitarle los
  espacios de los extremos. La categoría no forma parte de la comparación.
- Los criterios de duplicados de R3 se aplican solo a los gastos. Los ingresos se ignoran antes
  (R1.6) y no se cuentan como duplicados.
- Decisiones mías, a confirmar al aprobar: que un monto cero se trate como fila mal formada (R4.4),
  y que el resumen también cuente las filas mal formadas y los ingresos ignorados (R5.4, R5.5),
  además de lo que acordamos.

## Preguntas abiertas

- La lista concreta de palabras clave por categoría y su orden. No cambia ningún criterio. La
  propongo en `design.md` para que la apruebes ahí, partiendo de los ejemplos del extracto
  (`SUPERMERCADO` → Comida, `UBER` → Transporte).

## Enmiendas
