# Tests E2E — Alta y lista de socios

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md) · Tasks: [`./tasks.md`](./tasks.md)
> Estado: aprobado (2026-12-02)
> Scripts: `end2end/2026-11-30-alta-y-lista-de-socios/`

## Superficie bajo prueba

- **Comando:** `node end2end/servidor-e2e.ts`. Lo arranca Playwright (`webServer` de
  `playwright.config.ts`) y levanta su propio Postgres 16 descartable. Necesita Docker corriendo y
  el puerto 4173 libre: con `reuseExistingServer`, un servidor que ya estuviera ahí se reusaría, con
  su base y sus datos.
- **URL base:** `http://localhost:4173`
- **Estado de partida:** base vacía al empezar la corrida, **compartida por los tres casos**, que
  corren en paralelo y sin limpieza entre ellos. Por eso cada caso crea lo que necesita desde la
  pantalla, con apellidos y documentos que ningún otro caso usa, y solo mira sus propios socios:
  nunca el total de filas ni un número de socio exacto.

## Casos

### E1 — Dar de alta tres socios y verlos ordenados, también al volver a abrir la pantalla

**Tipo:** happy path
**Cubre:** R1.1, R1.2, R1.3, R1.4, R1.5, R1.6, R1.7, R1.8, R1.9, R3.1, R4.1, R4.2, R4.3, R4.4, R4.5, R4.6, R4.7, R4.10
**Precondiciones:** ninguna.
**Pasos:**
1. Abre la pantalla.
2. Anota a Carla Benítez, documento `10.000.001`, con email `sin formato` y teléfono `abc`, y
   aprieta Guardar.
3. Sin recargar, mira la lista y el formulario.
4. Anota a Bruno Álvarez, documento `10 000 002`, escribiendo espacios antes y después del nombre y
   del apellido, sin email ni teléfono, y aprieta Guardar.
5. Anota a Ana alvarez (apellido en minúscula y sin tilde), documento `10-000-003`, sin email ni
   teléfono, y aprieta Guardar.
6. Mira la lista sin recargar.
7. Vuelve a abrir la pantalla y mira la lista otra vez.

**Resultado esperado:**
- Después de cada alta, el socio aparece en la lista sin recargar, los cinco campos quedan vacíos y
  el foco está en Nombre.
- Las tres filas aparecen en este orden relativo: «alvarez, Ana», «Álvarez, Bruno»,
  «Benítez, Carla», sin espacios de más.
- Cada fila muestra, en orden: número de socio, «Apellido, Nombre», documento solo con dígitos
  (`10000003`, `10000002`, `10000001`) y la fecha de hoy con el formato dd/mm/aaaa.
- El número de Bruno es mayor que el de Carla, y el de Ana mayor que el de Bruno.
- Ni `sin formato` ni `abc` aparecen en la lista.
- Al volver a abrir la pantalla, las tres filas siguen ahí, iguales y en el mismo orden.

### E2 — Un alta con nombre vacío y documento ya registrado se rechaza y se puede corregir

**Tipo:** fallo
**Cubre:** R2.1, R2.4, R2.5, R2.6, R2.7, R3.4
**Criterio de origen:**
- R3.4: «IF el documento, ya sin puntos, espacios ni guiones, es igual al de un socio guardado THEN
  THE SYSTEM SHALL mostrar debajo del campo Documento un mensaje que indique que ya hay un socio con
  ese documento.»
- R2.6: «IF el usuario aprieta Guardar con varios campos con error THEN THE SYSTEM SHALL mostrar a
  la vez el mensaje de cada uno.»

**Precondiciones:** el caso anota antes, desde la pantalla, a Diego Duarte con documento `20000001`.
**Pasos:**
1. Con el nombre vacío, escribe apellido `Escobar`, documento `20.000.001`, email `e@club.test` y
   teléfono `555`, y aprieta Guardar.
2. Mira los mensajes, el formulario y la lista.
3. Completa el nombre con `Elena`, sin cambiar el documento, y aprieta Guardar.
4. Cambia el documento por `20000002` y aprieta Guardar.

**Resultado esperado:**
- Tras el paso 1 se ven a la vez «El nombre es obligatorio.» debajo de Nombre y «Ya hay un socio con
  ese documento.» debajo de Documento, y ningún mensaje debajo de Apellido. Los campos conservan lo
  escrito, incluido `20.000.001` con sus puntos.
- Tras el paso 3 desaparece el mensaje de Nombre y sigue solo el de Documento.
- Hasta acá, ni en la lista ni al abrir la pantalla en otra pestaña aparece Escobar, y Duarte figura
  una sola vez.
- Tras el paso 4 no queda ningún mensaje y «Escobar, Elena» aparece una sola vez en la lista, con
  documento `20000002`.

### E3 — Se corta la conexión al guardar, y reintentar funciona sin reescribir los datos

**Tipo:** fallo
**Cubre:** R6.1, R6.2, R6.3
**Criterio de origen:**
- R6.1: «IF el guardado falla por un motivo ajeno a los datos ingresados THEN THE SYSTEM SHALL
  mostrar arriba del formulario el mensaje «No se pudo guardar, probá de nuevo.».»
- R6.2: «IF el guardado falla por un motivo ajeno a los datos ingresados THEN THE SYSTEM SHALL
  conservar en el formulario lo que el usuario escribió.»
- R6.3: «IF el guardado falla por un motivo ajeno a los datos ingresados THEN THE SYSTEM SHALL dejar
  la lista sin cambios.»

**Precondiciones:** el caso anota antes, desde la pantalla, a Fabio Ferrari con documento `30000001`,
para que la lista no esté vacía.
**Pasos:**
1. Completa los cinco campos con datos válidos de Gina Gallo, documento `30000002`.
2. Se corta la conexión del navegador.
3. Aprieta Guardar.
4. Mira el mensaje, el formulario y la lista.
5. Vuelve la conexión y aprieta Guardar otra vez, sin tocar ningún campo.

**Resultado esperado:**
- Tras el paso 3 se ve «No se pudo guardar, probá de nuevo.» arriba del formulario, los cinco campos
  conservan lo escrito y la lista de la pantalla tiene las mismas filas que antes de apretar Guardar.
- Tras el paso 5 el mensaje ya no se ve y «Gallo, Gina» aparece una sola vez en la lista. Este
  reintento comprueba que lo conservado alcanza para guardar (R6.2).

## Trazabilidad

| Caso | Criterios | Tareas relacionadas |
|---|---|---|
| E1 | R1.1–R1.9, R3.1, R4.1–R4.7, R4.10 | T18, T19 (alta en pantalla); T16 (lista); T1, T2, T3, T4 (dominio); T6, T8 (repositorio); T9, T10 (caso de uso); T14, T15 (API); T23, T24 (página y arranque) |
| E2 | R2.1, R2.4–R2.7, R3.4 | T20, T21 (pantalla); T11, T12 (caso de uso); T15 (API) |
| E3 | R6.1, R6.2, R6.3 | T22 |

Los tres corren sobre el servidor de T25: si no arranca, la falla es de esa tarea.

**Fuera de este plan**, cubiertos por sus tareas: R2.2, R2.3, R3.2 y R3.3 (mismo camino que E2, otro
mensaje); R3.5 y R3.6 (altas simultáneas, contra la base real); R4.8 (empate de nombre); R4.9 (lista
vacía: con la base compartida y los casos en paralelo, ninguno puede contar con verla vacía); R5.1
(exige reiniciar el servidor con la misma base, y el de e2e la tira al bajar; E1 solo vuelve a abrir
la pantalla).

E3 ejercita la falla como corte de red. La otra causa de R6, un `500` del servidor, la cubren T15 y
T22.

## Pendientes

- ninguno
