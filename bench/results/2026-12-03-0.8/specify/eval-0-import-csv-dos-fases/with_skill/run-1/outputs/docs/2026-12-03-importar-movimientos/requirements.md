# Requirements — Importar movimientos del banco

> Estado: aprobado (2026-12-03)

## Introducción

Hoy cada gasto se carga a mano, uno por uno. Quien usa Finanzas ya tiene esos gastos en el CSV que
exporta su banco, y quiere incorporarlos de una vez, categorizados y sin repetir los que ya están.

Con la feature funcionando, un comando importa el archivo, categoriza cada gasto según reglas
propias e informa qué entró y qué no. Los gastos importados se consultan igual que los demás.

## Alcance

**Incluye**
- Importar desde la CLI un CSV de formato fijo, de un solo banco.
- Categorizar por palabra clave sobre la descripción, con reglas editables en un archivo.
- Dejar como "Sin categoría" lo que no matchea.
- Omitir duplicados por fecha + descripción + monto.

**No incluye (por ahora)**
- Otros bancos o formatos: se acordó uno solo.
- Ingresos: se omiten y se cuentan; la app registra gastos.
- Recategorizar movimientos ya guardados.
- Editar reglas desde la CLI: se edita el archivo.

## Requirements

### R1 — Leer el CSV del banco

**User story:** Como usuario de Finanzas, quiero que se lea el archivo tal como lo exporta mi banco,
para no tener que prepararlo a mano.

El formato concreto de R1.1 a R1.7 lo fija el banco, por eso va en los criterios. Formato confirmado por el usuario (2026-12-03).

#### Criterios de aceptación

1. WHEN se lee el archivo
   THE SYSTEM SHALL tomar la primera línea como encabezado, sin generar un movimiento por ella.
2. WHEN se lee una fila de datos
   THE SYSTEM SHALL interpretarla como fecha, descripción y monto, en ese orden, separados por `;`.
3. WHEN un campo está entre comillas dobles
   THE SYSTEM SHALL tratar los `;` de adentro como parte del campo.
4. WHEN la fecha de una fila es `DD/MM/AAAA`
   THE SYSTEM SHALL registrar ese mismo día en el formato `AAAA-MM-DD` de los movimientos existentes.
5. WHEN el monto usa punto de miles y coma decimal (`-1.234,56`)
   THE SYSTEM SHALL interpretarlo con ese valor (−1234,56).
6. WHEN el archivo tiene caracteres no ASCII en UTF-8
   THE SYSTEM SHALL conservarlos en la descripción.
7. WHEN el monto de una fila es negativo
   THE SYSTEM SHALL tratarla como gasto, con el valor absoluto como monto.
8. WHEN el monto de una fila es positivo
   THE SYSTEM SHALL omitirla por ser un ingreso.
9. WHEN la descripción tiene espacios al principio o al final
   THE SYSTEM SHALL registrarla sin ellos.
10. WHEN el archivo está vacío
    THE SYSTEM SHALL terminar informando 0 importados.
11. WHEN el archivo solo tiene encabezado
    THE SYSTEM SHALL terminar informando 0 importados.

### R2 — Categorizar por reglas

**User story:** Como usuario de Finanzas, quiero que los gastos se categoricen según mis palabras
clave, para no clasificarlos uno por uno.

#### Criterios de aceptación

1. WHEN la descripción de un gasto contiene en cualquier posición la palabra clave de una regla
   THE SYSTEM SHALL asignarle la categoría de esa regla.
2. WHEN la palabra clave y la descripción difieren solo en mayúsculas
   THE SYSTEM SHALL considerarlas coincidentes.
3. WHEN la palabra clave y la descripción difieren solo en tildes
   THE SYSTEM SHALL considerarlas coincidentes.
4. WHEN varias reglas coinciden con un gasto
   THE SYSTEM SHALL aplicar la primera según el orden del archivo de reglas.
5. WHEN ninguna regla coincide con un gasto
   THE SYSTEM SHALL asignarle "Sin categoría".
6. IF no existe el archivo de reglas
   THEN THE SYSTEM SHALL importar todos los gastos como "Sin categoría".
7. WHEN el usuario cambia el archivo de reglas
   THE SYSTEM SHALL usar las reglas nuevas en la importación siguiente.
8. IF el archivo de reglas está mal formado
   THEN THE SYSTEM SHALL rechazar la importación con un mensaje que lo identifique como causa.
9. IF una regla nombra una categoría distinta de Comida, Transporte, Servicios, Ocio, Salud u Otros
   THEN THE SYSTEM SHALL rechazar la importación con un mensaje que nombre esa categoría.
10. IF una regla tiene la palabra clave vacía
    THEN THE SYSTEM SHALL rechazar la importación con un mensaje que señale esa regla.

### R3 — Omitir duplicados

**User story:** Como usuario de Finanzas, quiero reimportar sin repetir gastos, para que mis
consultas por mes sean correctas.

#### Criterios de aceptación

1. WHEN un gasto coincide en fecha, descripción y monto con uno ya guardado
   THE SYSTEM SHALL omitirlo.
2. WHEN el gasto guardado que coincide se cargó a mano
   THE SYSTEM SHALL omitir igualmente el del archivo.
3. WHEN dos o más gastos del mismo archivo coinciden en fecha, descripción y monto
   THE SYSTEM SHALL conservar solo el primero.
4. WHEN dos descripciones difieren solo en espacios al principio o al final
   THE SYSTEM SHALL considerarlas iguales al buscar duplicados.
5. WHEN dos descripciones difieren en mayúsculas o en tildes
   THE SYSTEM SHALL considerarlas distintas al buscar duplicados.
6. WHEN se omite un duplicado
   THE SYSTEM SHALL listarlo en la salida con su fecha, descripción y monto.

### R4 — Guardar e informar

**User story:** Como usuario de Finanzas, quiero importar con un comando y ver qué pasó, para
confiar en lo que quedó guardado.

#### Criterios de aceptación

1. WHEN el usuario ejecuta `finanzas importar <archivo.csv>` con un archivo válido
   THE SYSTEM SHALL dejar cada gasto no duplicado disponible en las consultas posteriores de `listar`.
2. WHEN se completa una importación
   THE SYSTEM SHALL conservar sin cambios los movimientos que ya estaban guardados.
3. WHEN se completa una importación
   THE SYSTEM SHALL informar la cantidad de importados.
4. WHEN se completa una importación
   THE SYSTEM SHALL informar la cantidad de duplicados omitidos.
5. WHEN se completa una importación
   THE SYSTEM SHALL informar la cantidad de ingresos omitidos.
6. WHEN se completa una importación
   THE SYSTEM SHALL informar cuántos de los importados quedaron "Sin categoría".
7. WHEN se completa una importación, aunque no haya nada nuevo
   THE SYSTEM SHALL terminar con código 0, como los demás comandos.

### R5 — Rechazar importaciones con errores

**User story:** Como usuario de Finanzas, quiero que un archivo con errores no se importe a medias,
para corregirlo y reintentar sin dudas.

#### Criterios de aceptación

1. IF una fila no tiene exactamente tres campos
   THEN THE SYSTEM SHALL considerarla inválida.
2. IF la fecha de una fila no tiene el formato del banco
   THEN THE SYSTEM SHALL considerarla inválida.
3. IF la fecha de una fila no existe en el calendario (`31/02/2026`)
   THEN THE SYSTEM SHALL considerarla inválida.
4. IF el monto de una fila no es legible en el formato del banco
   THEN THE SYSTEM SHALL considerarla inválida.
5. IF el monto de una fila es cero
   THEN THE SYSTEM SHALL considerarla inválida.
6. IF la descripción de una fila está vacía
   THEN THE SYSTEM SHALL considerarla inválida.
7. IF hay al menos una fila inválida
   THEN THE SYSTEM SHALL rechazar la importación completa.
8. IF hay filas inválidas
   THEN THE SYSTEM SHALL informar cada una con su número de línea y el motivo.
9. IF el archivo no existe
   THEN THE SYSTEM SHALL rechazar la importación con un mensaje que muestre la ruta buscada.
10. IF el archivo existe pero no se puede leer
    THEN THE SYSTEM SHALL rechazar la importación con un mensaje que muestre la ruta.
11. IF se ejecuta `finanzas importar` sin archivo
    THEN THE SYSTEM SHALL rechazar la importación mostrando el uso del comando.
12. IF se rechaza una importación
    THEN THE SYSTEM SHALL dejar los movimientos guardados exactamente como estaban.
13. IF se rechaza una importación
    THEN THE SYSTEM SHALL terminar con código 1, el que ya usa `agregar` ante errores.

## Supuestos

- "Sin categoría" es distinta de "Otros". Una regla no puede asignarla.
- `agregar` no cambia: sigue usando "Otros" por defecto.
- Las líneas en blanco del CSV se ignoran.
- La ubicación y el formato del archivo de reglas se deciden en el design.
- Dos gastos reales idénticos el mismo día se guardan como uno (R3.3). Es un costo aceptado; R3.6
  los deja a la vista.
- Buscar en cualquier parte del texto puede dar falsos positivos (`bar` en `barbería`). Es un costo
  aceptado.

## Preguntas abiertas

Ninguna.

## Enmiendas
