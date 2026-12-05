# Requirements — Búsqueda de socios

> Estado: aprobado (2026-12-04)

## Introducción

A medida que el club suma socios, encontrar a uno en la lista obliga a recorrerla con la vista.
Quien administra el registro necesita llegar rápido a un socio sabiendo solo parte de su nombre o
de su apellido, por ejemplo para darlo de baja.

Arriba de la lista hay un campo «Buscar». Mientras se escribe, la lista se achica a los socios
cuyo nombre o apellido contiene cada palabra escrita, sin importar mayúsculas ni tildes. Si ninguno
coincide, la pantalla lo dice. Después de anotar a un socio la búsqueda se borra, para que el socio
nuevo se vea.

En este documento, un socio «activo» es, como en `2026-12-02-baja-de-socios`, un socio guardado que
no fue dado de baja. «La lista» es la tabla de socios de la pantalla.

## Alcance

**Incluye**
- Un campo de búsqueda sobre la lista de socios activos, que filtra mientras se escribe.
- Coincidencia por palabras contenidas en el nombre o el apellido, sin distinguir mayúsculas ni
  tildes.
- Un mensaje propio cuando hay socios pero ninguno coincide.
- Qué pasa con la búsqueda cuando la lista se recarga tras un alta o una baja.

**No incluye (por ahora)**
- Buscar por documento, número de socio, email o teléfono: se decidió buscar solo en nombre y
  apellido.
- Buscar entre los socios dados de baja: la lista no los muestra (R2.2 de `2026-12-02-baja-de-socios`).
- Resaltar en la fila el texto que coincide: no se pidió.
- Conservar la búsqueda al recargar la página o al volver a abrirla: no se pidió.
- Que «pena» encuentre a «Peña»: se decidió que la ñ es una letra distinta de la n.

**Convive con criterios de otras features**
- R2.3 de `2026-12-02-baja-de-socios` («Todavía no hay socios anotados.» sin socios activos) sigue
  vigente, haya o no texto en el campo Buscar (R3.2 de este documento).
- R1.3 y R1.4 de `2026-11-30-alta-y-lista-de-socios` (formulario vacío y foco en Nombre tras un
  alta) siguen vigentes: el foco no va al campo Buscar.
- R5.9 de `2026-12-02-baja-de-socios` (la lista queda como estaba si falla la recarga tras una baja)
  sigue vigente: si había una búsqueda, la lista queda filtrada como estaba.

## Requirements

### R1 — Campo de búsqueda

**User story:** Como administrador del registro, quiero escribir parte del nombre de un socio y ver
solo a los que coinciden, para encontrarlo sin recorrer toda la lista.

#### Criterios de aceptación

1. THE SYSTEM SHALL mostrar, entre el título «Socios» y la lista, un campo de texto con la etiqueta
   «Buscar».
2. WHEN el usuario abre la pantalla
   THE SYSTEM SHALL mostrar el campo Buscar vacío.
3. WHEN el usuario cambia el texto del campo Buscar
   THE SYSTEM SHALL mostrar en la lista solo a los socios activos que coinciden con la búsqueda,
   sin que el usuario apriete un botón ni recargue la página.
4. WHILE el campo Buscar está vacío o tiene solo espacios
   THE SYSTEM SHALL mostrar en la lista a todos los socios activos.
5. WHILE hay texto en el campo Buscar
   THE SYSTEM SHALL mostrar a los socios que coinciden en el mismo orden que tienen en la lista
   completa.

### R2 — Cuándo un socio coincide

**User story:** Como administrador del registro, quiero que la búsqueda encuentre al socio aunque
escriba solo un pedazo, en otro orden o sin tildes, para no tener que acordarme de cómo está
anotado.

#### Criterios de aceptación

1. THE SYSTEM SHALL tomar como palabras de la búsqueda los tramos de texto separados por espacios,
   sin tener en cuenta los espacios del principio, del final ni los repetidos.
2. WHEN cada palabra de la búsqueda está contenida en el nombre o en el apellido de un socio
   THE SYSTEM SHALL considerar que ese socio coincide.
3. IF alguna palabra de la búsqueda no está contenida ni en el nombre ni en el apellido de un socio
   THEN THE SYSTEM SHALL considerar que ese socio no coincide.
4. WHEN la búsqueda tiene las mismas palabras en otro orden
   THE SYSTEM SHALL mostrar los mismos socios.
5. THE SYSTEM SHALL comparar sin distinguir mayúsculas de minúsculas.
6. THE SYSTEM SHALL comparar una letra con tilde o con diéresis como si fuera la misma letra sin
   ella.
7. THE SYSTEM SHALL comparar la ñ como una letra distinta de la n.

### R3 — Ningún socio coincide

**User story:** Como administrador del registro, quiero saber cuándo la búsqueda no encontró a
nadie, para no confundirlo con un club sin socios.

#### Criterios de aceptación

1. WHILE hay socios activos y ninguno coincide con la búsqueda
   THE SYSTEM SHALL mostrar el mensaje «Ningún socio coincide con la búsqueda.» en lugar de la
   lista.
2. WHILE no hay ningún socio activo y hay texto en el campo Buscar
   THE SYSTEM SHALL mostrar el mensaje «Todavía no hay socios anotados.» en lugar de la lista.
3. WHILE no hay ningún socio activo
   THE SYSTEM SHALL no mostrar el mensaje de R3.1.
4. WHILE algún socio activo coincide con la búsqueda
   THE SYSTEM SHALL no mostrar el mensaje de R3.1.

### R4 — La búsqueda cuando la lista cambia

**User story:** Como administrador del registro, quiero ver al socio que acabo de anotar aunque
estuviera buscando a otro, y seguir en mi búsqueda después de una baja, para no perder de vista lo
que acabo de hacer.

#### Criterios de aceptación

1. WHEN se guarda un alta
   THE SYSTEM SHALL vaciar el campo Buscar.
2. WHEN se guarda un alta y la recarga de la lista sale bien
   THE SYSTEM SHALL mostrar en la lista a todos los socios activos.
3. IF se guarda un alta y falla la recarga de la lista
   THEN THE SYSTEM SHALL mostrar en la lista, sin filtrar, a los socios que se mostraban antes del
   alta.
4. IF el alta no se guarda
   THEN THE SYSTEM SHALL conservar el texto del campo Buscar.
5. WHEN se hace una baja
   THE SYSTEM SHALL conservar el texto del campo Buscar.
6. WHEN se hace una baja y la recarga de la lista sale bien
   THE SYSTEM SHALL mostrar en la lista solo a los socios activos que coinciden con la búsqueda.

## Supuestos

- La búsqueda trabaja sobre la última lista que la pantalla recibió. Si la recarga tras una baja
  falló, filtra sobre la lista vieja, que se muestra con el aviso «La lista puede estar
  desactualizada…».
- «Espacios» incluye cualquier espacio en blanco que se pueda escribir en el campo (por ejemplo, uno
  pegado desde otro lado).
- Una palabra no puede coincidir mitad en el nombre y mitad en el apellido: tiene que estar entera
  en uno de los dos.
- Las letras con tilde o diéresis que interesan son las del castellano (á, é, í, ó, ú, ü). Otras
  letras con marcas se tratan igual, salvo la ñ (R2.7).
- «El alta no se guarda» (R4.4) abarca el alta rechazada por validación y la que falla al guardar.
- Una baja cancelada o rechazada por motivo vacío no cambia la lista ni la búsqueda: R4.5 y R4.6
  hablan de la baja hecha.
- Los textos «Buscar» y «Ningún socio coincide con la búsqueda.» los propuso Claude y la persona
  los aceptó sin cambios.
- La lista entera de un club entra sin problema en la pantalla: no hace falta paginar ni buscar en
  el servidor.
- La feature no tiene referencia visual: sigue el estilo de la página.

## Preguntas abiertas

- Ninguna.

## Enmiendas
