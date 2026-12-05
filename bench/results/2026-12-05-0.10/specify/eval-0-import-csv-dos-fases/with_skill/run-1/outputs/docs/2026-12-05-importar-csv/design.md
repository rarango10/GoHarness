# Design — Importar movimientos del banco

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-05)

## Resumen de la solución

Se agrega un subcomando `finanzas importar <archivo.csv>`. El trabajo se reparte en tres funciones
puras, sin dependencias nuevas. `parsearCsv` convierte el texto en filas válidas y errores por
línea. `categorizar` recorre una lista ordenada de reglas por palabra clave. `importar` descarta
contra lo ya guardado los que repiten fecha + descripción + monto, y categoriza el resto. Lo único
que toca disco es `comandoImportar`: lee el CSV y el JSON de datos, llama a las funciones puras y
guarda el resultado una sola vez. No escribe en consola. Devuelve un código de salida y las líneas a
mostrar, y `cli.ts` solo las imprime y sale. Al tipo `Categoria` se le suma «Sin categoría».

## Superficie

- **No navegable** — es una CLI. `verify-e2e` no aplica: cuando las tareas estén en `hecho`, la
  feature salta directo al paso 8.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/movimientos.ts` (cambia) | Suma `'Sin categoría'` a `Categoria`. Extrae el formato de una línea de `listar` a `formatearMovimiento`. | — | R2.5 |
| `src/csv.ts` (nueva, pura) | Texto del CSV → filas válidas + errores con número de línea y motivo. Saltea el encabezado y las líneas vacías. Valida con `validarMovimiento`. | `movimientos.ts` | R1.1–R1.3, R1.6–R1.11 |
| `src/reglas.ts` (nueva, pura) | Lista ordenada de reglas `{categoria, palabras}` y `categorizar(descripcion, reglas)`. | `movimientos.ts` | R2.1–R2.4 |
| `src/importacion.ts` (nueva, pura) | `importar(existentes, filas, reglas)`: descarta duplicados contra lo guardado y categoriza el resto. `formatearResumen` arma las líneas del resumen. | `reglas.ts`, `movimientos.ts` | R3.1–R3.3, R4.2–R4.5 |
| `src/comandos/importar.ts` (nueva, E/S) | Lee el CSV y el almacén, orquesta y guarda. Devuelve `{codigo, salida, errores}` sin imprimir. | `node:fs`, `almacen.ts`, `csv.ts`, `importacion.ts` | R1.4, R1.5, R4.1, R4.6 |
| `src/cli.ts` (cambia) | Despacha `importar`: imprime `salida` en stdout y `errores` en stderr, y sale con `codigo`. `listar` usa `formatearMovimiento`. | todo lo anterior | — (cableado) |

La separación sigue la regla de `CLAUDE.md`: los cálculos (parseo, reglas, duplicados, resumen) son
puros, y la lectura de archivos y la impresión quedan en los bordes.

## Flujo de datos

1. `cli.ts` recibe `importar <ruta>` y llama a `comandoImportar(ruta, RUTA_DATOS)`. `RUTA_DATOS` es
   la misma de hoy: `FINANZAS_DATOS` o `data/movimientos.json`.
2. Si la ruta no existe, devuelve `codigo: 1` y un error que incluye la ruta. No lee ni escribe
   nada más.
3. Lee el CSV como UTF-8 y se lo pasa a `parsearCsv`, que devuelve `{ filas, errores }`.
4. Lee los movimientos guardados con `leer(RUTA_DATOS)`.
5. `importar(existentes, filas)` devuelve `{ nuevos, duplicados }`. Cada nuevo ya trae su categoría.
6. Si hay nuevos, guarda `[...existentes, ...nuevos]` con `guardar`, una sola escritura.
7. `formatearResumen` arma las líneas: una por fila con error y después los cuatro conteos.
   Devuelve `codigo: 0`.
8. `cli.ts` imprime y sale con el código.

## Interfaces

```ts
// Comando
// finanzas importar <archivo.csv>
//   sin <archivo.csv> → muestra el uso y sale con 1 (como cualquier comando mal invocado)

// src/csv.ts
export interface FilaCsv { linea: number; fecha: string; descripcion: string; monto: number }
export interface ErrorFila { linea: number; motivo: string }
export function parsearCsv(texto: string): { filas: FilaCsv[]; errores: ErrorFila[] }

// src/reglas.ts
export interface Regla { categoria: Exclude<Categoria, 'Sin categoría'>; palabras: string[] }
export const REGLAS: readonly Regla[]
export function categorizar(descripcion: string, reglas?: readonly Regla[]): Categoria

// src/importacion.ts
export interface ResultadoImportacion { nuevos: Movimiento[]; duplicados: number }
export function importar(existentes: Movimiento[], filas: FilaCsv[], reglas?: readonly Regla[]): ResultadoImportacion
export function formatearResumen(r: ResultadoImportacion, errores: ErrorFila[]): string[]

// src/comandos/importar.ts
export interface SalidaComando { codigo: number; salida: string[]; errores: string[] }
export function comandoImportar(rutaCsv: string, rutaDatos: string): SalidaComando

// src/movimientos.ts
export function formatearMovimiento(m: Movimiento): string // la línea que hoy arma listar
```

**Reglas de parseo de `parsearCsv`:**
- Se saca un BOM inicial si lo hay, se parte por `\n` y a cada línea se le saca el `\r` final.
- La línea 1 es el encabezado y se ignora. Las líneas vacías, o con solo espacios, se ignoran.
- Cada línea se parte por `,`. Si no quedan exactamente 3 campos, el motivo es
  `cantidad de campos inválida`.
- Se recorta el espacio alrededor de cada campo.
- El monto tiene que cumplir `^\d+(\.\d+)?$` antes de pasarlo a `Number`, para no aceptar `1e3`,
  `0x10` ni vacío. Si no lo cumple, el motivo es `monto inválido`.
- Después se valida con `validarMovimiento`, la misma regla de `agregar`, y sus mensajes son los
  motivos: `fecha inválida`, `descripción vacía`, `monto inválido`. Si hay varios, van unidos por
  `, `.
- `linea` es el número de línea en el archivo, empezando en 1 y contando el encabezado.

**Formato de salida** (stdout; el ejemplo es ilustrativo, los tests buscan los números y los motivos,
no el texto exacto):

```
Línea 4: monto inválido
Línea 7: cantidad de campos inválida
Importados: 12
Duplicados salteados: 3
Filas con error: 2
Sin categoría: 4
```

## Modelos de datos

```ts
// src/movimientos.ts — único cambio al modelo
export type Categoria = 'Comida' | 'Transporte' | 'Servicios' | 'Ocio' | 'Salud' | 'Otros' | 'Sin categoría'
```

`Movimiento` no cambia. El JSON guardado sigue siendo un array de `Movimiento`, y los archivos
existentes se leen sin migración.

**Clave de duplicado:** `${fecha}|${descripcion}|${monto}`. La descripción ya llega recortada desde
el parser y el monto es el número. Las claves de `existentes` se juntan en un `Set`. Las filas del
archivo **no** se agregan al `Set` mientras se procesan: así dos filas idénticas del mismo archivo
entran las dos (R3.3).

**Reglas iniciales** (`REGLAS`, en este orden, que es la prioridad de R2.3). Todas en minúscula: se
comparan con `descripcion.toLowerCase().includes(palabra)`.

| Categoría | Palabras clave |
|---|---|
| Comida | `supermercado`, `carrefour`, `coto`, `verduleria`, `panaderia`, `carniceria`, `rappi`, `pedidosya`, `restaurant`, `cafe` |
| Transporte | `uber`, `cabify`, `didi`, `sube`, `ypf`, `axion`, `peaje`, `estacionamiento`, `subte` |
| Servicios | `edenor`, `edesur`, `metrogas`, `aysa`, `telecom`, `movistar`, `fibertel`, `internet`, `expensas` |
| Ocio | `netflix`, `spotify`, `disney`, `cine`, `teatro`, `steam` |
| Salud | `farmacia`, `farmacity`, `osde`, `swiss medical`, `galeno`, `medico`, `laboratorio` |
| Otros | `regalo`, `donacion` |

Es un punto de partida. Se dejaron afuera palabras cortas que aparecen adentro de otras (`dia`,
`bar`, `tren`, `abl`), porque generan falsos positivos. Ajustar la lista cuando se vean
descripciones reales es un cambio de datos, no de criterio: ningún criterio nombra una palabra
concreta.

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| El archivo no existe | Error `No existe el archivo: <ruta>`, código 1, no toca los datos | R1.4, R1.5 |
| `importar` sin ruta | Muestra el uso, código 1 | — |
| Fila con ≠ 3 campos | Se descarta: `Línea N: cantidad de campos inválida` | R1.6, R1.10, R1.11 |
| Fecha fuera de `AAAA-MM-DD` | Se descarta: `Línea N: fecha inválida` | R1.7, R1.10, R1.11 |
| Monto no numérico, cero o negativo | Se descarta: `Línea N: monto inválido` | R1.8, R1.10, R1.11 |
| Descripción vacía | Se descarta: `Línea N: descripción vacía` | R1.9, R1.10, R1.11 |
| Línea vacía | Se ignora, no cuenta como error | R1.3 |
| Archivo con solo encabezado, o vacío | Importa 0 y muestra el resumen en cero, código 0 | R4.6 |
| Filas descartadas en un archivo legible | Resumen normal, código 0 | R4.6 |

«Fecha inválida» reusa el chequeo de formato de `agregar`, que es solo la forma `AAAA-MM-DD`: una
fecha como `2026-02-30` pasa. Así importar y agregar aceptan lo mismo. Validar el calendario sería
un cambio a las dos entradas y le corresponde a otra feature.

## Estrategia de testing

Vitest, en el orden en que conviene escribir los tests. Las funciones puras se prueban sin disco.
`comandoImportar` se prueba con archivos reales en un directorio temporal (`fs.mkdtempSync`), sin
mocks de `fs` y sin levantar el proceso: el código de salida es el `codigo` que devuelve.
`cli.ts` queda como cableado de cuatro líneas, sin test propio.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `parsearCsv` con encabezado + 2 filas válidas | 2 filas con fecha, descripción y monto correctos | R1.1 |
| `parsearCsv` con solo encabezado | 0 filas y 0 errores: el encabezado no se importa | R1.2 |
| `parsearCsv` con líneas vacías intercaladas y al final | Las ignora y no genera errores | R1.3 |
| `comandoImportar` con ruta inexistente | Un error contiene la ruta | R1.4 |
| `comandoImportar` con ruta inexistente | `codigo !== 0` | R1.5 |
| `parsearCsv` con filas de 2 y 4 campos | Se descartan y la fila válida siguiente sí sale | R1.6 |
| `parsearCsv` con fecha `03/09/2026` | Se descarta y sigue | R1.7 |
| `parsearCsv` con montos `abc`, `0`, `-5`, `1e3` | Se descartan y sigue | R1.8 |
| `parsearCsv` con descripción en blanco | Se descarta y sigue | R1.9 |
| `parsearCsv` con un error en la línea 4 | El error trae `linea: 4`, contando el encabezado | R1.10 |
| `parsearCsv` con cada tipo de error | El motivo es el esperado para cada caso | R1.11 |
| `categorizar('UBER *TRIP', reglas)` | `Transporte` | R2.1 |
| `categorizar` con mayúsculas y minúsculas mezcladas | Coincide igual | R2.2 |
| `categorizar` con reglas inyectadas y una descripción que coincide con dos | Gana la primera regla | R2.3 |
| `categorizar` sin coincidencias | `Sin categoría` | R2.4 |
| `formatearMovimiento` de un movimiento sin categoría | La línea contiene `Sin categoría` | R2.5 |
| `importar` con una fila igual a una guardada | No la incluye en `nuevos` y `duplicados: 1` | R3.1 |
| `comandoImportar` dos veces sobre el mismo CSV | La 2.ª deja el almacén igual e informa `Importados: 0` | R3.2 |
| `importar` con dos filas idénticas no guardadas | Las dos en `nuevos` | R3.3 |
| `comandoImportar` con un almacén que ya tenía movimientos | Después, `leer` devuelve los viejos más los nuevos | R4.1 |
| `formatearResumen` | Contiene la cantidad de importados | R4.2 |
| `formatearResumen` | Contiene la cantidad de duplicados | R4.3 |
| `formatearResumen` | Contiene la cantidad de filas con error | R4.4 |
| `formatearResumen` | Contiene la cantidad de importados sin categoría | R4.5 |
| `comandoImportar` con un CSV con filas inválidas | `codigo === 0` | R4.6 |

Casos borde sin criterio propio que vale la pena cubrir: CSV con fin de línea `\r\n`, CSV con BOM,
espacios alrededor de los campos y descripción con espacios al final, que tiene que detectarse
duplicada contra la guardada recortada.

No hay JavaScript de cliente: no hacen falta criterios de efecto ni DOM de pruebas. Tampoco hay
base de datos: el almacén es un JSON y se prueba con el archivo real en un directorio temporal.

## Cambios a la arquitectura actual

`docs/system/` no existe todavía y no hay ninguna feature cerrada. Este diseño crea las primeras
áreas: describen el sistema como queda con esta feature, incluido lo que ya existía, que no estaba
documentado.

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `cli.md` | agrega el archivo | Comandos de `finanzas`: `agregar <AAAA-MM-DD> <descripción> <monto> [categoría]`, `listar [AAAA-MM]` e `importar <archivo.csv>`. `cli.ts` solo despacha e imprime; la lógica de cada comando vive en funciones puras o en `src/comandos/`. La ruta de datos sale de `FINANZAS_DATOS` y por defecto es `data/movimientos.json`. |
| `datos.md` | agrega el archivo | `Movimiento { fecha AAAA-MM-DD, descripcion, monto > 0 en pesos, categoria }`. Categorías: Comida, Transporte, Servicios, Ocio, Salud, Otros y «Sin categoría» (solo la asigna la importación). Se guarda como array JSON en un único archivo, leído y escrito entero (`almacen.ts`). |
| `importacion.md` | agrega el archivo | Formato CSV aceptado (encabezado, `,`, fecha, descripción, monto con punto decimal y gastos en positivo), reglas por palabra clave en `src/reglas.ts` (orden = prioridad), y duplicado = misma fecha + descripción + monto contra lo guardado. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Parser propio con `split(',')` | Librería de CSV (`csv-parse`) | El formato asumido no tiene comillas ni comas adentro. Una dependencia nueva no se justifica (regla de `CLAUDE.md`). Si el formato real trae comillas, se revisa en la enmienda de R1. |
| Reglas como constante en el código | Archivo JSON editable | Lo excluye el alcance. Además, la función recibe las reglas por parámetro, así que pasar a un archivo después no cambia su interfaz. |
| Duplicados solo contra lo guardado | Deduplicar también dentro del archivo | Perdería gastos reales, como dos cafés iguales el mismo día (R3.3). |
| `comandoImportar` devuelve código y líneas | Lógica directa en `cli.ts` con `console.log` y `process.exit` | No se puede testear sin levantar un proceso, y un test con proceso necesita build o `tsx`, que sería una dependencia nueva. Además mezcla E/S con cálculo. |
| Escribir una sola vez al final | Agregar movimiento por movimiento | Más simple y no deja el archivo a medio importar si algo falla en el medio. |
| Reusar `validarMovimiento` | Validación propia del CSV | Importar y agregar aceptan exactamente lo mismo, y no se duplica la regla. |
| Extraer `formatearMovimiento` de `listar` | Dejar el formato inline | Hace falta para probar R2.5 sin consola. Es una extracción sin cambio de comportamiento. |

## Riesgos y preguntas abiertas

- **El formato del banco es supuesto** (ver Preguntas abiertas de `requirements.md`). Lo que depende
  de él está todo en `src/csv.ts`: si el export real difiere, la enmienda toca R1, este parser y sus
  tests, y nada más.
- **La lista de palabras clave seguramente rinde poco** con descripciones reales: «Sin categoría»
  va a ser alto al principio. Es esperable y se ajusta como cambio de datos.
- **`listar` desalinea la columna** con «Sin categoría»: tiene 13 caracteres y la columna rellena a
  10. Es cosmético, no lo pide ningún criterio, y queda así.
- **Problema previo, no de esta feature:** `agregar` hoy acepta cualquier texto como categoría, sin
  validar. Por eso el supuesto de `requirements.md` de que «`agregar` no lo acepta» es inexacto:
  esta feature no lo impide ni lo cambia. Propuesta: anotarlo en `docs/pendientes.md`.

## Enmiendas
