# Requirements — Fecha de nacimiento de socios

> Estado: aprobado (2026-12-05)

## Introducción

El registro guarda de cada socio su nombre, apellido, documento, email, teléfono y ciudad, pero no
cuándo nació. Quien administra el registro quiere anotar la fecha de nacimiento de cada socio y
verla en la lista y en el CSV descargado, junto al resto de sus datos.

Al dar de alta un socio, el formulario tiene un campo Fecha de nacimiento que se elige con el
selector de fecha del navegador y que se puede dejar vacío. Una fecha que no existe, o posterior a
hoy, no se guarda: el alta muestra el error debajo del campo. La lista y el CSV muestran la fecha en
una columna propia. Los socios anotados antes de esta feature aparecen sin fecha de nacimiento.

## Alcance

**Incluye**
- Un campo Fecha de nacimiento, opcional, en el formulario de alta.
- Rechazar en el alta una fecha de nacimiento que no existe o que es posterior a hoy.
- Guardar la fecha de nacimiento de cada socio nuevo y conservarla entre aperturas de la app.
- Mostrar la fecha de nacimiento en una columna de la lista de socios.
- Incluir la fecha de nacimiento en una columna del CSV descargado.

**No incluye (por ahora)**
- Cargar o corregir la fecha de un socio ya anotado: la app no tiene edición de socios.
- Exigir una edad mínima o máxima: se decidió aceptar cualquier fecha pasada.
- Mostrar la edad calculada: no se pidió.
- Buscar, ordenar o filtrar socios por su fecha de nacimiento: no se pidió, y la búsqueda sigue
  siendo por nombre o apellido.

**Cambia criterios de `2026-12-05-ciudad-de-socios`**

- Su R2.1 (datos de cada fila de la lista, en orden) queda reemplazado por R3.1 de este, que suma la
  fecha de nacimiento entre la ciudad y la fecha de alta. Sus casos e2e
  (`end2end/2026-12-05-ciudad-de-socios/`) miran las filas de la lista: el paso 7 los vuelve a
  correr.

**Cambia criterios de `2026-12-05-descarga-de-socios-csv`**

- Su R2.1 (fila de títulos del CSV) queda reemplazado por R4.1 de este, que suma `Fecha de
  nacimiento` entre `Ciudad` y `Fecha de alta`. Su R2.2 (datos en el orden de los títulos) sigue
  vigente y alcanza a la columna nueva. Sus casos e2e (`end2end/2026-12-05-descarga-de-socios-csv/`)
  leen el archivo: el paso 7 los vuelve a correr.

**Siguen vigentes, y alcanzan al campo nuevo:** `2026-11-30-alta-y-lista-de-socios` R1.3 (vaciar
todos los campos tras guardar), R2.5 y R6.2 (conservar lo escrito tras un error o una falla), y R2.6
(informar todos los errores juntos).

## Requirements

### R1 — Anotar la fecha de nacimiento en el alta

**User story:** Como administrador del registro, quiero anotar la fecha de nacimiento de un socio al
darlo de alta, para saber cuándo nació.

#### Criterios de aceptación

1. THE SYSTEM SHALL mostrar en el formulario de alta un campo Fecha de nacimiento, después del campo
   Ciudad.
2. THE SYSTEM SHALL permitir elegir la fecha de nacimiento con el selector de fecha del navegador.
3. WHEN el usuario aprieta Guardar con la fecha de nacimiento vacía y nombre, apellido y documento
   válidos
   THE SYSTEM SHALL guardar el socio igual.
4. WHEN se guarda un socio con la fecha de nacimiento vacía
   THE SYSTEM SHALL registrarlo sin fecha de nacimiento.
5. WHEN se guarda un socio con una fecha de nacimiento válida
   THE SYSTEM SHALL guardar esa fecha.
6. WHEN la app se reinicia
   THE SYSTEM SHALL seguir mostrando la fecha de nacimiento de cada socio guardado antes del
   reinicio.

### R2 — Fechas que el alta rechaza

**User story:** Como administrador del registro, quiero que el alta rechace una fecha de nacimiento
imposible, para no guardar un dato que seguro está mal.

En estos criterios, «hoy» es el día de la app en su zona horaria, el mismo que se usa para la fecha
de alta.

#### Criterios de aceptación

1. IF la fecha de nacimiento enviada no es una fecha que existe en el calendario
   THEN THE SYSTEM SHALL no guardar el socio.
2. IF la fecha de nacimiento enviada no es una fecha que existe en el calendario
   THEN THE SYSTEM SHALL mostrar «La fecha de nacimiento no es válida.» debajo del campo.
3. IF la fecha de nacimiento es posterior a hoy
   THEN THE SYSTEM SHALL no guardar el socio.
4. IF la fecha de nacimiento es posterior a hoy
   THEN THE SYSTEM SHALL mostrar «La fecha de nacimiento no puede ser futura.» debajo del campo.
5. WHEN se guarda un socio con la fecha de nacimiento igual a hoy
   THE SYSTEM SHALL aceptarla.
6. IF la fecha de nacimiento tiene error y otro campo también
   THEN THE SYSTEM SHALL mostrar todos los errores juntos.

### R3 — La fecha de nacimiento en la lista

**User story:** Como administrador del registro, quiero ver la fecha de nacimiento de cada socio en
la lista, para tenerla a mano junto a sus otros datos.

#### Criterios de aceptación

1. THE SYSTEM SHALL mostrar de cada socio, en este orden: número de socio, «Apellido, Nombre»,
   documento, ciudad, fecha de nacimiento y fecha de alta.
2. THE SYSTEM SHALL titular la columna «Nacimiento».
3. THE SYSTEM SHALL mostrar la fecha de nacimiento como `dd/mm/aaaa`.
4. IF un socio no tiene fecha de nacimiento
   THEN THE SYSTEM SHALL dejar vacía la celda de su fecha de nacimiento.
5. WHEN el usuario abre la pantalla
   THE SYSTEM SHALL mostrar sin fecha de nacimiento a los socios anotados antes de esta feature.

### R4 — La fecha de nacimiento en el CSV

**User story:** Como administrador del registro, quiero que el CSV descargado traiga la fecha de
nacimiento, para trabajarla en Excel con el resto de los datos.

#### Criterios de aceptación

1. THE SYSTEM SHALL empezar el archivo con una fila de títulos: `Número`, `Apellido`, `Nombre`,
   `Documento`, `Ciudad`, `Fecha de nacimiento` y `Fecha de alta`, en ese orden.
2. THE SYSTEM SHALL escribir la fecha de nacimiento como `dd/mm/aaaa`.
3. IF un socio no tiene fecha de nacimiento
   THEN THE SYSTEM SHALL dejar vacía la celda de su fecha de nacimiento.

### R5 — La búsqueda no mira la fecha de nacimiento

**User story:** Como administrador del registro, quiero que la búsqueda siga funcionando como hasta
ahora, para no encontrar socios que no busqué.

#### Criterios de aceptación

1. IF el texto de la búsqueda aparece en la fecha de nacimiento de un socio pero no en su nombre ni
   en su apellido
   THEN THE SYSTEM SHALL no mostrar a ese socio como coincidencia.

## Supuestos

- La etiqueta del campo es «Fecha de nacimiento»; el título de la columna de la lista, más corto, es
  «Nacimiento», y el del CSV repite la etiqueta, como `Fecha de alta`.
- El selector del navegador ya impide elegir una fecha inexistente; R2.1 y R2.2 existen porque el
  alta también llega por la API, y el servidor no confía en el navegador.
- No hay fecha mínima: cualquier fecha pasada que exista se acepta.
- La columna de acciones sigue al final de la fila; R3.1 ordena solo los datos del socio.
- La feature no tiene referencia visual: sigue el estilo mínimo actual de la pantalla.

## Preguntas abiertas

- Ninguna.

## Enmiendas
