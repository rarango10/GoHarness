# Tasks — Alta y lista de socios

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md)
> Estado: aprobado (2026-11-30) · cerrado (2026-12-02)
> Ids emitidos: hasta T25

## Plan

| # | Tarea | Cubre | Estado |
|---|-------|-------|--------|
| T1 | normalizarDocumento: documento solo con dígitos o error de «solo admite números» | — | hecho |
| T2 | validarAlta: recorte, obligatorios, todos los errores juntos y contacto sin validar | — | hecho |
| T3 | ordenarSocios: por apellido y nombre, sin distinguir mayúsculas ni tildes, y por número a igualdad | — | hecho |
| T4 | fecha.ts: día local de un instante y formato dd/mm/aaaa | — | hecho |
| T5 | Postgres de test con Testcontainers y runner de migraciones | — | hecho |
| T6 | Repositorio: insertar y listar socios, con datos que sobreviven a un pool nuevo | — | hecho |
| T7 | Repositorio: unicidad del documento ante altas simultáneas | R3.5 | hecho |
| T8 | Repositorio: número de socio estrictamente creciente, también tras un alta rechazada | R1.5 | hecho |
| T9 | darDeAlta guarda un alta válida recortada y normalizada | R1.7, R1.8, R1.9, R3.1 | hecho |
| T10 | darDeAlta registra la fecha de alta con el reloj inyectado | R1.6 | hecho |
| T11 | darDeAlta no guarda nada si hay algún campo con error | R2.4 | hecho |
| T12 | darDeAlta informa el documento ya registrado, junto con los demás errores | — | hecho |
| T13 | darDeAlta convierte el duplicado de una carrera en el mismo error de documento | — | hecho |
| T14 | GET /api/socios devuelve todos los socios ordenados y sin contacto | — | hecho |
| T15 | POST /api/socios traduce el resultado del alta a 201, 422, 400 o 500 | — | hecho |
| T16 | Lista de socios al abrir la pantalla | R4.1, R4.2, R4.3, R4.4, R4.5, R4.6, R4.7, R4.8, R4.10 | hecho |
| T17 | Mensaje de lista vacía mientras no hay socios | R4.9 | hecho |
| T18 | Guardar un alta válida y verla en la lista sin recargar | R1.1, R1.2 | hecho |
| T19 | Tras un alta, formulario vacío y foco en Nombre | R1.3, R1.4 | hecho |
| T20 | Errores por campo debajo de cada campo | R2.1, R2.2, R2.3, R2.6, R3.2, R3.3, R3.4, R3.6 | hecho |
| T21 | Tras un error se conserva lo escrito, y al reintentar se ven solo los errores nuevos | R2.5, R2.7 | hecho |
| T22 | Falla general al guardar | R6.1, R6.2, R6.3 | hecho |
| T23 | El servidor sirve la página y el JavaScript del cliente | — | hecho |
| T24 | Arranque con npm start: migra, empaqueta el cliente y los socios sobreviven al reinicio | R5.1 | hecho |
| T25 | Servidor e2e con Postgres descartable y defaults de Playwright | — | hecho |

**Criterios sin tarea asignada:** ninguno

## Bitácora

### T1 — normalizarDocumento: documento solo con dígitos o error de «solo admite números»

**Objetivo:** src/dominio/alta.ts exporta MENSAJES con los cinco textos de design.md y normalizarDocumento, que quita puntos, espacios y guiones. Devuelve { ok: true, documento } solo con dígitos, y conserva los ceros a la izquierda como texto ('0012' queda '0012'). Devuelve { ok: false, error: MENSAJES.documentoSoloNumeros } si aparece otro carácter o si no queda ningún dígito ('.-', ' . '). tsconfig.json tiene los tres flags de type stripping. `npx tsc --noEmit` y `npx vitest run` quedan en verde (hoy vitest falla porque no encuentra tests).
**Cubre:** —
**Por qué no cubre criterios:** Precondición pura. Ayuda a cerrar R3.1 (se cierra en la tarea «darDeAlta guarda un alta válida recortada y normalizada», donde el documento queda guardado) y R3.2 y R3.3 (se cierran en la tarea «Errores por campo debajo de cada campo», donde el mensaje aparece debajo de Documento). Por sí sola no guarda nada ni muestra nada. También es la primera tarea con tests, así que suma a tsconfig.json los flags que exige design.md (erasableSyntaxOnly, allowImportingTsExtensions, verbatimModuleSyntax).
**Primer test (rojo):** alta.test: normalizarDocumento('12.345.678'), normalizarDocumento('12 345 678') y normalizarDocumento('12-345-678') devuelven { ok: true, documento: '12345678' }.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 10/10 · 2026-11-30.
- **Rojo:** primero `Failed to resolve import "./alta.ts" from "src/dominio/alta.test.ts". Does the file exist?` (el módulo no existía). Para ver fallar la aserción y no solo el import, un stub identidad dio los tres casos en rojo con `- "documento": "12345678"` / `+ "documento": "12.345.678"` (y `"12 345 678"`, `"12-345-678"`).
- **Decisión:** se quitan solo `.`, el espacio literal y `-` (regex `[. -]`), no cualquier blanco: design.md enumera «dígito, punto, espacio ni guion», y el recorte de bordes es de validarAlta (T2). Un tab u otro blanco interno cae en «solo admite números».
- **Decisión:** los tests viven junto al módulo (`src/dominio/alta.test.ts`); design.md nombra `alta.test` sin fijar carpeta.
- **Decisión:** además del primer test, alta.test cubre lo demás del objetivo: '0012' → '0012', '12a45' / '12/345' / '12_345' → error, '.-' y ' . ' → error, y los cinco textos de MENSAJES.
- Sin desvíos respecto de design.md.

### T2 — validarAlta: recorte, obligatorios, todos los errores juntos y contacto sin validar

**Objetivo:** validarAlta(entrada) recorta los cinco campos. Devuelve el error de obligatorio en nombre, apellido o documento cuando quedan vacíos o con solo espacios, y junta todos los errores de una vez. En documento aplica la prioridad de design.md: si está vacío da obligatorio; si no, delega en normalizarDocumento. Si no hay errores, devuelve { ok: true, alta } con email y teléfono tal como se escribieron pero recortados, o null si quedaron vacíos, sin validar su contenido.
**Cubre:** —
**Por qué no cubre criterios:** Función pura que no guarda ni pinta nada. Ayuda a cerrar R1.7, R1.8 y R1.9 (se cierran en la tarea «darDeAlta guarda un alta válida recortada y normalizada») y R2.1, R2.2, R2.3 y R2.6 (se cierran en la tarea «Errores por campo debajo de cada campo», donde los mensajes aparecen en pantalla).
**Primer test (rojo):** alta.test: validarAlta con nombre '  Ana  ', apellido ' Pérez ', documento ' 12.345.678 ', email '  cualquier cosa ' y telefono 'abc' devuelve ok con nombre 'Ana', apellido 'Pérez', documento '12345678', email 'cualquier cosa' y telefono 'abc'.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 19/19 · 2026-11-30.
- **Rojo:** primero `TypeError: validarAlta is not a function`. Con una versión provisional que devolvía la entrada sin tocar, la aserción falló con `- "nombre": "Ana"` / `+ "nombre": "  Ana  "` (y lo mismo en apellido, documento `" 12.345.678 "` y email).
- **Decisión:** los tipos del modelo de datos que usa el dominio (`Campo`, `EntradaAlta`, `AltaValida`, `ErroresAlta`, `ResultadoValidacion`) se exportan desde `src/dominio/alta.ts`; design.md los define sin fijar archivo.
- **Decisión:** el recorte de los bordes usa `trim()` (cualquier blanco, tab incluido), y recién después el documento pasa a normalizarDocumento, que solo quita el espacio literal en el interior. Así `'   '` da obligatorio y `' 12.345.678 '` queda `'12345678'`.
- **Decisión:** alta.test cubre, además del primer test, obligatorio con `''` y `'   '` en los tres campos, los tres errores juntos, documento `'12a45'` / `'.-'` / `' . '` → «solo admite números», y email y teléfono vacíos → null con el alta válida.
- Sin desvíos respecto de design.md.

### T3 — ordenarSocios: por apellido y nombre, sin distinguir mayúsculas ni tildes, y por número a igualdad

**Objetivo:** src/dominio/orden.ts exporta ordenarSocios, que devuelve una copia ordenada y no muta la entrada. Ordena con Intl.Collator('es', { sensitivity: 'base' }) por apellido y, a igual apellido, por nombre. 'gómez' y 'Gómez' cuentan como iguales; 'Álvarez' queda junto a 'Alvarez' y antes de 'Benítez'. Con el mismo apellido y nombre, va primero el número menor.
**Cubre:** —
**Por qué no cubre criterios:** Función pura. Ayuda a cerrar R4.6, R4.7, R4.8 y R4.10, que hablan del orden de la lista que se ve y se cierran en la tarea «Lista de socios al abrir la pantalla».
**Primer test (rojo):** orden.test: [{numero:1, apellido:'Pérez', nombre:'Ana'}, {numero:2, apellido:'Gómez', nombre:'Luis'}, {numero:3, apellido:'Gómez', nombre:'Ana'}] queda ordenado como 3, 2, 1.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 24/24 · 2026-11-30.
- **Rojo:** primero `Failed to resolve import "./orden.ts" from "src/dominio/orden.test.ts". Does the file exist?`. Con una versión provisional que devolvía una copia sin ordenar, la aserción falló con `expected [ 1, 2, 3 ] to deeply equal [ 3, 2, 1 ]`.
- **Desvío menor de firma:** design.md restringe el genérico con `Pick<Socio, 'numero' | 'nombre' | 'apellido'>`, pero el tipo `Socio` todavía no existe en el código (llega con el repositorio). orden.ts usa el tipo estructural equivalente `{ numero: number; nombre: string; apellido: string }`, que acepta los mismos valores. No hace falta enmienda.
- **Decisión:** los criterios se encadenan con `||` (apellido → nombre → número) sobre un único `Intl.Collator('es', { sensitivity: 'base' })` creado una vez a nivel de módulo.
- **Decisión:** los tests de mayúsculas y tildes están armados para que una comparación por código de carácter falle (`'G'` < `'g'`, `'Á'` > `'B'`). Además: empate con variantes `'Pérez'` / `'pérez'` / `'Perez'` → número menor primero, y la entrada no se muta.

### T4 — fecha.ts: día local de un instante y formato dd/mm/aaaa

**Objetivo:** fechaLocal(instante) devuelve 'AAAA-MM-DD' según la zona horaria del proceso: un instante de las 23:30 locales da ese día y no el siguiente en UTC. formatearFecha('2026-03-07') devuelve '07/03/2026'.
**Cubre:** —
**Por qué no cubre criterios:** Funciones puras. Ayudan a cerrar R1.6 (se cierra en la tarea «darDeAlta registra la fecha de alta con el reloj inyectado») y R4.4 (se cierra en la tarea «Lista de socios al abrir la pantalla»).
**Primer test (rojo):** fecha.test: con TZ fijada en el test a una zona negativa (p. ej. America/Argentina/Buenos_Aires), fechaLocal de un instante de las 23:30 locales del 2026-03-07 devuelve '2026-03-07', aunque en UTC ya sea el 8.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 26/26 · 2026-11-30.
- **Rojo:** primero `Failed to resolve import "./fecha.ts" from "src/dominio/fecha.test.ts". Does the file exist?`. Con una versión provisional que calculaba el día en UTC (`toISOString().slice(0, 10)`), la aserción falló con `expected '2026-03-08' to be '2026-03-07'`.
- **Decisión:** la TZ se fija en el test con `process.env.TZ = 'America/Argentina/Buenos_Aires'` en `beforeAll` y se restaura en `afterAll`. La zona es UTC-3 todo el año, sin horario de verano, así que el instante `2026-03-08T02:30:00Z` es siempre las 23:30 locales del día 7.
- **Decisión:** el test tiene una guarda (`getHours()` da 23 y el día en UTC es el 8) antes de la aserción de fondo: si cambiar `process.env.TZ` no hiciera efecto en el worker de Vitest, el test falla avisándolo en vez de pasar por casualidad. Se comprobó que sí hace efecto.
- **Decisión:** fechaLocal arma la fecha con los getters locales (`getFullYear`, `getMonth`, `getDate`) y ceros a la izquierda; formatearFecha parte el texto por `'-'`, sin pasar por `Date`.
- Sin desvíos respecto de design.md.

### T5 — Postgres de test con Testcontainers y runner de migraciones

**Objetivo:** Instala pg y, como dependencias de desarrollo, @types/pg y @testcontainers/postgresql. Crea migraciones/0001_crear_socios.sql con el esquema de design.md. src/datos/migrar.ts aplica en orden las migraciones que faltan, cada una en su transacción, y las registra en la tabla migraciones, que crea si no existe. Un globalSetup de Vitest levanta un Postgres 16 por corrida y crea la base plantilla con todas las migraciones aplicadas. Un helper de test crea una base por archivo con CREATE DATABASE … TEMPLATE plantilla. Los archivos contra la base llevan // @vitest-environment node. La corrida baja el contenedor al terminar.
**Cubre:** —
**Por qué no cubre criterios:** Infraestructura de la base. Ayuda a cerrar R1.5 y R3.5, que se cierran en las tareas del repositorio, y R5.1, que se cierra en la tarea «Arranque con npm start». Sin repositorio todavía no se guarda ningún socio.
**Primer test (rojo):** migrar.test: sobre una base vacía, aplicarMigraciones crea la tabla socios y registra '0001_crear_socios.sql' en migraciones. Una segunda llamada no falla y no vuelve a aplicarla.

**Registro** — 2026-11-30

- **Verificación:** segunda ronda, vulnerabilidades · `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 116/116 · `npm audit` 0 vulnerabilidades · 2026-12-02. El checker anotó que el override fuerza una versión mayor de `glob` que la declarada por `archiver-utils`, y que «audit sin vulnerabilidades» no está en el objetivo de la tarea: la regla es la del auditor en `CLAUDE.md`.
- **Rojo (segunda ronda):** `npm audit` → `7 moderate severity vulnerabilities`, exit 1. No hay test unitario: el auditor no es parte de la corrección.
- **Decisión:** `overrides` en `package.json`, acotado a `archiver-utils → glob ^14.0.7` (trae `minimatch` 11.0.10). `glob` 13.0.7 no sirve: pide `minimatch` ^10, afectado. El `minimatch` 5 de `readdir-glob` no está afectado y no se toca. Probado antes en una copia: `require('archiver-utils').file.expand` sigue resolviendo patrones con `glob` 14. Los tests no ejercitan el empaquetado `tar` de Testcontainers, pero el contenedor arranca. Se quita cuando Testcontainers deje de traer `archiver` 7.
- **Dependencia transitiva nueva:** `@isaacs/nonrecursive-glob-match` 1.1.0, de `minimatch` 11, mismo autor que `glob`. Sin scripts de instalación; `npm audit signatures` verifica las 227 firmas.
- **Reabierta en el paso 8** (2026-12-02): la higiene dio verde (`npx tsc --noEmit`, `npx vitest run` 112/112, `npx playwright test` 3/3), pero `npm audit` dio exit 1: «7 moderate severity vulnerabilities», todas por `@testcontainers/postgresql` 12.2.2, que trajo esta tarea: `testcontainers` 12.2.2 → `archiver` 7.0.1 → `archiver-utils` 5.0.2 → `glob` 10.5.0 (GHSA-3g3m-2fjr-6pw4) → `minimatch` 9.0.9 (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4). `npm audit --omit=dev` da 0: es solo de desarrollo. 12.2.2 es la última versión, y el arreglo que ofrece npm (`audit fix --force`) baja a 10.10.4, incompatible. Sin probar: `overrides`.
- **Verificación previa (superada):** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 28/28 · el contenedor de la corrida no queda en `docker ps` · 2026-11-30.
- **Rojo:** con el globalSetup y el helper ya escritos y un `aplicarMigraciones` vacío, los dos tests de migrar.test fallaron con `AssertionError: expected false to be true` (la tabla `socios` no existía, ni en la base vacía ni en la plantilla).
- **Dependencias:** `pg` (de ejecución), `@types/pg` y `@testcontainers/postgresql` (de desarrollo), las que nombra design.md. npm dejó sin correr los install scripts de `protobufjs`, `cpu-features` y `fsevents` (dependencias transitivas, opcionales o de chequeo); no se aprobaron y la corrida funciona sin ellos.
- **Decisión:** la infraestructura de test vive en `test/` en la raíz: `test/postgres.global.ts` (globalSetup, registrado en vitest.config.ts) y `test/base-de-test.ts` (helper `crearBaseDeTest` y la URI que viaja con `provide`/`inject`). design.md no fija la ubicación.
- **Decisión:** la imagen es `postgres:16-alpine` (Postgres 16, como pide CLAUDE.md, y más liviana).
- **Decisión:** `crearBaseDeTest(plantilla = 'plantilla')`; con `'template0'` da una base vacía, que es lo que usa migrar.test para probar el runner desde cero. Un segundo caso del mismo archivo comprueba que una base copiada de la plantilla ya tiene `socios` y la migración registrada, o sea que el globalSetup migró.
- **Decisión:** la tabla `migraciones` es `(nombre text PRIMARY KEY, aplicada timestamptz)` tal como dice design.md; `aplicada` se llena con `now()` en el mismo INSERT, dentro de la transacción de la migración.
- **Decisión:** el globalSetup cierra su pool sobre `plantilla` antes de que corran los tests, porque `CREATE DATABASE … TEMPLATE` falla si hay conexiones a la plantilla.
- Sin desvíos respecto de design.md.

### T6 — Repositorio: insertar y listar socios, con datos que sobreviven a un pool nuevo

**Objetivo:** crearRepositorio(pool) implementa insertar (devuelve el Socio con número y fechaAlta) y listar (SocioListado[] sin email ni teléfono y sin orden garantizado). Registra el parser de pg para el OID 1082, así fecha_alta viaja como 'AAAA-MM-DD' sin correrse de día. Conserva '0012' como texto. Cada test arranca con TRUNCATE socios RESTART IDENTITY. Los socios siguen ahí si se cierra el pool y se abre otro sobre la misma base.
**Cubre:** —
**Por qué no cubre criterios:** Capa de datos. Ayuda a cerrar R1.1 (se cierra en la tarea «Guardar un alta válida y verla en la lista sin recargar»), R4.1 (se cierra en «Lista de socios al abrir la pantalla») y R5.1 (se cierra en «Arranque con npm start»). Ninguno de esos criterios se puede comprobar de punta a punta solo con el repositorio.
**Primer test (rojo):** repositorio.test: insertar un alta válida con fechaAlta '2026-03-07' y después listar devuelve un único SocioListado con esos datos y fechaAlta exactamente '2026-03-07'.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 33/33 · sin contenedores de la corrida en `docker ps` · 2026-11-30.
- **Rojo:** primero `Cannot find module './repositorio.ts'`. Después, con el repositorio escrito pero **sin** el parser del OID 1082, la aserción falló con `- "fechaAlta": "2026-03-07"` / `+ "fechaAlta": 2026-03-07T05:00:00.000Z`: pg devolvió un Date a medianoche local (la máquina está en UTC-5). Es el rojo que explica por qué existe el parser.
- **Decisión:** el parser se registra dentro de `crearRepositorio` (`pg.types.setTypeParser(pg.types.builtins.DATE, texto => texto)`) y no como efecto del import, para que se vea dónde se activa. El registro es global en pg e idempotente.
- **Decisión:** la interfaz `Repositorio` tiene por ahora solo `insertar` y `listar`; `existeDocumento` la suma T12 y `DocumentoDuplicado`, T7, cada una con su test.
- **Decisión:** los tipos `Socio` y `SocioListado` se exportan desde `src/dominio/alta.ts`, junto con `AltaValida`, con la forma de design.md.
- **Decisión:** el test de «sobrevive a un pool nuevo» abre pools con `pool.options` del pool del archivo: inserta por uno, lo cierra y lista por otro.
- Sin desvíos respecto de design.md.

### T7 — Repositorio: unicidad del documento ante altas simultáneas

**Objetivo:** insertar traduce la violación de UNIQUE en documento a DocumentoDuplicado. Dos insertar simultáneos con el mismo documento, por conexiones distintas y con commit real: uno resuelve, el otro lanza DocumentoDuplicado, y en la tabla queda una sola fila.
**Cubre:** R3.5
**Primer test (rojo):** repositorio.test: Promise.allSettled de dos insertar con documento '12345678' da exactamente un fulfilled y un rejected con DocumentoDuplicado, y listar devuelve un solo socio.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R3.5 cumple · `npx tsc --noEmit` exit 0 · `npx vitest run` 34/34 · 2026-11-30.
- **Rojo:** con `DocumentoDuplicado` declarada pero sin traducir el error, el test falló con `AssertionError: expected error: duplicate key value violates uniqu… { …(15) } to be an instance of DocumentoDuplicado`. Las aserciones de «uno guardado y uno rechazado» ya pasaban: la que frena el duplicado es la base, con el `UNIQUE` de la migración 0001 (T5). Lo que faltaba era que el error llegara con su nombre del dominio.
- **Decisión:** `esDocumentoRepetido` traduce solo si el error es `pg.DatabaseError` con código `23505` **y** `constraint === 'socios_documento_key'`, el nombre que Postgres le da por defecto al `UNIQUE` en línea de la columna. Otra violación de unicidad, si apareciera, se propaga sin disfrazarse de documento duplicado. Si una migración futura renombra esa restricción, este test lo detecta.
- **Decisión:** el test abre un pool por alta (con `pool.options`) para garantizar dos conexiones y que cada INSERT haga su propio commit. Se corrió el archivo tres veces más para descartar que el test de carrera fuera inestable: verde las tres.
- **Decisión:** `DocumentoDuplicado` lleva el documento como mensaje y el error de pg en `cause`.
- Sin desvíos respecto de design.md.

### T8 — Repositorio: número de socio estrictamente creciente, también tras un alta rechazada

**Objetivo:** Cada socio insertado recibe un número mayor que el de cualquier socio guardado antes. Lo asigna la identidad de la base y nunca se reutiliza, aunque haya huecos después de un insertar rechazado por DocumentoDuplicado.
**Cubre:** R1.5
**Primer test (rojo):** repositorio.test: insertar A, intentar insertar un duplicado de A (lanza DocumentoDuplicado), insertar B y luego C. Los números de A, B y C son estrictamente crecientes.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R1.5 cumple · `npx tsc --noEmit` exit 0 · `npx vitest run` 35/35 · 2026-11-30.
- **Sin código de producción nuevo.** El primer test pasó en **verde de entrada**: lo que pide R1.5 ya lo daban `numero integer GENERATED ALWAYS AS IDENTITY` de la migración 0001 (T5), que `insertar` no pasa nunca, y la traducción a `DocumentoDuplicado` (T7). T8 aporta el test que lo fija.
- **Rojo (por sabotaje):** como el test no se había visto fallar, se lo corrió contra un `insertar` saboteado a mano que devolvía `numero: 1` en lugar del número de la fila. Falló con `AssertionError: expected 1 to be greater than 1`. Se restauró el archivo (`git diff` vacío) y volvió a verde. El sabotaje fue en el mapeo y no en el esquema, porque una migración commiteada no se edita, ni siquiera por un rato.
- **Decisión:** el test exige «mayor que» y no un hueco exacto (`b = a + 2`): requirements dice que el número *puede* tener huecos, y atar el test a cómo consume hoy la secuencia Postgres lo haría frágil sin agregar nada al criterio. Además compara los números listados con los devueltos por `insertar`.
- Sin desvíos respecto de design.md.

### T9 — darDeAlta guarda un alta válida recortada y normalizada

**Objetivo:** src/aplicacion/alta-socio.ts exporta darDeAlta(entrada, { repositorio, reloj }). Con una entrada válida, devuelve { tipo: 'creado', socio } y lo guardado tiene cada campo sin espacios en los bordes y el documento solo con dígitos. Email y teléfono se guardan tal como se escribieron, sin validar, o null si quedaron vacíos, y el socio se guarda igual. Las fallas del repositorio que no sean DocumentoDuplicado se propagan.
**Cubre:** R1.7, R1.8, R1.9, R3.1
**Primer test (rojo):** alta-socio.test: darDeAlta con nombre ' Ana ', apellido 'Pérez', documento '12.345.678', email 'cualquier cosa', telefono '' y un reloj fijo devuelve 'creado'. listar muestra a Ana Pérez con documento '12345678', y en la fila de la base email es 'cualquier cosa' y telefono es null.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R1.7, R1.8, R1.9 y R3.1 cumplen · `npx tsc --noEmit` exit 0 · `npx vitest run` 40/40 · 2026-11-30.
- **Rojo:** primero `Cannot find module './alta-socio.ts'`. Con una versión provisional que insertaba la entrada sin validar, el primer test falló con `new row for relation "socios" violates check constraint "socios_documento_check"`: el `CHECK` de la migración 0001 frenó `'12.345.678'` antes de llegar a la aserción, y los tests de recorte fallaron con `expected [ { nombre: 'Ana', …(4) } ] to deeply equal …`. Es la red de seguridad que describe design.md, vista en acción.
- **Decisión:** `src/aplicacion/alta-socio.test.ts` usa `crearBaseDeTest` y `TRUNCATE socios RESTART IDENTITY` en `beforeEach`, como repositorio.test. Email y teléfono se leen de la fila con un `SELECT` directo, porque `listar` no los trae.
- **Decisión:** además del primer test, cubre el recorte de los cinco campos (R1.9), email `'   '` y teléfono `''` → los dos en null con el alta creada (R1.8), el socio devuelto con número 1, y que una falla del repositorio distinta de `DocumentoDuplicado` se propaga (con un repositorio falso que lanza).
- **Decisión que adelanta a T10 y T11:** para insertar hace falta una `fechaAlta`, y se usó directamente `fechaLocal(deps.reloj())`, la de design.md, en vez de un valor fijo; y para que `validarAlta` tipara, la rama de errores devuelve `{ tipo: 'invalido', errores }` sin insertar. Ninguna de las dos tiene todavía el test que la fija: es probable que el primer test de T10 y el de T11 pasen en verde de entrada, como pasó en T8, y entonces se verán fallar por sabotaje.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T10 — darDeAlta registra la fecha de alta con el reloj inyectado

**Objetivo:** darDeAlta calcula fechaAlta = fechaLocal(reloj()) y la guarda, así la fecha de alta es el día del guardado en la zona horaria del proceso de la app, y no la de la sesión de Postgres.
**Cubre:** R1.6
**Primer test (rojo):** alta-socio.test: con TZ fijada a una zona negativa y un reloj fijo a las 23:30 locales del 2026-03-07, el socio creado tiene fechaAlta '2026-03-07' y listar devuelve esa misma fecha.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R1.6 cumple · `npx tsc --noEmit` exit 0 · `npx vitest run` 42/42 · 2026-11-30.
- **Sin código de producción nuevo.** El primer test pasó en **verde de entrada**, como anticipaba el Registro de T9: `fechaAlta: fechaLocal(deps.reloj())` ya estaba en `alta-socio.ts`. T10 aporta los tests que lo fijan.
- **Rojo (por sabotaje):** dos sabotajes temporales en `alta-socio.ts`, restaurados con `git checkout` (diff vacío). (1) Día en UTC (`deps.reloj().toISOString().slice(0, 10)`): falló el test de las 23:30 con `- "fechaAlta": "2026-03-07"` / `+ "fechaAlta": "2026-03-08"`. (2) Hora real (`fechaLocal(new Date())`): fallaron los dos tests de la fecha. Cada test atrapa un error distinto.
- **Decisión:** la TZ se fija con `process.env.TZ = 'America/Argentina/Buenos_Aires'` en `beforeAll` de un `describe` propio y se restaura en `afterAll`, con la misma guarda que fecha.test (`getHours()` 23 y día UTC 8), así el test avisa si la TZ no hiciera efecto.
- **Decisión:** se suma un segundo test con un reloj en 2001-01-02: atrapa que se use la hora real en vez del reloj inyectado, cosa que el test de las 23:30 solo atrapa por casualidad del día en que corre.
- Sin desvíos respecto de design.md.

### T11 — darDeAlta no guarda nada si hay algún campo con error

**Objetivo:** Si validarAlta devuelve errores, darDeAlta responde { tipo: 'invalido', errores } y no llama a insertar: la tabla no cambia.
**Cubre:** R2.4
**Primer test (rojo):** alta-socio.test: darDeAlta con nombre vacío y el resto válido devuelve 'invalido' con errores.nombre = MENSAJES.nombreObligatorio, y listar sigue vacío.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R2.4 cumple · `npx tsc --noEmit` exit 0 · `npx vitest run` 48/48 · 2026-11-30.
- **Sin código de producción nuevo.** El primer test pasó en **verde de entrada**, como anticipaba el Registro de T9: la rama `if (!validacion.ok) return { tipo: 'invalido', … }` ya estaba en `alta-socio.ts`. T11 aporta los tests que la fijan.
- **Rojo (por sabotaje):** dos sabotajes temporales en la rama de errores, restaurados con `git checkout` (diff vacío). (A) Intentar `insertar` con la entrada cruda, ignorar el error y devolver `invalido`: fallaron los cinco casos del espía con `AssertionError: expected 1 to be +0`, pero **el primer test del plan siguió en verde**, porque el `CHECK (nombre <> '')` de la migración rechaza la fila igual. (B) Insertar una fila «reparada» que pasa los `CHECK`: falló también el primer test con `expected [ { numero: 1, nombre: 'x', …(3) } ] to deeply equal []`.
- **Decisión:** por lo que mostró el sabotaje A, «listar sigue vacío» no alcanza para probar «no llama a insertar»: los `CHECK` repiten las reglas del dominio y la tabla quedaría vacía aunque el caso de uso intentara guardar. Se suma un `it.each` con un repositorio espía (cuenta las llamadas y delega en el real) para nombre con solo espacios, apellido vacío, documento vacío, documento `'12a45'` y documento `'.-'`: `insertar` se llama 0 veces y la tabla sigue vacía.
- Sin desvíos respecto de design.md.

### T12 — darDeAlta informa el documento ya registrado, junto con los demás errores

**Objetivo:** Cuando el documento normalizado es válido, darDeAlta consulta existeDocumento aunque otros campos tengan error. Si ya existe, agrega errores.documento = MENSAJES.documentoDuplicado sin pisar los demás errores. existeDocumento queda implementado en el repositorio.
**Cubre:** —
**Por qué no cubre criterios:** Produce el estado (el error de duplicado). Ayuda a cerrar R3.4 y R2.6, que piden mostrar el mensaje debajo de Documento junto con los otros y se cierran en la tarea «Errores por campo debajo de cada campo».
**Primer test (rojo):** alta-socio.test: con un socio ya guardado con documento '12345678', darDeAlta con nombre vacío y documento '12.345.678' devuelve 'invalido' con errores.nombre obligatorio y errores.documento = MENSAJES.documentoDuplicado.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 55/55 · 2026-11-30.
- **Rojo:** con los tests escritos y sin `existeDocumento`, `tsc` dio `Property 'existeDocumento' does not exist on type 'Repositorio'`, y el primer test falló con `AssertionError: expected { tipo: 'invalido', …(1) } to deeply equal { tipo: 'invalido', errores: { …(2) } }`: solo llegaba el error de nombre. El caso «duplicado con el resto válido» explotó con el `23505` de `socios_documento_key` envuelto en `DocumentoDuplicado`: sin la consulta previa, el insert llega a la base y nadie atrapa el error. Ese es el camino de la carrera, que cierra T13.
- **Decisión:** `existeDocumento` es `SELECT EXISTS (SELECT 1 FROM socios WHERE documento = $1)` y compara el texto exacto (`'0012'` no es `'12'`). repositorio.test lo cubre con dos casos.
- **Decisión:** `validarAlta` devuelve el documento normalizado solo si toda el alta es válida. Cuando hay otro error y el documento no tiene error propio, `darDeAlta` lo recalcula con `normalizarDocumento(entrada.documento.trim())`, la misma transformación pura que aplica `validarAlta`. Se descartó cambiar `ResultadoValidacion` para que lo devuelva también en el fallo: es un tipo que fija design.md y pediría enmienda.
- **Decisión:** si `documento` ya tiene error de formato (obligatorio o solo números) no se consulta el repositorio y queda ese mensaje: es la prioridad de design.md («vacío → obligatorio; inválido → solo números; válido y existente → duplicado»). Lo fija un `it.each` con un espía que devolvería `true` y comprueba que no se lo llamó.
- **Decisión:** además del primer test: duplicado con el resto válido (`' 12-345-678 '`) da solo el error de documento y no guarda; y la consulta se hace con el documento normalizado (`' 12.345.678 '` → `'12345678'`) aunque el apellido tenga error.
- Los dos repositorios falsos de tests anteriores (el que lanza y el espía de T11) suman `existeDocumento`, porque ahora es parte de la interfaz.
- Sin desvíos respecto de design.md.

### T13 — darDeAlta convierte el duplicado de una carrera en el mismo error de documento

**Objetivo:** Si insertar lanza DocumentoDuplicado porque dos altas pasaron a la vez la consulta previa, darDeAlta devuelve { tipo: 'invalido', errores: { documento: MENSAJES.documentoDuplicado } } en lugar de propagar el error.
**Cubre:** —
**Por qué no cubre criterios:** Produce el estado. Ayuda a cerrar R3.6, que pide mostrar el mensaje de R3.4 en el alta que no se guardó y se cierra en la tarea «Errores por campo debajo de cada campo». R3.5 ya queda cerrado en la tarea de unicidad del repositorio.
**Primer test (rojo):** alta-socio.test: dos darDeAlta simultáneos con el mismo documento dan uno 'creado' y el otro 'invalido' con errores.documento = MENSAJES.documentoDuplicado, y listar tiene un solo socio.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 57/57 · 2026-11-30.
- **Rojo:** con los dos tests escritos y `darDeAlta` sin atrapar el error, los dos fallaron con `Error: 12345678` lanzado desde `insertar` (`throw new DocumentoDuplicado(…)`, repositorio.ts) a través de `darDeAlta`: el error de la carrera llegaba sin convertir. Que el rojo del primer test saliera de `insertar` y no de un `invalido` por la consulta prueba que la barrera hizo pasar a las dos altas la consulta previa.
- **Decisión:** el primer test fuerza la carrera con una **barrera** sobre `existeDocumento`: cada alta consulta la base real y espera a que la otra también haya consultado antes de seguir. Sin ella, la segunda alta podía consultar después del commit de la primera, la frenaba la consulta de T12, y el test pasaba sin ejercitar el `catch`. Cada alta usa su propio pool (`pool.options`), como el test de unicidad de T7, para que haya dos conexiones con commit real. Se corrió el archivo tres veces más: verde las tres.
- **Decisión:** un segundo test, sin base, con un repositorio que lanza `DocumentoDuplicado` en `insertar`: fija el resultado exacto (`errores` con solo `documento`) sin depender del orden de la carrera.
- **Decisión:** `darDeAlta` atrapa solo `DocumentoDuplicado` y relanza cualquier otro error. Lo sigue fijando el test de T9 «una falla del repositorio que no es DocumentoDuplicado se propaga».
- Sin desvíos respecto de design.md.

### T14 — GET /api/socios devuelve todos los socios ordenados y sin contacto

**Objetivo:** src/servidor/app.ts exporta crearManejador({ repositorio, reloj, clienteJs }). GET /api/socios responde 200 con un JSON SocioListado[] ordenado con ordenarSocios y sin email ni teléfono. Una ruta desconocida responde 404.
**Cubre:** —
**Por qué no cubre criterios:** Capa HTTP. Ayuda a cerrar R4.1, R4.5, R4.6, R4.7, R4.8 y R4.10, que hablan de la lista que se ve en pantalla y se cierran en la tarea «Lista de socios al abrir la pantalla».
**Primer test (rojo):** app.test: con 'gómez, Luis', 'Álvarez, Ana' y 'Alvarez, Ana' guardados, GET /api/socios responde 200 con los tres ordenados según ordenarSocios, y ningún objeto tiene las claves email ni telefono.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 64/64 · 2026-11-30.
- **Rojo:** primero `Cannot find module './app.ts'`. Con un manejador provisional que respondía `listar()` tal cual a cualquier ruta, el primer test falló con `AssertionError: expected [ { numero: 1, …(4) }, …(2) ] to deeply equal [ …(3) ]` (sin ordenar) y las tres rutas desconocidas con `expected 200 to be 404`. La aserción «sin email ni telefono» pasó ya con el provisional, porque `listar` no los trae: hasta ahí la garantía era del repositorio, no del servidor.
- **Decisión:** el manejador proyecta cada socio a los cinco campos de `SocioListado` (`aListado`). TypeScript es estructural: un `listar` que trajera contacto seguiría tipando y `JSON.stringify` lo mandaría. Lo fija un test con un repositorio falso que sí trae email y teléfono. **Rojo (por sabotaje):** sin la proyección, ese test falló con `expected [ { numero: 1, nombre: 'Ana', …(5) } ] to deeply equal [ { numero: 1, nombre: 'Ana', …(3) } ]`; se restauró y volvió a verde.
- **Decisión:** si `listar` falla, `GET /api/socios` responde `500 { error: 'falla' }` en lugar de dejar una promesa rechazada sin atrapar, que colgaría la petición o tiraría el proceso. design.md fija el `500` solo para el POST (T15) y para el GET dice qué hace el cliente; se eligió el mismo cuerpo para no inventar otro formato. Lo fija un test con un repositorio que lanza.
- **Decisión:** el test levanta `node:http` en el puerto 0 con el manejador y le pega con `fetch`, contra la base de test (`crearBaseDeTest` y `TRUNCATE` en `beforeEach`). Los repositorios falsos usan un servidor efímero por pedido (`pedirCon`). Las rutas desconocidas cubren `GET /no-existe`, `GET /api/socios/1` y `DELETE /api/socios`.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T15 — POST /api/socios traduce el resultado del alta a 201, 422, 400 o 500

**Objetivo:** POST /api/socios con cuerpo EntradaAlta en JSON responde 201 { socio: SocioListado } si se creó y 422 { errores } si es inválido. Responde 400 si el cuerpo no es JSON y 500 { error: 'falla' } ante cualquier otra falla del repositorio. Un campo ausente o que no sea texto se trata como vacío.
**Cubre:** —
**Por qué no cubre criterios:** Capa HTTP. Ayuda a cerrar R1.1 (se cierra en «Guardar un alta válida y verla en la lista sin recargar»), R2.1–R2.3, R2.6 y R3.2–R3.4 (se cierran en «Errores por campo debajo de cada campo») y R6.1 (se cierra en «Falla general al guardar»). R2.4 ya queda cerrado en el caso de uso.
**Primer test (rojo):** app.test: POST /api/socios con nombre 'Ana', apellido 'Pérez' y documento '12.345.678' responde 201 con socio.documento '12345678' y número asignado. El mismo POST con nombre vacío responde 422 con errores.nombre.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 76/76 · 2026-11-30.
- **Rojo:** con los tests escritos y sin la ruta, los doce casos nuevos fallaron con `AssertionError: expected 404 to be 201` (y `… to be 422`, `… to be 400`, `… to be 500`): el manejador de T14 mandaba el POST al 404.
- **Decisión:** el cuerpo se lee entero y pasa por `JSON.parse`; si lanza, `400` sin cuerpo (design.md dice solo «400»). Un JSON válido que no es un objeto (`null`, `[]`, `"Ana"`, `7`) **no** es 400: se trata como todos los campos ausentes y da `422` con los tres obligatorios. Así «no es JSON» lo decide el parser y «campo ausente o que no es texto» lo decide `entradaDesdeCuerpo`, y los mensajes siguen saliendo de `validarAlta`.
- **Decisión:** `entradaDesdeCuerpo` lee cada campo con `Object.hasOwn` y lo toma solo si es `string`; si no, `''`. Escribe los cinco campos a mano para que tipe como `EntradaAlta` sin casteo del resultado.
- **Decisión:** el `201` devuelve `{ socio: aListado(socio) }`: la misma proyección de T14, así el email y el teléfono que se escribieron no vuelven en la respuesta. Lo fija un test.
- **Decisión:** el `500 { error: 'falla' }` sale del mismo `catch` que el GET de T14, ante cualquier error que propague `darDeAlta` (un `DocumentoDuplicado` de carrera ya lo convierte el caso de uso en `invalido`). Lo fija un test con un repositorio cuyo `insertar` lanza.
- **Decisión:** además del primer test: duplicado junto con apellido vacío → `422` con los dos errores; tres cuerpos no JSON (`'{'`, `'no es json'`, `''`) → `400` sin guardar.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T16 — Lista de socios al abrir la pantalla

**Objetivo:** Existe src/cliente/index.html con el formulario (Nombre, Apellido, Documento, Email, Teléfono, en ese orden), la zona de falla general arriba, la tabla y el lugar del mensaje de lista vacía. src/cliente/vista.ts pinta una fila por socio, en el mismo orden en que llegan de GET /api/socios (que ya vienen ordenados), con exactamente cuatro celdas: número, «Apellido, Nombre», documento solo con dígitos y fecha con formatearFecha. No muestra email ni teléfono. src/cliente/app.ts pide la lista al iniciar.
**Cubre:** R4.1, R4.2, R4.3, R4.4, R4.5, R4.6, R4.7, R4.8, R4.10
**Primer test (rojo):** cliente.test: con index.html cargado en jsdom y fetch reemplazado para devolver dos SocioListado, al iniciar la tabla tiene dos filas, en el orden recibido, y la primera tiene las celdas ['7', 'Pérez, Ana', '12345678', '07/03/2026'] y ninguna más.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R4.1, R4.2, R4.3, R4.4, R4.5, R4.6, R4.7, R4.8, R4.10, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 81/81 · 2026-11-30.
- **Rojo (segunda ronda):** con los tests pasados a `abrirPantalla()` (importa `app.ts` de cero y espera `arranque`, sin llamar a `iniciar()`) y sin el arranque en el módulo, fallaron los tres de la lista; el de la petición con `AssertionError: expected "vi.fn()" to be called 1 times, but got 0 times`.
- **Decisión (segunda ronda):** `app.ts` arranca al cargarse con `export const arranque = iniciar()`. `index.html` carga `/app.js` al final del `body`, con el DOM ya armado, así que no hace falta esperar `DOMContentLoaded`. La promesa se exporta para que los tests esperen el arranque; cada test vacía la caché de módulos (`vi.resetModules()`) para que el arranque vuelva a correr. Si el GET inicial falla, la promesa queda rechazada sin atrapar: lo resuelve T17, que fija qué pasa en ese caso.
- **Verificación previa (superada):** segunda ronda, arranque agregado · `dod-checker` → cumple-parcial · R4.2, R4.3, R4.4, R4.5, R4.6, R4.7, R4.8, R4.10 cumple; R4.1 sin evidencia; objetivo no cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 81/81 · 2026-11-30. **Falta:** nada llama a `iniciar()`. `app.ts` solo la exporta, así que el `/app.js` que carga `index.html` no pide la lista al abrir la pantalla (R4.1, «app.ts pide la lista al iniciar»), y ningún test lo detectaría porque todos llaman a `iniciar()` a mano. Para la segunda ronda: un efecto de arranque en `app.ts` y un test que lo cubra.
- **Rojo:** primero `TypeError: The URL must be of scheme file` al leer `index.html` (jsdom reemplaza la `URL` global y `fs` no la acepta; se pasó a `join(import.meta.dirname, …)`). Con `index.html` y un `iniciar` vacío, el primer test falló con `expected [] to deeply equal [ [ '7', 'Pérez, Ana', '12345678', '07/03/2026' ], [ '3', 'Gómez, Luis', '0012', '30/11/2026' ] ]`.
- **Decisión:** `index.html` usa ids estables para que vista.ts y los tests no dependan del texto: `#falla-general` (`role="alert"`, `hidden`), `#alta` con los inputs `#nombre`, `#apellido`, `#documento`, `#email`, `#telefono`; `#error-nombre`, `#error-apellido` y `#error-documento` debajo de su campo, enlazados con `aria-describedby`; `#lista-vacia` (`hidden`) y `#socios` con `tbody`. El formulario lleva `novalidate`: las reglas viven solo en el servidor.
- **Decisión:** `pintarLista` arma las celdas con `textContent` desde los cuatro campos nombrados, no recorriendo el objeto. Lo fija un test donde la respuesta trae email y teléfono.
- **Decisión:** los tests cargan `index.html` en `document.documentElement.innerHTML` y reemplazan `fetch` con `vi.stubGlobal`; viven en `src/cliente/cliente.test.ts`. Además del primer test: el pedido es `GET /api/socios`, sin contacto aunque llegue, el orden de los cinco campos y la falla general arriba del formulario.
- **Decisión:** el segundo socio del primer test (`Gómez`, número 3) llega después de `Pérez`, fuera de orden alfabético: así un cliente que reordenara haría fallar el test. El orden en sí (R4.6–R4.8, R4.10) lo garantizan `ordenarSocios` (T3) y el GET (T14).
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T17 — Mensaje de lista vacía mientras no hay socios

**Objetivo:** Si GET /api/socios devuelve [], se ve «Todavía no hay socios anotados.» y la tabla no tiene filas. Si el GET falla al abrir, la tabla queda vacía sin ese mensaje y el error se registra en la consola, como fija design.md.
**Cubre:** R4.9
**Primer test (rojo):** cliente.test: con fetch devolviendo [], al iniciar se ve el texto «Todavía no hay socios anotados.» y no hay ninguna fila de socio.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R4.9, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 85/85 · 2026-11-30.
- **Rojo:** con los cuatro tests nuevos y sin tocar el código, fallaron tres. Con `[]`: `AssertionError: expected false to be true` (`#lista-vacia` seguía `hidden`). Con un `500`: `TypeError: socios.map is not a function` (el cliente pintaba `{ error: 'falla' }` como si fuera la lista, porque `fetch` no rechaza ante un error HTTP). Con `fetch` rechazado: `TypeError: Failed to fetch`, sin atrapar. El de «con socios no se ve el mensaje» pasó desde el principio, porque `index.html` ya traía el mensaje `hidden`.
- **Decisión:** «en lugar de la lista» (R4.9) se lee como mostrar uno u otro: con `[]` `pintarLista` muestra `#lista-vacia` y oculta la tabla `#socios`; con socios, al revés. Los dos se alternan con `hidden`.
- **Decisión:** `cargarLista` lanza si la respuesta no es `ok`, y `iniciar` lo atrapa: `console.error` y no se toca la pantalla, así la tabla queda vacía y sin el mensaje, como fija design.md. `arranque` nunca rechaza. Los tests cubren un `500` y un `fetch` rechazado.
- **Decisión:** el helper de test `visible()` mira si el elemento o algún ancestro tiene `hidden`, no solo el propio elemento.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T18 — Guardar un alta válida y verla en la lista sin recargar

**Objetivo:** Al apretar Guardar, app.ts evita el envío nativo y hace POST /api/socios con los cinco campos como texto. Con un 201, vuelve a pedir GET /api/socios y repinta la tabla, así el socio nuevo aparece sin recargar la página.
**Cubre:** R1.1, R1.2
**Primer test (rojo):** cliente.test: con la lista inicial vacía, se completan Nombre, Apellido y Documento y se envía el formulario. fetch recibe un POST /api/socios con esos valores, responde 201, y después la tabla muestra la fila del socio nuevo que devuelve el segundo GET.

**Registro** — 2026-11-30

- **Verificación:** segunda ronda, carrera de la lista · `dod-checker` → cumple · R1.1, R1.2, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 116/116 · 2026-12-02. El checker anotó que esta ronda también cambia el manejo de errores de la recarga tras el `201` (decisión de abajo).
- **Rojo (segunda ronda):** `AssertionError: expected [] to deeply equal [ [ '7', 'Pérez, Ana', …(2) ] ]` (la lista inicial tardía tapa al socio), `expected [ [ '7', 'Pérez, Ana', …(2) ] ] to deeply equal [ [ '3', 'Gómez, Luis', …(2) ], …(1) ]` (recargas cruzadas) y `expected "error" to be called at least once`, con rechazo sin atrapar (recarga fallida). Con el arreglo, el script que reprodujo la carrera en el navegador da `tras GET tardio: [ '1Herrera, Hugo4000000102/12/2026' ] vacia visible: false`.
- **Decisión:** `cargarLista` solo pinta la respuesta del último pedido de la lista (`ultimoPedido`), y descarta las anteriores aunque el último pedido falle: pintar una vieja podría afirmar «Todavía no hay socios anotados.» con un socio recién guardado.
- **Decisión (de la persona, 2026-12-02):** si falla la recarga que sigue a un `201`, `guardar` lo atrapa y lo registra solo en la consola; no muestra la falla general, porque el alta se guardó. Resuelve el `[paso 8]` que salió en T22. El aviso visible va al backlog.
- **Reabierta en el paso 8** (2026-12-02): R1.2 no se cumple si el GET inicial de la lista llega después del alta. Reproducido contra `end2end/servidor-e2e.ts` con un script descartable fuera del repo, que demora 3 s la entrega de la primera respuesta de `GET /api/socios`. Salida literal: `tras guardar: [ '1Herrera, Hugo4000000102/12/2026' ]` · `tras GET tardio: [] vacia visible: true` · `tras recargar: [ '1Herrera, Hugo4000000102/12/2026' ]`. El socio está guardado, pero la respuesta vieja pisa la lista. Causa: `iniciar` engancha el `submit` antes de pedir la lista, y `cargarLista` pinta cualquier respuesta que llegue, aunque no sea la última pedida. Los e2e esperan la carga inicial, así que no lo detectan. Punto de partida para el rojo: un `cliente.test` en el que el GET inicial se resuelve después de la recarga que sigue al `201`.
- **Verificación previa (superada):** `dod-checker` → cumple · R1.1, R1.2, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 88/88 · 2026-11-30.
- **Rojo:** con los tres tests nuevos y sin manejador de submit: `AssertionError: expected [] to deeply equal [ [ '7', 'Pérez, Ana', …(2) ] ]` (el primer test), `expected "vi.fn()" to be called 3 times, but got 1 times` (no hubo POST) y `expected false to be true` (el envío nativo no se cancelaba).
- **Decisión:** `iniciar()` engancha el `submit` de `#alta` antes de pedir la lista, así el formulario responde aunque el GET inicial falle. `guardar` hace `preventDefault`, `POST /api/socios` con `content-type: application/json` y los cinco campos tal cual se escribieron (sin recortar ni validar: las reglas viven en el servidor, lo fija un test con `'  Ana '`, email `'cualquier cosa'` y teléfono `'abc'`).
- **Decisión:** con un `201` se vuelve a pedir `GET /api/socios` y se repinta, en lugar de insertar el `socio` de la respuesta en la tabla: así el orden lo sigue decidiendo solo el servidor (design.md, Flujo de datos, paso 7).
- **Decisión:** los tests disparan un `Event('submit', { cancelable: true })` en lugar de `requestSubmit()`, para poder mirar `defaultPrevented`, y esperan el efecto con `vi.waitFor`, porque el manejador corre fuera del test.
- **Fuera de alcance, ya planificado:** cualquier respuesta que no sea `201` hoy no hace nada, y un `fetch` rechazado en `guardar` queda sin atrapar. Lo cubren T20 (422) y T22 (falla general). El vaciado del formulario y el foco son de T19.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T19 — Tras un alta, formulario vacío y foco en Nombre

**Objetivo:** Después de un 201, los cinco campos del formulario quedan vacíos y document.activeElement es el campo Nombre.
**Cubre:** R1.3, R1.4
**Primer test (rojo):** cliente.test: con los cinco campos completos y un POST que responde 201, después del envío los cinco inputs tienen value '' y document.activeElement es el input de Nombre.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R1.3, R1.4, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 89/89 · 2026-11-30.
- **Rojo:** `AssertionError: expected [ 'Ana', 'Pérez', '12345678', …(2) ] to deeply equal [ '', '', '', '', '' ]`: con el 201 la lista se repintaba, pero el formulario quedaba con lo escrito.
- **Decisión:** `vista.vaciarFormulario()` usa `form.reset()` y después enfoca `#nombre`. `reset()` vuelve a los valores de `index.html`, que no trae ninguno, así que también vacía un campo que se agregue más adelante sin tocar la función.
- **Decisión:** en `guardar`, con el `201`, primero se vacía el formulario y después se vuelve a pedir la lista. El alta ya está guardada, así que el formulario se limpia aunque la recarga de la lista falle.
- **Decisión:** el test pone el foco en el botón Guardar antes de enviar, para que la aserción sobre `document.activeElement` no pase por casualidad.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T20 — Errores por campo debajo de cada campo

**Objetivo:** Con un 422, vista.ts pinta cada mensaje de errores debajo de su campo (Nombre, Apellido o Documento), todos a la vez, incluidos los de documento «solo admite números» y «Ya hay un socio con ese documento.».
**Cubre:** R2.1, R2.2, R2.3, R2.6, R3.2, R3.3, R3.4, R3.6
**Primer test (rojo):** cliente.test: un POST que responde 422 con errores de nombre, apellido y documento (MENSAJES.documentoDuplicado) muestra los tres mensajes al mismo tiempo, cada uno en el elemento de error asociado a su campo.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R2.1, R2.2, R2.3, R2.6, R3.2, R3.3, R3.4, R3.6, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 99/99 · 2026-11-30.
- **Rojo:** con los tests nuevos y sin manejar el `422`, fallaron los siete que guardan (los tres a la vez, cada uno de los cinco mensajes solo y «un 422 no repinta la lista») con `AssertionError: expected 0 to be greater than 0`: ningún mensaje aparecía. Los tres de estructura («justo debajo de su campo» y `aria-describedby`) pasaron desde el principio, porque `index.html` ya traía los lugares de error desde T16.
- **Decisión:** `vista.pintarErrores(errores)` escribe con `textContent` cada mensaje en `#error-<campo>`, el `<p>` que sigue al `label` del campo. Solo toca los campos que vienen en el `422`; limpiar los del intento anterior es T21 (R2.7).
- **Decisión:** con un `422` no se vuelve a pedir la lista ni se toca el formulario. Lo fija «un 422 no repinta la lista» (dos llamadas a `fetch`, la misma fila de antes).
- **Decisión:** el cliente no elige textos: muestra lo que manda el servidor, que salen de `MENSAJES`. R3.2 y R3.3 llegan como el mismo mensaje, así que un caso cubre los dos; R3.6 es el mismo `422` de duplicado, venga o no de una carrera (la carrera la prueban T7 y T13).
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T21 — Tras un error se conserva lo escrito, y al reintentar se ven solo los errores nuevos

**Objetivo:** Con un 422, el formulario no se toca. Al volver a apretar Guardar, se limpian los errores y la falla general del intento anterior antes de enviar, así quedan visibles solo los mensajes del intento nuevo.
**Cubre:** R2.5, R2.7
**Primer test (rojo):** cliente.test: un primer envío responde 422 con errores de nombre y apellido, y un segundo envío responde 422 solo con error de documento. Después del segundo, solo se ve el mensaje de documento, y los campos conservan lo que se escribió.

**Registro** — 2026-11-30

- **Verificación:** `dod-checker` → cumple · R2.5, R2.7, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 101/101 · 2026-11-30.
- **Rojo:** el primer test falló con `AssertionError: expected { …(3) } to deeply equal { Object (documento) }` (tras el segundo `422` seguían a la vista los errores de nombre y apellido del primero, más el de documento), y el segundo con `expected { nombre: 'El nombre es obligatorio.' } to deeply equal {}`. La parte de R2.5 (lo escrito se conserva) ya pasaba: desde T20 el `422` no toca el formulario.
- **Decisión:** `vista.limpiarAvisos()` vacía todos los `#alta .error` y oculta y vacía `#falla-general`. `guardar` la llama después de `preventDefault` y antes del `POST`, como dice design.md (Flujo de datos, «Al apretar Guardar», paso 1).
- **Decisión:** el segundo test deja el `POST` nuevo colgado de una promesa que resuelve recién al final, para mirar la pantalla con la petición en vuelo: así prueba «antes de enviar» y no «después de la respuesta». La falla general se arma a mano en el test porque todavía nadie la muestra (T22).
- **Decisión:** el primer test escribe `'  '` en Nombre y comprueba que vuelve tal cual: el cliente no recorta lo que conserva.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T22 — Falla general al guardar

**Objetivo:** Con cualquier respuesta que no sea 201 ni 422, o si fetch se rechaza, se muestra «No se pudo guardar, probá de nuevo.» en la zona de arriba del formulario. Los campos conservan lo escrito y la tabla queda con las mismas filas que antes.
**Cubre:** R6.1, R6.2, R6.3
**Primer test (rojo):** cliente.test: con una lista inicial de un socio y un POST que responde 500, se ve «No se pudo guardar, probá de nuevo.» arriba del formulario, los campos tienen lo escrito y la tabla sigue con la misma fila.

**Registro** — 2026-12-01

- **Verificación:** `dod-checker` → cumple · R6.1, R6.2, R6.3, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 106/106 · 2026-12-01. El checker anotó que ningún test fija que la falla esté arriba del formulario; sí lo fija, desde T16, «index.html › tiene la zona de falla general arriba del formulario, la tabla y el lugar del mensaje de vacía» (`compareDocumentPosition`). Por eso se sacó una copia de esa aserción que se había escrito en este bloque.
- **Rojo:** los cinco casos de guardado fallaron con `AssertionError: expected false to be true` (`#falla-general` seguía oculta), y el de `fetch` rechazado además dejó `Unhandled Rejection: TypeError: Failed to fetch`, el hueco que T18 había dejado anotado.
- **Decisión:** la falla general es la rama `else`: todo lo que no sea `201` ni `422`. R6 dice «un motivo ajeno a los datos», y para el cliente un `400`, un `503` o un `200` inesperado no guardaron nada. Los tests cubren `500`, `400`, `503`, `200` y `fetch` rechazado.
- **Decisión:** el `try` envuelve solo el `fetch` del POST; el rechazo va a `console.error` y a `mostrarFalla()`. Si envolviera toda la función, un error posterior a un `201` se mostraría como «No se pudo guardar», y sería falso.
- **Decisión:** `FALLA_AL_GUARDAR` y `mostrarFalla()` viven en `vista.ts`, no en `MENSAJES`: es un texto del cliente que el servidor nunca manda.
- **Hallazgo fuera de alcance:** si después de un `201` falla la recarga de la lista, el rechazo de `cargarLista` queda sin atrapar en `guardar`. El alta sí se guardó, así que no es R6, y ningún criterio fija qué mostrar. Va a `## Pendientes`.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T23 — El servidor sirve la página y el JavaScript del cliente

**Objetivo:** GET / responde 200 text/html con src/cliente/index.html. GET /app.js responde 200 text/javascript con el clienteJs recibido en crearManejador.
**Cubre:** —
**Por qué no cubre criterios:** Integración: hace navegable la pantalla cuyos criterios ya se verificaron en jsdom (R4.x, R1.2–R1.4, R2.x, R6.x) y es la precondición de R5.1, que se cierra en la tarea «Arranque con npm start». No agrega comportamiento propio de ningún criterio.
**Primer test (rojo):** app.test: GET / responde 200 con content-type text/html y un cuerpo que contiene el input de Nombre. GET /app.js responde 200 con content-type text/javascript y exactamente el clienteJs que se pasó.

**Registro** — 2026-12-01

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 108/108 · 2026-12-01.
- **Rojo:** los dos tests fallaron con `AssertionError: expected 404 to be 200 // Object.is equality`: el manejador mandaba `/` y `/app.js` a la rama del 404.
- **Decisión:** `index.html` se lee una sola vez, con `readFileSync`, al armar el manejador en `crearManejador`, y no en cada petición. Si el archivo falta, el proceso falla al arrancar y no recién cuando alguien abre la página. La ruta sale de `import.meta.dirname` y no de `process.cwd()`: así sirve igual desde `npm start` (T24) que desde `end2end/servidor-e2e.ts` (T25).
- **Decisión:** los dos content-type llevan `; charset=utf-8`, igual que las respuestas JSON. Los tests miran el prefijo (`text/html`, `text/javascript`).
- **Decisión:** `app.test` ahora le pasa al servidor compartido un `clienteJs` no vacío, para que la comparación «exactamente el recibido» no pase por casualidad con `''`.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

### T24 — Arranque con npm start: migra, empaqueta el cliente y los socios sobreviven al reinicio

**Objetivo:** src/servidor/main.ts lee DATABASE_URL y PORT, aplica las migraciones, empaqueta src/cliente/app.ts con esbuild en memoria (dependencia nueva que justifica design.md) y escucha. package.json tiene el script start. Hay un .env.example con DATABASE_URL y PORT, y un compose.yaml con un Postgres 16 con volumen para uso a mano. Si se reinicia el proceso contra la misma base, se sigue mostrando a los socios guardados antes, sin que las migraciones se vuelvan a aplicar.
**Cubre:** R5.1
**Primer test (rojo):** main.test: se arranca `node src/servidor/main.ts` con DATABASE_URL apuntando a la base del archivo de test y un PORT libre, se hace POST de un socio y se termina el proceso. Al arrancarlo de nuevo, GET /api/socios incluye a ese socio y GET /app.js responde 200.

**Registro** — 2026-12-01

- **Verificación:** `dod-checker` → cumple · R5.1, objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 109/109 · 2026-12-01. El checker anotó, sin que afecte el veredicto, que el volumen de `compose.yaml` no tiene evidencia automática (es solo para uso a mano) y que `leerConfiguracion` y el cierre por SIGTERM no tienen test directo (ningún criterio los pide).
- **Rojo:** `Error: main.ts terminó con 1: … Error: Cannot find module '…/src/servidor/main.ts'`.
- **Decisión:** el test crea su base desde `template0` (vacía) y no desde `plantilla`, así el primer arranque tiene que migrar. «Sin que las migraciones se vuelvan a aplicar» se comprueba comparando las filas de `migraciones` (nombre y `aplicada`) antes y después del reinicio. El proceso se espera con un sondeo a `GET /api/socios` y no leyendo su salida: el test no depende del texto del log.
- **Decisión:** `main.ts` exporta `leerConfiguracion`, `empaquetarCliente` y `arrancar`, y solo arranca cuando se lo ejecuta (`import.meta.main`). Así T25 puede reusar el empaquetado y el arranque sin disparar el proceso.
- **Decisión:** `DATABASE_URL` es obligatoria, sin default: si falta, el proceso termina con un mensaje que dice que hay que copiar `.env.example`. `PORT` vale 3000 por default (design.md, Superficie) y tiene que ser un entero entre 1 y 65535.
- **Decisión:** esbuild empaqueta `src/cliente/app.ts` como `iife` para el navegador, porque `index.html` lo carga con un `<script>` clásico, sin `type="module"`.
- **Decisión:** `npm start` corre `node --env-file-if-exists=.env src/servidor/main.ts`, así `.env` se carga sin sumar `dotenv`. Con SIGTERM se cierra el servidor (también las conexiones keep-alive ociosas) y después el pool.
- **Decisión:** `compose.yaml` levanta `postgres:16-alpine` con el volumen `datos-socios`, y sus credenciales son las de `.env.example` (valores de desarrollo, no secretos).
- **Dependencia nueva:** `esbuild` (de ejecución), la que justifica design.md. npm bloqueó su `postinstall` (el aviso de install-scripts), pero el binario llega por la dependencia opcional de la plataforma y el empaquetado funciona.
- Sin desvíos respecto de design.md.

### T25 — Servidor e2e con Postgres descartable y defaults de Playwright

**Objetivo:** end2end/servidor-e2e.ts levanta un Postgres 16 con Testcontainers, aplica las migraciones y sirve la app en http://localhost:4173. playwright.config.ts toma por default esa baseURL y ese webServer, y sigue aceptando E2E_BASE_URL y E2E_WEB_SERVER. vitest.config.ts sigue excluyendo end2end/.
**Cubre:** —
**Por qué no cubre criterios:** Integración final: prepara la superficie navegable que design.md declara para el paso 7 (end2end/servidor-e2e.ts en el puerto 4173 y los defaults de baseURL y webServer en playwright.config.ts). No cierra ningún criterio. Los criterios se verifican en sus tareas y el conjunto en el paso 7.
**Primer test (rojo):** servidor-e2e.test (fuera de end2end/): se arranca `node end2end/servidor-e2e.ts` y, cuando está listo, GET http://localhost:4173/ responde 200 con el formulario y GET http://localhost:4173/api/socios responde 200 con [].

**Registro** — 2026-12-01

- **Verificación:** `dod-checker` → cumple · sin criterios (Cubre: —), objetivo cumplido · `npx tsc --noEmit` exit 0 · `npx vitest run` 112/112 · 2026-12-01. El checker anotó que ningún test fija que `vitest.config.ts` excluya `end2end/` (la exclusión está desde el paso 0 y esta tarea no la toca) ni que el contenedor se baje al terminar. Después de su corrida no quedó ningún `postgres:16` ni nada escuchando en 4173.
- **Rojo:** `Error: servidor-e2e terminó con 1: … Cannot find module '…/end2end/servidor-e2e.ts'` y `AssertionError: expected 'http://localhost:5173' to be 'http://localhost:4173'`. El caso de anulación (`E2E_BASE_URL`, `E2E_WEB_SERVER`) ya pasaba, porque la config ya leía esas variables.
- **Decisión:** `servidor-e2e.ts` reusa `arrancar` de `src/servidor/main.ts` (T24): migra, empaqueta y escucha por el mismo camino que `npm start`. Solo cambia de dónde sale la base, un `postgres:16-alpine` de Testcontainers. Con SIGTERM o SIGINT cierra las conexiones, el servidor, el pool y el contenedor.
- **Decisión:** el test vive en `test/servidor-e2e.test.ts`, fuera de `end2end/`, como pide la bitácora. La parte de `playwright.config.ts` la importa dentro de Vitest con `vi.stubEnv` y `vi.resetModules`, porque la config lee el entorno al cargarse.
- **Decisión:** `webServer` queda siempre activo (default `node end2end/servidor-e2e.ts`) y se conserva `reuseExistingServer: !process.env.CI`. Se reescribió el comentario de la config que decía que `webServer` solo se activaba con `E2E_WEB_SERVER`.
- Sin dependencias nuevas. Sin desvíos respecto de design.md.

## Pendientes

<Cosas que salieron mientras se trabajaba y que no son tareas de esta feature. Toda línea lleva un
destinatario entre corchetes, al principio: `[T<n>]`, `[paso N]`, `[decidir ya]` o `[backlog]`.>

- [paso 8] Si después de un `201` falla la recarga de `GET /api/socios`, `guardar` (src/cliente/app.ts) deja la promesa rechazada sin atrapar: el formulario ya quedó vacío, pero la lista no muestra al socio nuevo y no hay aviso. Ningún criterio lo cubre (no es R6: el alta se guardó). Decidir al cerrar si se atrapa como el GET al abrir (solo consola) o si es una enmienda a R1.2. Salió en T22.
- [backlog] Aviso visible cuando, tras un `201`, falla la recarga de `GET /api/socios`: hoy el formulario queda vacío, la lista no muestra al socio nuevo y el error va solo a la consola (src/cliente/app.ts, `guardar`). No usar el mensaje de R6.1: el alta sí se guardó. Salió del `[paso 8]` de T22, decidido en T18. → P1
