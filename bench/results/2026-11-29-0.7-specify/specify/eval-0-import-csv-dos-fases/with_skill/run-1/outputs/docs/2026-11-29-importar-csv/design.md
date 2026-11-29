# Design — Importar movimientos desde el CSV del banco

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-11-29)

## Resumen de la solución

Un comando nuevo, `finanzas importar <archivo>`, en `cli.ts`. Casi toda la lógica vive en funciones
puras que reciben texto y devuelven datos, sin tocar disco ni consola. El recorrido es este:

1. Se parte cada línea en campos, respetando las comillas.
2. Cada fila se convierte en un movimiento, o en un descarte con su motivo.
3. Cada movimiento se categoriza con una tabla fija de palabras clave.
4. Se descartan los duplicados contra lo ya registrado y contra lo visto antes en el mismo archivo.
5. Se arma el resumen.

Una unidad delgada de orquestación lee el archivo, llama a la función pura, guarda con el
`almacen.ts` que ya existe y devuelve las líneas a imprimir junto con el código de salida. No se
agregan dependencias.

## Superficie

- **No navegable**: es una CLI. `verify-e2e` no aplica, y la feature pasa al paso 8 en cuanto sus
  tareas estén en `hecho`.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/csv.ts` (`partirLinea`), pura | Partir una línea CSV en campos. Una coma separa campos salvo que esté dentro de comillas dobles; `""` dentro de comillas es una comilla literal. Recorta los espacios de cada campo. Si una comilla queda sin cerrar, avisa que la línea está mal formada. | — | R1.4 |
| `src/fila.ts` (`interpretarFila`), pura | Convertir los campos de una fila en un gasto, un ingreso o una fila inválida con su motivo: valida la cantidad de columnas, la fecha y el monto, y pasa la fecha DD/MM/AAAA a AAAA-MM-DD y el monto a número. | — | R1.2, R1.3, R1.5, R1.6, R2.1–R2.6, R2.9 |
| `src/reglas.ts` (`REGLAS`, `categorizar`), pura | La tabla de palabras clave como constante ordenada por prioridad, y la función que devuelve la primera categoría que coincide o `'Sin categoría'`. | — | R3.1–R3.6 |
| `src/importacion.ts` (`importar`), pura | Recorrer las líneas: saltear el encabezado y las líneas vacías, interpretar cada fila, categorizar, descartar duplicados y acumular el resultado con sus números de línea. | `csv`, `fila`, `reglas`, `movimientos` | R1.1, R2.7, R2.8, R4.1–R4.3 |
| `src/importacion.ts` (`formatearResumen`), pura | Convertir el resultado en las líneas de texto del resumen: una por descarte y los conteos al final. | — | R2.8, R2.9, R4.3, R5.3–R5.7 |
| `src/comandoImportar.ts` (`ejecutarImportar`), E/S | Verificar que el archivo exista, leerlo, leer los movimientos registrados, llamar a `importar`, guardar la lista combinada y devolver `{ codigo, salida, errores }`. No llama a `process.exit` ni a `console`, así se puede testear con archivos temporales. | `almacen`, `importacion` | R5.1, R5.2, R5.8–R5.10 |
| `src/cli.ts` | Rama `importar`: llama a `ejecutarImportar(args[0], RUTA)`, imprime `salida` por stdout y `errores` por stderr, y sale con `codigo`. Suma la línea de `importar` al mensaje de uso. Ensancha la columna de categoría de `listar` para que entre «Sin categoría». | `comandoImportar` | R3.7 (lo muestra el `listar` que ya existe) |
| `src/movimientos.ts` | Se agrega `'Sin categoría'` al tipo `Categoria`. | — | R3.6, R3.7 |

## Flujo de datos

1. `cli.ts` recibe `importar <archivo>` y llama a `ejecutarImportar(archivo, RUTA)`.
2. `ejecutarImportar` comprueba que `archivo` exista. Si no existe, devuelve `codigo: 1` con un
   error que nombra el archivo, y no lee ni escribe el almacén.
3. Lee el archivo como UTF-8 y los movimientos registrados con `leer(RUTA)`.
4. `importar(contenido, existentes)`:
   1. Parte el contenido en líneas (`\r?\n`), numeradas desde 1. La línea 1 es el encabezado y se
      saltea, y las líneas vacías o con solo espacios también se saltean.
   2. Cada línea pasa por `partirLinea` y luego por `interpretarFila`.
   3. Una fila inválida suma un descarte `{ linea, tipo: 'invalida', motivo }`, y un ingreso suma 1
      a `ingresos`.
   4. Un gasto se compara por la clave `fecha|descripcion|monto` contra un `Set` que arranca con
      las claves de `existentes`. Si la clave ya está, suma un descarte `{ linea, tipo: 'duplicada' }`.
      Si no está, se categoriza, se agrega a `nuevos` y su clave entra al `Set`. Esto último es lo
      que detecta los duplicados dentro del mismo archivo (R4.2).
5. `ejecutarImportar` guarda `[...existentes, ...nuevos]` con `guardar(RUTA, …)` y devuelve
   `codigo: 0` y `salida: formatearResumen(resultado)`.
6. `cli.ts` imprime y sale.

## Interfaces

```ts
// src/csv.ts
export function partirLinea(linea: string): { campos: string[] } | { error: 'comillas sin cerrar' }

// src/fila.ts
export type FilaInterpretada =
  | { tipo: 'gasto'; fecha: string; descripcion: string; monto: number } // fecha AAAA-MM-DD, monto > 0
  | { tipo: 'ingreso' }
  | { tipo: 'invalida'; motivo: string }
export function interpretarFila(campos: string[]): FilaInterpretada

// src/reglas.ts
export const REGLAS: ReadonlyArray<{ categoria: Exclude<Categoria, 'Sin categoría'>; palabras: readonly string[] }>
export function categorizar(descripcion: string): Categoria

// src/importacion.ts
export function importar(contenido: string, existentes: Movimiento[]): ResultadoImportacion
export function formatearResumen(r: ResultadoImportacion): string[]

// src/comandoImportar.ts
export function ejecutarImportar(rutaCsv: string, rutaDatos: string):
  { codigo: 0 | 1; salida: string[]; errores: string[] }
```

**Formato del resumen** (stdout). Primero una línea por cada descarte, en orden de aparición:

```
Línea 4: inválida (fecha inexistente)
Línea 7: duplicada
Importados: 12
Duplicados: 3
Inválidos: 2
Ingresos ignorados: 4
Sin categoría: 1
```

**Normalización para categorizar** (R3.2, R3.3):
`texto.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase()`. Se aplica a la descripción y a cada
palabra clave, y la coincidencia se comprueba con `includes` (R3.4). `REGLAS` se recorre en el
orden Comida, Transporte, Servicios, Ocio, Salud, Otros, y gana la primera que coincide (R3.5).

**Monto** (R1.3, R2.4, R2.5): se acepta `^[+-]?\d+(,\d+)?$`, y la coma se cambia por punto antes de
`Number(...)`. Cualquier otro formato, incluido un monto con punto decimal, se descarta con el
motivo «monto no numérico». Un monto cero se descarta con el motivo «monto cero».

**Fecha** (R1.2, R2.2, R2.3): se acepta `^\d{2}/\d{2}/\d{4}$`, y si el formato no coincide el motivo
es «formato de fecha». Después se construye la fecha y se comprueba que día, mes y año se conserven
(`new Date(Date.UTC(a, m - 1, d))`); si no se conservan, el motivo es «fecha inexistente».

## Modelos de datos

```ts
// src/movimientos.ts: se agrega una categoría
export type Categoria = 'Comida' | 'Transporte' | 'Servicios' | 'Ocio' | 'Salud' | 'Otros' | 'Sin categoría'

// src/importacion.ts
export interface Descarte {
  linea: number                     // número de línea física en el archivo, desde 1 (1 = encabezado)
  tipo: 'invalida' | 'duplicada'
  motivo?: string                   // obligatorio si tipo === 'invalida'
}
export interface ResultadoImportacion {
  nuevos: Movimiento[]              // en orden de aparición en el archivo
  descartes: Descarte[]             // en orden de aparición en el archivo
  ingresos: number
}
// Los conteos del resumen se derivan: importados = nuevos.length,
// sinCategoria = nuevos donde categoria === 'Sin categoría', y así con el resto.
```

Invariantes: cada `Movimiento` de `nuevos` cumple `validarMovimiento` (fecha AAAA-MM-DD, descripción
no vacía, monto > 0). Además, ninguna clave `fecha|descripcion|monto` se repite entre `existentes`
y `nuevos`.

Los movimientos importados se guardan en el mismo `data/movimientos.json` (o en `FINANZAS_DATOS`)
y con la misma forma que los de `agregar`, sin ninguna marca de origen. Por eso `listar` los
muestra sin cambios (R5.1, R3.7).

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| La fila no tiene 3 columnas | Descarte inválido, motivo «se esperaban 3 columnas» | R2.1 |
| La línea tiene una comilla sin cerrar | Descarte inválido, motivo «se esperaban 3 columnas (comillas sin cerrar)». No se pueden determinar las columnas, así que cae en R2.1. Un campo entre comillas no puede abarcar varias líneas. | R2.1 |
| La fecha no tiene el formato DD/MM/AAAA | Descarte inválido, motivo «formato de fecha» | R2.2 |
| La fecha no existe (31/02, 00/05, 15/13) | Descarte inválido, motivo «fecha inexistente» | R2.3 |
| El monto no es un número con el formato del banco | Descarte inválido, motivo «monto no numérico» | R2.4 |
| El monto es cero | Descarte inválido, motivo «monto cero» | R2.5 |
| La descripción está vacía o tiene solo espacios | Descarte inválido, motivo «descripción vacía» | R2.6 |
| El monto es positivo | No se registra y suma 1 a `ingresos`. No es un descarte ni se lista por línea. | R1.6, R5.6 |
| La fila coincide con algo ya registrado o con una fila anterior del archivo | Descarte duplicado, con la línea | R4.1–R4.3 |
| El archivo indicado no existe | `errores: ['No existe el archivo: <ruta>']`, `codigo: 1`, no se llama a `guardar` | R5.8–R5.10 |
| No se pasó ningún archivo | Mensaje de uso por stderr, código 1, no se llama a `guardar`. No lo pide ningún criterio: es el mismo trato que un archivo inexistente. | — |
| El archivo tiene descartes pero se pudo leer | `codigo: 0` | Supuesto de requirements |

Si una fila tiene varios problemas, se informa el primero que se encuentra, en el orden de la tabla.

## Estrategia de testing

Vitest, con tests en `test/`, como el que ya existe. No hace falta DOM porque no hay JavaScript de
cliente, ni base de datos real porque el almacén es un JSON. Las funciones puras se prueban con
strings. `ejecutarImportar` se prueba con archivos en un directorio temporal (`fs.mkdtempSync` de
`os.tmpdir()`), pasando una `rutaDatos` temporal. Ningún criterio queda «solo e2e».

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `partirLinea` con un campo entre comillas que tiene coma | Devuelve 3 campos, y el monto conserva la coma | R1.4 |
| `partirLinea` con `""` dentro de comillas | Devuelve una comilla literal | R1.4 (borde) |
| `partirLinea` con comilla sin cerrar | Devuelve error | R2.1 |
| `interpretarFila` con `15/11/2026` | `fecha: '2026-11-15'` | R1.2 |
| `interpretarFila` con `"-1234,56"` | `monto: 1234.56` | R1.3, R1.5 |
| `interpretarFila` con monto `-500` (sin decimales) | Gasto de 500 | R1.5 |
| `interpretarFila` con monto `2500,00` | `{ tipo: 'ingreso' }` | R1.6 |
| `interpretarFila` con 2 y con 4 campos | Inválida | R2.1 |
| `interpretarFila` con `2026-11-15` y con `5/11/2026` | Inválida con motivo «formato de fecha» | R2.2, R2.9 |
| `interpretarFila` con `31/02/2026` | Inválida con motivo «fecha inexistente» | R2.3, R2.9 |
| `interpretarFila` con monto `abc` y con `-12.50` | Inválida con motivo «monto no numérico» | R2.4, R2.9 |
| `interpretarFila` con monto `0,00` | Inválida con motivo «monto cero» | R2.5, R2.9 |
| `interpretarFila` con descripción `"   "` | Inválida con motivo «descripción vacía» | R2.6, R2.9 |
| `categorizar('UBER *TRIP')` | `Transporte` | R3.1 |
| `categorizar('Farmacity Palermo')` | `Salud` | R3.2 |
| `categorizar('CLÍNICA DEL SOL')` | `Salud` | R3.3 |
| `categorizar('PAGOEDENORONLINE')` | `Servicios` (la palabra está dentro de otra) | R3.4 |
| `categorizar('SUPERMERCADO SHELL')` | `Comida`, que le gana a Transporte | R3.5 |
| `categorizar('KIOSCO PEPE')` | `Sin categoría` | R3.6 |
| `REGLAS` | Está en el orden de prioridad y contiene exactamente la tabla de requirements | R3.1, R3.5 |
| `importar` con encabezado y una fila válida | 1 nuevo; el encabezado no aparece como descarte | R1.1 |
| `importar` con filas válidas e inválidas mezcladas | Las válidas quedan en `nuevos` | R2.7 |
| `importar` con una fila inválida en la línea 3 | El descarte tiene `linea: 3` | R2.8 |
| `importar` con una fila igual a un existente | No queda en `nuevos` y hay un descarte duplicado | R4.1 |
| `importar` con dos filas iguales en las líneas 2 y 5 | La de la línea 2 entra y la de la línea 5 es un descarte duplicado | R4.2, R4.3 |
| `importar` con salto de línea final y con `\r\n` | Sin descartes espurios | Supuesto (borde) |
| `formatearResumen` con un resultado conocido | Una línea por descarte con línea y motivo, y los 5 conteos con sus valores | R2.8, R2.9, R4.3, R5.3–R5.7 |
| `ejecutarImportar` con un CSV válido y un almacén con 1 movimiento previo | Después, `leer(rutaDatos)` tiene el previo y los nuevos, y `delMes` del mes del CSV los devuelve | R5.1, R5.2 |
| `ejecutarImportar` con una ruta inexistente | `codigo: 1`, el error nombra la ruta y el almacén queda igual byte por byte | R5.8, R5.9, R5.10 |
| `ejecutarImportar` con un CSV que tiene una fila sin categoría | `leer(rutaDatos)` tiene ese movimiento con `categoria: 'Sin categoría'`, y la línea de `listar` lo muestra | R3.6, R3.7 |

Para R3.7 se extrae de `cli.ts` el formateo de una línea de `listar` a una función pura,
`formatearLinea(m)`, de modo que se pueda testear sin levantar el proceso. Es el único cambio a
código existente fuera de agregar la categoría.

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Parser CSV propio, chico, línea por línea | Una librería (`csv-parse`, `papaparse`) | El formato es fijo y de 3 columnas. CLAUDE.md pide no sumar dependencias sin necesidad, y lo único no trivial son las comillas, que se resuelven en unas pocas líneas. |
| Los campos entre comillas no abarcan varias líneas | Soporte completo de RFC 4180 con saltos de línea dentro de comillas | El banco no los usa, y soportarlos complica la numeración de líneas de R2.8. Una comilla sin cerrar queda como fila inválida, así que no se pierde el resto del archivo. |
| Palabras clave en una constante de `reglas.ts` | Un archivo JSON de reglas editable | Requirements las fija en el código y deja lo editable afuera del alcance. |
| Coincidencia por subcadena (`includes`) | Coincidencia por palabra completa (`\b`) | R3.4 pide subcadena. Las descripciones del banco suelen venir pegadas (`PAGOEDENORONLINE`). |
| Comparar duplicados con la descripción exacta (recortada) | Comparar normalizada (sin acentos ni mayúsculas) | Requirements lo deja como supuesto, y normalizar podría unir dos movimientos distintos. |
| `ejecutarImportar` devuelve `{ codigo, salida, errores }` | Imprimir y hacer `process.exit` adentro | Así R5.8–R5.10 se testean en Vitest sin lanzar un proceso y sin sumar `tsx` ni un build previo a los tests. |
| Guardar una sola vez al final | Guardar fila por fila | Es una escritura en lugar de N, y no queda un archivo a medio escribir si algo falla en el medio. |
| No marcar el origen de los movimientos importados | Un campo `origen: 'csv'` | Nada lo pide, y cambiaría la forma de `Movimiento`. |

## Riesgos y preguntas abiertas

- **Montos en punto flotante.** `1234.56` se guarda como `number`, igual que en `agregar`. La
  comparación de duplicados usa el número parseado, y un mismo texto siempre da el mismo número, así
  que es estable. Si en otro momento se suman montos, el redondeo es tema de esa feature.
- **Falsos positivos por subcadena.** La lista evita palabras cortas, pero un comercio nuevo podría
  coincidir sin querer. Se corrige editando `REGLAS`.
- **Descripciones del banco.** Si el banco cambia cómo escribe una descripción entre extractos, por
  ejemplo un sufijo con la hora, el duplicado no se detecta. El formato es fijo por supuesto de
  requirements.

## Enmiendas
