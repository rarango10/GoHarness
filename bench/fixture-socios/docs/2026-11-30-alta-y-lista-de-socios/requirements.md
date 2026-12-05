# Requirements — Alta y lista de socios

> Estado: aprobado (2026-11-30)

## Introducción

El club necesita llevar el registro de sus socios en un lugar que no se pierda. Hoy no hay ninguno:
esta es la primera feature de la app.

Quien administra el registro abre una pantalla web, completa un formulario con los datos del socio
y lo guarda. El socio aparece en la lista de la misma pantalla con su número de socio, sin recargar
la página. Los socios quedan guardados aunque se cierre la app, y la lista los muestra en orden
alfabético. Si un dato está mal o falta, o el documento ya está registrado, el formulario lo dice
debajo del campo correspondiente y no se pierde lo escrito.

## Alcance

**Incluye**
- Dar de alta un socio con nombre, apellido, documento, email y teléfono.
- Asignar el número de socio y la fecha de alta automáticamente.
- Validar los campos obligatorios y el documento: solo números, normalizado y único.
- Mostrar todos los socios guardados en una lista ordenada alfabéticamente.
- Conservar los socios entre una apertura de la app y la siguiente.

**No incluye (por ahora)**
- Editar un socio, darlo de baja, buscar o filtrar la lista: vienen en features posteriores.
- Validar el formato del email o del teléfono: se decidió guardarlos tal como se escriben.
- Usuarios, inicio de sesión o permisos: se asume que la usa una sola persona de confianza.
- Estilo o marca del club: la feature no tiene referencia visual.
- Ver en vivo las altas hechas desde otro navegador: la lista se actualiza al abrir la pantalla y
  con las altas propias.

## Requirements

### R1 — Dar de alta un socio

**User story:** Como administrador del registro, quiero anotar un socio con sus datos, para que
quede registrado en el club.

#### Criterios de aceptación

1. WHEN el usuario aprieta Guardar con nombre, apellido y documento válidos
   THE SYSTEM SHALL guardar el socio.
2. WHEN se guarda un socio
   THE SYSTEM SHALL mostrarlo en la lista sin que el usuario recargue la página.
3. WHEN se guarda un socio
   THE SYSTEM SHALL vaciar todos los campos del formulario.
4. WHEN se guarda un socio
   THE SYSTEM SHALL poner el foco en el campo Nombre.
5. WHEN se guarda un socio
   THE SYSTEM SHALL asignarle un número de socio mayor que el de cualquier socio guardado antes.
6. WHEN se guarda un socio
   THE SYSTEM SHALL registrar como fecha de alta el día del guardado, según la zona horaria de la
   máquina donde corre la app.
7. WHEN el usuario completó el email o el teléfono
   THE SYSTEM SHALL guardarlos sin validar su contenido.
8. WHEN el usuario dejó vacíos el email y el teléfono
   THE SYSTEM SHALL guardar el socio igual.
9. WHEN se guarda un socio
   THE SYSTEM SHALL quitar los espacios del principio y del final de cada campo.

### R2 — Errores del formulario

**User story:** Como administrador del registro, quiero saber qué dato está mal y dónde, para
corregirlo sin volver a escribir todo.

En estos criterios, un campo «vacío» es uno sin texto o con solo espacios.

#### Criterios de aceptación

1. IF el usuario aprieta Guardar con el nombre vacío
   THEN THE SYSTEM SHALL mostrar debajo del campo Nombre un mensaje que indique que es obligatorio.
2. IF el usuario aprieta Guardar con el apellido vacío
   THEN THE SYSTEM SHALL mostrar debajo del campo Apellido un mensaje que indique que es
   obligatorio.
3. IF el usuario aprieta Guardar con el documento vacío
   THEN THE SYSTEM SHALL mostrar debajo del campo Documento un mensaje que indique que es
   obligatorio.
4. IF el usuario aprieta Guardar con al menos un campo con error
   THEN THE SYSTEM SHALL no guardar el socio.
5. IF el usuario aprieta Guardar con al menos un campo con error
   THEN THE SYSTEM SHALL conservar en el formulario lo que el usuario escribió.
6. IF el usuario aprieta Guardar con varios campos con error
   THEN THE SYSTEM SHALL mostrar a la vez el mensaje de cada uno.
7. WHEN el usuario vuelve a apretar Guardar después de un intento con errores
   THE SYSTEM SHALL mostrar solo los mensajes de los errores de este nuevo intento.

### R3 — Documento

**User story:** Como administrador del registro, quiero que cada documento corresponda a un solo
socio, para no anotar dos veces a la misma persona.

#### Criterios de aceptación

1. WHEN el documento tiene puntos, espacios o guiones entre los dígitos
   THE SYSTEM SHALL guardarlo solo con los dígitos.
2. IF el documento tiene un carácter que no es un dígito, un punto, un espacio ni un guion
   THEN THE SYSTEM SHALL mostrar debajo del campo Documento un mensaje que indique que solo admite
   números.
3. IF el documento no está vacío pero no tiene ningún dígito
   THEN THE SYSTEM SHALL mostrar debajo del campo Documento un mensaje que indique que solo admite
   números.
4. IF el documento, ya sin puntos, espacios ni guiones, es igual al de un socio guardado
   THEN THE SYSTEM SHALL mostrar debajo del campo Documento un mensaje que indique que ya hay un
   socio con ese documento.
5. IF llegan a la vez dos altas con el mismo documento
   THEN THE SYSTEM SHALL guardar solo una de ellas.
6. IF llegan a la vez dos altas con el mismo documento
   THEN THE SYSTEM SHALL mostrar en la que no se guardó el mensaje de R3.4.

### R4 — Lista de socios

**User story:** Como administrador del registro, quiero ver todos los socios en una lista ordenada,
para encontrar a cualquiera de un vistazo.

#### Criterios de aceptación

1. WHEN el usuario abre la pantalla
   THE SYSTEM SHALL mostrar en la lista todos los socios guardados.
2. THE SYSTEM SHALL mostrar de cada socio, en este orden: número de socio, «Apellido, Nombre»,
   documento y fecha de alta.
3. THE SYSTEM SHALL mostrar el documento solo con dígitos, tal como quedó guardado.
4. THE SYSTEM SHALL mostrar la fecha de alta con el formato dd/mm/aaaa.
5. THE SYSTEM SHALL no mostrar el email ni el teléfono en la lista.
6. THE SYSTEM SHALL ordenar los socios alfabéticamente por apellido y, a igual apellido, por
   nombre.
7. THE SYSTEM SHALL ordenar sin distinguir mayúsculas de minúsculas.
8. IF dos socios tienen el mismo apellido y el mismo nombre
   THEN THE SYSTEM SHALL mostrar primero el de menor número de socio.
9. WHILE no hay ningún socio guardado
   THE SYSTEM SHALL mostrar el mensaje «Todavía no hay socios anotados.» en lugar de la lista.
10. THE SYSTEM SHALL ordenar sin distinguir letras con tilde de letras sin tilde (Álvarez va junto
    a Alvarez).

### R5 — Persistencia

**User story:** Como administrador del registro, quiero que los socios sigan ahí cuando vuelvo a
abrir la app, para no perder el registro.

#### Criterios de aceptación

1. WHEN la app se reinicia
   THE SYSTEM SHALL seguir mostrando los socios guardados antes del reinicio.

### R6 — Falla al guardar

**User story:** Como administrador del registro, quiero enterarme si un alta no se pudo guardar,
para volver a intentarlo sin reescribir los datos.

#### Criterios de aceptación

1. IF el guardado falla por un motivo ajeno a los datos ingresados
   THEN THE SYSTEM SHALL mostrar arriba del formulario el mensaje «No se pudo guardar, probá de
   nuevo.».
2. IF el guardado falla por un motivo ajeno a los datos ingresados
   THEN THE SYSTEM SHALL conservar en el formulario lo que el usuario escribió.
3. IF el guardado falla por un motivo ajeno a los datos ingresados
   THEN THE SYSTEM SHALL dejar la lista sin cambios.

## Supuestos

- El formulario tiene los campos en este orden: Nombre, Apellido, Documento, Email, Teléfono. Por
  eso R1.4 pone el foco en Nombre.
- Los campos no tienen límite de largo.
- La lista no se pagina: muestra todos los socios. Es un club chico.
- El número de socio puede tener huecos: un número nunca se repite ni se reasigna, pero puede
  saltearse (por ejemplo, tras un alta rechazada). Por eso R1.5 dice «mayor que» y no «siguiente».
- Los textos exactos de los mensajes de R2 y R3 se fijan en `design.md`. Los criterios exigen
  dónde aparece cada mensaje y qué indica, no su redacción. Los de R4.9 y R6.1 sí son textos
  fijos, porque fueron acordados.
- Lo dicho sobre los espacios en R1.9 vale también para email y teléfono: R1.7 no los valida, pero
  igual se les quitan los espacios de los bordes.

## Preguntas abiertas

- Ninguna.

## Enmiendas
