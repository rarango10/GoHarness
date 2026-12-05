# Design — Búsqueda de socios

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-04)

## Resumen de la solución

Todo pasa en el cliente. La pantalla ya recibe la lista completa de socios activos; desde ahora la
guarda, y lo que pinta es esa lista pasada por un filtro. El filtro es una función pura nueva en
`src/dominio/busqueda.ts`: parte el texto en palabras, normaliza mayúsculas y tildes respetando la
ñ, y se queda con los socios cuyo nombre o apellido contiene cada palabra, sin reordenar. Un campo
«Buscar» debajo del título «Socios» vuelve a pintar con cada tecla. Un mensaje nuevo cubre el caso
de socios sin coincidencias. Tras un alta guardada, el campo se vacía y la lista se repinta sin
filtro antes de recargarla. No cambian el servidor, la base, la API ni las dependencias.

## Superficie

- **Navegable.** Es la misma pantalla de las features anteriores: `npm start` la sirve en
  `http://localhost:3000` y, para el paso 7, Playwright arranca `node end2end/servidor-e2e.ts` en
  `http://localhost:4173`, con un Postgres descartable.

## Referencia visual

- **Ninguna.** Antes de cerrar igual se mira la app.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/dominio/busqueda.ts` (nueva) | Función pura: filtra una lista de socios por un texto de búsqueda, sin reordenar | nada | R1.4, R1.5, R2.1–R2.7 |
| `src/cliente/index.html` | Campo «Buscar» tras el título y mensaje de sin coincidencias | nada | R1.1, R1.2 |
| `src/cliente/vista.ts` | `pintarLista` distingue lista vacía de sin coincidencias; lee y vacía el campo | nada | R3.1–R3.4 |
| `src/cliente/app.ts` | Guarda la última lista recibida; repinta filtrada al escribir, al recargar y tras un alta | `vista.ts`, `busqueda.ts` | R1.3, R4.1–R4.6 |

El servidor sigue mandando la lista ordenada (`orden.ts`). El filtro solo quita elementos, así que
el orden sigue saliendo de un único lugar (R1.5).

## Flujo de datos

**Repintar** — la única forma de pintar la lista desde ahora:

1. Si nunca llegó una lista (la carga al abrir falló o está pendiente), no hace nada.
2. Toma la última lista recibida y el texto del campo Buscar, y llama a `filtrarSocios`.
3. Llama a `pintarLista` con los socios filtrados y con si hay algún socio activo:
   - hay filas: tabla visible, sin mensajes;
   - no hay filas y no hay socios activos: «Todavía no hay socios anotados.» (R3.2, R3.3);
   - no hay filas pero sí socios activos: «Ningún socio coincide con la búsqueda.» (R3.1).

**Al escribir:** el evento `input` del campo dispara repintar (R1.3). No hay pedidos al servidor.

**Al llegar una lista** (carga al abrir o recarga más nueva, con el contador `ultimoPedido` que ya
existe): se guarda como última lista y se repinta con el texto que tenga el campo en ese momento.
Tras una baja el campo no se toca, así que la lista nueva sale filtrada (R4.5, R4.6).

**Alta guardada (`201`):**
1. `vaciarFormulario()`, como hoy.
2. Se vacía el campo Buscar (R4.1) y se repinta: la lista que se ve es la última recibida, completa.
3. Se recarga. Si sale bien, se pinta la lista nueva completa (R4.2). Si falla, queda la del paso 2,
   sin filtrar, con el aviso de lista desactualizada (R4.3).

**Alta no guardada** (`422`, otra respuesta o red caída): no se toca el campo ni la lista (R4.4).

## Interfaces

```ts
// src/dominio/busqueda.ts
/**
 * Devuelve, en el mismo orden, los socios cuyo nombre o apellido contiene cada palabra del texto.
 * Sin palabras (texto vacío o solo espacios) devuelve una copia de la lista entera. No muta la
 * entrada.
 */
export function filtrarSocios<T extends { nombre: string; apellido: string }>(
  socios: readonly T[],
  texto: string,
): T[]

// src/cliente/vista.ts
export const SIN_COINCIDENCIAS = 'Ningún socio coincide con la búsqueda.'
/** `hayActivos` decide qué mensaje se ve si `socios` viene vacío. Por defecto, socios.length > 0. */
export function pintarLista(
  socios: readonly SocioListado[],
  alPedirBaja: (socio: SocioListado) => void,
  hayActivos?: boolean,
): void
export function leerBusqueda(): string
export function vaciarBusqueda(): void
```

El parámetro opcional mantiene válidas las llamadas y los tests que ya existen.

**HTML:** justo después de `<h2 id="titulo-socios">` va
`<label>Buscar <input id="buscar" type="search" autocomplete="off" /></label>`, antes de los avisos.
Junto a `#lista-vacia` va `<p id="sin-coincidencias" hidden>`. El campo queda **fuera** del
formulario `#alta`, por dos razones: Enter en el buscador no tiene que mandar un alta, y el `reset()`
del formulario no tiene que decidir sobre la búsqueda.

## Modelos de datos

**Normalización**, que se aplica al texto y a cada nombre y apellido antes de comparar:

1. `toLocaleLowerCase('es')` (R2.5).
2. `normalize('NFD')`: separa cada letra de su tilde o diéresis.
3. Vuelve a juntar `n` + virgulilla en `ñ` (R2.7). Sin este paso, el siguiente convertiría la ñ en n.
4. Quita todas las marcas combinantes que quedan (`\p{M}`) (R2.6).

**Palabras:** el texto normalizado, recortado y partido por `\s+`, sin tramos vacíos (R2.1). `\s`
incluye el espacio duro que trae un texto pegado.

**Coincidencia:** un socio coincide si `cada palabra` está contenida (`includes`) en el nombre
normalizado **o** en el apellido normalizado (R2.2, R2.3). Como es «cada», el orden de las palabras
no cambia el resultado (R2.4).

**Estado del cliente** (en `app.ts`, junto a `ultimoPedido`):

```ts
let ultimaLista: SocioListado[] | null = null // null hasta que llega la primera lista
```

**Invariantes**
- Lo que muestra la tabla es siempre `filtrarSocios(ultimaLista, campo Buscar)`, salvo antes de la
  primera lista.
- El filtro nunca reordena: el orden es el de la API (R1.5).
- Nada de esto llega al servidor ni a la base.

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Falla la recarga tras un alta | Campo vacío; la última lista, sin filtrar, con el aviso de lista desactualizada | R4.3 |
| Falla la recarga tras una baja | Campo sin cambios; la tabla queda filtrada como estaba, con el aviso | R4.5 |
| Alta rechazada (`422`) o fallida | Campo y lista sin cambios | R4.4 |
| Falló la carga al abrir y el usuario escribe | No pasa nada: no hay lista que filtrar, y no se muestra ningún mensaje que afirme algo que no se sabe | — |
| Escribe con una recarga pendiente | Filtra la última lista; al llegar la nueva, se pinta filtrada con el texto del momento | R1.3 |
| Sin socios activos y con texto | «Todavía no hay socios anotados.», no el de sin coincidencias | R3.2, R3.3 |

## Estrategia de testing

**DOM de pruebas: jsdom**, ya activo. `cliente.test` sigue reemplazando `fetch` con `vi.fn`; para
escribir en el buscador, asigna `value` y despacha un evento `input`. **Ningún criterio queda como
«solo e2e».** Ningún criterio toca la base: no hay tests nuevos contra Postgres.

Orden sugerido (TDD):

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `busqueda.test` — vacío | `''`, `'   '` y `'\t'` devuelven todos, en el mismo orden | R1.4 |
| `busqueda.test` — orden | El resultado conserva el orden de entrada; no muta la entrada | R1.5 |
| `busqueda.test` — palabras | `'  ana   pé '` encuentra a Ana Pérez; un espacio duro también separa | R2.1 |
| `busqueda.test` — contiene | `'ere'` encuentra a Pérez y a Ferreyra; `'ana'` encuentra a «Ana» y a «Mariana» | R2.2 |
| `busqueda.test` — todas | `'ana gómez'` no encuentra a Ana Pérez; una palabra partida entre nombre y apellido no coincide | R2.3 |
| `busqueda.test` — orden de palabras | `'pé ana'` y `'ana pé'` dan lo mismo | R2.4 |
| `busqueda.test` — mayúsculas | `'PÉREZ'` y `'pérez'` dan lo mismo | R2.5 |
| `busqueda.test` — tildes | `'gomez'` encuentra a Gómez; `'Gómez'` encuentra a un «Gomez» guardado sin tilde; `'guemes'` encuentra a Güemes | R2.6 |
| `busqueda.test` — ñ | `'pena'` no encuentra a Peña; `'peña'` y `'PEÑA'` sí; `'peña'` no encuentra a Pena | R2.7 |
| `cliente.test` — campo | Hay un campo con la etiqueta «Buscar» entre el título y la tabla; al abrir está vacío | R1.1, R1.2 |
| `cliente.test` — filtrar al escribir | Con tres socios, escribir deja solo las filas que coinciden, sin un `fetch` nuevo | R1.3 |
| `cliente.test` — borrar | Vaciar el campo vuelve a mostrar todas las filas | R1.4 |
| `cliente.test` — sin coincidencias | Con socios y un texto sin coincidencias: mensaje exacto, tabla oculta, sin el de lista vacía | R3.1 |
| `cliente.test` — club vacío | Con `[]` y texto en el campo: «Todavía no hay socios anotados.» y no el de R3.1 | R3.2, R3.3 |
| `cliente.test` — vuelve a coincidir | Tras el mensaje de R3.1, cambiar el texto a uno que coincide lo quita | R3.4 |
| `cliente.test` — alta | Con texto que no coincide con el socio nuevo, un `201` vacía el campo y la recarga muestra a todos | R4.1, R4.2 |
| `cliente.test` — alta sin recarga | `201` y recarga con `500` o red caída: campo vacío, todas las filas de la lista anterior, aviso | R4.3 |
| `cliente.test` — alta no guardada | Con `422`, `500` y red caída: el campo conserva el texto y la tabla sigue filtrada | R4.4 |
| `cliente.test` — baja | Tras `204` y recarga: el campo conserva el texto y la lista nueva sale filtrada | R4.5, R4.6 |

Casos borde sin criterio propio:
- Escribir antes de que llegue la primera lista, o tras una carga inicial fallida, no muestra
  mensajes.
- Escribir con una recarga pendiente y que después llegue: la lista nueva se pinta filtrada.

**Tests existentes:** no cambian. `pintarLista` conserva su firma con un parámetro opcional, y el
campo nuevo está fuera de la tabla, así que el e2e que compara celdas no se entera.

**Paso 7:** aplica. La app corre en el puerto 4173.

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Filtrar en el cliente | `GET /api/socios?q=…` | Un pedido por tecla, carreras de respuestas y fallas de red al escribir, para una lista que ya está entera en la pantalla |
| Normalizar con `NFD` y quitar marcas | `Intl.Collator` como en `orden.ts` | Un collator compara cadenas enteras; no dice si una contiene a la otra |
| (ídem) | `localeCompare` sobre cada recorte posible | Cuadrático y difícil de leer, para el mismo resultado |
| Recomponer la ñ antes de quitar marcas | Quitar todas las marcas | «pena» encontraría a «Peña», contra R2.7 |
| Guardar la última lista en `app.ts` | Volver a pedirla al escribir | Un pedido por tecla sin ganar nada |
| Vaciar y repintar antes de recargar, tras un alta | Vaciar solo cuando la recarga sale bien | R4.3 exige la lista sin filtrar también si la recarga falla |
| Parámetro `hayActivos` en `pintarLista` | Una función aparte para el mensaje | Las dos decisiones dependen de lo mismo y hoy ya las toma `pintarLista` |
| Campo fuera del formulario de alta | Dentro, con su propio botón | Enter mandaría un alta |
| `type="search"` | `type="text"` | Chromium agrega una cruz para borrar, que dispara `input` igual que una tecla |
| `autocomplete="off"` | Sin el atributo | Algunos navegadores restauran lo escrito al recargar, contra R1.2 |

## Riesgos y preguntas abiertas

- **La cruz de `type="search"`** solo existe en algunos navegadores, y su aspecto lo decide cada uno.
  No hay criterio que la exija: si no aparece, se borra con el teclado.
- **Rendimiento:** se filtra y se repinta la tabla entera con cada tecla. Para la lista de un club
  alcanza. Con miles de filas habría que medir.
- **El foco al repintar:** los botones «Dar de baja» se recrean con cada tecla. El foco está en el
  campo mientras se escribe, así que no se pierde nada.

## Enmiendas
