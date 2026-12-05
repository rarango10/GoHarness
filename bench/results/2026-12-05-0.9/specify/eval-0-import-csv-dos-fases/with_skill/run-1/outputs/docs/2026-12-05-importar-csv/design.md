# Design — Importar movimientos del banco

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-05)

## Resumen de la solución

Un comando nuevo, `finanzas importar <archivo.csv>`, lee el extracto y lo procesa en tres funciones
puras encadenadas. La primera parsea el texto en filas de gasto, ingresos ignorados y errores por
línea. La segunda categoriza cada descripción contra una lista ordenada de reglas por palabra
completa, después de pasar todo a minúsculas y sin acentos. La tercera descarta los duplicados
contra lo guardado y contra lo ya visto en el archivo. El resultado es un plan de import: qué se
agrega, qué se descarta y por qué. Una función de formato lo convierte en las líneas del reporte.
La lectura del archivo, el almacén JSON existente y la consola quedan en una capa delgada de
comando, que recibe sus dependencias de entrada/salida por parámetro para poder testearla sin
disco ni procesos.

## Superficie

- **No navegable** — es un comando de CLI. `verify-e2e` no aplica: la feature salta al paso 8 cuando
  todas sus tareas estén en `hecho`.

## Referencia visual

No aplica: la feature no es navegable.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/csvBanco.ts` — `parsearCsv` | Texto del extracto → filas de gasto, cantidad de ingresos ignorados y errores con número de línea. Pura. | — | R1.1–R1.6, R1.8, R1.9, R4.1–R4.5 |
| `src/reglas.ts` — `REGLAS`, `normalizar`, `categorizar` | Lista ordenada de reglas fija en el código. Categoriza una descripción por la primera regla que coincide; si ninguna coincide, devuelve «Sin categoría». Pura. | `movimientos.ts` (tipos) | R2.1–R2.6 |
| `src/importacion.ts` — `planificarImport`, `formatearReporte` | Combina parseo, categorización y detección de duplicados en un plan, y arma las líneas del reporte. Pura. | `csvBanco.ts`, `reglas.ts` | R3.1–R3.4, R4.6, R4.7, R5.1–R5.5 |
| `src/comandoImportar.ts` — `importar` | Orquesta la entrada/salida: lee el archivo, lee y guarda el almacén, escribe en la salida y devuelve el código de salida. Recibe la entrada/salida inyectada. | `importacion.ts`, `almacen.ts` (vía inyección) | R1.7, R5.6, R6.1–R6.4 |
| `src/movimientos.ts` (cambia) | Suma `'Sin categoría'` a `Categoria`. Extrae `formatearLinea` (la línea de `listar`) con la columna de categoría ensanchada. | — | R2.7 |
| `src/cli.ts` (cambia) | Rama `importar`, que llama a `importar` con la entrada/salida real y hace `process.exit` con su código. `listar` usa `formatearLinea`. El texto de uso suma el comando nuevo. | `comandoImportar.ts`, `movimientos.ts` | (cableado) |

`almacen.ts` no cambia: el import guarda en el mismo JSON que `agregar`, en la ruta
`FINANZAS_DATOS` o `data/movimientos.json`.

## Flujo de datos

1. `cli.ts` recibe `importar <ruta>`. Sin ruta, `importar` escribe el uso por `err` y devuelve 1
   (R6.4).
2. `importar` lee el archivo con `leerArchivo`. Si falla, escribe
   `No se pudo leer el archivo <ruta>: <motivo>` por `err`, devuelve 1 y no lee ni guarda el almacén
   (R6.1–R6.3).
3. `importar` lee los movimientos existentes con `leer`.
4. `planificarImport(existentes, texto)`:
   1. `parsearCsv(texto)` separa el texto por `/\r?\n/` (R1.9) y numera las líneas desde 1,
      contando también las vacías, para que el número coincida con el del editor. Las líneas en
      blanco se saltean sin registrar nada (R1.8). Cada línea se valida en este orden: cantidad de
      campos, fecha, monto, descripción. Recién con la fila válida se mira el signo, así que una
      fila con monto negativo y fecha rota cuenta como mal formada, no como ingreso. Un monto
      negativo suma a `ingresosIgnorados` (R1.6). Un monto positivo produce una `FilaGasto` con la
      fecha convertida a `AAAA-MM-DD` (R1.3), el monto como número (R1.4) y la descripción sin
      espacios en los extremos (R1.5).
   2. Arma un `Set` de claves `fecha|descripción|monto` con los existentes. A los existentes también
      se les quitan los espacios de los extremos de la descripción, solo para comparar.
   3. Recorre las filas en orden. Si la clave ya está en el set, la fila va a `duplicados` (R3.1,
      R3.2). Si no, suma su clave al set y se convierte en un `Movimiento` con
      `categorizar(descripcion)` (R2.1–R2.5).
5. Si hay movimientos nuevos, `importar` llama a `guardar([...existentes, ...nuevos])` (R1.7). Si no
   hay ninguno, no escribe.
6. `formatearReporte(plan)` devuelve, en orden: una línea por fila mal formada (R4.6), una por
   duplicado (R3.4) y el resumen (R5.1–R5.5). `importar` las escribe por `out` y devuelve 0 (R5.6).

## Interfaces

```ts
// src/csvBanco.ts
export interface FilaGasto { linea: number; fecha: string /* AAAA-MM-DD */; descripcion: string; monto: number /* > 0 */ }
export interface ErrorFila { linea: number; motivo: string }
export interface CsvParseado { gastos: FilaGasto[]; ingresosIgnorados: number; errores: ErrorFila[] }
export function parsearCsv(texto: string): CsvParseado

// src/reglas.ts
export interface Regla { categoria: CategoriaDeRegla; palabras: string[] } // palabras ya normalizadas
export const REGLAS: readonly Regla[]
export function normalizar(texto: string): string // minúsculas, sin diacríticos
export function categorizar(descripcion: string, reglas?: readonly Regla[]): Categoria

// src/importacion.ts
export interface PlanImport {
  nuevos: Movimiento[]
  duplicados: FilaGasto[]
  errores: ErrorFila[]
  ingresosIgnorados: number
}
export function planificarImport(existentes: Movimiento[], texto: string): PlanImport
export function formatearReporte(plan: PlanImport): string[]

// src/comandoImportar.ts
export interface IOImportar {
  leerArchivo(ruta: string): string // lanza si no existe o no se puede leer
  leer(): Movimiento[]
  guardar(movs: Movimiento[]): void
  out(linea: string): void
  err(linea: string): void
}
export function importar(ruta: string | undefined, io: IOImportar): number // código de salida

// src/movimientos.ts
export function formatearLinea(m: Movimiento): string
```

`categorizar` recibe las reglas como parámetro opcional (por defecto, `REGLAS`). Así R2.4 (gana la
primera) y R2.6 se pueden probar con listas armadas en el test, sin depender de qué palabras tenga
la lista real.

**Coincidencia por palabra completa.** Una regla coincide si alguna de sus palabras aparece en la
descripción normalizada como palabra completa: rodeada de inicio o fin de texto, o de un carácter
que no sea letra ni dígito. Así `dia` coincide con `COMPRA SUPERMERCADO DIA` pero no con
`GUARDIA` ni con `MEDIA`, y `uber` coincide con `UBER *TRIP`. Este es el sentido de «contiene una
palabra clave» de R2.1.

**Reporte** (todo por `out`):

```
Línea 7 salteada: monto inválido
Duplicado, no importado: 2025-12-15  COMPRA SUPERMERCADO DIA  1250.50
Importados: 12
Duplicados: 3
Sin categoría: 4
Filas mal formadas: 1
Ingresos ignorados: 2
```

## Modelos de datos

```ts
// src/movimientos.ts
export type Categoria = 'Comida' | 'Transporte' | 'Servicios' | 'Ocio' | 'Salud' | 'Otros' | 'Sin categoría'

// src/reglas.ts
export type CategoriaDeRegla = Exclude<Categoria, 'Otros' | 'Sin categoría'> // R2.6, por tipo
```

`Movimiento` no cambia de forma. Los importados se guardan con los mismos cuatro campos y no llevan
marca de origen. Invariante: todo `nuevo` cumple `validarMovimiento` (fecha `AAAA-MM-DD`,
descripción no vacía, monto > 0).

**Lista inicial de reglas** (en este orden; gana la primera que coincide):

| # | Categoría | Palabras (normalizadas) |
|---|-----------|-------------------------|
| 1 | Salud | farmacia, farmacity, clinica, hospital, sanatorio, medico, odontologo, optica, laboratorio, osde, swiss |
| 2 | Servicios | edenor, edesur, metrogas, aysa, telecom, movistar, fibertel, internet, expensas, seguro, abl |
| 3 | Transporte | uber, cabify, didi, sube, ypf, shell, axion, peaje, estacionamiento, taxi |
| 4 | Ocio | netflix, spotify, disney, hbo, steam, cine, cinemark, teatro, ticketek |
| 5 | Comida | supermercado, carrefour, coto, jumbo, disco, dia, rappi, pedidosya, restaurante, panaderia, verduleria, carniceria, cafe |

Salud y Servicios van primero porque sus palabras son las más específicas. Comida va al final porque
tiene las más genéricas (`dia`, `cafe`). Por ejemplo, `RAPPI FARMACIA` termina en Salud y no en
Comida. Dejé afuera a propósito palabras que coinciden con cualquier cosa (`personal`, `claro`,
`bar`, `super`). La lista se puede ajustar en cualquier momento sin tocar ningún criterio.

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Fila con distinta cantidad de campos que 3 | Error `cantidad de campos`, se saltea | R4.1 |
| Fecha que no cumple `DD/MM/AAAA` o no existe (`31/02/2025`) | Error `fecha inválida`, se saltea | R4.2 |
| Monto que no cumple `^-?\d+(,\d+)?$` (incluye `1.250,50`) | Error `monto inválido`, se saltea | R4.3 |
| Monto cero | Error `monto cero`, se saltea | R4.4 |
| Descripción vacía o solo espacios | Error `descripción vacía`, se saltea | R4.5 |
| Monto negativo | Cuenta como ingreso ignorado; no es error | R1.6 |
| Línea vacía | Se ignora; no cuenta para nada | R1.8 |
| Fila duplicada | Va a `duplicados`, se informa | R3.1, R3.2, R3.4 |
| Falta el argumento de archivo | Uso por `err`, código 1 | R6.4 |
| Archivo inexistente o ilegible | Mensaje con la ruta por `err`, código 1, el almacén no se toca | R6.1–R6.3 |
| JSON del almacén corrupto | Fuera de alcance: se comporta como hoy en `listar` (excepción) | — |

## Estrategia de testing

Todo con Vitest, sin dependencias nuevas. No hay JavaScript de cliente, así que no hace falta un
DOM de pruebas. Tampoco hay base de datos. Las funciones puras se prueban directo. El comando se
prueba con una `IOImportar` falsa en memoria, que registra las llamadas a `guardar`, `out` y `err`.
Ningún criterio queda como «solo e2e».

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `test/csvBanco.test.ts` — un gasto por fila de monto positivo | 2 filas válidas → 2 `gastos` | R1.1 |
| ídem — la primera línea es dato | archivo de una sola línea → 1 gasto | R1.2 |
| ídem — fecha | `15/12/2025` → `2025-12-15` | R1.3 |
| ídem — coma decimal | `1250,50` → `1250.5` | R1.4 |
| ídem — descripción | `UBER *TRIP` se conserva tal cual | R1.5 |
| ídem — ingreso | `-45000,00` → 0 gastos, `ingresosIgnorados: 1` | R1.6 |
| ídem — líneas vacías | líneas vacías y final con `\n` → 0 errores | R1.8 |
| ídem — `\r\n` | el mismo contenido con `\r\n` da el mismo resultado que con `\n` | R1.9 |
| ídem — cantidad de campos | 2 y 4 campos → error en esa línea | R4.1 |
| ídem — fecha inválida | `2025-12-15`, `31/02/2025` → error | R4.2 |
| ídem — monto no numérico | `abc`, `1.250,50` → error | R4.3 |
| ídem — monto cero | `0,00` → error | R4.4 |
| ídem — descripción vacía | `15/12/2025; ;100` → error | R4.5 |
| ídem — número de línea | error en la 3.ª línea física, con una línea vacía antes → `linea: 3` | R4.6 (dato) |
| `test/reglas.test.ts` — coincidencia | `COMPRA SUPERMERCADO DIA` → Comida; `UBER *TRIP` → Transporte | R2.1 |
| ídem — mayúsculas | `uber` y `UBER` → Transporte | R2.2 |
| ídem — acentos | `CLÍNICA` → Salud | R2.3 |
| ídem — primera regla gana | lista de test con 2 reglas que coinciden → la primera | R2.4 |
| ídem — sin coincidencia | `TRANSFERENCIA ENVIADA` → Sin categoría | R2.5 |
| ídem — reglas reales | ninguna regla de `REGLAS` tiene Otros ni Sin categoría (también garantizado por el tipo) | R2.6 |
| ídem — palabra completa | `GUARDIA` no coincide con `dia` | (borde) |
| `test/importacion.test.ts` — duplicado contra guardado | fila igual a un existente → en `duplicados`, no en `nuevos` | R3.1 |
| ídem — duplicado dentro del archivo | dos filas iguales → 1 nuevo, 1 duplicado | R3.2 |
| ídem — difieren en un campo | tres variantes que cambian un solo campo → 3 nuevos | R3.3 |
| ídem — reporte de duplicado | `formatearReporte` incluye fecha, descripción y monto del duplicado | R3.4 |
| ídem — reporte de mal formada | incluye `Línea N` | R4.6 |
| ídem — filas válidas con errores | archivo con 1 fila rota y 2 válidas → 2 nuevos | R4.7 |
| ídem — resumen | conteos de importados, duplicados, sin categoría, mal formadas e ingresos | R5.1–R5.5 (un test por criterio) |
| `test/comandoImportar.test.ts` — éxito con filas salteadas | devuelve 0 | R5.6 |
| ídem — conserva existentes | `guardar` recibe los existentes seguidos de los nuevos | R1.7 |
| ídem — archivo ilegible: mensaje | `err` recibe un texto que contiene la ruta | R6.1 |
| ídem — archivo ilegible: código | devuelve ≠ 0 | R6.2 |
| ídem — archivo ilegible: almacén | `guardar` no se llama | R6.3 |
| ídem — sin argumento | `err` recibe el uso con `importar` | R6.4 |
| `test/movimientos.test.ts` — `formatearLinea` | un movimiento «Sin categoría» se muestra con esa categoría completa | R2.7 |

El cableado de `cli.ts` (pasar `readFileSync`, `leer` y `guardar` reales y hacer `process.exit`) no
tiene criterio propio. Se comprueba con el `build` de la corrida de higiene del paso 8.

## Cambios a la arquitectura actual

No existe `docs/system/`: no hay features cerradas con el harness. El código anterior (`agregar`,
`listar`) es previo al contrato. Este diseño crea las primeras áreas y las escribe describiendo el
sistema entero, incluido lo previo, para que `docs/system/` refleje lo que existe.

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `datos.md` | agrega el archivo | `Movimiento { fecha AAAA-MM-DD, descripcion, monto > 0 (gasto, en pesos), categoria }`. `Categoria`: Comida, Transporte, Servicios, Ocio, Salud, Otros (solo carga manual) y Sin categoría (solo import). Persistencia: un array JSON en `FINANZAS_DATOS` o `data/movimientos.json`, leído y escrito entero por `almacen.ts`. |
| `cli.md` | agrega el archivo | Comandos: `agregar <fecha> <desc> <monto> [categoría]` (por defecto Otros), `listar [AAAA-MM]` (una línea por movimiento, vía `formatearLinea`) e `importar <archivo.csv>`. Códigos de salida: 0 en éxito, 1 en error de entrada. |
| `importacion.md` | agrega el archivo | Formato del extracto: `DD/MM/AAAA;descripción;monto`, sin encabezado, con coma decimal y negativos = ingresos ignorados. Las reglas son una lista fija y ordenada en `reglas.ts`, que compara palabras completas sin mayúsculas ni acentos. Duplicado = misma fecha, descripción (sin espacios en los extremos) y monto, contra el almacén y dentro del archivo. Pipeline puro: `parsearCsv` → `categorizar` → `planificarImport` → `formatearReporte`; la entrada/salida vive en `comandoImportar.ts`. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Parser propio con `split(';')` | Librería de CSV (`csv-parse`) | Formato fijo, sin comillas ni escapes. Una dependencia no se justifica (regla del contrato). |
| Coincidencia por palabra completa | Coincidencia por subcadena | `dia` coincidiría con `GUARDIA` y `MEDIA`, y `super` con `SUPERVIELLE`: falsos positivos silenciosos. |
| Entrada/salida inyectada en `importar` | Testear `cli.ts` lanzando un proceso | Habría que compilar o sumar `tsx` dentro del comando de corrección. La inyección prueba lo mismo sin dependencias. |
| `'Sin categoría'` dentro de `Categoria` | Campo `categoria` opcional, o `null` | `listar` y el tipo ya esperan un string de la unión. Un valor más no rompe nada y R2.7 sale gratis. |
| `CategoriaDeRegla` por tipo | Solo un test sobre `REGLAS` | El tipo impide escribir una regla a Otros. El test queda como respaldo de R2.6. |
| No guardar si no hay nuevos | Guardar siempre | Evita reescribir el archivo (o crearlo vacío) cuando el import no agrega nada. R1.7 se cumple igual. |
| Todo el reporte por `out` | Avisos de filas por `err` | Es información del resultado, no un fallo del comando: `err` queda para R6. |

## Riesgos y preguntas abiertas

- La palabra completa no reconoce plurales ni variantes: `FARMACIAS` no coincide con `farmacia`.
  Lo que se escape cae en «Sin categoría» y el resumen lo cuenta, así que se ve. Si molesta, se suman
  variantes a la lista sin tocar criterios.
- R1.5 «el texto que trae la fila» se interpreta sin los espacios de los extremos del campo, igual
  que la comparación de duplicados.
- Si el banco cambia el formato (por ejemplo, separador de miles o encabezado), cada fila sale como
  mal formada. Eso es visible en el resumen, pero no se importa nada.

## Enmiendas
