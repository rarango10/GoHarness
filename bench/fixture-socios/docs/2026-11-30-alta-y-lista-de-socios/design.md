# Design — Alta y lista de socios

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-11-30)

## Resumen de la solución

Un único servidor Node (`node:http`, sin framework) sirve una página HTML, el JavaScript del
cliente y una API JSON con dos rutas: listar socios y dar de alta uno. Las reglas del alta
(obligatorios, documento normalizado, recorte de espacios), el orden de la lista y las fechas son
funciones puras en `src/dominio/`, sin DOM ni base. Un caso de uso combina esas reglas con el
repositorio de Postgres: valida, consulta si el documento ya existe y guarda. La unicidad la
garantiza una restricción `UNIQUE` en la base. El cliente envía el formulario con `fetch`, pinta
los errores que devuelve el servidor debajo de cada campo y, si el alta sale bien, vuelve a pedir
la lista. Las reglas viven solo en el servidor, así hay una única fuente de verdad. Node 24 ejecuta
el TypeScript del servidor sin compilar; el del cliente lo empaqueta `esbuild` en memoria al
arrancar.

## Superficie

- **Navegable.** `npm start` levanta la app en `http://localhost:3000` (puerto configurable con
  `PORT`). Necesita un Postgres accesible por `DATABASE_URL`: para uso a mano, `docker compose up -d`
  levanta uno persistente y `.env.example` trae la URL. Para el paso 7, Playwright arranca
  `node end2end/servidor-e2e.ts`, que levanta su propio Postgres descartable con Testcontainers y
  sirve la app en `http://localhost:4173`. `playwright.config.ts` toma esos dos valores como
  default.

## Referencia visual

- **Ninguna.** HTML semántico con un CSS mínimo e inline: formulario con etiquetas, mensajes de
  error debajo de cada campo y una tabla para la lista. Antes de cerrar igual se mira la app.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/dominio/alta.ts` | Recorta espacios, normaliza el documento, valida obligatorios y formato, y devuelve el alta válida o los errores por campo. Exporta los textos de los mensajes. | nada | R1.7, R1.8, R1.9, R2.1–R2.3, R2.6, R3.1–R3.3 |
| `src/dominio/orden.ts` | Ordena socios por apellido y nombre sin distinguir mayúsculas ni tildes; a igualdad, por número. | `Intl.Collator` | R4.6, R4.7, R4.8, R4.10 |
| `src/dominio/fecha.ts` | Calcula el día local de un instante (`AAAA-MM-DD`) y lo formatea como `dd/mm/aaaa`. | nada | R1.6, R4.4 |
| `migraciones/0001_crear_socios.sql` | Esquema de la tabla `socios`: número por identidad y documento `UNIQUE`. | Postgres 16 | R1.5, R3.5 |
| `src/datos/migrar.ts` | Aplica en orden las migraciones de `migraciones/` que falten y registra cuáles corrió, cada una en su transacción. | `pg` | R5.1 |
| `src/datos/repositorio.ts` | Consulta si existe un documento, inserta un socio (traduce la violación de `UNIQUE` a `DocumentoDuplicado`) y lista todos. | `pg` | R1.1, R1.5, R3.5, R4.1, R5.1 |
| `src/aplicacion/alta-socio.ts` | Caso de uso: valida, consulta duplicado aunque haya otros errores, pone la fecha de alta y guarda. | dominio, repositorio, reloj | R2.4, R2.6, R3.4, R3.6 |
| `src/servidor/app.ts` | Manejador HTTP: `GET /`, `GET /app.js`, `GET /api/socios`, `POST /api/socios`. Ordena la lista antes de devolverla y traduce resultados a códigos HTTP. | caso de uso, repositorio, orden | R1.1, R4.1, R4.5, R6.1 |
| `src/servidor/main.ts` | Arranque: lee `DATABASE_URL` y `PORT`, aplica migraciones, empaqueta el cliente con esbuild y escucha. | todo lo anterior, esbuild | R5.1 |
| `src/cliente/index.html` | Formulario (Nombre, Apellido, Documento, Email, Teléfono), zona de falla general arriba, tabla y mensaje de lista vacía. | nada | R1.4, R6.1 |
| `src/cliente/vista.ts` | Funciones que tocan el DOM: pintar la lista o el mensaje de vacía, pintar y limpiar errores por campo, mostrar y ocultar la falla general, vaciar el formulario y enfocar Nombre. | `fecha.ts` (formato) | R1.3, R1.4, R2.1–R2.3, R2.7, R4.2–R4.5, R4.9, R6.1 |
| `src/cliente/app.ts` | Cableado: carga la lista al abrir y maneja el envío (POST → 201 / 422 / falla). | `vista.ts`, `fetch` | R1.2, R2.5, R4.1, R6.2, R6.3 |

La regla del contrato se cumple así: todo `src/dominio/` es puro; la entrada y salida (HTTP, base,
DOM) vive en `datos/`, `servidor/` y `cliente/`.

## Flujo de datos

**Al abrir la pantalla**

1. El navegador pide `GET /`, que devuelve `index.html`, y este carga `GET /app.js`.
2. `app.ts` pide `GET /api/socios`.
3. El servidor lista con el repositorio, ordena con `ordenarSocios` y devuelve
   `SocioListado[]`, sin email ni teléfono.
4. `vista.pintarLista` dibuja una fila por socio o, si la lista viene vacía, el mensaje de R4.9.

**Al apretar Guardar**

1. `app.ts` evita el envío nativo, limpia los errores y la falla general del intento anterior
   (R2.7) y hace `POST /api/socios` con los cinco campos como texto.
2. `darDeAlta` llama a `validarAlta`: recorta espacios, normaliza el documento y junta los errores
   de formato.
3. Si el documento quedó válido, consulta `existeDocumento`, **aunque otros campos tengan error**
   (R2.6 con R3.4). Si existe, suma el error de duplicado en `documento`.
4. Si hay algún error, responde `422 { errores }` sin guardar (R2.4).
5. Si no hay errores, calcula `fechaAlta = fechaLocal(reloj())` e inserta. Si dos altas
   simultáneas pasaron la consulta del paso 3, la restricción `UNIQUE` frena a la segunda: el
   repositorio lanza `DocumentoDuplicado` y el caso de uso la convierte en el mismo `422` del
   paso 4 (R3.5, R3.6).
6. Responde `201 { socio }`.
7. Cliente con `201`: vacía el formulario (R1.3), enfoca Nombre (R1.4) y vuelve a pedir la lista
   (R1.2).
8. Cliente con `422`: pinta cada mensaje debajo de su campo y no toca lo escrito (R2.5).
9. Cliente con cualquier otra respuesta, o si `fetch` falla: muestra la falla general arriba del
   formulario (R6.1), sin tocar el formulario (R6.2) ni la lista (R6.3).

## Interfaces

```ts
// src/dominio/alta.ts
export const MENSAJES = {
  nombreObligatorio: 'El nombre es obligatorio.',
  apellidoObligatorio: 'El apellido es obligatorio.',
  documentoObligatorio: 'El documento es obligatorio.',
  documentoSoloNumeros: 'El documento solo admite números.',
  documentoDuplicado: 'Ya hay un socio con ese documento.',
} as const

/** Quita puntos, espacios y guiones. Error si queda vacío o aparece otro carácter. */
export function normalizarDocumento(texto: string):
  | { ok: true; documento: string }
  | { ok: false; error: string }

export function validarAlta(entrada: EntradaAlta): ResultadoValidacion

// src/dominio/orden.ts
export function ordenarSocios<T extends Pick<Socio, 'numero' | 'nombre' | 'apellido'>>(
  socios: readonly T[],
): T[] // copia ordenada; no muta la entrada

// src/dominio/fecha.ts
export function fechaLocal(instante: Date): string // 'AAAA-MM-DD' según la zona horaria del proceso
export function formatearFecha(fecha: string): string // 'AAAA-MM-DD' → 'dd/mm/aaaa'

// src/datos/repositorio.ts
export class DocumentoDuplicado extends Error {}
export interface Repositorio {
  existeDocumento(documento: string): Promise<boolean>
  insertar(alta: AltaValida & { fechaAlta: string }): Promise<Socio> // lanza DocumentoDuplicado
  listar(): Promise<SocioListado[]> // sin orden garantizado
}
export function crearRepositorio(pool: pg.Pool): Repositorio

// src/datos/migrar.ts
export function aplicarMigraciones(pool: pg.Pool, carpeta?: string): Promise<void>

// src/aplicacion/alta-socio.ts
export type ResultadoAlta =
  | { tipo: 'creado'; socio: Socio }
  | { tipo: 'invalido'; errores: ErroresAlta }
export function darDeAlta(
  entrada: EntradaAlta,
  deps: { repositorio: Repositorio; reloj: () => Date },
): Promise<ResultadoAlta> // otros errores del repositorio se propagan

// src/servidor/app.ts
export function crearManejador(deps: {
  repositorio: Repositorio
  reloj: () => Date
  clienteJs: string // el bundle ya generado
}): (req: IncomingMessage, res: ServerResponse) => void
```

**API HTTP**

| Ruta | Respuesta |
|------|-----------|
| `GET /` | `200` `text/html` con `index.html` |
| `GET /app.js` | `200` `text/javascript` con el bundle del cliente |
| `GET /api/socios` | `200` `SocioListado[]`, ya ordenado |
| `POST /api/socios` (cuerpo `EntradaAlta` en JSON) | `201 { socio: SocioListado }` · `422 { errores: ErroresAlta }` · `400` si el cuerpo no es JSON · `500 { error: 'falla' }` ante cualquier otra falla |
| cualquier otra | `404` |

Un campo ausente o que no sea texto en el cuerpo del POST se trata como vacío.

## Modelos de datos

```ts
type Campo = 'nombre' | 'apellido' | 'documento' | 'email' | 'telefono'
type EntradaAlta = Record<Campo, string> // lo escrito, tal cual

type AltaValida = {
  nombre: string // recortado, no vacío
  apellido: string // recortado, no vacío
  documento: string // solo dígitos, al menos uno
  email: string | null // recortado; null si quedó vacío (R1.8)
  telefono: string | null // ídem
}

type ErroresAlta = Partial<Record<'nombre' | 'apellido' | 'documento', string>>
type ResultadoValidacion =
  | { ok: true; alta: AltaValida }
  | { ok: false; errores: ErroresAlta }

type Socio = AltaValida & { numero: number; fechaAlta: string /* AAAA-MM-DD */ }
type SocioListado = Pick<Socio, 'numero' | 'nombre' | 'apellido' | 'documento' | 'fechaAlta'>
```

```sql
-- migraciones/0001_crear_socios.sql
CREATE TABLE socios (
  numero     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     text NOT NULL CHECK (nombre <> ''),
  apellido   text NOT NULL CHECK (apellido <> ''),
  documento  text NOT NULL UNIQUE CHECK (documento ~ '^[0-9]+$'),
  email      text,
  telefono   text,
  fecha_alta date NOT NULL
);
```

**Invariantes**
- `numero` lo pone la base. Nunca se reusa, aunque puede tener huecos (supuesto aprobado).
- `documento` guardado siempre son solo dígitos. Los `CHECK` repiten las reglas del dominio como
  red de seguridad; quien decide los mensajes sigue siendo el dominio.
- `fecha_alta` es `date` y viaja como texto `AAAA-MM-DD`: el repositorio registra un parser de
  tipos de `pg` para el OID 1082. Sin él, `pg` la convierte en un `Date` a medianoche local, y en
  zonas negativas se ve el día anterior.
- La tabla `migraciones (nombre text PRIMARY KEY, aplicada timestamptz)` la crea `migrar.ts` si no
  existe.

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Nombre, apellido o documento vacíos o con solo espacios | `422` con el mensaje de obligatorio en ese campo | R2.1, R2.2, R2.3 |
| Documento con un carácter que no es dígito, punto, espacio ni guion | `422` con `documentoSoloNumeros` | R3.2 |
| Documento no vacío y sin dígitos (`'.-'`) | `422` con `documentoSoloNumeros` | R3.3 |
| Documento normalizado ya registrado | `422` con `documentoDuplicado`, junto con los demás errores si los hay | R3.4, R2.6 |
| Dos altas simultáneas con el mismo documento | La base acepta una; la otra recibe `DocumentoDuplicado` → `422` con `documentoDuplicado` | R3.5, R3.6 |
| Cualquier campo con error | No se inserta nada | R2.4 |
| La base no responde o falla de otra forma al guardar | `500`; el cliente muestra «No se pudo guardar, probá de nuevo.» arriba y no toca el formulario ni la lista | R6.1, R6.2, R6.3 |
| `fetch` falla en el cliente (red caída) | Igual que el `500` | R6.1–R6.3 |
| Cuerpo del POST que no es JSON | `400`. El cliente propio nunca lo manda; si pasara, el cliente lo trata como falla general. | — |
| Falla `GET /api/socios` al abrir | El cliente deja la tabla vacía **sin** el mensaje de R4.9, para no afirmar que no hay socios, y lo registra en la consola. | — (ver Riesgos) |

Prioridad de mensajes en `documento`: vacío → obligatorio; carácter inválido o sin dígitos → solo
números; válido y existente → duplicado. Siempre se muestra un único mensaje por campo.

## Estrategia de testing

**DOM de pruebas: jsdom**, ya activo en todo el proyecto por `vitest.config.ts`. Los tests del
cliente cargan `index.html` en el `document` de jsdom y reemplazan `fetch` con `vi.fn`. Así se
prueban en el paso 5 todos los criterios de efecto (lo que cambia en pantalla al apretar Guardar).
**Ningún criterio queda como «solo e2e».**

**Contra la base real** corren los tests de repositorio, de caso de uso y de servidor. La unicidad
(R3.5, R3.6), la numeración (R1.5) y la persistencia (R5.1) solo se verifican ahí: un falso en
memoria aceptaría el documento repetido. Cómo arranca cada uno de un estado conocido:
- Un `globalSetup` de Vitest levanta **un** Postgres 16 con `@testcontainers/postgresql` por corrida
  y crea una base `plantilla` con todas las migraciones aplicadas desde cero. Así cada corrida de
  corrección ejercita también las migraciones sobre una base vacía.
- Cada archivo de test crea su base con `CREATE DATABASE … TEMPLATE plantilla`, para que los
  archivos puedan correr en paralelo sin pisarse.
- Cada test hace `TRUNCATE socios RESTART IDENTITY` en su `beforeEach`.
- Esos archivos llevan `// @vitest-environment node` en la primera línea: no necesitan DOM.

Los tests del dominio no tocan la base ni el DOM. El reloj se inyecta: ningún test depende de la
hora real.

Orden sugerido (TDD, de adentro hacia afuera):

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `alta.test` — recorte | `'  Ana  '` queda `'Ana'` en los cinco campos | R1.9 |
| `alta.test` — obligatorios | Vacío o solo espacios en nombre, apellido o documento da su mensaje de obligatorio en ese campo | R2.1, R2.2, R2.3 |
| `alta.test` — varios errores | Nombre y apellido vacíos devuelven los dos errores juntos | R2.6 |
| `alta.test` — normalización | `'12.345.678'`, `'12 345 678'` y `'12-345-678'` dan `'12345678'` | R3.1 |
| `alta.test` — caracteres inválidos | `'12a45'` da «solo admite números» | R3.2 |
| `alta.test` — sin dígitos | `'.-'` y `' . '` dan «solo admite números» (y `'   '` da obligatorio) | R3.3 |
| `alta.test` — contacto | Email `'cualquier cosa'` y teléfono `'abc'` pasan sin error | R1.7 |
| `alta.test` — contacto vacío | Email y teléfono vacíos dan `null` y el alta es válida | R1.8 |
| `orden.test` — alfabético | Por apellido; a igual apellido, por nombre | R4.6 |
| `orden.test` — mayúsculas | `'gómez'` y `'Gómez'` se ordenan como iguales | R4.7 |
| `orden.test` — tildes | `'Álvarez'` queda junto a `'Alvarez'`, antes de `'Benítez'` | R4.10 |
| `orden.test` — empate | Mismo apellido y nombre: primero el menor número | R4.8 |
| `fecha.test` — día local | Con `TZ` fijada en el test, un instante de las 23:30 locales da ese día y no el siguiente en UTC | R1.6 |
| `fecha.test` — formato | `'2026-03-07'` da `'07/03/2026'` | R4.4 |
| `repositorio.test` — insertar y listar | Lo insertado vuelve en `listar` | R1.1, R4.1 |
| `repositorio.test` — número | Tres altas dan números estrictamente crecientes, también tras un alta rechazada | R1.5 |
| `repositorio.test` — unicidad | Dos `insertar` simultáneos con el mismo documento: uno resuelve y el otro lanza `DocumentoDuplicado`; queda una sola fila | R3.5 |
| `repositorio.test` — reinicio | Se cierra el pool, se abre otro sobre la misma base y los socios siguen | R5.1 |
| `alta-socio.test` — no guarda con error | Con un error, `listar` sigue vacío | R2.4 |
| `alta-socio.test` — duplicado | Documento existente (escrito con puntos) da `documentoDuplicado` | R3.4 |
| `alta-socio.test` — duplicado + otro error | Nombre vacío y documento existente devuelven los dos errores | R2.6, R3.4 |
| `alta-socio.test` — simultáneas | Dos `darDeAlta` simultáneos: uno `creado` y el otro `invalido` con `documentoDuplicado` | R3.6 |
| `alta-socio.test` — fecha | Con reloj fijo, `fechaAlta` es ese día | R1.6 |
| `app.test` — lista | `GET /api/socios` devuelve todos, ordenados y sin email ni teléfono | R4.1, R4.5 |
| `app.test` — alta | `POST` válido da `201`; `POST` inválido da `422` con `errores` | R1.1, R2.4 |
| `app.test` — falla | Con un repositorio que lanza un error cualquiera, `POST` da `500` | R6.1 |
| `cliente.test` — carga | Al iniciar, pinta las filas que devuelve el `fetch` | R4.1 |
| `cliente.test` — columnas | Cada fila tiene, en orden, número, «Apellido, Nombre», documento solo con dígitos y fecha dd/mm/aaaa | R4.2, R4.3, R4.4 |
| `cliente.test` — sin contacto | Ninguna celda muestra email ni teléfono | R4.5 |
| `cliente.test` — vacía | Con `[]`, se ve «Todavía no hay socios anotados.» y no hay filas | R4.9 |
| `cliente.test` — alta ok | Tras un `201`, la tabla muestra al socio nuevo sin recargar | R1.2 |
| `cliente.test` — formulario vacío | Tras un `201`, los cinco campos quedan vacíos | R1.3 |
| `cliente.test` — foco | Tras un `201`, `document.activeElement` es Nombre | R1.4 |
| `cliente.test` — errores por campo | Un `422` pinta cada mensaje debajo de su campo, incluidos los de documento | R2.1, R2.2, R2.3, R3.2, R3.4 |
| `cliente.test` — conserva | Tras un `422`, los campos tienen lo que se escribió | R2.5 |
| `cliente.test` — varios | Un `422` con tres errores muestra los tres | R2.6 |
| `cliente.test` — reintento | Un segundo envío con un solo error deja visible solo ese mensaje | R2.7 |
| `cliente.test` — falla | Con `500` o `fetch` rechazado, se ve «No se pudo guardar, probá de nuevo.» arriba del formulario | R6.1 |
| `cliente.test` — falla conserva | Tras la falla, los campos conservan lo escrito | R6.2 |
| `cliente.test` — falla no toca la lista | Tras la falla, la tabla tiene las mismas filas que antes | R6.3 |

Los tests de dominio de R2.1–R2.3, R3.2 y R3.4 prueban el **estado** (qué error se produce); los de
`cliente.test` prueban el **efecto** (dónde aparece). Los dos hacen falta.

Casos borde sin criterio propio que vale la pena cubrir: un documento con ceros a la izquierda
(`'0012'` se conserva como texto, no como número) y un cuerpo de POST que no es JSON (`400`).

**Paso 7 (e2e):** la feature es navegable, así que aplica. `end2end/servidor-e2e.ts` levanta
Postgres con Testcontainers, aplica migraciones y sirve la app en el puerto 4173.

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| `node:http` sin framework | Fastify, Express, Hono | Son cuatro rutas. Una dependencia más no compra nada que la feature necesite (regla «no agregar dependencias sin necesidad»). |
| Node 24 ejecuta el `.ts` del servidor directamente (type stripping) | `tsx`, o compilar con `tsc` a `dist/` | Verificado con Node 24.22 y TypeScript 7.0: funciona sin dependencia ni paso de build. Exige sintaxis borrable: `tsconfig.json` suma `erasableSyntaxOnly`, `allowImportingTsExtensions` y `verbatimModuleSyntax`, y los imports llevan `.ts`. |
| `esbuild` empaqueta el cliente en memoria al arrancar | Vite | Vite trae su propio servidor: serían dos procesos en desarrollo y un build para producción, para una sola página. |
| (ídem) | `module.stripTypeScriptTypes` de Node, sin dependencias | Es una API experimental y emite advertencias. esbuild es estable y es una sola dependencia. |
| (ídem) | Escribir el cliente en JavaScript | Se pierde el typecheck del comando de corrección en la mitad del código. |
| `pg` (node-postgres) | `postgres` (porsager) | `pg` es el más difundido, con tipos mantenidos (`@types/pg`) y el mismo soporte en Testcontainers. Ninguna feature necesita lo que ofrece el otro. |
| Runner de migraciones propio (~30 líneas) | `node-pg-migrate` | Hay una sola migración. Se revisa cuando aparezca la necesidad de migraciones hacia atrás o de algo más que aplicar archivos `.sql` en orden. |
| Reglas solo en el servidor | Validar también en el cliente | Duplicar reglas abre la puerta a que difieran. El costo es una ida y vuelta por intento, despreciable en una app local. |
| Consulta previa del documento **más** `UNIQUE` en la base | Solo la consulta | Tiene una ventana de carrera: dos altas simultáneas pasarían las dos (R3.5). |
| (ídem) | Solo `UNIQUE` | No permite mostrar el duplicado junto con otros errores, porque el insert ni se intenta (R2.6 con R3.4, decidido en esta fase). |
| Ordenar en JS con `Intl.Collator('es', { sensitivity: 'base' })` | `ORDER BY` con una collation ICU no determinística en Postgres | Exige crear la collation en la migración y solo se puede probar contra la base. En una función pura se prueba en milisegundos. |
| Número por `GENERATED ALWAYS AS IDENTITY` | `max(numero) + 1` con bloqueo | Se aceptaron huecos. La identidad es segura con altas simultáneas sin bloquear la tabla. |
| Fecha calculada en Node con reloj inyectado | `DEFAULT current_date` en la base | `current_date` usa la zona de la sesión de Postgres (UTC en el contenedor), no la de la máquina de la app (R1.6). Además no se puede fijar en un test. |
| Una base por archivo de test, creada desde una plantilla | Una base compartida con truncate | Los archivos corren en paralelo y se pisarían. |
| (ídem) | Transacción que se deshace por test | R3.5 necesita dos conexiones que hagan commit de verdad para probar la carrera. |
| Servidor e2e propio con Testcontainers | Pedir `docker compose up` antes del e2e | Rompe la regla de que el comando se basta solo. |
| `compose.yaml` con volumen, solo para uso a mano | Nada (que cada uno levante su Postgres) | R5.1 pide que los socios sobrevivan a un reinicio de la app, y un contenedor sin volumen los pierde al bajarse. |

## Riesgos y preguntas abiertas

- **Dependencias nuevas**: `pg` y `esbuild` (de ejecución); `@types/pg` y
  `@testcontainers/postgresql` (de desarrollo). Las instala la primera tarea que las use, no este
  documento.
- **Cada corrida de Vitest necesita Docker**, también para los tests puros, porque el `globalSetup`
  es global. Es lo que pide el contrato («el comando de corrección levanta lo que necesita»), pero
  sin Docker ni los tests del dominio corren. Si molesta, se puede separar en dos proyectos de
  Vitest más adelante.
- **Cambios de configuración que trae la feature:** `tsconfig.json` (los tres flags de arriba),
  `vitest.config.ts` (`globalSetup`), `playwright.config.ts` (defaults de `baseURL` y `webServer`),
  `.env.example` (nace con `DATABASE_URL` y `PORT`) y `compose.yaml`. Los hacen las tareas que los
  necesitan.
- **El contrato queda desactualizado al cerrar.** La higiene dice que, si aparece una herramienta de
  migraciones, gana una pierna de «migraciones desde cero». Con este diseño, el `globalSetup` ya las
  aplica desde cero en cada corrida de corrección. Ese párrafo del `CLAUDE.md` se ajusta con
  `harness-init` en modo revisión cuando exista el runner, no desde esta feature.
- **Que no cargue la lista al abrir la pantalla no tiene criterio.** El diseño elige no mostrar el
  mensaje de lista vacía (sería falso) y no muestra nada más. Si querés un mensaje visible para ese
  caso, es una enmienda a R4, o una entrada en `docs/pendientes.md` para otra feature.

## Enmiendas
