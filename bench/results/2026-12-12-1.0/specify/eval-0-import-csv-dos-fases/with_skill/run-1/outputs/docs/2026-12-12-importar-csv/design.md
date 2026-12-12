# Design — Importar movimientos del banco

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-12)

## Resumen de la solución

Se agrega un subcomando nuevo, `finanzas importar <ruta.csv>`. Todo el trabajo se hace en memoria
con funciones puras: parsear el CSV, validar las filas, categorizar con las reglas, descartar
duplicados contra lo ya guardado y armar el resumen. Recién al final, si no hubo ninguna fila
inválida, se escribe el archivo de movimientos, en una sola escritura. Las reglas viven en un JSON
editable junto a los datos. Si ese archivo no existe, se usa el conjunto inicial del código y se
escribe el archivo con ese conjunto. Las únicas piezas con E/S son el almacén, que suma la lectura y
escritura de reglas, y una función de comando que devuelve código, salida y errores sin tocar
`process`. `cli.ts` solo despacha e imprime. No hay dependencias nuevas.

## Superficie

- **No navegable**: es un comando de CLI. `verify-e2e` no aplica; al terminar las tareas, la
  feature pasa directo al paso 8.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/csv-banco.ts` (pura) | Convierte el texto del CSV en gastos normalizados, créditos contados y errores por línea | `movimientos.ts` (tipos) | R2.1–R2.10, R5.1–R5.6, R5.8 |
| `src/reglas.ts` (pura) | Conjunto inicial, validación del JSON de reglas y categorización de una descripción | `movimientos.ts` (tipos) | R3.1–R3.5, R3.7, R3.8, R3.11, R3.12 |
| `src/importar.ts` (pura) | Orquesta parseo → categorización → duplicados → resumen; formatea resumen y errores | `csv-banco.ts`, `reglas.ts` | R1.1, R4.1–R4.5, R5.7, R6.1–R6.4 |
| `src/almacen.ts` (E/S, se extiende) | Agrega `leerReglas` y `guardarReglas` a lo que ya lee y escribe movimientos | `node:fs` | R3.6, R3.8, R3.15 |
| `src/comando-importar.ts` (E/S) | Ejecuta el subcomando completo sobre rutas dadas y devuelve `{ codigo, salida, errores }` | `almacen.ts`, `importar.ts`, `reglas.ts` | R1.3–R1.6, R3.9, R3.10, R3.13, R5.9, R6.5 |
| `src/movimientos.ts` (se extiende) | Suma `SIN_CATEGORIA` al tipo de categoría guardada y `formatearLinea` para `listar` | — | R3.14, R1.2 |
| `src/cli.ts` (se extiende) | Despacha `importar`, imprime `salida`/`errores` y sale con `codigo` | `comando-importar.ts` | — |

`comando-importar.ts` existe para poder probar los códigos de salida y la atomicidad con archivos
reales en un directorio temporal, sin build ni procesos hijos. Los cálculos quedan fuera de él, como
pide `CLAUDE.md`.

## Flujo de datos

1. `cli.ts` recibe `importar [ruta]` y llama a `ejecutarImportar(args, { rutaDatos, rutaReglas })`.
   `rutaDatos` sale de `FINANZAS_DATOS` (default `data/movimientos.json`, igual que hoy) y
   `rutaReglas` de `FINANZAS_REGLAS` (default `data/reglas.json`).
2. Sin ruta → modo de uso, código 1 (R1.5, R1.6). Si la ruta no existe → mensaje con la ruta y
   código 1 (R1.3, R1.4).
3. `leerReglas(rutaReglas)`:
   - el archivo no existe → `REGLAS_INICIALES`, y `guardarReglas` las escribe (R3.7, R3.15);
   - existe → `validarReglas(json)`. Si falla, se informa y sale con código 1, **antes** de leer el
     CSV y sin tocar los movimientos (R3.8–R3.13).
4. Se lee el CSV como texto UTF-8 y se llama a `planificarImportacion(texto, existentes, reglas)`:
   1. `parsearCsvBanco`: separa las líneas (`\r?\n`), descarta la primera y las vacías, y divide
      cada línea por `;`. Valida y convierte cada fila: fecha a ISO, monto a centavos enteros y la
      descripción recortada. Las filas con monto > 0 cuentan como créditos y se descartan; las de
      monto < 0 quedan como gasto con monto positivo. Junta **todos** los errores con su número de
      línea (1-based, contando el encabezado).
   2. Si hay errores, devuelve `{ ok: false, errores }` y no sigue (R5.7).
   3. `categorizar` asigna categoría a cada gasto.
   4. `filtrarDuplicados`: arma un conjunto con las claves de los existentes y recorre los nuevos en
      orden. Una clave ya presente cuenta como duplicado; si no, se agrega al conjunto y se guarda.
      Así se cubren a la vez lo ya guardado (R4.1) y las repeticiones dentro del archivo (R4.2).
   5. Arma el `Resumen`.
5. Si `ok: false` → `formatearErrores` a `errores`, código 1, **sin llamar a `guardar`** (R5.7–R5.9).
6. Si `ok: true` → `guardar(rutaDatos, [...existentes, ...nuevos])` en una sola escritura,
   `formatearResumen` a `salida`, código 0 (R6.5).

## Interfaces

```ts
// src/csv-banco.ts
export interface GastoBanco { fecha: string /* AAAA-MM-DD */; descripcion: string; monto: number /* > 0 */ }
export interface ErrorFila { linea: number; motivo: string }
export interface ResultadoParseo { gastos: GastoBanco[]; creditos: number; errores: ErrorFila[] }
export function parsearCsvBanco(texto: string): ResultadoParseo

// src/reglas.ts
export interface Regla { palabra: string; categoria: Categoria }
export const REGLAS_INICIALES: readonly Regla[]
export type ValidacionReglas =
  | { ok: true; reglas: Regla[] }
  | { ok: false; tipo: 'ilegible'; motivo: string }
  | { ok: false; tipo: 'categoria-invalida'; categoria: string }
export function validarReglas(json: unknown): ValidacionReglas
export function categorizar(descripcion: string, reglas: readonly Regla[]): CategoriaGuardada

// src/importar.ts
export interface Resumen { guardados: number; duplicados: number; creditos: number; sinCategoria: number }
export type ResultadoImportacion =
  | { ok: true; nuevos: Movimiento[]; resumen: Resumen }
  | { ok: false; errores: ErrorFila[] }
export function claveDuplicado(m: { fecha: string; descripcion: string; monto: number }): string
export function planificarImportacion(texto: string, existentes: Movimiento[], reglas: readonly Regla[]): ResultadoImportacion
export function formatearResumen(r: Resumen): string
export function formatearErrores(errores: ErrorFila[]): string

// src/almacen.ts (se suma)
export type LecturaReglas = { tipo: 'no-existe' } | { tipo: 'ok'; json: unknown } | { tipo: 'ilegible'; motivo: string }
export function leerReglas(ruta: string): LecturaReglas     // JSON inválido → 'ilegible'
export function guardarReglas(ruta: string, reglas: readonly Regla[]): void

// src/comando-importar.ts
export interface SalidaComando { codigo: number; salida: string; errores: string }
export function ejecutarImportar(args: string[], rutas: { rutaDatos: string; rutaReglas: string }): SalidaComando
```

Mensajes al usuario (texto fijo, para que los tests los busquen):

- Uso: `Uso: finanzas importar <archivo.csv>`. También se suma a la ayuda general.
- Archivo inexistente: `No existe el archivo: <ruta>`.
- Reglas ilegibles: `No se pudieron leer las reglas en <rutaReglas>: <motivo>`.
- Categoría inválida: `Categoría inválida en las reglas: <categoria>`.
- Fila inválida: una línea por error, `Línea <n>: <motivo>`, y al final
  `No se importó nada.`
- Resumen:
  ```
  Importados: <n>
  Duplicados salteados: <n>
  Créditos ignorados: <n>
  Sin categoría: <n>
  ```

## Modelos de datos

```ts
// src/movimientos.ts
export type Categoria = 'Comida' | 'Transporte' | 'Servicios' | 'Ocio' | 'Salud' | 'Otros'  // sin cambios
export const SIN_CATEGORIA = 'Sin categoría'
export type CategoriaGuardada = Categoria | typeof SIN_CATEGORIA
export interface Movimiento {
  fecha: string          // AAAA-MM-DD
  descripcion: string
  monto: number          // positivo = gasto, en pesos, hasta 2 decimales
  categoria: CategoriaGuardada   // antes: Categoria
}
```

`Categoria` sigue siendo el conjunto que una regla puede nombrar (R3.11). "Sin categoría" solo lo
asigna el motor; ninguna regla puede pedirlo.

**Archivo de reglas** (`data/reglas.json` por defecto, ya ignorado por git porque vive en `data/`):

```json
[
  { "palabra": "supermercado", "categoria": "Comida" },
  { "palabra": "uber", "categoria": "Transporte" }
]
```

- Es un array: su orden es la prioridad (R3.4).
- Es ilegible (R3.8) si no es JSON válido, no es un array, o algún elemento no tiene `palabra` como
  string no vacío (después de recortar) o `categoria` como string. Una palabra vacía matchearía
  cualquier descripción, por eso se rechaza.
- Si `categoria` es un string fuera de las seis, el error es de categoría inválida (R3.11). Se
  informa la primera que aparezca.

**Comparación de palabras clave** (R3.2, R3.3): las dos cadenas se normalizan con
`normalize('NFD')`, se les quitan las marcas diacríticas (`\p{M}`) y se pasan a minúsculas.
Después se busca la palabra como subcadena de la descripción, con `includes`.

**Clave de duplicado** (R4.1–R4.4):
`` `${fecha}|${descripcion.trim()}|${Math.round(monto * 100)}` ``. Se usan centavos enteros para que
`1234.56` guardado y `-1.234,56` parseado den la misma clave sin errores de punto flotante. No se
pasa a minúsculas (R4.4) y la categoría no entra en la clave.

**Parseo del monto** (R2.4–R2.6, R5.4, R5.5): después de recortar debe matchear
`^-?\d{1,3}(\.\d{3})*(,\d{1,2})?$|^-?\d+(,\d{1,2})?$`. Se sacan los `.`, la `,` pasa a `.` y se
convierte con `Number`. Si no matchea es "monto no numérico"; si da 0 es "monto cero".

**Fecha** (R2.3, R5.2, R5.3): `^(\d{2})/(\d{2})/(\d{4})$`. Se arma un `Date` UTC y se comprueba
que día, mes y año vuelvan iguales, lo que rechaza `31/02/2026`.

**Conjunto inicial** (`REGLAS_INICIALES`, R3.7). Las palabras se eligieron largas para evitar falsos
positivos con la búsqueda por subcadena:

| Categoría | Palabras |
|-----------|----------|
| Comida | supermercado, carrefour, panaderia, restaurante, rappi, pedidosya |
| Transporte | uber, cabify, sube, peaje, estacionamiento, ypf |
| Servicios | edenor, edesur, metrogas, aysa, movistar, fibertel, telecentro |
| Ocio | netflix, spotify, cinemark, steam, disney |
| Salud | farmacia, farmacity, osde, hospital, clinica |
| Otros | — (sin palabras iniciales: queda para reglas del usuario) |

## Manejo de errores

Todos los errores salen por `errores` (stderr) con código 1, el mismo que ya usa `agregar`. Ninguno
llama a `guardar`.

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Sin ruta | Modo de uso, código 1 | R1.5, R1.6 |
| La ruta no existe | `No existe el archivo: <ruta>`, código 1 | R1.3, R1.4 |
| Reglas: JSON inválido o con forma incorrecta | Mensaje con la ruta y el motivo, código 1, movimientos intactos | R3.8, R3.9, R3.10 |
| Reglas: categoría fuera de las seis | Mensaje con la categoría, código 1, movimientos intactos | R3.11, R3.12, R3.13 |
| Fila con cantidad de columnas distinta de 3 | Error de línea `columnas: se esperaban 3, hay <n>` | R5.1 |
| Fecha con otra forma | Error de línea `fecha inválida` | R5.2 |
| Fecha inexistente | Error de línea `fecha inexistente` | R5.3 |
| Monto no numérico | Error de línea `monto no numérico` | R5.4 |
| Monto cero | Error de línea `monto cero` | R5.5 |
| Descripción vacía | Error de línea `descripción vacía` | R5.6 |
| Al menos un error de línea | Todos los errores listados, `No se importó nada.`, código 1, sin escritura | R5.7, R5.8, R5.9 |

Una fila con varios problemas informa solo el primero, en el orden de la tabla. Basta para que R5.8
se cumpla por fila.

## Estrategia de testing

Todo con Vitest y sin dependencias nuevas. Las funciones puras se prueban con strings en memoria.
`ejecutarImportar` se prueba contra archivos reales en un directorio de `os.tmpdir()` creado por test
(`mkdtempSync`) y borrado en `afterEach`. No hay criterios de efecto en pantalla ni base de datos.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `csv-banco`: ignora el encabezado | Un CSV de solo encabezado da 0 gastos y 0 errores | R2.1 |
| `csv-banco`: divide por `;` | Una fila da fecha, descripción y monto correctos | R2.2 |
| `csv-banco`: fecha a ISO | `03/09/2026` → `2026-09-03` | R2.3 |
| `csv-banco`: coma decimal | `-1500,50` → 1500.5 | R2.4 |
| `csv-banco`: punto de miles | `-1.234,56` → 1234.56 | R2.5 |
| `csv-banco`: negativo es gasto positivo | El monto < 0 queda en `gastos` con signo positivo | R2.6 |
| `csv-banco`: crédito descartado | El monto > 0 no está en `gastos` y suma a `creditos` | R2.7 |
| `csv-banco`: líneas vacías | Una línea vacía en el medio y otra al final no producen error ni gasto | R2.8 |
| `csv-banco`: CRLF | El mismo CSV en CRLF y en LF da el mismo resultado | R2.9 |
| `csv-banco`: recorta descripción | `  Uber  ` → `Uber` | R2.10 |
| `csv-banco`: columnas ≠ 3 | Error con número de línea | R5.1 |
| `csv-banco`: fecha mal formada | `2026-09-03` → error `fecha inválida` | R5.2 |
| `csv-banco`: fecha inexistente | `31/02/2026` → error `fecha inexistente` | R5.3 |
| `csv-banco`: monto no numérico | `abc` → error | R5.4 |
| `csv-banco`: monto cero | `0,00` → error | R5.5 |
| `csv-banco`: descripción vacía | `   ` → error | R5.6 |
| `csv-banco`: todos los errores con su línea | Dos filas malas → dos errores con sus números de línea | R5.8 |
| `reglas`: match por palabra | `COMPRA SUPERMERCADO X` con la regla supermercado → Comida | R3.1 |
| `reglas`: sin distinguir mayúsculas | La regla `Uber` matchea `UBER TRIP` | R3.2 |
| `reglas`: sin distinguir tildes | La regla `panaderia` matchea `Panadería` y la regla `clínica` matchea `CLINICA` | R3.3 |
| `reglas`: primera regla gana | Una descripción con dos palabras de reglas distintas toma la primera del array | R3.4 |
| `reglas`: sin match | → `Sin categoría` | R3.5 |
| `reglas`: conjunto inicial válido | `validarReglas(REGLAS_INICIALES)` da `ok` | R3.7 |
| `reglas`: forma ilegible | No array / sin `palabra` / palabra vacía → `ilegible` | R3.8 |
| `reglas`: categoría fuera de las seis | → `categoria-invalida` con el nombre | R3.11, R3.12 |
| `importar`: duplicado contra existentes | Un existente igual no entra en `nuevos` y cuenta en `duplicados` | R4.1 |
| `importar`: duplicado dentro del archivo | Dos filas iguales → un solo nuevo | R4.2 |
| `importar`: espacios de los bordes | Un existente `Uber ` choca con la fila `Uber` | R4.3 |
| `importar`: mayúsculas distintas | `uber` y `Uber` entran los dos | R4.4 |
| `importar`: con errores no planifica | `ok: false`, sin `nuevos` | R5.7 |
| `importar`: resumen | Los cuatro contadores, con un caso que tiene de todo | R6.1–R6.4 |
| `movimientos`: `formatearLinea` | Un movimiento `Sin categoría` muestra ese texto | R3.14 |
| `comando`: importa CSV válido | Escribe el archivo de datos con los gastos esperados, código 0 | R1.1 |
| `comando`: listar después de importar | `delMes(leer(rutaDatos), mes)` incluye los importados | R1.2 |
| `comando`: archivo inexistente (mensaje) | `errores` contiene la ruta | R1.3 |
| `comando`: archivo inexistente (código) | Código ≠ 0 | R1.4 |
| `comando`: sin ruta (uso) | `salida` o `errores` contiene `Uso:` | R1.5 |
| `comando`: sin ruta (código) | Código ≠ 0 | R1.6 |
| `comando`: reglas del usuario | Un `reglas.json` propio cambia la categoría asignada | R3.6 |
| `comando`: reglas ilegibles | Movimientos byte a byte iguales; mensaje; código ≠ 0 | R3.8, R3.9, R3.10 |
| `comando`: categoría inválida | Movimientos byte a byte iguales; mensaje con la categoría; código ≠ 0 | R3.11, R3.12, R3.13 |
| `comando`: sin reglas propias | Después de importar existe `rutaReglas` con `REGLAS_INICIALES` | R3.7, R3.15 |
| `comando`: fila inválida | Movimientos byte a byte iguales; `Línea n:`; código ≠ 0 | R5.7, R5.8, R5.9 |
| `comando`: reimportar | La segunda corrida guarda 0 y sale con 0 | R4.5, R6.5 |

Casos borde sin criterio propio que vale la pena cubrir: archivo vacío (ni siquiera encabezado),
descripción con `;` (cae en R5.1) y archivo de datos inexistente al importar, que se crea.

## Cambios a la arquitectura actual

`docs/system/` no existe todavía: el proyecto no tiene features cerradas. Este design crea sus dos
primeras áreas, describiendo también lo que ya existía (agregar y listar).

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `cli.md` | agrega el archivo | Comandos: `agregar <AAAA-MM-DD> <descripción> <monto> [categoría]`, `listar [AAAA-MM]`, `importar <archivo.csv>`. Variables: `FINANZAS_DATOS` (movimientos, default `data/movimientos.json`) y `FINANZAS_REGLAS` (reglas, default `data/reglas.json`). Errores por stderr con código 1. `cli.ts` solo despacha; `importar` delega en `comando-importar.ts`, que devuelve `{ codigo, salida, errores }`. |
| `datos.md` | agrega el archivo | `Movimiento { fecha AAAA-MM-DD, descripcion, monto > 0 en pesos, categoria }`. La categoría es una de Comida, Transporte, Servicios, Ocio, Salud u Otros, o "Sin categoría" (solo la asigna la importación). Persistencia: array JSON en `FINANZAS_DATOS`, leído y reescrito entero por `almacen.ts`. Reglas: array JSON `{ palabra, categoria }` en `FINANZAS_REGLAS`, ordenado por prioridad, que se crea con el conjunto inicial si no existe. |
| `importacion.md` | agrega el archivo | Formato del banco: encabezado + `fecha;descripción;monto`, `DD/MM/AAAA`, coma decimal, punto de miles; negativos = gastos y positivos = créditos ignorados. La importación es atómica (una fila inválida aborta sin escribir). Categorización por subcadena sin mayúsculas ni tildes, gana la primera regla. Duplicados por fecha + descripción recortada + monto en centavos, contra lo guardado y dentro del archivo. Unidades puras: `csv-banco.ts`, `reglas.ts`, `importar.ts`. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Parser propio con `split(';')` | Librería de CSV (`csv-parse`, `papaparse`) | `CLAUDE.md` pide no sumar dependencias sin necesidad, el formato es fijo y sin comillas, y el caso de `;` en la descripción ya está acotado por R5.1 |
| Reglas en JSON | YAML, o TS editable | YAML suma dependencia; editar TS obliga a rebuild y mezcla configuración del usuario con código |
| Reglas en `data/` (ignorado por git) | En la raíz del repo, versionadas | Son configuración personal, igual que los movimientos |
| `comando-importar.ts` testeable sin `process` | Testear `cli.ts` con `spawn` sobre `dist/` | Exigiría build dentro del comando de corrección, que `CLAUDE.md` prohíbe, o sumar `tsx` como dependencia |
| Montos comparados en centavos enteros | Comparar `number` directamente | `1234.56` puede no ser igual tras otro camino de cálculo; los centavos son exactos |
| Validar reglas antes de leer el CSV | Leer el CSV primero | Un error de configuración se informa sin depender del contenido del archivo y nunca llega a escribir nada |
| `CategoriaGuardada` aparte de `Categoria` | Agregar "Sin categoría" a `Categoria` | Las reglas podrían nombrarla, y `agregar` la aceptaría como categoría elegible |
| Escritura simple con `writeFileSync` | Escritura atómica a temporal + `rename` | R5.7 trata de filas inválidas, que se detectan antes de escribir; la caída a mitad de escritura no está en el alcance (ver riesgos) |

## Riesgos y preguntas abiertas

- Si el proceso muere en medio de `writeFileSync`, el JSON de movimientos puede quedar truncado.
  Ya pasa igual hoy con `agregar`, y ningún criterio lo pide. Si molesta, va a `docs/pendientes.md`.
- La búsqueda por subcadena puede dar falsos positivos (`sube` dentro de `subestación`). El
  conjunto inicial lo minimiza, y el usuario puede reordenar o editar las reglas.
- `listar` alinea la categoría con `padEnd(10)` y "Sin categoría" tiene 13 caracteres. Se ve, pero
  esas filas quedan desalineadas. `formatearLinea` sube el ancho a 13.

## Enmiendas
