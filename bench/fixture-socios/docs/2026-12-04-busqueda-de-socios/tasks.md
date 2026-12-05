# Tasks — Búsqueda de socios

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md)
> Estado: aprobado (2026-12-04) · en revisión (2026-12-04, https://github.com/ejemplo/socios/pull/1) · cerrado (2026-12-04)
> Ids emitidos: hasta T9

## Plan

| # | Tarea | Cubre | Estado |
|---|-------|-------|--------|
| T1 | filtrarSocios devuelve la lista entera y en orden cuando no hay palabras | — | hecho |
| T2 | filtrarSocios coincide por palabras contenidas en nombre o apellido | — | hecho |
| T3 | filtrarSocios ignora mayúsculas y tildes pero distingue la ñ | — | hecho |
| T4 | Campo «Buscar» entre el título y la lista, vacío al abrir | R1.1, R1.2 | hecho |
| T5 | Filtrar la lista al escribir en Buscar | R1.3, R1.4, R1.5, R2.1, R2.2, R2.3, R2.4, R2.5, R2.6, R2.7 | hecho |
| T6 | Mensaje «Ningún socio coincide con la búsqueda.» distinto del de club vacío | R3.1, R3.2, R3.3, R3.4 | hecho |
| T7 | La búsqueda se conserva y se aplica tras una baja | R4.5, R4.6 | hecho |
| T8 | Un alta guardada vacía Buscar; una no guardada lo conserva | R4.1, R4.2, R4.4 | hecho |
| T9 | Alta guardada con recarga fallida muestra la lista anterior sin filtrar | R4.3 | hecho |

**Criterios sin tarea asignada:** ninguno

## Bitácora

### T1 — filtrarSocios devuelve la lista entera y en orden cuando no hay palabras

**Objetivo:** Existe filtrarSocios(socios, texto) en src/dominio/busqueda.ts con la firma del design. Con texto vacío o solo espacios en blanco devuelve una copia de la lista entera. Con cualquier texto conserva el orden de entrada y no muta la entrada.
**Cubre:** —
**Por qué no cubre criterios:** Crea src/dominio/busqueda.ts con el caso sin palabras y la garantía de no reordenar ni mutar. Ayuda a cerrar R1.4 y R1.5, que hablan de lo que muestra la lista en pantalla y se cierran en T5, cuando el campo Buscar usa la función.
**Primer test (rojo):** busqueda.test: con tres socios, filtrarSocios(socios, ''), (socios, '   ') y (socios, '\t') devuelven los tres en el mismo orden, en un arreglo distinto del de entrada.

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — sin criterios (Cubre: —), objetivo cumplido.
  `npx tsc --noEmit` sin errores; `npx vitest run`: 241/241 tests, 13/13 archivos.
- **Rojo:** con una versión provisional que devolvía `[]`: `AssertionError: expected [] to deeply
  equal [ 5, 2, 9 ]`, en los tres casos sin palabras. El de «no muta» pasa también en rojo: es una
  guarda contra regresiones, no impulsa código.
- **Decisiones:** la lista de prueba va en un orden que no es alfabético ni numérico (5, 2, 9), para
  que un filtro que reordene se note. La implementación es `return [...socios]`: el filtrado por
  palabras es de T2.
- **Desvíos:** ninguno. dod-checker notó dependencias del manifiesto (`pg`, `esbuild`, Testcontainers)
  que no figuran una por una en `CLAUDE.md`; son de features anteriores, cada `design.md` las
  justificó, y T1 no agregó ninguna.

### T2 — filtrarSocios coincide por palabras contenidas en nombre o apellido

**Objetivo:** filtrarSocios parte el texto por \s+ (incluido el espacio duro) e ignora los espacios al principio, al final y repetidos. Se queda con los socios en que cada palabra está contenida en el nombre o en el apellido. Una palabra partida entre nombre y apellido no coincide, y el orden de las palabras no cambia el resultado. La comparación todavía es literal: plegar mayúsculas y tildes queda para T3.
**Cubre:** —
**Por qué no cubre criterios:** Implementa en la función pura la partición en palabras y la regla «cada palabra en el nombre o en el apellido». Ayuda a cerrar R2.1 a R2.4, que el sistema cumple recién cuando se filtra la lista de la pantalla: se cierran en T5.
**Primer test (rojo):** busqueda.test, con las mismas mayúsculas y tildes que los datos: '  Ana   Pé ' encuentra a Ana Pérez; 're' encuentra a Pérez y a Ferreyra; 'Ana Gómez' no encuentra a Ana Pérez; 'Pé Ana' y 'Ana Pé' dan lo mismo.

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — sin criterios (Cubre: —), objetivo cumplido
  cláusula por cláusula. `npx tsc --noEmit` sin errores; `npx vitest run`: 248/248 tests, 13/13
  archivos.
- **Rojo:** con un `coincide` provisional que devolvía siempre `true`, los 7 tests nuevos fallaron
  con la lista entera, p. ej. `AssertionError: expected [ 5, 2, 9, 4, 7 ] to deeply equal [ 2 ]`.
  Los 4 de T1 siguieron verdes.
- **Decisiones:** `every` sobre las palabras hace que el caso sin palabras de T1 salga solo, sin una
  rama aparte. Cada palabra se busca en `nombre` y en `apellido` por separado, no en los dos unidos:
  así «aPé» no encuentra a «Ana Pérez» (supuesto de requirements.md).
- **Pendiente `[T2]` de T1:** resuelto por el test de `'re'`, que espera `[2, 9, 4]`, el orden de
  entrada y no el numérico.
- **Desvíos:** ninguno. dod-checker repitió la nota de dependencias de T1 (`pg`, `esbuild`,
  `overrides`): anteriores a esta feature; T2 no agregó ninguna.

### T3 — filtrarSocios ignora mayúsculas y tildes pero distingue la ñ

**Objetivo:** filtrarSocios normaliza el texto y cada nombre y apellido antes de comparar. No distingue mayúsculas, compara las letras con tilde o diéresis como si no las tuvieran y trata la ñ como una letra distinta de la n.
**Cubre:** —
**Por qué no cubre criterios:** Agrega a la función pura la normalización del design: toLocaleLowerCase('es'), NFD, recomponer la ñ y quitar \p{M}. Ayuda a cerrar R2.5 a R2.7, que se cierran en T5.
**Primer test (rojo):** busqueda.test: 'PÉREZ' y 'pérez' dan lo mismo; 'gomez' encuentra a Gómez y 'Gómez' encuentra a un Gomez sin tilde; 'guemes' encuentra a Güemes; 'pena' no encuentra a Peña, 'peña' y 'PEÑA' sí, y 'peña' no encuentra a Pena.

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — sin criterios (Cubre: —), objetivo cumplido;
  la normalización sigue los cuatro pasos de «Modelos de datos». `npx tsc --noEmit` sin errores;
  `npx vitest run`: 257/257 tests, 13/13 archivos.
- **Verificación previa (superada):** `cumple` (dod-checker, 2026-12-04), con las mismas cifras. Se
  tomó con la regex de la ñ escrita con la virgulilla pegada tal cual, que se leía como
  `/ñ/g → 'ñ'` y parecía no hacer nada (lo notó ese mismo veredicto). Se reescribió como
  `/ñ/g`, sin cambiar el comportamiento, y por eso se volvió a verificar.
- **Rojo:** con la comparación literal de T2, los 9 tests nuevos fallaron, p. ej. `AssertionError:
  expected [] to deeply equal [ 1 ]` («PÉREZ») y `expected [ 2 ] to deeply equal [ 2, 3 ]` («Gómez»
  sin encontrar a Gomez).
- **Decisiones:** se normaliza el texto entero antes de partirlo en palabras. Un test fija que una ñ
  que llega descompuesta (`'peña'`) sigue siendo ñ. Los caracteres invisibles van como escapes
  `\u…` en el código y en los tests, nunca pegados tal cual.
- **Desvíos:** ninguno. La nota de dependencias que no figuran en `CLAUDE.md` se repitió por tercera
  vez y pasó a `## Pendientes` como `[backlog]`.

### T4 — Campo «Buscar» entre el título y la lista, vacío al abrir

**Objetivo:** index.html tiene `<label>Buscar <input id="buscar" type="search" autocomplete="off" /></label>` justo después de h2#titulo-socios y fuera del formulario #alta. Al abrir la pantalla el campo está vacío. Los tests existentes siguen verdes.
**Cubre:** R1.1, R1.2
**Primer test (rojo):** cliente.test: tras cargar la pantalla hay un input con la etiqueta accesible «Buscar», después del título «Socios» y antes de la tabla en el documento, fuera de #alta, y su value es ''.

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — R1.1 `cumple`, R1.2 `cumple`. `npx tsc
  --noEmit` sin errores; `npx vitest run`: 259/259 tests, 13/13 archivos.
- **Rojo:** sin el campo en el HTML: `AssertionError: expected null not to be null` (R1.1) y
  `TypeError: Cannot read properties of null (reading 'value')` (R1.2).
- **Decisiones:** el test encuentra el campo por su etiqueta (`input.labels`), no por `#buscar`,
  porque R1.1 habla de la etiqueta. La posición se prueba con `compareDocumentPosition`: jsdom no
  calcula el diseño visual, así que «entre el título y la lista» se afirma como orden en el
  documento. Por la regla `label { display: grid }` de la página, «Buscar» queda arriba del campo,
  igual que en el formulario de alta.
- **Desvíos:** ninguno. Un `id` que había puesto en el `<label>` se sacó antes de verificar, para que
  el HTML coincida con el design.

### T5 — Filtrar la lista al escribir en Buscar

**Objetivo:** app.ts guarda la última lista recibida (ultimaLista). En cada evento input del campo la repinta con filtrarSocios y el texto de leerBusqueda() (vista.ts), sin pedidos al servidor. Vaciar el campo vuelve a mostrar todas las filas en el orden de la API. Si todavía no llegó la primera lista, o si la carga inicial falló, escribir no pinta nada ni muestra mensajes. Con esto las reglas de coincidencia de filtrarSocios quedan visibles en la lista.
**Cubre:** R1.3, R1.4, R1.5, R2.1, R2.2, R2.3, R2.4, R2.5, R2.6, R2.7
**Primer test (rojo):** cliente.test: con fetch devolviendo tres socios, asignar el value 'pé' al campo Buscar y despachar input deja solo las filas que coinciden, en el orden original, y fetch no recibe un llamado nuevo. Después, vaciarlo y despachar input muestra las tres filas.

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — R1.3, R1.4, R1.5, R2.1, R2.2, R2.3, R2.4,
  R2.5, R2.6 y R2.7 `cumple`. `npx tsc --noEmit` sin errores; `npx vitest run`: 275/275 tests, 13/13
  archivos.
- **Rojo:** sin el listener ni el filtro, 12 de los 16 tests nuevos mostraban la lista entera, p. ej.
  `AssertionError: expected [ '7', '3', '12', '5', '9', '2' ] to deeply equal [ '7' ]` (R1.3). Los dos
  de R1.4 y los dos de carga inicial fallida pasaban ya en rojo: son guardas, el comportamiento sin
  filtro coincidía. Un esperado de R1.5 estaba mal («Laura» no contiene «ar») y se corrigió antes de
  implementar.
- **Decisiones:** `repintar()` es la única forma de pintar la lista: la última recibida pasada por
  `filtrarSocios`. `cargarLista` guarda la lista y llama a `repintar()`, así que las recargas tras alta
  y baja ya salen filtradas (lo prueba T7). Cada criterio de R2 tiene su fila con el id en el nombre del
  test. El test de R2.3 mira solo las filas: el mensaje de sin coincidencias es de T6.
- **Desvíos:** ninguno.

### T6 — Mensaje «Ningún socio coincide con la búsqueda.» distinto del de club vacío

**Objetivo:** vista.ts exporta SIN_COINCIDENCIAS, y pintarLista acepta un hayActivos opcional (por defecto socios.length > 0). index.html tiene `<p id="sin-coincidencias" hidden>`. repintar le indica a pintarLista si hay socios activos. Con socios y sin coincidencias se ve SIN_COINCIDENCIAS y la tabla queda oculta. Sin socios activos se ve «Todavía no hay socios anotados.» aunque haya texto, y nunca SIN_COINCIDENCIAS. Si alguno coincide, el mensaje se oculta. Las llamadas y los tests existentes de pintarLista siguen valiendo.
**Cubre:** R3.1, R3.2, R3.3, R3.4
**Primer test (rojo):** cliente.test: con dos socios cargados, escribir 'zzz' en Buscar muestra exactamente «Ningún socio coincide con la búsqueda.», oculta la tabla y no muestra «Todavía no hay socios anotados.».

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — R3.1, R3.2, R3.3 y R3.4 `cumple`. `npx tsc
  --noEmit` sin errores; `npx vitest run`: 281/281 tests, 13/13 archivos.
- **Rojo:** primero, sin el elemento: `TypeError: Cannot read properties of null (reading 'closest')`,
  que no decía nada del comportamiento. Con `<p id="sin-coincidencias" hidden>` ya en el HTML, R3.1
  falló con `AssertionError: expected false to be true` (el mensaje no aparecía). R3.2 ya pasaba (el
  mensaje de lista vacía salía con cero filas); R3.3 y R3.4 son guardas de «no se ve».
- **Decisiones:** `hayActivos` vale por defecto `socios.length > 0`, así que las llamadas sin filtro
  se comportan como antes y ningún test de alta ni de baja cambió. El texto lo pone `pintarLista`
  desde la constante, como los avisos de la baja. El test fija el texto literal en lugar de importar
  `SIN_COINCIDENCIAS`: así un cambio en la constante lo pone en rojo.
- **Desvíos:** ninguno.

### T7 — La búsqueda se conserva y se aplica tras una baja

**Objetivo:** Toda lista que llega, sea la carga inicial o una recarga más nueva según ultimoPedido, se guarda como última lista y se pinta filtrada con el texto que tenga el campo en ese momento. Tras una baja (204) el campo conserva su texto y la lista recargada sale filtrada. Si se escribe mientras hay una recarga pendiente, la lista nueva llega filtrada con el texto de ese momento.
**Cubre:** R4.5, R4.6
**Primer test (rojo):** cliente.test: con el texto 'ana' en Buscar, confirmar una baja con fetch devolviendo 204 y luego una lista nueva con Ana, Mariana y Pedro: el campo sigue con 'ana' y la tabla muestra solo a Ana y a Mariana.

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — R4.5 `cumple`, R4.6 `cumple`. `npx tsc
  --noEmit` sin errores; `npx vitest run`: 285/285 tests, 13/13 archivos.
- **Rojo:** ninguno por código faltante: el comportamiento ya existía desde T5 (`cargarLista` guarda
  `ultimaLista` y llama a `repintar()`), y los 4 tests nuevos pasaron en la primera corrida. Para ver
  que cada uno atrapa lo que dice, se rompió `app.ts` a propósito y se restauró con `git checkout`:
  - pintar la lista que llega sin filtrar: fallaron los 4, p. ej. `AssertionError: expected [ '5',
    '4', '8' ] to deeply equal [ '5', '8' ]` (R4.6);
  - vaciar el campo tras una baja hecha: fallaron R4.5 y R4.6 (`expected [ '5', '4' ] to deeply
    equal [ '5' ]`).
  En la primera ronda de mutaciones, el test de recarga pendiente siguió verde: con la lista vieja,
  «ruiz» ya daba `['4']` y `vi.waitFor` lo aceptó antes de que llegara la recarga. Se fortaleció con
  una socia (Sofía Ruiz, 11) que solo trae la recarga, y con la mutación pasó a fallar.
- **Decisiones:** el diff de T7 es solo de tests; `app.ts` no cambió. El esperado de cada test que
  espera una recarga es imposible con la lista vieja, para que `vi.waitFor` no lo dé por bueno antes.
- **Pendiente `[T7]` de T5:** resuelto por «si se escribe con la carga al abrir todavía pendiente…».
- **Desvíos:** ninguno.

### T8 — Un alta guardada vacía Buscar; una no guardada lo conserva

**Objetivo:** vista.ts exporta vaciarBusqueda; leerBusqueda ya existe desde T5. Tras un alta con 201, app.ts vacía el campo Buscar, la recarga exitosa muestra a todos los socios activos y el foco queda en Nombre como antes. Con 422, con otra respuesta o con la red caída, el campo conserva el texto y la tabla sigue filtrada.
**Cubre:** R4.1, R4.2, R4.4
**Primer test (rojo):** cliente.test: con el texto 'zzz' en Buscar, enviar un alta con fetch devolviendo 201 y luego una lista de tres socios: el campo queda vacío y se ven las tres filas.

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — R4.1, R4.2 y R4.4 `cumple`. `npx tsc
  --noEmit` sin errores; `npx vitest run`: 291/291 tests, 13/13 archivos. El veredicto aclara que no
  leyó `design.md`, así que no comparó contra él: lo que se agregó (`vaciarBusqueda` en `vista.ts`,
  llamada en la rama del `201` de `guardar`) es lo que el design describe en «Alta guardada», pasos 1
  y 2, salvo el repintado sin filtro, que es de T9.
- **Rojo:** con «zzz» en Buscar, tras un `201` la lista recargada salía filtrada y vacía: `AssertionError:
  expected [] to deeply equal [ '7', '3', '20' ]` (R4.2), y lo mismo en R4.1 y en el de foco. Los 3 de
  R4.4 pasaban ya: se los vio caer con una mutación (vaciar Buscar al principio de `guardar`, en
  cualquier alta) que dio `expected '' to be 'ana'` en `422`, `500` y red caída; luego se restauró.
- **Decisiones:** `vaciarBusqueda()` va solo en la rama del `201`, después de `vaciarFormulario()`, y
  no mueve el foco: sigue en Nombre (test propio, protege R1.4 de la feature de alta).
- **Desvíos:** ninguno.

### T9 — Alta guardada con recarga fallida muestra la lista anterior sin filtrar

**Objetivo:** Tras un 201, después de vaciar el campo y antes de recargar, se repinta sin filtro la última lista recibida. Si la recarga falla (500 o red caída), queda esa lista completa con el aviso de lista desactualizada y el campo vacío.
**Cubre:** R4.3
**Primer test (rojo):** cliente.test: con tres socios cargados y 'ana' en Buscar (una fila visible), un alta con 201 seguida de una recarga con 500 deja el campo vacío, las tres filas de la lista anterior y el aviso de lista desactualizada.

**Registro** — 2026-12-04

- **Verificación:** `cumple` (dod-checker, 2026-12-04) — R4.3 `cumple`. `npx tsc --noEmit` sin
  errores; `npx vitest run`: 294/294 tests, 13/13 archivos. El veredicto aclara que no leyó
  `design.md`; el cambio es el paso 2 de «Alta guardada» del design (vaciar y repintar antes de
  recargar).
- **Rojo:** tras un `201` con la recarga en `500` o con la red caída, el campo quedaba vacío pero la
  tabla seguía filtrada: `AssertionError: expected [ '7' ] to deeply equal [ '7', '3', '11' ]`; con
  «zzz», `expected [] to deeply equal [ '7', '3' ]`.
- **Decisiones:** una línea, `repintar()`, en la rama del `201`, después de `vaciarBusqueda()` y antes
  de `recargarLista()`. Un test propio cubre la búsqueda sin coincidencias: el mensaje de R3.1 se va
  junto con el filtro.
- **Desvíos:** ninguno. dod-checker nombró como abierto el pendiente `[T2]`; está resuelto y asentado
  en el Registro de T2.

## Pendientes

- [T2] Probar que con texto no vacío el resultado conserva el orden de entrada: en T1 esa parte del objetivo es trivial (no hay filtrado) y su test solo cubre el caso sin palabras. Lo notó dod-checker al verificar T1.
- [backlog] El Stack de `CLAUDE.md` no nombra dependencias que el manifiesto sí tiene (`pg`, `@types/pg`, `esbuild`, el bloque `overrides` de `archiver-utils` > `glob`). Vienen de features anteriores y sus `design.md` las justifican, pero dod-checker las señala en cada verificación (T1, T2 y T3). Decidir si `CLAUDE.md` las nombra: es de `harness-init` en modo revisión, no de esta feature. → P2
- [T7] Probar también escribir con la carga al abrir todavía pendiente: que no pinte nada y que, al llegar la lista, se pinte filtrada con el texto del momento. T5 solo prueba la carga inicial fallida; el guard es el mismo (`ultimaLista === null`). Lo notó dod-checker al verificar T5.
