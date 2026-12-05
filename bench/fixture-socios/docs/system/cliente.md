# Cliente

## Qué hace

La única pantalla de la app: un formulario de alta arriba, y abajo el título «Socios», el enlace
«Descargar CSV», el campo Buscar, tres avisos y la tabla de socios activos con un botón «Dar de baja» por fila. Habla con el
servidor por `fetch` (`servidor.md`) y no decide reglas del alta: pinta lo que responde la API. La
búsqueda pasa entera en el navegador, sobre la última lista recibida.

## Unidades

| Unidad | Dónde | Responsabilidad |
|---|---|---|
| Página | `src/cliente/index.html` | El HTML y un CSS mínimo inline. Carga `/app.js` al final del `body`. |
| Vista | `src/cliente/vista.ts` | Las funciones que tocan el DOM: pintar la lista y sus mensajes, errores por campo, avisos, foco. Define los textos de los avisos del cliente. |
| Cableado | `src/cliente/app.ts` | Estado (`ultimaLista`, `ultimoPedido`), carga al abrir, alta, baja, recargas y búsqueda. Arranca solo al cargarse. |

## Interfaces

Elementos de la página que usan los tests y los specs de Playwright:

| Elemento | Para qué |
|---|---|
| `#alta` con `#nombre`, `#apellido`, `#documento`, `#email`, `#telefono`, `#ciudad` | El formulario de alta; `#error-<campo>` debajo de los tres obligatorios |
| `#falla-general` | «No se pudo guardar, probá de nuevo.», arriba del formulario |
| `#titulo-socios` | El título «Socios»; recibe el foco tras una baja |
| `#descargar-csv` | El enlace «Descargar CSV», justo después de `#titulo-socios`; un `<a download>` que no pasa por `app.ts` |
| `#buscar` | El campo Buscar, fuera del formulario |
| `#falla-baja`, `#falta-motivo`, `#lista-desactualizada` | Los tres avisos, entre el título y la tabla |
| `#lista-vacia`, `#sin-coincidencias` | Los dos mensajes que reemplazan a la tabla sin filas |
| `#socios` | La tabla: número, «Apellido, Nombre», documento, ciudad (vacía si no tiene), fecha `dd/mm/aaaa` y Acciones |

La baja pide el motivo con `window.prompt`; Cancelar no manda nada.

## Invariantes

- Lo que muestra la tabla es siempre `filtrarSocios(ultimaLista, campo Buscar)`, y solo `repintar`
  la pinta. Antes de la primera lista no se pinta nada, ni siquiera el mensaje de lista vacía, que
  afirmaría algo que no se sabe: `2026-12-04-busqueda-de-socios` R1.3.
- Sin filas: «Todavía no hay socios anotados.» si no hay activos, «Ningún socio coincide con la
  búsqueda.» si los hay: `2026-12-02-baja-de-socios` R2.3, `2026-12-04-busqueda-de-socios` R3.1–R3.3.
- Una respuesta de lista más vieja que el último pedido se descarta (`ultimoPedido`), y su falla va
  solo a la consola: `2026-12-02-baja-de-socios` R5.5.
- Si una recarga tras un alta o una baja falla, se avisa que la lista puede estar desactualizada y
  la tabla no se toca. Ese aviso dura hasta una recarga exitosa; los de baja fallida y motivo
  faltante duran un intento: `2026-12-02-baja-de-socios` R4.8, R4.9, R4.16, R4.17, R5.1–R5.10.
- Si falla la carga al abrir, el error va solo a la consola: no hay aviso para ese caso.
- Tras un alta guardada: formulario vacío, foco en Nombre, campo Buscar vacío y la lista se repinta
  sin filtro **antes** de recargar: `2026-11-30-alta-y-lista-de-socios` R1.3, R1.4,
  `2026-12-04-busqueda-de-socios` R4.1–R4.3.
- Tras un `422` o una falla, el formulario conserva lo escrito y la lista no cambia:
  `2026-11-30-alta-y-lista-de-socios` R2.5, R6.2, R6.3.
- La baja nunca toca el formulario ni sus errores, y la búsqueda se conserva:
  `2026-12-02-baja-de-socios` R1.8, R1.9, `2026-12-04-busqueda-de-socios` R4.5.
