# Requirements — Ciudad de socios

> Estado: aprobado (2026-12-05)

## Introducción

El registro guarda de cada socio su nombre, apellido, documento, email y teléfono, pero no dónde
vive. Quien administra el registro quiere anotar la ciudad de cada socio y verla en la lista junto
al resto de sus datos.

Al dar de alta un socio, el formulario tiene un campo Ciudad que se puede completar o dejar vacío.
La ciudad se guarda tal como se escribió, y la lista la muestra en una columna propia. Los socios
anotados antes de esta feature aparecen sin ciudad.

## Alcance

**Incluye**
- Un campo Ciudad, opcional y de texto libre, en el formulario de alta.
- Guardar la ciudad de cada socio nuevo y conservarla entre aperturas de la app.
- Mostrar la ciudad en una columna de la lista de socios.

**No incluye (por ahora)**
- Cargar o corregir la ciudad de un socio ya anotado: la app no tiene edición de socios.
- Elegir la ciudad de una lista fija, o unificar variantes («Rosario» y «rosario»): se decidió
  texto libre.
- Buscar socios por su ciudad: se decidió que la búsqueda siga siendo por nombre o apellido.
- Ordenar o agrupar la lista por ciudad: no se pidió.

**Cambia criterios de `2026-11-30-alta-y-lista-de-socios`**

Los ids de esta sección son de aquel documento. Desde esta feature:
- Su R4.2 (datos de cada fila, en orden) queda reemplazado por R2.1 de este, que suma la ciudad
  entre el documento y la fecha de alta.
- Su R1.3 («vaciar todos los campos»), R2.5 y R6.2 («conservar lo que el usuario escribió») siguen
  vigentes y alcanzan también al campo Ciudad.
- Su R4.5 (no mostrar email ni teléfono) sigue vigente.

**No cambia criterios de `2026-12-04-busqueda-de-socios`**: R3.1 de este lo confirma para la ciudad.

## Requirements

### R1 — Anotar la ciudad en el alta

**User story:** Como administrador del registro, quiero anotar la ciudad de un socio al darlo de
alta, para saber dónde vive.

En estos criterios, una ciudad «vacía» es una sin texto o con solo espacios.

#### Criterios de aceptación

1. THE SYSTEM SHALL mostrar en el formulario de alta un campo Ciudad, después del campo Teléfono.
2. WHEN se guarda un socio con la ciudad completa
   THE SYSTEM SHALL guardar la ciudad sin validar su contenido.
3. WHEN se guarda un socio con la ciudad completa
   THE SYSTEM SHALL quitar los espacios del principio y del final de la ciudad.
4. WHEN el usuario aprieta Guardar con la ciudad vacía y nombre, apellido y documento válidos
   THE SYSTEM SHALL guardar el socio igual.
5. WHEN se guarda un socio con la ciudad vacía
   THE SYSTEM SHALL registrarlo sin ciudad.
6. WHEN la app se reinicia
   THE SYSTEM SHALL seguir mostrando la ciudad de cada socio guardado antes del reinicio.

### R2 — La ciudad en la lista

**User story:** Como administrador del registro, quiero ver la ciudad de cada socio en la lista,
para tenerla a mano junto a sus otros datos.

#### Criterios de aceptación

1. THE SYSTEM SHALL mostrar de cada socio, en este orden: número de socio, «Apellido, Nombre»,
   documento, ciudad y fecha de alta.
2. THE SYSTEM SHALL mostrar la ciudad tal como quedó guardada, sin cambiar sus mayúsculas ni sus
   tildes.
3. IF un socio no tiene ciudad
   THEN THE SYSTEM SHALL dejar vacía la celda de su ciudad.
4. WHEN el usuario abre la pantalla
   THE SYSTEM SHALL mostrar sin ciudad a los socios anotados antes de esta feature.

### R3 — La búsqueda no mira la ciudad

**User story:** Como administrador del registro, quiero que la búsqueda siga funcionando como hasta
ahora, para no encontrar socios que no busqué.

#### Criterios de aceptación

1. IF una palabra de la búsqueda está en la ciudad de un socio pero no en su nombre ni en su
   apellido
   THEN THE SYSTEM SHALL no mostrar a ese socio como coincidencia.

## Supuestos

- La ciudad no tiene límite de largo, igual que el resto de los campos.
- El título de la columna es «Ciudad», igual que la etiqueta del campo.
- La columna de acciones que sumó `2026-12-02-baja-de-socios` sigue al final de la fila; R2.1 ordena
  solo los datos del socio.
- La feature no tiene referencia visual: sigue el estilo mínimo actual de la pantalla.

## Preguntas abiertas

- Ninguna.

## Enmiendas
