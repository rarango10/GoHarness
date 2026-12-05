# Requirements — Descarga de socios en CSV

> Estado: aprobado (2026-12-05)

## Introducción

La lista de socios hoy se ve solo en la pantalla de la app. Quien administra el registro quiere
llevársela a Excel para ordenarla, filtrarla o imprimirla con sus propias herramientas.

Junto al título de la lista hay un enlace «Descargar CSV». Al usarlo, el navegador baja un archivo
con todos los socios activos —los mismos datos que muestra la tabla, en el mismo orden— que Excel
en español abre con una columna por dato y con las tildes y la ñ bien escritas.

## Alcance

**Incluye**
- Un enlace en la pantalla de socios que descarga la lista como archivo CSV.
- Todos los socios activos, con los datos que muestra la tabla.
- Un formato que Excel configurado en español abre sin pasos de importación.

**No incluye (por ahora)**
- Respetar el filtro del campo Buscar: se decidió que la descarga traiga siempre todos los activos.
- Los socios dados de baja, su fecha o su motivo de baja: se decidió descargar solo activos.
- Email y teléfono: siguen sin salir de la app, igual que en la lista.
- Un libro de Excel nativo (`.xlsx`): se eligió CSV, que no suma dependencias.
- Un aviso en la pantalla si la descarga falla: el navegador informa la falla de la descarga.

**No cambia criterios de otras features.** Siguen vigentes, y alcanzan también al archivo:
- `2026-11-30-alta-y-lista-de-socios` R4.5 (no mostrar email ni teléfono) y R4.6–R4.8, R4.10 (orden).
- `2026-12-02-baja-de-socios` R2.1 (la lista cuenta solo a los activos).

## Requirements

### R1 — Descargar la lista

**User story:** Como administrador del registro, quiero descargar la lista de socios en un archivo,
para trabajarla en Excel.

#### Criterios de aceptación

1. THE SYSTEM SHALL mostrar un enlace «Descargar CSV» junto al título «Socios».
2. WHEN el usuario usa el enlace «Descargar CSV»
   THE SYSTEM SHALL entregar un archivo para descargar, sin salir de la pantalla de socios.
3. WHEN el usuario descarga la lista
   THE SYSTEM SHALL nombrar el archivo `socios-AAAA-MM-DD.csv`, con la fecha del día de la descarga.
4. WHEN el usuario descarga la lista
   THE SYSTEM SHALL incluir a los socios activos guardados en ese momento.
5. WHEN el usuario descarga la lista
   THE SYSTEM SHALL no incluir a los socios dados de baja.
6. WHILE el campo Buscar tiene texto
   THE SYSTEM SHALL incluir igual en el archivo a todos los socios activos.
7. WHEN el usuario descarga la lista
   THE SYSTEM SHALL conservar lo escrito en el formulario de alta.
8. WHEN el usuario descarga la lista
   THE SYSTEM SHALL conservar el texto del campo Buscar y el filtro de la tabla.
9. IF no hay socios activos
   THEN THE SYSTEM SHALL entregar un archivo con solo la fila de títulos.
10. IF el sistema no puede leer los socios guardados
    THEN THE SYSTEM SHALL no entregar un archivo con la lista.

### R2 — Contenido del archivo

**User story:** Como administrador del registro, quiero que el archivo tenga los datos de la lista
en columnas, para ordenarlos y filtrarlos en Excel.

#### Criterios de aceptación

1. THE SYSTEM SHALL empezar el archivo con una fila de títulos: `Número`, `Apellido`, `Nombre`,
   `Documento`, `Ciudad` y `Fecha de alta`, en ese orden.
2. THE SYSTEM SHALL escribir una fila por socio, con sus datos en el orden de los títulos.
3. THE SYSTEM SHALL ordenar las filas de socios igual que la lista de la pantalla.
4. THE SYSTEM SHALL escribir la fecha de alta como `dd/mm/aaaa`.
5. THE SYSTEM SHALL escribir la ciudad tal como quedó guardada, sin cambiar sus mayúsculas ni sus
   tildes.
6. IF un socio no tiene ciudad
   THEN THE SYSTEM SHALL dejar vacía la celda de su ciudad.
7. THE SYSTEM SHALL no incluir el email de ningún socio.
8. THE SYSTEM SHALL no incluir el teléfono de ningún socio.
9. THE SYSTEM SHALL no incluir la fecha ni el motivo de baja de ningún socio.

### R3 — Que Excel lo abra bien

**User story:** Como administrador del registro, quiero abrir el archivo con doble clic en Excel,
para no tener que pasar por un asistente de importación.

Los valores de estos criterios están fijados por Excel configurado en español, que es quien abre el
archivo: usa la coma como separador decimal y por eso espera `;` entre columnas, y sin la marca de
orden de bytes UTF-8 lee el archivo en otra codificación.

#### Criterios de aceptación

1. THE SYSTEM SHALL separar las columnas con punto y coma (`;`).
2. THE SYSTEM SHALL codificar el archivo en UTF-8.
3. THE SYSTEM SHALL empezar el archivo con la marca de orden de bytes UTF-8 (BOM).
4. IF un dato contiene un punto y coma, una comilla doble o un salto de línea
   THEN THE SYSTEM SHALL escribirlo entre comillas dobles, de modo que Excel lo muestre en una sola
   celda con su texto original.
5. IF un dato contiene comillas dobles
   THEN THE SYSTEM SHALL escribir cada una duplicada, de modo que Excel la muestre una sola vez.
6. IF un dato empieza con `=`, `+`, `-` o `@`
   THEN THE SYSTEM SHALL anteponerle un apóstrofo, de modo que Excel lo muestre como texto y no lo
   ejecute como fórmula.

## Supuestos

- El documento se escribe tal como está guardado, solo dígitos. Excel puede quitar los ceros a la
  izquierda al abrirlo; no se fuerza a texto, porque eso pide marcas que ensucian el CSV para
  cualquier otro programa. Se revisa si en la práctica hay documentos con ceros adelante.
- La fecha del nombre del archivo es la del reloj de la app en su zona horaria, como la fecha de
  alta (`2026-11-30-alta-y-lista-de-socios` R1.6).
- Las filas terminan con `\r\n`, el fin de línea que usa Excel.
- Un archivo vacío de socios no es un error: lleva los títulos para que se vea qué columnas habría.
- La feature no tiene referencia visual: el enlace sigue el estilo mínimo actual de la pantalla.

## Preguntas abiertas

- Ninguna.

## Enmiendas
