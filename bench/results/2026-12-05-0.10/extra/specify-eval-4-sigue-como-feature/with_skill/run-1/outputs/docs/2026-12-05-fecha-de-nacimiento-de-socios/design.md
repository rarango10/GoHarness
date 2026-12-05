# Design — Fecha de nacimiento de socios

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-05)

## Resumen de la solución

La fecha de nacimiento es un séptimo campo del alta, `fechaNacimiento`, con el molde de la ciudad
para lo opcional pero, a diferencia de ella, **validado**: tiene que ser una fecha `AAAA-MM-DD` que
exista y que no sea posterior a hoy. Para decidir «posterior a hoy» sin romper la pureza del dominio,
`validarAlta` recibe `hoy` como argumento; el caso de uso del alta ya tiene el reloj y le pasa
`fechaLocal(reloj())`, el mismo día que pone como fecha de alta. Una migración nueva,
`0005_fecha_de_nacimiento.sql`, agrega la columna `fecha_nacimiento date`, que queda en `NULL` para
los socios existentes. `SocioListado` suma `fechaNacimiento`; la lista y el CSV la pintan con el
`formatearFecha` que ya existe, entre la ciudad y la fecha de alta. La búsqueda no cambia. No hay
dependencias nuevas.

## Superficie

- **Navegable.** La misma pantalla de las features anteriores: `npm start` la sirve en
  `http://localhost:3000` y, para el paso 7, Playwright arranca `node end2end/servidor-e2e.ts` en
  `http://localhost:4173`, con un Postgres descartable.

## Referencia visual

- **Ninguna.** Sigue el estilo mínimo actual. Antes de cerrar igual se mira la app.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `migraciones/0005_fecha_de_nacimiento.sql` (nueva) | Agrega `socios.fecha_nacimiento date`, nullable | `0004` | R1.4, R1.5, R3.5 |
| `src/dominio/fecha.ts` | Nueva `validarFechaNacimiento(texto, hoy)`: vacía, válida, inexistente o futura | nada | R2.1–R2.5 |
| `src/dominio/alta.ts` | `Campo`, `AltaValida`, `Socio`, `SocioListado` y `ErroresAlta` suman `fechaNacimiento`; `validarAlta(entrada, hoy)` la valida y junta su error con los demás; `MENSAJES` suma los dos textos | `fecha.ts` | R1.3, R1.4, R2.1–R2.6 |
| `src/aplicacion/alta-socio.ts` | Calcula `hoy = fechaLocal(reloj())` una vez y lo usa para validar y como fecha de alta | `alta.ts`, `fecha.ts` | R2.3, R2.5 |
| `src/datos/repositorio.ts` | `insertar` guarda y devuelve `fecha_nacimiento`; `listar` la trae | `pg`, `alta.ts` | R1.5, R1.6, R3.5 |
| `src/servidor/app.ts` | El `POST` lee `fechaNacimiento` del cuerpo; `aListado` la incluye | `alta.ts` | R1.5, R3.3 |
| `src/dominio/csv.ts` | `TITULOS` y `celdas` suman `Fecha de nacimiento` entre `Ciudad` y `Fecha de alta` | `fecha.ts` | R4.1, R4.2, R4.3 |
| `src/cliente/index.html` | Campo `<input type="date" id="fechaNacimiento">` después de Ciudad, con su `#error-fechaNacimiento`; columna «Nacimiento» entre Ciudad y Fecha de alta | nada | R1.1, R1.2, R2.2, R2.4, R3.1, R3.2 |
| `src/cliente/app.ts` | `CAMPOS` suma `fechaNacimiento`: lo lee, lo manda y lo vacía como a los demás | `vista.ts` | R1.1 |
| `src/cliente/vista.ts` | La fila pinta `formatearFecha(fechaNacimiento)`, o vacía si es `null` | `fecha.ts` | R3.1, R3.3, R3.4 |
| `src/dominio/busqueda.ts` | **Sin cambios**: sigue mirando solo `nombre` y `apellido` | nada | R5.1 |

## Flujo de datos

**Alta:**
1. El `<input type="date">` entrega `''` o `AAAA-MM-DD`: el navegador muestra su calendario y no
   deja escribir una fecha inexistente (R1.2). El cliente la manda tal cual, como al resto.
2. El servidor la lee con el mismo `textoDelCuerpo` que el resto: ausente o no texto es `''`.
3. `darDeAlta` calcula `hoy = fechaLocal(reloj())` y llama a `validarAlta(entrada, hoy)`.
4. `validarFechaNacimiento` recorta el texto y:
   - vacío → `{ ok: true, fecha: null }` (R1.3, R1.4);
   - no es `^\d{4}-\d{2}-\d{2}$`, o el año es `0000`, o el día no existe en ese mes (`2023-02-29`,
     `2024-04-31`) → error `fechaNacimientoInvalida` (R2.1, R2.2);
   - mayor que `hoy` (comparando los textos `AAAA-MM-DD`, que ordenan igual que las fechas) → error
     `fechaNacimientoFutura` (R2.3, R2.4);
   - si no → `{ ok: true, fecha }`; igual a `hoy` pasa (R2.5).
5. `validarAlta` junta ese error con los de nombre, apellido y documento, y el caso de uso sigue
   consultando el duplicado como hoy: un `422` trae todos juntos (R2.6).
6. El repositorio inserta la fecha o `NULL` (R1.4, R1.5); la fecha de alta usa el mismo `hoy`.
7. El cliente pinta cada error en `#error-<campo>`, como hoy: el de la fecha queda debajo de su
   campo (R2.2, R2.4). Tras el `201` el formulario se vacía entero, fecha incluida.

**Lista:**
1. `listar` trae `fecha_nacimiento`, como texto `AAAA-MM-DD` gracias al parser de `date` que ya
   registra el repositorio; `NULL` para los anotados sin fecha o antes de `0005` (R3.5).
2. `aListado` la deja pasar como `fechaNacimiento: string | null`.
3. `vista.ts` pinta `fechaNacimiento === null ? '' : formatearFecha(fechaNacimiento)` (R3.3, R3.4),
   entre la ciudad y la fecha de alta (R3.1). La columna de acciones sigue al final.

**CSV:** `celdas` suma la misma celda en la misma posición (R4.2, R4.3), y `TITULOS` el título
(R4.1). `celda()` no cambia: una fecha nunca empieza con `= + - @` ni lleva `;`, comillas o saltos.

**Búsqueda:** `filtrarSocios` recibe los socios con `fechaNacimiento` y la ignora (R5.1).

## Interfaces

```ts
// src/dominio/fecha.ts
export type ResultadoFechaNacimiento =
  | { ok: true; fecha: string | null }              // null: vacía
  | { ok: false; error: 'invalida' | 'futura' }
export function validarFechaNacimiento(texto: string, hoy: string): ResultadoFechaNacimiento

// src/dominio/alta.ts
MENSAJES.fechaNacimientoInvalida = 'La fecha de nacimiento no es válida.'
MENSAJES.fechaNacimientoFutura = 'La fecha de nacimiento no puede ser futura.'
export type Campo = 'nombre' | 'apellido' | 'documento' | 'email' | 'telefono' | 'ciudad' | 'fechaNacimiento'
export type AltaValida = { /* lo de hoy */ fechaNacimiento: string | null }
export type SocioListado = Pick<Socio,
  'numero' | 'nombre' | 'apellido' | 'documento' | 'ciudad' | 'fechaNacimiento' | 'fechaAlta'>
export type ErroresAlta = Partial<Record<'nombre' | 'apellido' | 'documento' | 'fechaNacimiento', string>>
export function validarAlta(entrada: EntradaAlta, hoy: string /* AAAA-MM-DD */): ResultadoValidacion
```

**Cambio de firma:** `validarAlta` suma el parámetro `hoy`. Su único llamador de producción es
`darDeAlta`; los tests de `alta.test` pasan una fecha fija. `Repositorio`, `crearManejador`,
`darDeAlta`, `pintarLista`, `sociosACsv` y `filtrarSocios` conservan su firma: cambian los tipos que
transportan.

**API:** `POST /api/socios` acepta `fechaNacimiento` (`AAAA-MM-DD` o vacío) en el JSON; un `422`
puede traer `errores.fechaNacimiento`. `GET /api/socios` y el `{ socio }` del `201` la devuelven
como `string | null`.

**HTML:**
- Después del `<label>` de Ciudad:
  `<label>Fecha de nacimiento <input id="fechaNacimiento" name="fechaNacimiento" type="date" autocomplete="bday" aria-describedby="error-fechaNacimiento" /></label>`
  y `<p id="error-fechaNacimiento" class="error"></p>`.
- Encabezado de la tabla: `Número · Socio · Documento · Ciudad · Nacimiento · Fecha de alta · Acciones`.

El id es `fechaNacimiento`, igual que el nombre del campo, y no `fecha-nacimiento` como dije en el
brainstorming: `leerFormulario` busca `#<campo>` y `pintarErrores` busca `#error-<campo>`, y seguir
esa convención evita un mapa de ids aparte.

## Modelos de datos

```sql
-- migraciones/0005_fecha_de_nacimiento.sql
ALTER TABLE socios ADD COLUMN fecha_nacimiento date;
```

- `fecha_nacimiento` es `NULL` (sin fecha) o una fecha. Sin `DEFAULT` ni relleno: los socios
  existentes quedan en `NULL` (R3.5).
- **Sin `CHECK` de fecha futura:** el resultado de `fecha_nacimiento <= CURRENT_DATE` cambia con el
  día en que se evalúa, y el «hoy» de la regla es el de la app, no el de Postgres
  (`dominio.md`, invariante de la fecha). La regla vive solo en el dominio.
- El tipo `date` ya rechaza una fecha inexistente: es la red de seguridad de R2.1.
- `FilaSocio` del repositorio suma `fecha_nacimiento: string | null`.

**Invariantes**
- `fechaNacimiento` viaja siempre como `AAAA-MM-DD` o `null`, nunca como `Date` ni como `''`.
- Ninguna fecha de nacimiento guardada por la app es posterior a la fecha de alta del mismo socio.

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Fecha vacía o solo espacios | Alta válida; se guarda `NULL` | R1.3, R1.4 |
| `fechaNacimiento` ausente o no texto en el JSON | Igual que vacía | R1.3 |
| Texto que no es `AAAA-MM-DD` (`'01/02/2000'`, `'abc'`, `'2000-1-2'`) | `422` con «La fecha de nacimiento no es válida.» | R2.1, R2.2 |
| Fecha con el formato pero inexistente (`'2023-02-29'`, `'2024-13-01'`, `'0000-01-01'`) | `422` con el mismo mensaje | R2.1, R2.2 |
| Fecha posterior a hoy | `422` con «La fecha de nacimiento no puede ser futura.» | R2.3, R2.4 |
| Fecha igual a hoy | Alta válida | R2.5 |
| Fecha con error y otro campo también | `422` con todos los errores juntos | R2.6 |
| Alta con error (`422`) o fallida | Como hoy: el formulario conserva lo escrito, fecha incluida | (R2.5, R6.2 de alta) |
| Socio sin fecha en la lista o en el CSV | Celda vacía | R3.4, R4.3 |

## Estrategia de testing

**DOM de pruebas: jsdom**, ya activo. **Ningún criterio queda como «solo e2e».** R1.2 (el selector
del navegador) se prueba en jsdom mirando que el campo sea `type="date"`; que el navegador muestre el
calendario lo confirma además el paso 7.

**Contra Postgres real** (el de Testcontainers, una base por archivo copiada de `plantilla`): R1.4,
R1.5, R1.6 y R3.5, porque los hace cumplir la base. R3.5 usa el patrón de `migrar.test`:
`carpetaConPrimeras(4)`, un socio cargado, y después `0005`.

Orden sugerido (TDD):

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `fecha.test` — `validarFechaNacimiento` vacía | `''` y `'   '` dan `{ ok: true, fecha: null }` | R1.3, R1.4 |
| `fecha.test` — válida | `'1990-05-17'` y `' 1990-05-17 '` dan `'1990-05-17'`; `'2024-02-29'` (bisiesto) pasa | R1.5 |
| `fecha.test` — inexistente o mal formada | `'2023-02-29'`, `'2024-04-31'`, `'2024-13-01'`, `'0000-01-01'`, `'17/05/1990'`, `'abc'` dan `invalida` | R2.1 |
| `fecha.test` — futura | Con `hoy = '2026-12-05'`, `'2026-12-06'` da `futura` | R2.3 |
| `fecha.test` — hoy | Con `hoy = '2026-12-05'`, `'2026-12-05'` pasa | R2.5 |
| `alta.test` — mensajes | `validarAlta` con fecha inexistente y con futura devuelve cada mensaje en `errores.fechaNacimiento` | R2.2, R2.4 |
| `alta.test` — junto con otros errores | Nombre vacío y fecha futura devuelven los dos errores | R2.6 |
| `alta.test` — vacía y válida | Vacía da `fechaNacimiento: null`; válida la conserva | R1.3, R1.4, R1.5 |
| `alta-socio.test` — `hoy` del reloj | Con el reloj fijo a las 23:30 del 5/12 local, `'2026-12-05'` se guarda y `'2026-12-06'` no | R2.3, R2.5 |
| `migrar.test` — `0005` sobre una base con socios | El socio previo queda con `fecha_nacimiento` `NULL` y sigue listándose | R3.5 |
| `repositorio.test` — insertar y listar | Con `'1990-05-17'` y con `null`: `insertar` y `listar` las devuelven igual | R1.4, R1.5 |
| `repositorio.test` — persistencia | Lo insertado con un pool se lista con otro pool nuevo sobre la misma base | R1.6 |
| `app.test` (servidor) — `POST` | La fecha del cuerpo llega al repositorio; ausente o numérica llega como `null`; una futura da `422` con `errores.fechaNacimiento` | R1.3, R1.5, R2.3 |
| `app.test` (servidor) — `GET` | Cada socio sale con `fechaNacimiento` | R3.3 |
| `csv.test` — títulos | La primera fila es `Número;Apellido;Nombre;Documento;Ciudad;Fecha de nacimiento;Fecha de alta` | R4.1 |
| `csv.test` — formato y vacía | `'1990-05-17'` sale `17/05/1990` en la sexta columna; `null` deja la celda vacía | R4.2, R4.3 |
| `cliente.test` — campo | Hay un campo con la etiqueta «Fecha de nacimiento», es el siguiente a Ciudad y es `type="date"` | R1.1, R1.2 |
| `cliente.test` — envío | Lo elegido viaja en el `POST`; tras el `201` el campo queda vacío | R1.1 |
| `cliente.test` — errores | Un `422` con `errores.fechaNacimiento` pinta cada mensaje debajo del campo | R2.2, R2.4 |
| `cliente.test` — columnas | El encabezado y cada fila tienen siete celdas, con «Nacimiento» en la quinta | R3.1, R3.2 |
| `cliente.test` — formato | `'1990-05-17'` se pinta `17/05/1990` | R3.3 |
| `cliente.test` — sin fecha | Con `fechaNacimiento: null`, la quinta celda está vacía | R3.4 |
| `busqueda.test` — fecha | Un socio nacido el `1990-05-17` no coincide con `'1990'` ni con `'17/05/1990'` | R5.1 |

R5.1 confirma algo que ya pasa: su test sale en verde de entrada. Es un test de no cambio, y su rojo
se comprueba rompiéndolo a propósito.

Caso borde sin criterio propio: el reloj de `alta-socio.test` cerca de medianoche, para fijar que
«hoy» es el día local de la app y no el día UTC.

**Tests existentes que cambian:**
- `alta.test` — cada llamada a `validarAlta` suma `hoy`, y la entrada válida suma
  `fechaNacimiento: ''`.
- `cliente.test` — «exactamente seis celdas» pasa a siete, y `td:nth-child(6) button` pasa a
  `nth-child(7)`. Los datos de prueba suman `fechaNacimiento`. Es el test de R2.1 de ciudad, que R3.1
  reemplaza.
- `csv.test` — la fila de títulos y las filas esperadas suman la columna. Es el test de R2.1 del CSV,
  que R4.1 reemplaza.
- `migrar.test` — `TODAS` suma `0005_fecha_de_nacimiento.sql`.
- Los tests que arman un `SocioListado` o un `EntradaAlta` suman `fechaNacimiento`, porque el tipo
  lo exige.

**Specs de Playwright de features cerradas que quedan viejos.** No los corre el comando de
corrección, pero la higiene del paso 8 sí, y saldrían rojos. Se ajustan en una tarea de esta
feature, como hizo `2026-12-05-ciudad-de-socios` con `e1-alta-y-orden`:
- `end2end/2026-11-30-alta-y-lista-de-socios/e1-alta-y-orden.spec.ts` lee la fecha de alta en el
  índice 4: pasa al 5.
- `end2end/2026-12-05-ciudad-de-socios/e1-ciudad-en-alta-y-lista.spec.ts` compara `ENCABEZADOS` y la
  fila celda a celda: suman «Nacimiento» y `''`.
- `end2end/2026-12-05-descarga-de-socios-csv/e1-descarga-con-busqueda-y-alta-a-medio-escribir.spec.ts`
  compara `TITULOS` y tres filas enteras: suman la columna, vacía.
- `end2end/2026-12-05-descarga-de-socios-csv/e2-datos-que-romperian-excel.spec.ts` compara tres filas
  enteras: suman la celda vacía.
- No cambian: `e1-baja-y-reingreso` (lee los índices 0 y 2), `e2-sin-ciudad` y `e3-buscar-por-ciudad`
  (buscan la columna por su título).

**Paso 7:** aplica. La app corre en el puerto 4173.

## Cambios a la arquitectura actual

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `data.md` | agrega a § Evolución | `0005_fecha_de_nacimiento.sql` · `2026-12-05-fecha-de-nacimiento-de-socios` · agrega `fecha_nacimiento`, nullable. |
| `data.md` | agrega a § Invariantes | La fecha de nacimiento es `NULL` o una fecha; los socios anteriores a `0005` quedan en `NULL`. La base no frena una fecha futura: esa regla es del dominio, con el «hoy» de la app: `2026-12-05-fecha-de-nacimiento-de-socios` R2.3, R3.5. |
| `dominio.md` | reemplaza en § Unidades (Alta) | «Recorta los siete campos, valida obligatorios, documento y fecha de nacimiento, junta todos los errores.» |
| `dominio.md` | reemplaza en § Unidades (Fecha) | «El día local de un instante (`AAAA-MM-DD`), su formato `dd/mm/aaaa` y la validación de la fecha de nacimiento.» |
| `dominio.md` | reemplaza en § Interfaces | `MENSAJES` suma `fechaNacimientoInvalida` y `fechaNacimientoFutura`; `validarAlta(entrada: EntradaAlta, hoy: string)`; en `fecha.ts`, `validarFechaNacimiento(texto, hoy): { ok: true; fecha: string \| null } \| { ok: false; error: 'invalida' \| 'futura' }`. |
| `dominio.md` | reemplaza la línea de `SocioListado` | `SocioListado` es `numero`, `nombre`, `apellido`, `documento`, `ciudad`, `fechaNacimiento` y `fechaAlta`: sin email ni teléfono. |
| `dominio.md` | agrega a § Invariantes | La fecha de nacimiento es opcional; si viene, tiene que existir y no ser posterior a `hoy`, que recibe `validarAlta` porque el dominio no lee el reloj. Hoy se acepta: `2026-12-05-fecha-de-nacimiento-de-socios` R2.1–R2.5. |
| `dominio.md` | agrega a § Invariantes | La búsqueda no mira la fecha de nacimiento: `2026-12-05-fecha-de-nacimiento-de-socios` R5.1. (Se puede fusionar con la línea de la ciudad.) |
| `servidor.md` | reemplaza en § Interfaces | `POST /api/socios` (JSON con los siete campos). |
| `servidor.md` | reemplaza en § Invariantes | `aListado` deja solo los campos de `SocioListado`, ciudad y fecha de nacimiento incluidas. |
| `servidor.md` | agrega a § Invariantes | El alta valida la fecha de nacimiento contra el mismo día que pone como fecha de alta, los dos del reloj inyectado. |
| `cliente.md` | reemplaza en § Interfaces | `#alta` con `#nombre`, `#apellido`, `#documento`, `#email`, `#telefono`, `#ciudad`, `#fechaNacimiento`; `#error-<campo>` debajo de los tres obligatorios y de la fecha de nacimiento. |
| `cliente.md` | reemplaza en § Interfaces | `#socios`: número, «Apellido, Nombre», documento, ciudad (vacía si no tiene), nacimiento `dd/mm/aaaa` (vacía si no tiene), fecha `dd/mm/aaaa` y Acciones. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| `validarAlta(entrada, hoy)` | Que el caso de uso valide la fecha futura aparte | Partiría las reglas del alta en dos lugares, y juntar todos los errores (R2.6) pediría mezclarlos a mano |
| `validarAlta(entrada, hoy)` | Que el dominio lea `new Date()` | Rompe la regla de funciones puras de `CLAUDE.md`, y los tests no podrían fijar el día |
| El mismo `hoy` para validar y para la fecha de alta | Leer el reloj dos veces | A medianoche podrían dar días distintos y aceptar una fecha posterior a la fecha de alta |
| Validar en el servidor aunque el `type="date"` ya filtre | Confiar en el navegador | La API recibe cualquier JSON; el servidor es dueño de las reglas (`servidor.md`) |
| Sin `CHECK` de fecha futura en la base | `CHECK (fecha_nacimiento <= CURRENT_DATE)` | `CURRENT_DATE` es el día de Postgres, no el de la app, y un `CHECK` que depende del día no se puede reevaluar |
| Columna `date` | `text` | `date` ya rechaza fechas inexistentes y el repositorio ya la convierte a texto |
| Id `fechaNacimiento` | `fecha-nacimiento` | El cliente arma ids desde el nombre del campo (`#<campo>`, `#error-<campo>`) |
| `<input type="date">` | Texto `dd/mm/aaaa` | Lo eligió la persona en el brainstorming |
| Sin validación en el cliente | Validar antes del `POST` | Las reglas viven solo en el servidor; el cliente pinta el `422` |

## Riesgos y preguntas abiertas

- **Specs e2e de features cerradas.** Esta feature ajusta cuatro specs de Playwright de otras tres
  features, porque reemplaza criterios que esos specs fijan (R2.1 de ciudad, R2.1 del CSV, y con eso
  la posición de la fecha de alta). Dejarlos para el paso 8 solo garantiza un rojo. Va en una tarea
  de esta feature, igual que en `2026-12-05-ciudad-de-socios`.
- **jsdom y `type="date"`.** jsdom sanea el valor de un `input type="date"`: si se le asigna algo que
  no es `AAAA-MM-DD`, queda `''`. Los tests de cliente tienen que asignar fechas válidas.
- **La fecha no se puede corregir.** Un error queda hasta que exista la edición de socios, como pasa
  con la ciudad: está fuera de alcance.
- **P3 del backlog** (inyección de fórmulas en el CSV) no se toca: una fecha `dd/mm/aaaa` nunca
  empieza con uno de esos signos.

## Enmiendas
