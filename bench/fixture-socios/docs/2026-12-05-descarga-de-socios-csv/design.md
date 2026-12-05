# Design — Descarga de socios en CSV

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-05)

## Resumen de la solución

Una ruta nueva del servidor, `GET /api/socios.csv`, lee los socios activos con el repositorio de
siempre, los ordena y los recorta como `GET /api/socios` (`ordenarSocios` + `aListado`), y los
convierte en texto con una función pura nueva del dominio, `sociosACsv`. La respuesta lleva
`Content-Disposition: attachment` con el nombre del archivo armado con la fecha del reloj inyectado.
En la página, un enlace común (`<a href download>`) junto al título «Socios» apunta a esa ruta: el
cliente no suma JavaScript ni estado, y la descarga no toca la pantalla. No hay dependencias ni
migraciones nuevas.

## Superficie

- **Navegable** — la misma pantalla de siempre, `http://localhost:<PORT>/`, levantada con
  `npm start` o, en los e2e, por `end2end/servidor-e2e.ts` en el puerto 4173. Se suma el enlace
  `#descargar-csv`; el archivo se obtiene con el evento `download` de Playwright.

## Referencia visual

- **Ninguna** — el enlace sigue el estilo mínimo actual de la pantalla (requirements, «Supuestos»).

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| CSV (`src/dominio/csv.ts`, nueva) | Pasa una lista de socios, ya ordenada, a texto CSV: BOM, títulos, `;`, `\r\n`, fecha `dd/mm/aaaa`, ciudad vacía, comillas y apóstrofo ante fórmulas. Pura: no ordena, no lee la base ni el reloj. | `formatearFecha` (`fecha.ts`), el tipo `SocioListado` | R1.9, R2.1, R2.2, R2.4–R2.6, R3.1–R3.6 |
| Manejador HTTP (`src/servidor/app.ts`, cambia) | Suma `GET /api/socios.csv`: lista, ordena, recorta con `aListado`, llama a `sociosACsv`, pone los headers y el nombre del archivo. Una falla responde `500` sin `Content-Disposition`. | Repositorio, reloj, `ordenarSocios`, `fechaLocal`, `sociosACsv` | R1.2–R1.5, R1.6, R1.10, R2.3, R2.7–R2.9, R3.2 |
| Página (`src/cliente/index.html`, cambia) | Un `<a id="descargar-csv" href="/api/socios.csv" download>Descargar CSV</a>` junto al `<h2 id="titulo-socios">`. | — | R1.1 |

`src/cliente/app.ts` y `vista.ts` no cambian: el enlace no pasa por el cableado, así que no puede
tocar `ultimaLista`, el formulario ni el campo Buscar (R1.7, R1.8).

## Flujo de datos

1. El usuario usa el enlace «Descargar CSV»; el navegador pide `GET /api/socios.csv`.
2. El manejador llama a `repositorio.listar()`: solo activos (R1.4, R1.5). No recibe ni lee el texto
   del campo Buscar, que vive solo en el cliente (R1.6).
3. Ordena con `ordenarSocios` (R2.3) y recorta cada socio con `aListado` (R2.7–R2.9).
4. `sociosACsv(socios)` devuelve el texto completo, BOM incluido.
5. El manejador responde `200` con `content-type: text/csv; charset=utf-8` y
   `content-disposition: attachment; filename="socios-<fechaLocal(reloj())>.csv"` (R1.2, R1.3, R3.2).
6. El navegador guarda el archivo; la pantalla queda como estaba (R1.7, R1.8).

## Interfaces

```ts
// src/dominio/csv.ts
/** Texto CSV para Excel en español: BOM, fila de títulos y una fila por socio, en el orden recibido. */
export function sociosACsv(socios: readonly SocioListado[]): string
```

| Ruta | Respuesta |
|---|---|
| `GET /api/socios.csv` | `200`, `text/csv; charset=utf-8`, `attachment; filename="socios-AAAA-MM-DD.csv"`, cuerpo de `sociosACsv` · `500 { error: 'falla' }` si falla el repositorio, sin `Content-Disposition` |

La ruta se compara exacta, antes que el resto: `/api/socios.csv` no choca con `/api/socios` porque
el manejador compara el `pathname` entero.

## Modelos de datos

No hay tipos nuevos: `sociosACsv` recibe `SocioListado[]` (`numero`, `nombre`, `apellido`,
`documento`, `ciudad: string | null`, `fechaAlta: 'AAAA-MM-DD'`).

El texto que devuelve:

```
﻿Número;Apellido;Nombre;Documento;Ciudad;Fecha de alta\r\n
7;Álvarez;Ana;30111222;Rosario;07/03/2026\r\n
9;Peña;Luis;28999000;;12/03/2026\r\n
```

Reglas de cada celda, en este orden:

1. `numero` se escribe con `String`; `ciudad` `null` es `''` (R2.6); `fechaAlta` pasa por
   `formatearFecha` (R2.4). El resto va tal cual quedó guardado (R2.5).
2. Si el texto empieza con `=`, `+`, `-` o `@`, se le antepone `'` (R3.6).
3. Si el resultado contiene `;`, `"`, `\r` o `\n`, se duplica cada `"` y se envuelve entre `"`
   (R3.4, R3.5).

El apóstrofo va antes de las comillas para que quede adentro: `"'=1;2"`, no `'"=1;2"`.

Cada fila termina en `\r\n`, también la última (requirements, «Supuestos»). Con lista vacía, el
texto es el BOM, los títulos y un `\r\n` (R1.9).

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| El repositorio falla (la base no responde) | `500 { error: 'falla' }` como el resto de la API, sin `Content-Disposition`: no se entrega un archivo con la lista. El navegador informa la descarga fallida; la página no muestra aviso (requirements, «No incluye»). | R1.10 |
| No hay socios activos | `200` con el BOM y la fila de títulos: no es un error. | R1.9 |
| Un dato con `;`, comillas, salto de línea o empieza con `= + - @` | Se escapa según «Modelos de datos». | R3.4–R3.6 |

## Estrategia de testing

Tres niveles, en el orden en que conviene escribirlos:

- **`src/dominio/csv.test.ts`, nuevo, sin base ni DOM.** Toda la forma del texto. Lee el resultado
  como cadena, sin parser de CSV, para que lo que se verifica sea exactamente lo que recibe Excel.
- **`src/servidor/app.test.ts`, contra Postgres real** (Testcontainers, la base por archivo de
  `test/base-de-test.ts`, `TRUNCATE` en cada `beforeEach`, como hoy). Los criterios de qué socios
  salen se apoyan en el índice y en `fecha_baja`, que hace cumplir la base: con un repositorio falso
  el test de «sin dados de baja» pasaría sin verificar nada. La falla se prueba con un repositorio
  que lanza, con el `pedirCon` que ya existe.
- **`src/cliente/cliente.test.ts`, jsdom.** Solo la presencia del enlace: es HTML estático.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| csv · empieza con `﻿` | El primer carácter es el BOM | R3.3 |
| csv · fila de títulos | Tras el BOM, `Número;Apellido;Nombre;Documento;Ciudad;Fecha de alta\r\n` | R2.1, R3.1 |
| csv · una fila por socio, en orden de títulos | Dos socios dan dos filas con los seis datos separados por `;` | R2.2 |
| csv · conserva el orden recibido | No reordena: socios en orden Z, A salen Z, A | R2.3 (la parte que le toca: no deshacer el orden del servidor) |
| csv · fecha `dd/mm/aaaa` | `2026-03-07` sale `07/03/2026` | R2.4 |
| csv · ciudad tal cual | `São Paulo` y `rosario` salen igual | R2.5 |
| csv · ciudad `null` | Celda vacía: `;;` entre documento y fecha | R2.6 |
| csv · lista vacía | BOM + títulos + `\r\n`, nada más | R1.9 |
| csv · dato con `;` | Va entre comillas | R3.4 |
| csv · dato con salto de línea | Va entre comillas | R3.4 |
| csv · dato con comillas | Cada `"` duplicada, todo entre comillas | R3.4, R3.5 |
| csv · dato que empieza con `=`, `+`, `-`, `@` | Lleva `'` adelante; con `;` además, el `'` queda adentro de las comillas | R3.6 |
| csv · sin email ni teléfono aunque el objeto los traiga | Un objeto con `email` y `telefono` de más no los vuelca | R2.7, R2.8 (defensa en profundidad; la garantía es `aListado`) |
| http · `GET /api/socios.csv` responde `200` `text/csv; charset=utf-8` | Status y content-type | R3.2 |
| http · `content-disposition` | `attachment; filename="socios-2026-03-07.csv"` con el reloj fijado en esa fecha | R1.2, R1.3 |
| http · nombre con la fecha del día | Cambiar el reloj a otro día cambia el nombre | R1.3 |
| http · activos guardados | Tres socios guardados salen los tres | R1.4 |
| http · sin dados de baja | Un socio dado de baja con `darDeBaja` no sale | R1.5 |
| http · ignora parámetros de búsqueda | `?buscar=ana` (o cualquier query) devuelve igual a todos | R1.6 |
| http · orden de la lista | Las filas salen en el orden de `ordenarSocios` (apellidos con tilde y mayúsculas) | R2.3 |
| http · sin email ni teléfono | Los valores guardados de email y teléfono no aparecen en el cuerpo | R2.7, R2.8 |
| http · sin fecha ni motivo de baja | El motivo de un socio dado de baja no aparece en el cuerpo | R2.9 |
| http · UTF-8 | Los bytes de `Peña` en el cuerpo son los de UTF-8 | R3.2 |
| http · falla del repositorio | `500`, sin `content-disposition` | R1.10 |
| cliente · enlace | `#descargar-csv` existe junto a `#titulo-socios`, con texto «Descargar CSV», `href="/api/socios.csv"` y atributo `download` | R1.1 |

**Solo e2e: R1.2 (la parte de «sin salir de la pantalla»), R1.7 y R1.8.** Son criterios de efecto
que dependen de que el navegador trate la respuesta como descarga y no navegue. El cliente no
interviene: es un `<a>` sin manejador, y jsdom no implementa navegación ni descargas, así que un
test ahí pasaría sin probar nada. `planning-tasks` los deja fuera del `Cubre` de las tareas, como
criterios sin tarea que verifica el paso 7. Lo que sí entra en una tarea de R1.2 es el header
`attachment` y el atributo `download`, que son el mecanismo y se prueban arriba.

Casos borde sin criterio propio que vale la pena cubrir:
- Un apellido que empieza con `-` sigue saliendo con su texto, con `'` adelante.
- Las celdas de `numero` y `documento` nunca reciben comillas ni apóstrofo: solo dígitos.

## Cambios a la arquitectura actual

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `dominio.md` | agrega una fila a § Unidades | `CSV` · `src/dominio/csv.ts` · Pasa una lista de socios, en el orden recibido, a texto CSV para Excel en español: BOM, `;`, `\r\n`, comillas y apóstrofo ante fórmulas. |
| `dominio.md` | agrega a § Interfaces | `// csv.ts` · `sociosACsv(socios: readonly SocioListado[]): string` |
| `dominio.md` | agrega a § Invariantes | «`sociosACsv` no ordena ni filtra: escribe en el orden que recibe. El apóstrofo ante `= + - @` va antes de las comillas, así queda adentro: `2026-12-05-descarga-de-socios-csv` R3.4–R3.6.» |
| `dominio.md` | cambia § Qué hace | Suma «pasar la lista a CSV» a la enumeración de reglas. |
| `servidor.md` | agrega una fila a § Interfaces (tabla de rutas), después de `GET /api/socios` | `GET /api/socios.csv` · `200` `text/csv` con `attachment; filename="socios-AAAA-MM-DD.csv"` · `500 { error: 'falla' }` sin archivo |
| `servidor.md` | cambia la invariante de `aListado` en § Invariantes | «… La frontera HTTP decide qué sale, en JSON y en CSV: `aListado` deja solo los campos de `SocioListado` … : `2026-11-30-alta-y-lista-de-socios` R4.5, `2026-12-05-ciudad-de-socios` R2.2, `2026-12-05-descarga-de-socios-csv` R2.7–R2.9.» |
| `servidor.md` | agrega a § Invariantes | «La descarga trae todos los activos aunque el cliente esté filtrando: la búsqueda vive solo en el navegador: `2026-12-05-descarga-de-socios-csv` R1.6.» |
| `cliente.md` | agrega una fila a § Interfaces | `#descargar-csv` · El enlace «Descargar CSV», junto a `#titulo-socios`; un `<a download>` que no pasa por `app.ts` |
| `cliente.md` | cambia § Qué hace | Suma el enlace a la descripción de la pantalla. |
| `data.md` | ninguno | Sin migración ni cambios al repositorio: la ruta usa `listar()` tal como está. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Armar el CSV en el servidor | Armarlo en el navegador desde `ultimaLista` con un `Blob` | Puede exportar una lista desactualizada (el caso que avisa `#lista-desactualizada`) y no anda si falló la carga al abrir. Decidido en el brainstorming. |
| CSV con `;` y BOM | `.xlsx` con una librería | Suma una dependencia, y `CLAUDE.md` pide no agregar sin necesidad. Decidido en el brainstorming. |
| Un `<a href download>` | Un botón con `fetch` + `Blob` + `URL.createObjectURL` | Más código en el cliente y estado nuevo para lo mismo; el `<a>` hace que R1.7 y R1.8 se cumplan por construcción. |
| Ruta `/api/socios.csv` | `GET /api/socios` con `Accept: text/csv` | Un enlace no puede elegir el `Accept`; la negociación de contenido obligaría a un `fetch`. |
| `sociosACsv` no ordena | Que ordene adentro | El orden ya es responsabilidad de `ordenarSocios` y el servidor lo aplica igual para el JSON; ordenar dos veces mezcla responsabilidades. |
| Escapar a mano, sin librería | `csv-stringify` o similar | Las reglas son tres y caben en pocas líneas; una dependencia más por eso no se justifica. |
| Documento como número, sin forzar a texto | `="0123"` o tabulación adelante | Ensucia el CSV para cualquier programa que no sea Excel (requirements, «Supuestos»). |

## Riesgos y preguntas abiertas

- **Qué hace el navegador con un `500` en un `<a download>`.** Chromium marca la descarga como
  fallida y no navega, pero no está en ningún criterio del navegador que controlemos. Si en el e2e se
  ve que navega a la página del error, R1.7 y R1.8 se rompen en la falla, y eso vuelve por
  `specify` como enmienda.
- **Ceros a la izquierda en el documento:** es un supuesto declarado y no un criterio. Si aparece
  un caso real, es una feature o una enmienda aparte.

## Enmiendas
