# Design — Baja de socios

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-02) · enmendado (2026-12-02): R1.2, R1.3, R1.12, R1.13, R1.14, R1.15, R4.11, R4.12, R4.13, R4.14, R4.15, R4.16, R4.17

## Resumen de la solución

`socios` gana una columna `fecha_baja`, vacía mientras el socio está activo, y la unicidad del
documento pasa a un índice parcial que abarca solo a los activos. El repositorio suma una operación
de baja y filtra por activos al listar y al buscar un documento. Un caso de uso nuevo pone la fecha
y el servidor lo expone como `POST /api/socios/<número>/baja`. El cliente agrega un botón por fila,
pide el motivo con `window.prompt`, manda la baja y recarga la lista. El motivo es obligatorio y se
guarda en una columna `motivo_baja`, en una migración aparte; la regla es una función pura que usan
el cliente y el servidor. Tres avisos independientes van entre el título «Socios» y la tabla: el de
baja fallida y el de motivo faltante, que duran un intento, y el de lista desactualizada, que dura
hasta una recarga exitosa. No se agregan dependencias.

## Superficie

- **Navegable.** Es la pantalla de la feature anterior: `npm start` la sirve en
  `http://localhost:3000` y, para el paso 7, Playwright arranca `node end2end/servidor-e2e.ts` en
  `http://localhost:4173`, con un Postgres descartable.

## Referencia visual

- **Ninguna.** Antes de cerrar igual se mira la app.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `migraciones/0002_baja_de_socios.sql` (nueva) | Agrega `fecha_baja` y cambia la unicidad del documento por un índice solo de activos | Postgres 16 | R2.5, R3.1, R3.3 |
| `migraciones/0003_motivo_de_baja.sql` (nueva) | Agrega `motivo_baja` | Postgres 16 | R1.14, R4.14 |
| `src/dominio/baja.ts` (nueva) | Funciones puras: el texto de la confirmación; recortar y validar el motivo | nada | R1.12, R1.15, R4.11, R4.12 |
| `src/datos/repositorio.ts` | Suma `darDeBaja`; `listar` y `existeDocumento` miran solo a los activos | `pg` | R1.13, R1.14, R1.6, R2.1, R2.2, R2.4, R3.1, R3.3, R3.5, R3.6, R4.4, R4.7, R4.14, R4.15 |
| `src/aplicacion/baja-socio.ts` (nueva) | Caso de uso: valida el motivo, pone la fecha local del reloj y da de baja en el repositorio | `fecha.ts`, `baja.ts`, repositorio, reloj | R1.13, R1.14, R1.15, R1.5, R4.3, R4.4, R4.11 |
| `src/aplicacion/alta-socio.ts` | Sin cambios: usa `existeDocumento` y traduce `DocumentoDuplicado` | — | R3.2, R3.4 |
| `src/servidor/app.ts` | Suma la ruta de baja, con el motivo en el cuerpo | caso de uso | R1.13, R1.14, R4.3, R4.11 |
| `src/cliente/index.html` | Título enfocable, tres avisos bajo él y columna «Acciones» | nada | R1.10, R4.1, R4.12, R5.1 |
| `src/cliente/vista.ts` | Pinta el botón por fila; muestra y oculta los avisos; enfoca el título | `baja.ts`, `fecha.ts` | R1.1, R1.10, R2.3, R4.1, R4.12, R5.1 |
| `src/cliente/app.ts` | Pide el motivo, manda la baja, recarga y decide qué aviso va | `vista.ts`, `baja.ts`, `fetch`, `prompt` | R1.4, R1.8–R1.13, R4.1, R4.2, R4.6, R4.8–R4.13, R4.16, R4.17, R5.1–R5.6, R5.9, R5.10 |

## Flujo de datos

**Baja**

1. El usuario aprieta «Dar de baja». `app.ts` llama a `prompt(textoConfirmacion(socio), '')`
   (R1.12). Con Cancelar devuelve `null` y termina, sin pedir nada (R1.4).
2. Con Aceptar, oculta el aviso de baja fallida (R4.8) y pasa lo escrito por `validarMotivo`. Vacío:
   muestra el aviso de motivo faltante y termina, sin pedir nada (R4.11–R4.13). No vacío: oculta ese
   aviso (R4.16) y hace `POST /api/socios/<número>/baja` con `{ motivo }` recortado. No toca el
   formulario, sus errores ni la falla general (R1.8, R1.9).
3. `darDeBaja` vuelve a validar el motivo: vacío, `422` sin tocar la base. Si es válido, calcula
   `fechaLocal(reloj())` y pasa los dos al repositorio, que los fija solo si el socio sigue activo
   (R1.14, R4.4, R4.7, R4.14, R4.15). Si el número no existe, responde `404`.
4. `204`, también si ya estaba de baja (R4.6): enfoca el título (R1.10) y recarga la lista.
5. Cualquier otra respuesta, o `fetch` rechazado: muestra la baja fallida (R4.1) y no recarga
   (R4.2).

**Recarga, tras un alta o una baja**

1. Pide `GET /api/socios` con el contador `ultimoPedido` que ya existe.
2. Sale bien y es el pedido más nuevo: pinta la lista (R1.11, R4.10) y oculta el aviso de lista
   desactualizada (R5.6). Si ya se pidió otra, se descarta.
3. Falla y es el pedido más nuevo: registra el error en la consola, muestra el aviso (R5.1, R5.2) y
   no toca la tabla (R5.9). Si ya se pidió otra, solo va a la consola (R5.5).

**Alta:** `guardar` oculta además la baja fallida (R4.9) y el motivo faltante (R4.17), no el aviso de
lista desactualizada (R5.10). Tras un `201` usa la recarga de arriba. La carga al abrir no usa el aviso: si falla, sigue
yendo a la consola.

## Interfaces

```ts
// src/dominio/baja.ts
export function textoConfirmacion(socio: Pick<Socio, 'numero' | 'nombre' | 'apellido'>): string
// '¿Dar de baja a Pérez, Ana (socio 12)? Escribí el motivo.'
export const MOTIVO_OBLIGATORIO = 'Escribí el motivo de la baja.'
/** Recorta los bordes. Error si queda vacío. */
export function validarMotivo(texto: string): { ok: true; motivo: string } | { ok: false }

// src/datos/repositorio.ts — se agrega a Repositorio
/** false si no hay socio con ese número. Si ya estaba de baja, true y conserva su fecha y motivo. */
darDeBaja(numero: number, baja: { fecha: string; motivo: string }): Promise<boolean>
// existeDocumento y listar conservan su firma, y pasan a mirar solo a los activos.

// src/aplicacion/baja-socio.ts
export type ResultadoBaja = 'hecha' | 'inexistente' | 'sin-motivo'
export function darDeBaja(
  numero: number,
  motivo: string, // tal como llegó
  deps: { repositorio: Repositorio; reloj: () => Date },
): Promise<ResultadoBaja> // las fallas del repositorio se propagan

// src/cliente/vista.ts
export function pintarLista(
  socios: readonly SocioListado[],
  alPedirBaja: (socio: SocioListado) => void,
): void
export const FALLA_AL_DAR_DE_BAJA = 'No se pudo dar de baja, probá de nuevo.'
export const LISTA_DESACTUALIZADA = 'La lista puede estar desactualizada, recargá la página.'
export function mostrarFallaBaja(): void
export function ocultarFallaBaja(): void
export function mostrarFaltaMotivo(): void // con MOTIVO_OBLIGATORIO
export function ocultarFaltaMotivo(): void
export function mostrarListaDesactualizada(): void
export function ocultarListaDesactualizada(): void
export function enfocarTituloSocios(): void
```

**API HTTP**

| Ruta | Respuesta |
|------|-----------|
| `POST /api/socios/<número>/baja` (`<número>`: solo dígitos; cuerpo JSON `{ motivo }`) | `204` hecha o ya estaba · `400` si el cuerpo no es JSON · `422 { errores: { motivo } }` si está vacío · `404` inexistente · `500 { error: 'falla' }` ante otra falla |

Un motivo ausente o que no sea texto se trata como vacío. Otro método u otra forma de número: `404`, como toda ruta desconocida. Un número que no entra en un
`integer` de Postgres da `500`. Para el cliente es una falla igual (R4.3).

**HTML:** `<h2 id="titulo-socios" tabindex="-1">`, seguido de `<p id="falla-baja" role="alert" hidden>`,
`<p id="falta-motivo" role="alert" hidden>` y `<p id="lista-desactualizada" role="alert" hidden>`, antes de `#lista-vacia` y de la tabla. La
tabla suma el encabezado «Acciones», y cada fila una quinta celda con `<button type="button">`.

## Modelos de datos

```sql
-- migraciones/0002_baja_de_socios.sql
ALTER TABLE socios ADD COLUMN fecha_baja date;
ALTER TABLE socios DROP CONSTRAINT socios_documento_key;
CREATE UNIQUE INDEX socios_documento_key ON socios (documento) WHERE fecha_baja IS NULL;
```

```sql
-- migraciones/0003_motivo_de_baja.sql
ALTER TABLE socios ADD COLUMN motivo_baja text
  CHECK (motivo_baja <> '')
  CHECK (motivo_baja IS NULL OR fecha_baja IS NOT NULL);
```

```sql
-- repositorio.darDeBaja
UPDATE socios
SET fecha_baja = COALESCE(fecha_baja, $2),
    motivo_baja = CASE WHEN fecha_baja IS NULL THEN $3 ELSE motivo_baja END
WHERE numero = $1
```

**Invariantes**
- Activo es `fecha_baja IS NULL`. Los socios que ya existían quedan con `NULL`, o sea activos (R2.5).
- A lo sumo un activo por documento; los de baja no cuentan.
- El índice conserva el nombre `socios_documento_key`: Postgres lo informa en el error `23505` y
  `esDocumentoRepetido` lo reconoce por ese nombre. Con otro, el alta simultánea daría `500`.
- Es una sola sentencia: la segunda de dos bajas simultáneas espera el bloqueo de la fila, relee la
  fecha y el motivo ya puestos y los conserva (R4.7, R4.15).
- El motivo depende de si el socio sigue activo, no de que la columna esté vacía: repetir una baja
  registrada sin motivo no se lo agrega (R4.14).
- `motivo_baja` puede ser `NULL` con `fecha_baja` puesta: son las bajas anteriores a `0003`.
- `0002` está commiteada y no se edita.
- `Socio` y `SocioListado` no cambian: `fecha_baja` y `motivo_baja` no salen de la base.

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| La base falla durante la baja | `500`; aviso de baja fallida, lista sin cambios | R4.1, R4.2 |
| `fetch` de la baja rechazado (red caída) | Igual que el `500`; el error va a la consola | R4.1, R4.2 |
| Número inexistente | `404`; igual que una falla | R4.3 |
| Motivo vacío en el cliente | Aviso de motivo faltante; no hay `POST` y la lista no cambia | R4.11, R4.12, R4.13 |
| Motivo vacío en el servidor | `422`, sin tocar la base. El cliente propio nunca lo manda; si pasara, lo trata como baja fallida | R4.11 |
| Cuerpo que no es JSON | `400`, sin tocar la base; ídem | — |
| Socio ya de baja | `204`; conserva la fecha y el motivo, recarga sin aviso | R4.4, R4.6, R4.10, R4.14 |
| Dos bajas a la vez | Las dos `204`; quedan la primera fecha y el primer motivo | R4.7, R4.15 |
| Falla la recarga tras un alta | Aviso de lista desactualizada; no la falla de guardado | R5.1, R5.3 |
| Falla la recarga tras una baja | Aviso de lista desactualizada; no la baja fallida; la fila queda | R5.2, R5.4, R5.9 |
| Falla una recarga con otra más nueva pedida | Solo consola | R5.5 |
| Intento nuevo con el aviso a la vista | El aviso sigue; puede convivir con la baja fallida | R5.10 |
| Dos altas a la vez con el documento de un socio de baja | Una se guarda; la otra, `422` con `documentoDuplicado` | R3.3, R3.4 |

## Estrategia de testing

**DOM de pruebas: jsdom**, ya activo. `cliente.test` reemplaza `fetch` y `window.prompt` con
`vi.fn`. **Ningún criterio queda como «solo e2e».**

**Contra la base real** (Postgres de Testcontainers, una base por archivo desde `plantilla`,
`TRUNCATE socios RESTART IDENTITY` antes de cada test) corren `migrar.test`, `repositorio.test`,
`alta-socio.test`, `baja-socio.test` y `app.test`: R1.5, R1.6, R1.13 a R1.15, R2.1, R2.2, R2.4, R2.5, todo
R3, R4.3, R4.4, R4.7, R4.11, R4.14 y R4.15. Las carreras usan dos pools. El reloj se inyecta. `migrar.test` usa una base
vacía y una carpeta temporal con solo `0001` para cargar datos antes de aplicar `0002`.

Orden sugerido (TDD):

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `migrar.test` — datos previos | Con `0001` y socios cargados, aplicar `0002` los deja activos en `listar` | R2.5 |
| `migrar.test` — bajas previas | Con `0001` y `0002` y un socio de baja, aplicar `0003` lo deja igual y sin motivo | R4.14 |
| `baja.test` — texto | Pérez, Ana, 12 da el texto exacto, con «Escribí el motivo.» | R1.12 |
| `baja.test` — motivo | `'  Se mudó  '` da `'Se mudó'`; `''` y `'   '` dan error | R1.15, R4.11 |
| `repositorio.test` — baja | La fila queda con su fecha y su motivo, y los demás datos iguales | R1.13, R1.14, R1.6 |
| `repositorio.test` — listar | Trae a los activos y no al de baja | R2.1, R2.2 |
| `repositorio.test` — reinicio | Con otro pool, el de baja sigue sin listarse | R2.4 |
| `repositorio.test` — repetida | La segunda baja da `true` y conserva la primera fecha y el primer motivo | R4.4, R4.14 |
| `repositorio.test` — previa sin motivo | Repetir una baja con fecha y sin motivo no se lo agrega | R4.14 |
| `repositorio.test` — bajas simultáneas | Con una transacción que retiene la fila con la primera fecha, la segunda espera y conserva fecha y motivo | R4.7, R4.15 |
| `repositorio.test` — inexistente | Da `false` y no cambia ninguna fila | R4.3 |
| `repositorio.test` — reingreso | Se inserta el mismo documento; número mayor; la fila vieja queda igual | R3.1, R3.5, R3.6 |
| `repositorio.test` — altas simultáneas | Con una fila de baja con ese documento, una entra y la otra lanza `DocumentoDuplicado` | R3.3 |
| `alta-socio.test` — reingreso | Con el documento de un socio de baja, da `creado` | R3.1 |
| `alta-socio.test` — activo | Con el documento, escrito con puntos, de un activo, da `documentoDuplicado`, aunque haya otro de baja | R3.2 |
| `alta-socio.test` — simultáneas | Con una fila de baja, una `creado` y la otra `documentoDuplicado` | R3.4 |
| `baja-socio.test` — fecha | Con `TZ` y reloj fijos a las 23:30 locales, queda ese día | R1.5 |
| `baja-socio.test` — resultados | `hecha`, también repetida; `inexistente`; una falla se propaga | R1.13, R4.3, R4.4 |
| `baja-socio.test` — motivo | Se guarda recortado; vacío da `sin-motivo` y la fila no cambia | R1.14, R1.15, R4.11 |
| `app.test` — baja | `204` y deja de estar en `GET /api/socios`; repetida con otro motivo, `204` y conserva el primero | R1.13, R1.14, R2.2, R4.14 |
| `app.test` — motivo | Vacío, ausente o no texto, `422` sin baja; cuerpo no JSON, `400` sin baja | R4.11 |
| `app.test` — fallas | `404` inexistente; `500` si el repositorio falla; `404` con número no numérico | R4.1, R4.3 |
| `cliente.test` — botón | Cada fila tiene «Dar de baja» | R1.1 |
| `cliente.test` — confirmación | Con dos socios, `prompt` recibe el texto de la fila apretada y `''`, y el `POST` es el de ese socio con el motivo | R1.12, R1.13, R1.14 |
| `cliente.test` — motivo vacío | Con `''` y con espacios: aviso exacto entre título y tabla, sin `POST`, lista igual | R4.11, R4.12, R4.13 |
| `cliente.test` — motivo, reintentos | Una baja aceptada con motivo o Guardar quitan el aviso; una con motivo vacío lo deja | R4.16, R4.17 |
| `cliente.test` — cancelar | No hay `POST` y la lista sigue igual | R1.4 |
| `cliente.test` — baja hecha | Tras `204`, la fila desaparece sin recargar la página | R1.11 |
| `cliente.test` — ya estaba | Tras `204`, la fila desaparece y no hay aviso de baja fallida | R4.6, R4.10 |
| `cliente.test` — formulario | Lo escrito y los errores siguen tras la baja | R1.8, R1.9 |
| `cliente.test` — foco | Tras `204`, el foco está en el título «Socios» | R1.10 |
| `cliente.test` — último | Tras la baja del único activo, se ve «Todavía no hay socios anotados.» | R2.3 |
| `cliente.test` — documento activo | Un `422` pinta el mensaje exacto debajo de Documento | R3.2, R3.4 |
| `cliente.test` — falla | Con `500`, `404` o red caída: aviso entre título y tabla, lista igual | R4.1, R4.2, R4.3 |
| `cliente.test` — reintentos | Una baja aceptada o Guardar ocultan la baja fallida | R4.8, R4.9 |
| `cliente.test` — recarga tras alta | Con `500` o red caída: aviso exacto y no la falla de guardado | R5.1, R5.3 |
| `cliente.test` — recarga tras baja | Ídem: aviso, sin baja fallida, la fila sigue | R5.2, R5.4, R5.9 |
| `cliente.test` — recarga vieja | Falla la más vieja con otra pedida: sin aviso | R5.5 |
| `cliente.test` — recuperación | Una recarga exitosa quita el aviso; si es vieja, no | R5.6 |
| `cliente.test` — se mantiene | Con el aviso visible, un alta con `422` y una baja con `500` no lo quitan | R5.10 |

**Tests que cambian porque cambió lo que describen**
- `migrar.test`: la lista de migraciones registradas suma `0002` y `0003`, y el test de R2.5 espera
  también `motivo_baja` en `NULL`, porque aplica la carpeta real.
- `baja.test`: el texto exacto suma «Escribí el motivo.» (cambia lo que T2 fijó).
- `repositorio.test`, `baja-socio.test` y `app.test`: las bajas pasan el motivo, y los repositorios
  falsos de `alta-socio.test` toman la firma nueva (cambia la forma de lo que hicieron T3 a T6, no lo
  que verifican sobre la fecha).
- `cliente.test`: las filas pasan de cuatro a cinco celdas, y el test de la recarga fallida tras un
  alta (P1) pasa a esperar el aviso.
- `end2end/2026-11-30-alta-y-lista-de-socios/e1-alta-y-orden.spec.ts` compara las celdas exactas de
  cada fila: la quinta lo pone en rojo. Lo ajusta `e2e-test-writer` en el paso 7, no una tarea.
  El comando de corrección no corre el e2e, así que no afecta veredictos.

Casos borde sin criterio propio: apretar Aceptar en un socio que otra pestaña dio de baja y que fue
anotado de nuevo da de baja solo el número viejo, no el registro nuevo.

**Paso 7:** aplica. La app corre en el puerto 4173.

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Columna `fecha_baja` | Tabla aparte de bajas | Duplica el esquema y obliga a copiar y borrar en cada baja |
| (ídem) | Columna `activo` más fecha | Dos datos que pueden contradecirse; la fecha ya lo dice |
| Índice único parcial | Solo consultar antes de insertar | Dos altas simultáneas pasarían la consulta (R3.3) |
| Mismo nombre de índice | Nombre nuevo y ajustar `esDocumentoRepetido` | Cambia código sin ganar nada |
| `COALESCE` en un `UPDATE` | Leer y después escribir | Carrera entre las dos bajas (R4.7) |
| `POST …/baja` | `DELETE /api/socios/<número>` | No se borra nada; `DELETE` sugeriría lo contrario |
| `204` si ya estaba de baja | `409` | El resultado es el pedido y no lleva aviso (R4.6) |
| La fila queda si falla la recarga | Quitarla localmente | Duplica en el cliente la lógica de la lista; el aviso ya advierte (R5.9) |
| Dos avisos separados | Uno compartido | Tienen duraciones distintas (R4.8, R5.10) y pueden convivir |
| `window.prompt` | Formulario propio en la página | Más estados y casos; se eligió el cuadro del navegador |
| Validar el motivo en cliente y servidor, con la misma función | Solo en el servidor | Con la red caída, un motivo vacío mostraría la baja fallida y no el aviso de R4.12 |
| `CASE` por activo para el motivo | `COALESCE` sobre el motivo | Repetir una baja previa sin motivo se lo agregaría (R4.14) |
| Migración `0003` | Editar `0002` | Está commiteada; el contrato lo prohíbe |
| `motivo_baja` sin obligar por `CHECK` cuando hay fecha | `CHECK` que lo exija | Las bajas anteriores a `0003` no lo tienen y la migración fallaría |
| Quinta celda con el botón | Botón dentro de otra celda | Mezcla dato y acción, y también rompe tests existentes |

## Riesgos y preguntas abiertas

- **`window.prompt` es una sola línea** y su aspecto lo decide el navegador. Si el usuario bloquea los
  diálogos de la página, devuelve `null` y cuenta como cancelar.
- **Cada tarea tiene que dejar el repo en verde**: cambiar la firma de `darDeBaja` toca a la vez
  repositorio, caso de uso, servidor y tests. El plan lo tiene que partir teniéndolo en cuenta.
- **La migración no tiene vuelta atrás automática.** Tras un reingreso, restaurar la unicidad total
  fallaría por los documentos repetidos.
- **Apretar varias veces rápido** manda varias bajas del mismo socio. Es inocuo (R4.4), y cada una
  pide su confirmación.
- **Al recargar la lista se recrean los botones**: si el foco estaba en uno tras un alta, se pierde.
  No hay criterio para eso y tras una baja lo resuelve R1.10.

## Enmiendas

- 2026-12-02 · R1.2, R1.3, R1.12 a R1.15, R4.11 a R4.17 (todas las secciones) · la baja guarda un
  motivo obligatorio: `prompt` en lugar de `confirm`, migración `0003`, motivo en la API y aviso nuevo
  · pedido de la persona entre T6 y T7
