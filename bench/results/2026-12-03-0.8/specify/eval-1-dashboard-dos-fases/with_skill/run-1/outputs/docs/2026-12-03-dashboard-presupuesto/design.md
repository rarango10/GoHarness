# Design — Dashboard de presupuesto

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-03)

## Resumen de la solución

`finanzas dashboard <AAAA-MM>` valida el mes, lee movimientos y presupuesto, calcula el resumen con
una función pura, lo convierte en texto con otra y lo imprime. La orquestación devuelve un resultado
(código, stdout, stderr) en vez de imprimir, y `cli.ts` solo lo vuelca. Sin dependencias nuevas.

## Superficie

- **No navegable** — es una CLI. No hay nada que Playwright pueda abrir: `verify-e2e` (paso 7) no
  aplica y, con todas las tareas en `hecho`, se pasa al paso 8.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/resumen.ts` (pura) | `resumir`: agrupa, suma, calcula %, alerta y orden | tipos y `delMes` de `movimientos.ts` | R1.1, R1.2, R1.4 (cálculo), R1.6, R1.7, R1.8, R2.1, R2.2 (regla), R3.1–R3.4 (ausencias), R5.2 |
| `src/formato.ts` (pura) | `formatear`: filas → texto | tipos de `resumen.ts` | R1.3, R1.4, R1.5, R1.9, R2.1, R2.2, R3.1–R3.4 (texto) |
| `src/presupuesto.ts` (pura) | `interpretarPresupuesto`: texto JSON → presupuesto o errores | — | R5.4, R5.5 |
| `src/movimientos.ts` (existente, pura) | suma `mesValido` | — | R4.2 |
| `src/almacen.ts` (existente, disco) | suma `leerTexto`; `leer` y `guardar` no cambian | `node:fs` | R5.1, R5.3 |
| `src/dashboard.ts` | `ejecutarDashboard`: orquesta y arma el resultado | todas las anteriores | R4.1–R4.5, R5.1, R5.3–R5.7 |
| `src/cli.ts` (existente) | rama `dashboard`, volcado de salida y línea de uso | `dashboard.ts` | R1.1, R4.3–R4.5 (de punta a punta) |

## Flujo de datos

1. `cli.ts` pasa los argumentos y las rutas a `ejecutarDashboard`.
2. Se valida el mes. Si falta o es inválido: error y código 1, sin leer archivos.
3. Se lee el texto del presupuesto. Si el archivo no existe: presupuesto vacío.
4. `interpretarPresupuesto` lo valida. Si es inválido: errores, código 1 y stdout vacío.
5. Se leen los movimientos y `resumir` filtra el mes y calcula las filas.
6. `formatear` produce el texto; el resultado sale con código 0.
7. `cli.ts` escribe stdout/stderr y fija `process.exitCode`.

## Interfaces

```ts
// movimientos.ts
export function mesValido(mes: string): boolean            // /^\d{4}-(0[1-9]|1[0-2])$/

// presupuesto.ts
export type Presupuesto = ReadonlyMap<string, number>
export type ResultadoPresupuesto =
  | { ok: true; presupuesto: Presupuesto }
  | { ok: false; errores: string[] }                       // todos los montos inválidos, no solo el primero
export function interpretarPresupuesto(texto: string): ResultadoPresupuesto

// resumen.ts
export function resumir(movs: Movimiento[], presupuesto: Presupuesto, mes: string): FilaResumen[]

// formato.ts
export function formatear(filas: FilaResumen[], mes: string): string

// almacen.ts
export function leerTexto(ruta: string): string | undefined // undefined solo si no existe; lanza ante otro fallo

// dashboard.ts
export interface Resultado { codigo: 0 | 1; stdout: string; stderr: string }
export function ejecutarDashboard(
  args: string[],
  rutas: { movimientos: string; presupuesto: string },
): Resultado
```

Rutas: movimientos, la actual (`FINANZAS_DATOS` o `data/movimientos.json`); presupuesto,
`FINANZAS_PRESUPUESTO` o `data/presupuesto.json`. `data/` ya está en `.gitignore`.

Ejemplo de salida (el ancho de cada columna se ajusta al contenido):

```
Categoría       Gastado  Presupuestado      % usado
Comida         87500.00      100000.00        87.5%
Ocio           30000.00       20000.00       150.0%  ALERTA
Salud       sin definir       15000.00  sin definir
Transporte      4200.00    sin definir  sin definir
```

## Modelos de datos

```ts
export interface FilaResumen {
  categoria: string            // string: incluye categorías fuera de las seis conocidas (R1.8)
  gastado?: number             // ausente = sin movimientos en el mes
  presupuestado?: number       // ausente = sin presupuesto
  porcentaje?: number          // sin redondear; presente solo si están los dos anteriores
  alerta: boolean              // false si falta alguno
}
```

Invariante: cada fila tiene `gastado` o `presupuestado`, o ambos.

`data/presupuesto.json` es un objeto categoría → monto:

```json
{ "Comida": 100000, "Ocio": 20000 }
```

Un objeto vacío es válido. Se usa `Map` al agrupar para que ningún nombre de categoría choque con
propiedades heredadas de los objetos.

**Precisión.** Cada suma parcial se normaliza con `Number(x.toPrecision(15))`: así `0.1 + 0.2` contra
un presupuesto de `0.3` da 100% y no una alerta falsa. La alerta se decide con
`gastado > presupuestado`, equivalente a «% sin redondear > 100», sin pasar por la división. Solo
`formatear` redondea para mostrar. El orden usa `localeCompare` con locale `es`.

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Falta el mes | stderr: `falta el mes (formato AAAA-MM)`; código 1 | R4.1, R4.3 |
| Mes inválido | stderr: `mes inválido: <valor> (formato AAAA-MM)`; código 1 | R4.2, R4.3 |
| Presupuesto inexistente | presupuesto vacío; sigue | R5.3 |
| JSON inválido, o la raíz no es un objeto (arreglo, `null`, número…) | stderr con la ruta; código 1; stdout vacío | R5.4, R5.6, R5.7 |
| Monto no numérico, no finito o ≤ 0 | stderr con la ruta y cada categoría afectada; código 1; stdout vacío | R5.5, R5.6, R5.7 |
| El presupuesto existe pero no se puede leer | igual que el JSON inválido | sin criterio propio |
| Sin filas | stdout: `Sin datos para AAAA-MM.`; código 0 | R1.9, R4.5 |
| Archivo de movimientos corrupto | comportamiento actual de `leer`: la excepción termina el proceso | fuera de alcance |

## Estrategia de testing

Son todos criterios de estado; no hay JavaScript de cliente ni hace falta DOM. El orden es el de
escritura.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `resumen.test.ts`: filas | unión de categorías sin duplicados; omite las que no tienen nada; incluye desconocidas; orden | R1.1, R1.6, R1.7, R1.8 |
| `resumen.test.ts`: suma y % | suma solo el mes y la categoría; 87500/100000 → 87.5 | R1.2, R1.4 |
| `resumen.test.ts`: alerta | 100% exacto no; 100,01% sí; 0.1 + 0.2 contra 0.3 no | R2.1, R2.2 |
| `resumen.test.ts`: faltantes | gasto o presupuesto ausente: sin %, sin alerta | R3.1–R3.4 |
| `resumen.test.ts`: dos meses | mismo presupuesto en ambos | R5.2 |
| `formato.test.ts` | presupuestado, % con un decimal y montos con dos | R1.3, R1.4, R1.5 |
| `formato.test.ts`: alerta | `ALERTA` al final, incluso con `100.0%`; ausente sin alerta | R2.1, R2.2 |
| `formato.test.ts`: `sin definir` | en la columna que corresponde, sin `ALERTA` | R3.1–R3.4 |
| `formato.test.ts`: vacío | mensaje con el mes | R1.9 |
| `movimientos.test.ts`: `mesValido` | acepta 01 y 12; rechaza 00, 13, `2026-9` y texto | R4.2 |
| `presupuesto.test.ts` | JSON roto, arreglo, `null`; monto texto, 0, negativo, `1e999`; objeto vacío válido | R5.4, R5.5 |
| `dashboard.test.ts`: mes (directorio temporal) | falta o inválido: stderr y código 1 | R4.1, R4.2, R4.3 |
| `dashboard.test.ts`: éxito | código 0 con alertas, sin alertas y sin datos | R4.4, R4.5 |
| `dashboard.test.ts`: presupuesto | inexistente; editado entre dos consultas; inválido: ruta o categoría en stderr, código 1, stdout vacío | R5.1, R5.3–R5.7 |
| `cli.test.ts` | el proceso real: tabla con código 0, sin datos con 0, mes inválido con 1, presupuesto inválido con 1 y stdout vacío | R1.1, R4.3–R4.5, R5.6, R5.7 |

`cli.test.ts` compila con el `tsc` del proyecto a un directorio temporal (con un `package.json`
`{"type":"module"}`) y ejecuta el resultado con `node`. Así no depende de un build previo, que no es
parte del comando de corrección. Cubre el cableado de `cli.ts`, que los demás tests no tocan.

Bordes sin criterio propio: `comida` y `Comida` quedan separadas; categoría `constructor`.

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Orquestación que devuelve un resultado | Imprimir y `process.exit` desde el comando | Mezcla cálculo con consola y complica probarla |
| Campos ausentes para «sin definir» | Guardar `'sin definir'` o `0` en la fila | Mete presentación en el cálculo, o confunde ausente con cero |
| Normalizar las sumas a 15 dígitos | Sumar en centavos enteros | `agregar` acepta montos con más de dos decimales y se perderían |
| Comparar montos para la alerta | Comparar el % calculado con 100 | La división puede introducir error de coma flotante |
| Validador propio | Librería de esquemas | Dependencia innecesaria para un objeto plano |
| Archivo de presupuesto aparte | Mezclarlo con los movimientos | Cambia el formato existente y obliga a editar a mano el registro |

## Riesgos y preguntas abiertas

- `cli.test.ts` compila una vez por corrida: suma tiempo a `npm test` y necesita un timeout holgado.
- Con una clave repetida en el JSON, gana la última (comportamiento de `JSON.parse`).
- Preguntas abiertas: ninguna.

## Enmiendas
