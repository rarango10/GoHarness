# Requirements — Baja de socios

> Estado: aprobado (2026-12-02) · enmendado (2026-12-02): R1.7, R1.11, R4.5, R4.10, R5.7, R5.8, R5.9, R5.10, R1.2, R1.3, R1.12, R1.13, R1.14, R1.15, R4.11, R4.12, R4.13, R4.14, R4.15, R4.16, R4.17

## Introducción

Hoy el club puede anotar socios, pero no puede sacar de la lista a quien dejó de serlo. La lista
deja de decir quiénes son los socios vigentes, y no queda registro de cuándo se fue cada uno.

Quien administra el registro aprieta «Dar de baja» en la fila de un socio y lo confirma escribiendo
el motivo. El socio deja de verse en la lista sin recargar la página, y sus datos quedan guardados
con la fecha y el motivo de la baja. Si vuelve, se lo anota como a cualquiera y recibe un número nuevo. Si algo falla, la pantalla
lo dice arriba de la lista.

En este documento, un socio «activo» es un socio guardado que no fue dado de baja.

## Alcance

**Incluye**
- Dar de baja a un socio activo desde su fila de la lista, con confirmación.
- Conservar los datos del socio dado de baja, con su fecha y su motivo de baja.
- Exigir el motivo de la baja, en texto libre.
- Mostrar en la lista solo a los socios activos.
- Anotar de nuevo a una persona dada de baja, como socio nuevo.
- Avisar cuando la baja falla.
- **P1** del backlog: avisar cuando, tras un alta o una baja, no se pudo recargar la lista.

**No incluye (por ahora)**
- Ver en la pantalla a los socios dados de baja: se decidió no mostrarlos.
- Ver en la app el motivo de una baja, o elegirlo de una lista: se decidió que queda solo guardado.
- Deshacer una baja o reactivar a un socio: quien vuelve se anota como socio nuevo.
- Editar socios y dar de baja a varios a la vez: no se pidió.
- Avisar cuando falla la carga de la lista al abrir la pantalla: P1 trata solo la recarga.

**Cambia criterios de `2026-11-30-alta-y-lista-de-socios`**

Los ids de esta sección son de aquel documento. Desde esta feature:
- Su R3.4 (documento «igual al de un socio guardado») queda reemplazado por R3.1 y R3.2 de este.
- Su R4.1 («todos los socios guardados») queda reemplazado por R2.1 de este.
- Su R4.9 («ningún socio guardado») queda reemplazado por R2.3 de este, con el mismo mensaje.
- Su R3.5 y R3.6 (dos altas a la vez) siguen vigentes; R3.3 y R3.4 de este los repiten para un
  documento que ya tuvo una baja.
- Su R4.2 (datos de cada fila) sigue vigente; la fila suma, además, el botón de R1.1.

## Requirements

### R1 — Dar de baja a un socio

**User story:** Como administrador del registro, quiero dar de baja a un socio desde la lista, para
que el registro diga quiénes son socios hoy.

#### Criterios de aceptación

1. THE SYSTEM SHALL mostrar en la fila de cada socio de la lista un botón «Dar de baja».
2. (obsoleto — ver R1.12) WHEN el usuario aprieta «Dar de baja»
   THE SYSTEM SHALL pedir confirmación en un cuadro de diálogo del navegador con el texto «¿Dar de
   baja a Apellido, Nombre (socio N)?», con los datos del socio de esa fila.
3. (obsoleto — ver R1.13) WHEN el usuario acepta la confirmación
   THE SYSTEM SHALL dar de baja al socio de esa fila.
4. IF el usuario cancela la confirmación
   THEN THE SYSTEM SHALL dejar al socio activo.
5. WHEN se da de baja a un socio
   THE SYSTEM SHALL registrar como fecha de baja el día de la baja, según la zona horaria de la
   máquina donde corre la app.
6. WHEN se da de baja a un socio
   THE SYSTEM SHALL conservar sin cambios los datos que el socio tenía guardados.
7. (obsoleto — ver R1.11) WHEN se da de baja a un socio
   THE SYSTEM SHALL dejar de mostrarlo en la lista sin que el usuario recargue la página.
8. WHEN se da de baja a un socio
   THE SYSTEM SHALL conservar lo escrito en el formulario de alta.
9. WHEN se da de baja a un socio
   THE SYSTEM SHALL conservar los mensajes de error que muestre el formulario de alta.
10. WHEN se da de baja a un socio
    THE SYSTEM SHALL poner el foco en el título «Socios».
11. WHEN se da de baja a un socio y la recarga de la lista sale bien
    THE SYSTEM SHALL dejar de mostrarlo en la lista sin que el usuario recargue la página.
12. WHEN el usuario aprieta «Dar de baja»
    THE SYSTEM SHALL pedir confirmación en un cuadro de diálogo del navegador con un campo de texto
    vacío y el texto «¿Dar de baja a Apellido, Nombre (socio N)? Escribí el motivo.», con los datos
    del socio de esa fila.
13. WHEN el usuario acepta la confirmación con un motivo no vacío
    THE SYSTEM SHALL dar de baja al socio de esa fila.
14. WHEN se da de baja a un socio
    THE SYSTEM SHALL guardar el motivo que el usuario escribió.
15. WHEN se guarda el motivo de una baja
    THE SYSTEM SHALL quitarle los espacios del principio y del final.

### R2 — Lista de socios activos

**User story:** Como administrador del registro, quiero que la lista muestre solo a los socios
vigentes, para no confundirlos con quienes se fueron.

#### Criterios de aceptación

1. WHEN el usuario abre la pantalla
   THE SYSTEM SHALL mostrar en la lista todos los socios activos.
2. THE SYSTEM SHALL no mostrar en la lista a los socios dados de baja.
3. WHILE no hay ningún socio activo
   THE SYSTEM SHALL mostrar el mensaje «Todavía no hay socios anotados.» en lugar de la lista.
4. WHEN la app se reinicia
   THE SYSTEM SHALL seguir sin mostrar a los socios dados de baja antes del reinicio.
5. WHEN se actualiza un registro que ya tenía socios guardados antes de esta feature
   THE SYSTEM SHALL tratar a esos socios como activos.

### R3 — Reingreso

**User story:** Como administrador del registro, quiero anotar de nuevo a quien había dado de baja,
para que vuelva a ser socio sin perder el registro anterior.

#### Criterios de aceptación

1. WHEN se guarda un alta con el documento de un socio dado de baja y de ningún socio activo
   THE SYSTEM SHALL crear un socio nuevo.
2. IF el documento del alta, ya sin puntos, espacios ni guiones, es igual al de un socio activo
   THEN THE SYSTEM SHALL mostrar debajo del campo Documento el mensaje «Ya hay un socio con ese
   documento.».
3. IF llegan a la vez dos altas con el mismo documento, que es el de un socio dado de baja y de
   ningún socio activo
   THEN THE SYSTEM SHALL guardar solo una de ellas.
4. IF llegan a la vez dos altas con el mismo documento, que es el de un socio dado de baja y de
   ningún socio activo
   THEN THE SYSTEM SHALL mostrar en la que no se guardó el mensaje de R3.2.
5. WHEN se crea un socio nuevo por un reingreso
   THE SYSTEM SHALL asignarle un número mayor que el de cualquier socio guardado antes, incluidos
   los dados de baja.
6. WHEN se crea un socio nuevo por un reingreso
   THE SYSTEM SHALL conservar sin cambios el registro del socio dado de baja.

### R4 — Baja que no se puede completar

**User story:** Como administrador del registro, quiero enterarme si una baja no se pudo hacer, para
volver a intentarla.

#### Criterios de aceptación

1. IF la baja falla
   THEN THE SYSTEM SHALL mostrar arriba de la lista el mensaje «No se pudo dar de baja, probá de
   nuevo.».
2. IF la baja falla
   THEN THE SYSTEM SHALL dejar la lista sin cambios.
3. IF se pide la baja de un número de socio que no existe
   THEN THE SYSTEM SHALL tratarla como una baja que falla.
4. IF se pide la baja de un socio que ya estaba dado de baja
   THEN THE SYSTEM SHALL conservar la fecha de baja que ya tenía.
5. (obsoleto — ver R4.10) IF se pide la baja de un socio que ya estaba dado de baja
   THEN THE SYSTEM SHALL dejar de mostrarlo en la lista.
6. IF se pide la baja de un socio que ya estaba dado de baja
   THEN THE SYSTEM SHALL no mostrar el mensaje de R4.1.
7. IF llegan a la vez dos bajas del mismo socio
   THEN THE SYSTEM SHALL conservar la fecha de la primera que se registró.
8. WHEN el usuario acepta la confirmación de una baja
   THE SYSTEM SHALL quitar el mensaje de R4.1 de un intento anterior.
9. WHEN el usuario aprieta Guardar en el formulario de alta
   THE SYSTEM SHALL quitar el mensaje de R4.1 de un intento anterior.
10. IF se pide la baja de un socio que ya estaba dado de baja y la recarga de la lista sale bien
    THEN THE SYSTEM SHALL dejar de mostrarlo en la lista.
11. IF el usuario acepta la confirmación con el motivo vacío
    THEN THE SYSTEM SHALL no dar de baja al socio.
12. IF el usuario acepta la confirmación con el motivo vacío
    THEN THE SYSTEM SHALL mostrar arriba de la lista el mensaje «Escribí el motivo de la baja.».
13. IF el usuario acepta la confirmación con el motivo vacío
    THEN THE SYSTEM SHALL dejar la lista sin cambios.
14. IF se pide la baja de un socio que ya estaba dado de baja
    THEN THE SYSTEM SHALL dejar sin cambios el motivo que esa baja tenía guardado.
15. IF llegan a la vez dos bajas del mismo socio
    THEN THE SYSTEM SHALL conservar el motivo de la primera que se registró.
16. WHEN el usuario acepta la confirmación de una baja con un motivo no vacío
    THE SYSTEM SHALL quitar el mensaje de R4.12 de un intento anterior.
17. WHEN el usuario aprieta Guardar en el formulario de alta
    THE SYSTEM SHALL quitar el mensaje de R4.12 de un intento anterior.

### R5 — Lista desactualizada (P1)

**User story:** Como administrador del registro, quiero saber cuándo la lista puede no estar al día,
para no tomar por cierto lo que muestra.

#### Criterios de aceptación

1. IF se guardó un alta y falla la recarga de la lista
   THEN THE SYSTEM SHALL mostrar arriba de la lista el mensaje «La lista puede estar
   desactualizada, recargá la página.».
2. IF se hizo una baja y falla la recarga de la lista
   THEN THE SYSTEM SHALL mostrar arriba de la lista el mensaje de R5.1.
3. IF se guardó un alta y falla la recarga de la lista
   THEN THE SYSTEM SHALL no mostrar el mensaje de falla al guardar.
4. IF se hizo una baja y falla la recarga de la lista
   THEN THE SYSTEM SHALL no mostrar el mensaje de R4.1.
5. IF falla una recarga de la lista cuando ya se pidió otra más nueva
   THEN THE SYSTEM SHALL no mostrar el mensaje de R5.1 por la falla de la más vieja.
6. WHEN una recarga de la lista sale bien y no se pidió otra más nueva
   THE SYSTEM SHALL quitar el mensaje de R5.1.
7. (obsoleto — ver R5.10) WHEN el usuario acepta la confirmación de una baja
   THE SYSTEM SHALL quitar el mensaje de R5.1 de un intento anterior.
8. (obsoleto — ver R5.10) WHEN el usuario aprieta Guardar en el formulario de alta
   THE SYSTEM SHALL quitar el mensaje de R5.1 de un intento anterior.
9. IF se hizo una baja y falla la recarga de la lista
   THEN THE SYSTEM SHALL dejar la lista como estaba.
10. WHILE se muestra el mensaje de R5.1 y ninguna recarga de la lista salió bien desde entonces
    THE SYSTEM SHALL mantenerlo aunque haya un intento nuevo de alta o de baja.

## Supuestos

- La fecha de baja usa la misma zona horaria que la de alta (R1.6 de la feature anterior).
- Una persona puede tener varios registros con el mismo documento: a lo sumo uno activo y los demás
  de baja.
- La baja de un socio que ya estaba de baja (R4.4, R4.6 y R4.10) se da, por ejemplo, con la lista vieja en
  otra pestaña. Para quien la pide es una baja hecha: valen también R1.8 a R1.10.
- El mensaje de R2.3 se muestra aunque haya habido bajas. Se aceptó que no es del todo exacto.
- «Arriba de la lista» es entre el título «Socios» y la tabla. Si la lista está vacía, los avisos
  van arriba del mensaje de R2.3.
- El texto de R3.2 es el que ya usa la app para R3.4 de la feature anterior.
- Un motivo «vacío» es uno sin texto o con solo espacios. El motivo no tiene límite de largo.
- Una baja registrada antes de que existiera el motivo queda sin motivo, y pedirla de nuevo no se lo
  agrega (R4.14).
- La feature no tiene referencia visual.

## Preguntas abiertas

- Ninguna.

## Enmiendas

- 2026-12-02 · R1.7, R1.11, R4.5, R4.10, R5.9 · R1.7 y R4.5 exigían dejar de mostrar al socio aun si
  fallaba la recarga, contra R5.2: ahora lo exigen R1.11 y R4.10 solo si la recarga sale bien, y
  R5.9 dice qué pasa si falla · relectura de la fase 2
- 2026-12-02 · R5.7, R5.8, R5.10 · el aviso de lista desactualizada se borraba al reintentar aunque
  la lista siguiera vieja: ahora se va solo con una recarga exitosa · relectura de la fase 2
- 2026-12-02 · R1.2, R1.3, R1.12 a R1.15, R4.11 a R4.17 · la baja guarda también un motivo
  obligatorio, en texto libre, que se escribe en la confirmación. R1.2 y R1.3 quedan obsoletos porque
  el cuadro pasa a tener un campo · pedido de la persona entre T6 y T7
