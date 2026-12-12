# Requirements — Importar movimientos del banco

> Estado: aprobado (2026-12-12) · enmendado (2026-12-12): R3.15

## Introducción

Hoy cada gasto se carga a mano con `agregar`, uno por uno, eligiendo la categoría. El banco ya tiene
esos mismos movimientos y los exporta como CSV, así que cargar a mano es trabajo repetido y deja
lugar a olvidos y errores de tipeo.

Con esta feature, el usuario corre un comando de la CLI con el CSV que bajó del banco. Los gastos
del archivo quedan guardados junto a los demás, categorizados con reglas de palabras clave que el
usuario puede editar. Si un gasto ya estaba cargado, no se duplica. Al terminar, el comando muestra
un resumen de lo que hizo. Si el archivo tiene una fila que no se puede leer, no se guarda nada y el
comando dice qué línea falló.

## Alcance

**Incluye**
- Un comando de CLI que importa un CSV de formato fijo (fecha, descripción, monto) de un solo banco.
- Categorización automática por palabra clave sobre la descripción, con las categorías Comida,
  Transporte, Servicios, Ocio, Salud y Otros, más "Sin categoría" para lo que no matchea.
- Reglas de categorización editables por el usuario sin tocar el código.
- Detección de duplicados por fecha + descripción + monto, contra lo ya guardado y dentro del
  mismo archivo.
- Importación atómica: o entra el archivo entero o no entra nada.
- Resumen al terminar.

**No incluye (por ahora)**
- Otros bancos u otros formatos de archivo: el brainstorm acordó un solo formato fijo.
- Ingresos o créditos: el modelo actual solo registra gastos. Se ignoran y se cuentan en el resumen.
- Recategorizar después de importar, a mano o volviendo a aplicar las reglas: es otra feature.
- Reglas más allá de la palabra clave (expresiones regulares, condiciones por monto o por fecha).
- Revisión interactiva o vista previa (dry-run) antes de guardar.

## Requirements

### R1 — Comando de importación

**User story:** Como usuario, quiero importar el CSV del banco con un comando, para no cargar cada
gasto a mano.

#### Criterios de aceptación

1. WHEN el usuario corre el comando de importación con la ruta de un CSV válido
   THE SYSTEM SHALL guardar un movimiento por cada fila de gasto que no sea duplicada.
2. WHEN el usuario lista un mes después de importar
   THE SYSTEM SHALL incluir los movimientos importados de ese mes.
3. IF el archivo no existe en la ruta indicada
   THEN THE SYSTEM SHALL terminar con un mensaje que muestre la ruta buscada.
4. IF el archivo no existe en la ruta indicada
   THEN THE SYSTEM SHALL salir con un código distinto de 0.
5. IF el usuario corre el comando de importación sin ruta
   THEN THE SYSTEM SHALL mostrar el modo de uso.
6. IF el usuario corre el comando de importación sin ruta
   THEN THE SYSTEM SHALL salir con un código distinto de 0.

### R2 — Lectura del formato del banco

**User story:** Como usuario, quiero que el comando entienda el CSV tal como lo exporta mi banco,
para no tener que editarlo antes de importar.

#### Criterios de aceptación

1. THE SYSTEM SHALL ignorar la primera línea del archivo, que es el encabezado.
2. THE SYSTEM SHALL leer cada línea como tres columnas separadas por `;`: fecha, descripción y monto.
3. WHEN una fila trae la fecha como `DD/MM/AAAA`
   THE SYSTEM SHALL guardar el movimiento con la fecha en forma `AAAA-MM-DD`.
4. WHEN una fila trae un monto con coma decimal (`-1500,50`)
   THE SYSTEM SHALL interpretar la parte después de la coma como decimales.
5. WHEN una fila trae un monto con punto como separador de miles (`-1.234,56`)
   THE SYSTEM SHALL interpretarlo sin el separador (1234,56).
6. WHEN una fila trae un monto negativo
   THE SYSTEM SHALL guardarla como gasto, con el monto en positivo.
7. WHEN una fila trae un monto positivo (un crédito)
   THE SYSTEM SHALL no guardarla.
8. WHEN el archivo tiene líneas vacías
   THE SYSTEM SHALL ignorarlas.
9. WHEN el archivo usa fin de línea `CRLF`
   THE SYSTEM SHALL leerlo igual que uno con `LF`.
10. WHEN una fila trae espacios en los bordes de la descripción
    THE SYSTEM SHALL guardar la descripción sin esos espacios.

### R3 — Categorización por palabra clave

**User story:** Como usuario, quiero que cada gasto importado quede con su categoría, para no
asignarla a mano movimiento por movimiento.

#### Criterios de aceptación

1. WHEN la descripción de un gasto contiene la palabra clave de una regla
   THE SYSTEM SHALL asignarle la categoría de esa regla.
2. WHEN se busca una palabra clave en la descripción
   THE SYSTEM SHALL no distinguir mayúsculas de minúsculas.
3. WHEN se busca una palabra clave en la descripción
   THE SYSTEM SHALL no distinguir letras con tilde de letras sin tilde.
4. WHEN la descripción contiene palabras clave de más de una regla
   THE SYSTEM SHALL asignar la categoría de la primera regla según el orden en que están definidas.
5. IF la descripción no contiene la palabra clave de ninguna regla
   THEN THE SYSTEM SHALL asignarle la categoría "Sin categoría".
6. WHEN el usuario modificó las reglas de categorización
   THE SYSTEM SHALL usar las reglas modificadas en la importación siguiente.
7. IF el usuario no definió reglas propias
   THEN THE SYSTEM SHALL usar un conjunto de reglas inicial.
8. IF las reglas definidas por el usuario no se pueden leer
   THEN THE SYSTEM SHALL dejar los movimientos guardados exactamente como estaban.
9. IF las reglas definidas por el usuario no se pueden leer
   THEN THE SYSTEM SHALL informar que no pudo leer las reglas.
10. IF las reglas definidas por el usuario no se pueden leer
    THEN THE SYSTEM SHALL salir con un código distinto de 0.
11. IF una regla nombra una categoría que no es Comida, Transporte, Servicios, Ocio, Salud ni Otros
    THEN THE SYSTEM SHALL dejar los movimientos guardados exactamente como estaban.
12. IF una regla nombra una categoría que no es Comida, Transporte, Servicios, Ocio, Salud ni Otros
    THEN THE SYSTEM SHALL informar el nombre de esa categoría.
13. IF una regla nombra una categoría que no es Comida, Transporte, Servicios, Ocio, Salud ni Otros
    THEN THE SYSTEM SHALL salir con un código distinto de 0.
14. WHEN el usuario lista movimientos importados sin categoría
    THE SYSTEM SHALL mostrar "Sin categoría" en la columna de categoría.
15. IF el usuario no definió reglas propias
    THEN THE SYSTEM SHALL dejar escrito el conjunto inicial en el lugar donde el usuario edita sus reglas.

### R4 — Detección de duplicados

**User story:** Como usuario, quiero poder importar un archivo que se pisa con uno anterior sin
duplicar gastos, para no tener que recortar el CSV a mano.

#### Criterios de aceptación

1. IF una fila coincide en fecha, descripción y monto con un movimiento ya guardado
   THEN THE SYSTEM SHALL no guardarla.
2. IF una fila coincide en fecha, descripción y monto con una fila anterior del mismo archivo
   THEN THE SYSTEM SHALL guardar solo la primera de las dos.
3. IF dos descripciones difieren solo en espacios de los bordes
   THEN THE SYSTEM SHALL considerarlas iguales al detectar duplicados.
4. IF dos descripciones difieren en mayúsculas o minúsculas
   THEN THE SYSTEM SHALL considerarlas distintas al detectar duplicados.
5. WHEN el usuario importa dos veces el mismo archivo
   THE SYSTEM SHALL no guardar ningún movimiento nuevo en la segunda importación.

### R5 — Filas inválidas

**User story:** Como usuario, quiero que un archivo con una fila rota no quede importado a medias,
para no tener que adivinar qué entró y qué no.

#### Criterios de aceptación

1. IF una fila no tiene exactamente tres columnas
   THEN THE SYSTEM SHALL tratarla como inválida.
2. IF la fecha de una fila no tiene la forma `DD/MM/AAAA`
   THEN THE SYSTEM SHALL tratarla como inválida.
3. IF la fecha de una fila no existe en el calendario (`31/02/2026`)
   THEN THE SYSTEM SHALL tratarla como inválida.
4. IF el monto de una fila no es numérico
   THEN THE SYSTEM SHALL tratarla como inválida.
5. IF el monto de una fila es cero
   THEN THE SYSTEM SHALL tratarla como inválida.
6. IF la descripción de una fila está vacía
   THEN THE SYSTEM SHALL tratarla como inválida.
7. WHEN el archivo tiene al menos una fila inválida
   THE SYSTEM SHALL dejar los movimientos guardados exactamente como estaban antes de importar.
8. WHEN el archivo tiene al menos una fila inválida
   THE SYSTEM SHALL informar el número de línea y el motivo de cada fila inválida.
9. WHEN el archivo tiene al menos una fila inválida
   THE SYSTEM SHALL salir con un código distinto de 0.

### R6 — Resumen de la importación

**User story:** Como usuario, quiero ver qué hizo la importación, para saber si quedó todo cargado
y cuánto tengo que categorizar a mano.

#### Criterios de aceptación

1. WHEN una importación termina sin errores
   THE SYSTEM SHALL informar cuántos movimientos guardó.
2. WHEN una importación termina sin errores
   THE SYSTEM SHALL informar cuántas filas salteó por duplicadas.
3. WHEN una importación termina sin errores
   THE SYSTEM SHALL informar cuántos créditos ignoró.
4. WHEN una importación termina sin errores
   THE SYSTEM SHALL informar cuántos de los movimientos guardados quedaron como "Sin categoría".
5. WHEN una importación termina sin errores
   THE SYSTEM SHALL salir con código 0, aunque no haya guardado ningún movimiento.

## Supuestos

- El archivo viene en UTF-8.
- Las descripciones no contienen `;` y el banco no usa comillas para escaparlas. Si aparece una fila
  con `;` adentro de la descripción, R5.1 la rechaza como inválida.
- Los montos usan `.` solo como separador de miles y `,` solo como decimal (formato es-AR). Dentro de
  tu «ok a todo», este es el único punto que había quedado como pregunta sin propuesta. Lo tomé así.
- Los montos se guardan con hasta dos decimales, como los da el banco. No se redondea.
- El monto positivo para gasto sigue la convención que ya usa el modelo actual.
- Las reglas de categorización viven fuera del código, en un lugar que el usuario edita. Dónde y con
  qué formato se decide en `design.md`, igual que las palabras del conjunto inicial (R3.7).
- La categoría no forma parte de la clave de duplicado: un movimiento ya guardado con otra categoría
  sigue contando como duplicado.
- Los movimientos se siguen guardando donde ya los guarda la CLI. Importar no cambia el
  almacenamiento.

## Preguntas abiertas

- Ninguna.

## Enmiendas

- 2026-12-12 · R3.15 · se agrega: sin él, el usuario no tenía un archivo de reglas para editar ni forma de conocer su formato · revisión de la fase 2 (design)
