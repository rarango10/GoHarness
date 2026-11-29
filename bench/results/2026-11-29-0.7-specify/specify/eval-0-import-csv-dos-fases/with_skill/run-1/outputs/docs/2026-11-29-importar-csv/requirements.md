# Requirements — Importar movimientos desde el CSV del banco

> Estado: aprobado (2026-11-29)

## Introducción

Hoy cada gasto se registra a mano, uno por uno, con `finanzas agregar`. El banco ya entrega esos
mismos movimientos en un CSV, así que cargarlos a mano es trabajo repetido y una fuente de errores
de tipeo.

Esta feature permite importar ese CSV con un solo comando. Los gastos del archivo quedan
registrados junto a los que ya existían, cada uno con una categoría asignada según palabras clave de
su descripción, o como «Sin categoría» si ninguna coincide. Los ingresos, las filas que no se pueden
leer y los movimientos ya registrados no se importan. Al terminar, el comando muestra un resumen de
lo que pasó con cada fila.

## Alcance

**Incluye**
- Un comando de CLI que importa un CSV de un único banco, con formato fijo: fecha, descripción y
  monto.
- Categorización automática por palabras clave sobre la descripción, con las categorías Comida,
  Transporte, Servicios, Ocio, Salud y Otros, más «Sin categoría» para lo que no coincide con
  ninguna.
- Descarte de duplicados por fecha, descripción y monto, tanto contra lo ya registrado como dentro
  del mismo archivo.
- Un resumen final con los conteos y el aviso de cada fila descartada.

**No incluye (por ahora)**
- Otros bancos u otros formatos de CSV: hay un solo banco y su formato es fijo.
- Editar las palabras clave sin tocar el código: van fijas en el código, por decisión explícita.
- Importar ingresos: el registro hoy es solo de gastos.
- Un modo de prueba que muestre el resultado sin guardar (`--simular`): se descartó explícitamente.
- Recategorizar movimientos ya importados, o asignar a mano la categoría de los «Sin categoría».
- Listar en el resumen cada movimiento importado: alcanza con los conteos.

## Requirements

### R1 — Leer el CSV del banco

**User story:** Como usuario, quiero importar el CSV tal como lo descargo del banco, para no tener
que transformarlo antes.

#### Criterios de aceptación

1. WHEN se importa un archivo
   THE SYSTEM SHALL ignorar su primera fila por ser el encabezado.
2. WHEN una fila trae la fecha en formato DD/MM/AAAA
   THE SYSTEM SHALL registrar el movimiento con ese mismo día, mes y año.
3. WHEN una fila trae el monto con coma decimal (por ejemplo `-1234,56`)
   THE SYSTEM SHALL registrarlo con ese valor decimal (1234,56).
4. WHEN un campo viene entre comillas dobles
   THE SYSTEM SHALL tomar las comas que contiene como parte del campo y no como separador de
   columnas.
5. WHEN una fila trae un monto negativo
   THE SYSTEM SHALL registrarla como gasto, con el monto en valor absoluto.
6. IF una fila trae un monto positivo
   THEN THE SYSTEM SHALL no registrarla, por ser un ingreso.

### R2 — Filas inválidas

**User story:** Como usuario, quiero que una fila rota no frene la importación, para no perder los
movimientos buenos del archivo por culpa de uno malo.

#### Criterios de aceptación

1. IF una fila no tiene exactamente tres columnas
   THEN THE SYSTEM SHALL no registrarla.
2. IF la fecha de una fila no tiene el formato DD/MM/AAAA
   THEN THE SYSTEM SHALL no registrarla.
3. IF la fecha de una fila tiene el formato correcto pero no existe en el calendario (por ejemplo
   `31/02/2026`)
   THEN THE SYSTEM SHALL no registrarla.
4. IF el monto de una fila no es un número
   THEN THE SYSTEM SHALL no registrarla.
5. IF el monto de una fila es cero
   THEN THE SYSTEM SHALL no registrarla.
6. IF la descripción de una fila está vacía o tiene solo espacios
   THEN THE SYSTEM SHALL no registrarla.
7. WHEN un archivo tiene filas inválidas y filas válidas
   THE SYSTEM SHALL registrar las válidas.
8. WHEN se descarta una fila por inválida
   THE SYSTEM SHALL informar su número de línea en el archivo.
9. WHEN se descarta una fila por inválida
   THE SYSTEM SHALL informar el motivo del descarte.

### R3 — Categorización por palabras clave

**User story:** Como usuario, quiero que cada movimiento importado llegue ya categorizado, para no
tener que clasificarlos uno por uno.

#### Criterios de aceptación

1. WHEN la descripción de un movimiento contiene una de las palabras clave de una categoría (tabla
   de abajo)
   THE SYSTEM SHALL asignarle esa categoría.
2. WHEN se busca una palabra clave en la descripción
   THE SYSTEM SHALL ignorar la diferencia entre mayúsculas y minúsculas.
3. WHEN se busca una palabra clave en la descripción
   THE SYSTEM SHALL ignorar los acentos (`CLÍNICA` coincide con `CLINICA`).
4. WHEN la palabra clave aparece en cualquier posición de la descripción, incluso dentro de otra
   palabra
   THE SYSTEM SHALL considerarla una coincidencia.
5. WHEN la descripción coincide con palabras clave de más de una categoría
   THE SYSTEM SHALL asignar la que aparece primero en este orden: Comida, Transporte, Servicios,
   Ocio, Salud, Otros.
6. IF la descripción no coincide con ninguna palabra clave
   THEN THE SYSTEM SHALL asignarle «Sin categoría».
7. WHEN se listan los movimientos de un mes
   THE SYSTEM SHALL mostrar «Sin categoría» como la categoría de los movimientos que no
   coincidieron con ninguna palabra clave.

**Lista inicial de palabras clave** (propuesta, va fija en el código):

| Categoría  | Palabras clave |
|------------|----------------|
| Comida     | SUPERMERCADO, CARREFOUR, JUMBO, VERDULERIA, CARNICERIA, PANADERIA, RESTAURANTE, PEDIDOSYA, RAPPI |
| Transporte | UBER, CABIFY, SUBE, YPF, SHELL, AXION, PEAJE, ESTACIONAMIENTO |
| Servicios  | EDENOR, EDESUR, METROGAS, AYSA, TELECOM, MOVISTAR, CLARO, FIBERTEL, EXPENSAS |
| Ocio       | NETFLIX, SPOTIFY, CINE, HOYTS, STEAM, TEATRO, TICKETEK |
| Salud      | FARMACIA, FARMACITY, OSDE, SWISS MEDICAL, LABORATORIO, CLINICA, HOSPITAL |
| Otros      | TRANSFERENCIA, EXTRACCION, CAJERO, COMISION |

### R4 — Duplicados

**User story:** Como usuario, quiero poder importar un archivo que se superpone con uno anterior sin
que se dupliquen los gastos, para no tener que recortar el CSV a mano.

#### Criterios de aceptación

1. IF una fila tiene la misma fecha, descripción y monto que un movimiento ya registrado
   THEN THE SYSTEM SHALL no registrarla.
2. IF dos filas del mismo archivo tienen la misma fecha, descripción y monto
   THEN THE SYSTEM SHALL registrar la primera y no registrar la segunda.
3. WHEN se descarta una fila por duplicada
   THE SYSTEM SHALL informar su número de línea en el archivo.

### R5 — Resultado de la importación

**User story:** Como usuario, quiero saber qué pasó con cada fila del archivo, para confiar en que
no se perdió ni se duplicó nada.

#### Criterios de aceptación

1. WHEN termina una importación
   THE SYSTEM SHALL mostrar los movimientos importados en el listado de su mes en las ejecuciones
   siguientes.
2. WHEN termina una importación
   THE SYSTEM SHALL conservar los movimientos que ya estaban registrados antes de importar.
3. WHEN termina una importación
   THE SYSTEM SHALL mostrar la cantidad de movimientos importados.
4. WHEN termina una importación
   THE SYSTEM SHALL mostrar la cantidad de filas descartadas por duplicadas.
5. WHEN termina una importación
   THE SYSTEM SHALL mostrar la cantidad de filas descartadas por inválidas.
6. WHEN termina una importación
   THE SYSTEM SHALL mostrar la cantidad de ingresos ignorados.
7. WHEN termina una importación
   THE SYSTEM SHALL mostrar cuántos de los movimientos importados quedaron como «Sin categoría».
8. IF el archivo indicado no existe
   THEN THE SYSTEM SHALL mostrar un mensaje de error que nombra el archivo.
9. IF el archivo indicado no existe
   THEN THE SYSTEM SHALL terminar con un código de salida distinto de 0.
10. IF el archivo indicado no existe
    THEN THE SYSTEM SHALL dejar sin cambios los movimientos registrados.

## Supuestos

- El comando se invoca como `finanzas importar <archivo>`.
- El archivo está en UTF-8.
- El CSV usa comillas dobles al estilo estándar: un campo entre comillas puede tener comas, y una
  comilla dentro de un campo entre comillas se escribe doble (`""`).
- Los espacios al principio y al final de cada campo se recortan antes de validar y comparar.
- Dos filas son duplicadas cuando coinciden exactamente fecha, descripción (ya recortada) y monto.
  Para los duplicados las mayúsculas sí cuentan: `Uber` y `UBER` no son la misma descripción.
- La coincidencia por palabra clave es por subcadena (R3.4). Por eso la lista evita palabras
  cortas que aparecen dentro de otras: no hay «BAR» (aparecería en «BARBERIA»), ni «DIA» (aparecería
  en «MEDIALUNAS»).
- Si el archivo tiene filas inválidas pero se pudo leer, la importación termina con código de
  salida 0: descartar filas es un resultado esperado, no un error del comando.
- Las líneas completamente vacías, como un salto de línea final, se ignoran sin contarse como
  inválidas.

## Preguntas abiertas

- Ninguna.

## Enmiendas
