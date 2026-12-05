# Tests E2E — Descarga de socios en CSV

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md) · Tasks: [`./tasks.md`](./tasks.md)
> Estado: aprobado (2026-12-05) · E3 reescrito, ronda 2: aprobado (2026-12-05) · E3 retirado (2026-12-05), decisión de la persona
> Scripts: `end2end/2026-12-05-descarga-de-socios-csv/`

## Superficie bajo prueba

- **Comando:** `node end2end/servidor-e2e.ts`. Lo arranca Playwright (`webServer` de
  `playwright.config.ts`) y levanta su propio Postgres 16 descartable. Necesita Docker corriendo y
  el puerto 4173 libre: con `reuseExistingServer`, un servidor que ya estuviera ahí se reusaría, con
  su base y sus datos.
- **URL base:** `http://localhost:4173`
- **Estado de partida:** base vacía al empezar la corrida, **compartida por todos los casos** de las
  cinco features, que corren en paralelo y sin limpieza entre ellos. El archivo descargado trae
  entonces también a los socios de otros casos. Cada caso anota desde la pantalla a sus propios
  socios, con apellidos y documentos (`82000001` en adelante) que ningún otro caso usa, y mira en el
  archivo solo las filas de esos socios. Ningún caso cuenta el total de filas del archivo ni espera
  que esté vacío.
- **Cómo se lee el archivo:** el caso toma la descarga que dispara el enlace y lee sus **bytes**, no
  un texto ya decodificado: un decodificador UTF-8 corriente se come el BOM, y con eso R3.3 pasaría
  aunque el BOM faltara.

## Casos

### E1 — Descargar la lista mientras se busca y con un alta a medio escribir

**Tipo:** happy path
**Cubre:** R1.1, R1.2, R1.3, R1.4, R1.6, R1.7, R1.8, R2.1, R2.2, R2.3, R2.4, R2.7, R2.8, R3.1, R3.2, R3.3
**Precondiciones:** ninguna más allá del estado de partida.
**Pasos:**
1. Abre la pantalla.
2. Anota a tres socios, con email y teléfono completos:
   - Rosa Zárate, documento `82000001`, ciudad Córdoba;
   - Íñigo Ñáñez, documento `82000002`, ciudad Río Cuarto;
   - Amalia Ábalos, documento `82000003`, ciudad Tandil.
3. Escribe «Rosa» en Buscar. La tabla muestra solo a Zárate.
4. Empieza un alta nueva: escribe «Pendiente» en Nombre y «Singuardar» en Apellido, sin apretar
   Guardar.
5. Usa el enlace «Descargar CSV», que está junto al título «Socios».

**Resultado esperado:**
- Tras el paso 5 el navegador entrega un archivo para descargar, con el nombre
  `socios-AAAA-MM-DD.csv` y la fecha de hoy.
- La pantalla sigue siendo la de socios, en la misma dirección. Nombre sigue diciendo «Pendiente» y
  Apellido «Singuardar». Buscar sigue diciendo «Rosa», y la tabla sigue mostrando solo a Zárate.
- El archivo empieza con el BOM UTF-8. Su primera fila es
  `Número;Apellido;Nombre;Documento;Ciudad;Fecha de alta`.
- El archivo trae a los tres socios del caso, aunque Buscar diga «Rosa». Están en el orden de la
  lista de la pantalla, Ábalos, Ñáñez y Zárate, cada uno con sus seis datos separados por `;` y la
  fecha de hoy como `dd/mm/aaaa`. Las tildes y la ñ se leen bien al decodificar el archivo como
  UTF-8.
- Los emails y teléfonos de esos socios no aparecen en el archivo.

### E2 — Datos que romperían Excel: sin ciudad, punto y coma, comillas y fórmula

**Tipo:** fallo
**Cubre:** R2.6, R3.4, R3.5, R3.6
**Criterio de origen:**
- R2.6: «IF un socio no tiene ciudad THEN THE SYSTEM SHALL dejar vacía la celda de su ciudad.»
- R3.4: «IF un dato contiene un punto y coma, una comilla doble o un salto de línea THEN THE SYSTEM
  SHALL escribirlo entre comillas dobles, de modo que Excel lo muestre en una sola celda con su texto
  original.»
- R3.5: «IF un dato contiene comillas dobles THEN THE SYSTEM SHALL escribir cada una duplicada, de
  modo que Excel la muestre una sola vez.»
- R3.6: «IF un dato empieza con `=`, `+`, `-` o `@` THEN THE SYSTEM SHALL anteponerle un apóstrofo,
  de modo que Excel lo muestre como texto y no lo ejecute como fórmula.»

**Precondiciones:** ninguna más allá del estado de partida.
**Pasos:**
1. Abre la pantalla.
2. Anota a cuatro socios:
   - Teo Quiroga, documento `82000011`, sin ciudad;
   - Lía Benegas, documento `82000012`, ciudad `Paraná; Entre Ríos`;
   - Marta «"Tita"» Ocampo —el nombre escrito como `Marta "Tita"`—, documento `82000013`, ciudad
     Salta;
   - Ugo Pacheco, documento `82000014`, ciudad `=HIPERVINCULO("x")`.
3. Usa el enlace «Descargar CSV».

**Resultado esperado:** en el archivo:
- La fila de Quiroga tiene la celda de ciudad vacía (`;;` entre el documento y la fecha), nunca el
  texto `null`.
- La ciudad de Benegas va como `"Paraná; Entre Ríos"`, entre comillas, y su fila tiene seis celdas.
- El nombre de Ocampo va como `"Marta ""Tita"""`.
- La ciudad de Pacheco va con el apóstrofo adentro de las comillas, porque también lleva comillas:
  `"'=HIPERVINCULO(""x"")"`.

### E3 — La descarga no llega: no hay archivo y la pantalla no cambia

> **Retirado (2026-12-05), decisión de la persona.** Ninguna de las dos rondas pudo provocar la
> falla: en Chromium, la descarga de un `<a download>` no pasa ni por `route` (ronda 1) ni por
> `setOffline` (ronda 2), y se completa igual. Después de dos rondas el caso vuelve a la persona, que
> eligió aceptar el límite en lugar de agregarle al servidor e2e una instancia con la base caída.
> Queda el texto de abajo como registro de lo que se intentó. El paso 7 cierra con dos casos.
> R1.10 lo cubre solo T7 (unitario); qué hace Chromium con un `500` en un enlace de descarga queda
> sin probar en e2e.

**Tipo:** fallo
**Cubre:** R1.10 (del lado del navegador), R1.7, R1.8 (en la falla)
**Criterio de origen:** R1.10 — «IF el sistema no puede leer los socios guardados THEN THE SYSTEM
SHALL no entregar un archivo con la lista.»
**Precondiciones:** ninguna más allá del estado de partida. La falla se provoca cortando la conexión
justo antes de usar el enlace, como el E3 de `2026-11-30-alta-y-lista-de-socios`: la base del e2e
es compartida y no se puede tirar sin afectar a los otros casos.
**Qué prueba y qué no:** que ante una descarga que no llega el navegador no guarda un archivo con la
lista y la pantalla queda como estaba. **No** prueba el camino de la base al `500` sin archivo: ese
lo prueba T7, contra un repositorio que lanza, y R1.10 del lado del servidor queda cubierto solo
ahí.
**Pasos:**
1. Abre la pantalla.
2. Anota a Vera Ledesma, documento `82000021`.
3. Escribe «Vera» en Buscar.
4. Escribe «Otro» en Nombre del formulario de alta, sin guardar.
5. Se corta la conexión.
6. Usa el enlace «Descargar CSV».

**Resultado esperado:**
- No se guarda ningún archivo con la lista de socios: no hay descarga, o el navegador la da por
  fallida.
- La pantalla sigue siendo la de socios, en la misma dirección. Buscar dice «Vera», la tabla
  muestra a Ledesma y Nombre dice «Otro».

## Trazabilidad

| Caso | Criterios | Tareas relacionadas |
|---|---|---|
| E1 | R1.1, R1.2, R1.3, R1.4, R1.6, R1.7, R1.8, R2.1, R2.2, R2.3, R2.4, R2.7, R2.8, R3.1, R3.2, R3.3 | T1, T2, T4, T5, T6, T10 |
| E2 | R2.6, R3.4, R3.5, R3.6 | T3, T8, T9 |
| ~~E3~~ (retirado) | ~~R1.10, R1.7, R1.8~~ | ~~T7, T10~~ |

R1.2, R1.7 y R1.8 no tienen tarea: el plan los dejó para este paso. Si E1 falla en ellos, la
tarea de su mecanismo es T6 (el `attachment`) o T10 (el `download` del enlace).

## Pendientes

- R1.5 (sin dados de baja), R1.9 (lista vacía), R2.5 y R2.9 no tienen caso. Están cubiertos por
  tests unitarios contra Postgres real (T1, T2, T3, T4). R1.9 además no se puede probar acá: con la
  base compartida, la lista nunca está vacía.
- ~~E3 simula la respuesta del servidor en vez de tirar la base.~~ Superado en la ronda 2: la
  simulación con `route` no interceptó el pedido del enlace con `download` (ver
  `e2e-test-report.md`, primera corrida), y E3 pasó a cortar la conexión. Lo que hace el navegador
  con un `500` en un enlace de descarga —el riesgo anotado en `design.md`— queda sin probar en e2e.
  R1.10 del lado del servidor lo cubre T7.
- **El plan cierra con dos casos, no tres (2026-12-05).** E3 se retiró después de dos rondas por
  decisión de la persona (ver la nota en E3). El segundo caso de fallo que pide la regla no existe: de
  los criterios `IF … THEN` que quedan, R1.9 no se puede probar con la base compartida, y R1.10 no se
  puede provocar desde el navegador.
