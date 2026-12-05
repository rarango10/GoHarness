# Design — Dashboard de presupuesto

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-05)

## Resumen de la solución

Un comando nuevo, `finanzas dashboard [AAAA-MM]`, en la misma CLI. Los presupuestos se leen de un
JSON plano editado a mano (`{ "Comida": 50000, ... }`). Todo lo que decide algo vive en funciones
puras: validar el mes, interpretar el texto de presupuestos, calcular las filas y los totales, y
formatear la tabla. El acceso a disco y a la consola queda en el borde. Entre los dos hay un
orquestador, `comandoDashboard`, que recibe sus entradas inyectadas (movimientos, texto de
presupuestos, fecha de hoy) y devuelve salida, errores y código de salida, sin tocar `process`.
Así los criterios de código de salida se prueban con Vitest sin compilar ni levantar procesos.

## Superficie

- **No navegable**: es una CLI. `verify-e2e` no aplica. Cuando las tareas estén en `hecho`, la
  feature pasa directo al paso 8.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/movimientos.ts` (cambio) | Exporta la lista de categorías conocidas en tiempo de ejecución, `CATEGORIAS`. De ahí sale el tipo `Categoria`. | — | R5.5 |
| `src/mes.ts` | `esMesValido(texto)` y `mesDe(fecha)`: validación de AAAA-MM y el mes en curso a partir de una fecha. | — | R6.1, R1.6 |
| `src/presupuestos.ts` | `interpretarPresupuestos(texto \| null)`: pasa el texto del archivo a `Presupuestos` o a un error con mensaje. | `CATEGORIAS` | R5.1–R5.6 |
| `src/dashboard.ts` | `calcularDashboard(movs, presupuestos, mes)`: filas, %, alertas y totales. Función pura. | `delMes` | R1.1–R1.5, R2, R3, R4 |
| `src/formato-dashboard.ts` | `formatearDashboard(d)`: `Dashboard` a líneas de texto. Función pura. | — | R1.7, R3.1, R3.2, R4.5, R4.6, presentación de R2.1 |
| `src/comando-dashboard.ts` | `comandoDashboard(args, entorno)`: orquesta validación, interpretación, cálculo y formato, y devuelve `{ salida, errores, codigo }`. | todas las anteriores | R1.6, R5.3–R5.6, R6.1, R6.2 |
| `src/almacen.ts` (cambio) | `leerTexto(ruta)`: el texto del archivo, o `null` si no existe. | `node:fs` | R5.2 (I/O) |
| `src/cli.ts` (cambio) | Rama `dashboard`: arma el `entorno` real (disco y `new Date()`), imprime y llama a `process.exit(codigo)`. | `comandoDashboard`, `almacen` | cableado |

## Flujo de datos

1. `cli.ts` recibe `dashboard [mes]`. Lee los movimientos (`leer(RUTA)`) y el texto de
   presupuestos (`leerTexto(RUTA_PRESUPUESTOS)`), toma `new Date()` y llama a
   `comandoDashboard(args, entorno)`.
2. `comandoDashboard` define el mes: si viene en `args[0]` lo usa; si no, `mesDe(entorno.hoy)`
   (R1.6). Si el mes no es válido, devuelve un error con código 1 (R6).
3. `interpretarPresupuestos(texto)`: si el texto es `null` (no hay archivo), devuelve `{}` (R5.2).
   Si el archivo es inválido, devuelve un error con código 1 (R5.3–R5.6).
4. `calcularDashboard(movs, presupuestos, mes)` filtra con `delMes` y suma por categoría. Después
   une las categorías con gasto y las que tienen presupuesto, y por cada una calcula gastado,
   presupuestado, % y alerta. Por último calcula los totales.
5. `formatearDashboard(dashboard)` produce las líneas.
6. `cli.ts` escribe `salida` en stdout y `errores` en stderr, y sale con `codigo`.

## Interfaces

```ts
// src/mes.ts
export function esMesValido(texto: string): boolean          // /^\d{4}-(0[1-9]|1[0-2])$/
export function mesDe(fecha: Date): string                   // AAAA-MM en hora local

// src/presupuestos.ts
export type ResultadoPresupuestos =
  | { ok: true; presupuestos: Presupuestos }
  | { ok: false; error: string }
export function interpretarPresupuestos(texto: string | null): ResultadoPresupuestos

// src/dashboard.ts
export function calcularDashboard(movs: Movimiento[], presupuestos: Presupuestos, mes: string): Dashboard

// src/formato-dashboard.ts
export function formatearDashboard(d: Dashboard): string[]

// src/comando-dashboard.ts
export interface EntornoDashboard {
  movimientos: Movimiento[]
  textoPresupuestos: string | null   // null = el archivo no existe
  hoy: Date
}
export interface ResultadoComando { salida: string[]; errores: string[]; codigo: 0 | 1 }
export function comandoDashboard(args: string[], entorno: EntornoDashboard): ResultadoComando

// src/almacen.ts
export function leerTexto(ruta: string): string | null
```

**CLI**

```
finanzas dashboard [AAAA-MM]
```

- Ruta de presupuestos: `process.env.FINANZAS_PRESUPUESTOS ?? 'data/presupuestos.json'`. Sigue el
  mismo patrón que `FINANZAS_DATOS`, y `data/` ya está en `.gitignore`.
- El texto de uso de la CLI suma la línea del comando nuevo.

**Salida** (ilustrativa; los tests verifican el contenido de cada celda, no los espacios):

```
Dashboard 2026-12
Categoría         Gastado   Presupuesto   % usado
Comida           45000.00      50000.00       90%
Ocio             12000.00      10000.00      120%  ALERTA
Salud             3000.00   sin definir   sin definir
Transporte           0.00      20000.00        0%
Total            60000.00      80000.00       75%
```

- La primera línea muestra el mes (R1.7).
- Montos con dos decimales; % entero seguido de `%`.
- La alerta es el texto `ALERTA` al final de la fila. La fila `Total` nunca lo lleva (R4.8).
- Orden de filas: primero las categorías de `CATEGORIAS`, en su orden, y después las que no son
  conocidas, por orden alfabético (ver Riesgos).

## Modelos de datos

```ts
// Archivo data/presupuestos.json, editado a mano:
// { "Comida": 50000, "Ocio": 10000 }
// Objeto JSON; cada clave es una categoría de CATEGORIAS y cada valor un número > 0.
// Las categorías que no aparecen no tienen presupuesto.

export type Presupuestos = Partial<Record<Categoria, number>>

export interface FilaDashboard {
  categoria: string                // string y no Categoria: ver Riesgos
  gastado: number                  // redondeado a centavos; 0 si no hubo gasto (R3.4)
  presupuestado: number | null     // null = sin definir (R3.1)
  porcentaje: number | null        // entero truncado; null = sin definir (R3.2)
  alerta: boolean                  // presupuestado !== null && gastado >= presupuestado
}

export interface TotalDashboard {
  gastado: number                  // suma de todas las filas (R4.2)
  presupuestado: number | null     // null si no hay ningún presupuesto (R4.5)
  porcentaje: number | null        // null si no hay ningún presupuesto (R4.6)
  // sin alerta, a propósito (R4.8)
}

export interface Dashboard { mes: string; filas: FilaDashboard[]; total: TotalDashboard }
```

**Invariantes**
- `porcentaje === null` si y solo si `presupuestado === null`.
- `alerta` implica `presupuestado !== null`.
- `porcentaje >= 100` si y solo si `alerta`. Sale del truncado (supuesto de requirements) y de
  calcular el % sobre el gastado ya redondeado a centavos.

**Cálculo del %:** `Math.floor((gastado * 100) / presupuestado + 1e-9)`. El épsilon evita que un
`28.999999…` de punto flotante se convierta en 28 cuando el valor real es 29. El gastado se
redondea a centavos (`Math.round(suma * 100) / 100`) antes de comparar y de dividir.

## Manejo de errores

Todos los errores salen por stderr, con código 1 y sin tabla.

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Mes con otra forma o mes fuera de 01–12 (`2026-13`, `dic`, `2026-1`) | `mes inválido: <texto>`, código 1 | R6.1, R6.2 |
| No existe el archivo de presupuestos | No es error: todas las categorías sin presupuesto | R5.2 |
| El archivo no es JSON válido o no es un objeto (array, número, `null`) | `presupuestos: no se pudo interpretar el archivo`, código 1 | R5.3, R5.6 |
| Un valor no es número, no es finito o es ≤ 0 | `presupuestos: monto inválido para <categoría>`, código 1 | R5.4, R5.6 |
| Una clave no está en `CATEGORIAS` | `presupuestos: categoría desconocida <clave>`, código 1 | R5.5, R5.6 |

El orden de validación es mes → presupuestos, y se informa el primer error que aparece.

## Estrategia de testing

Todo con Vitest, sin dependencias nuevas, sin DOM (no hay JavaScript de cliente) y sin procesos:
el código de salida se prueba sobre `comandoDashboard`.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `calcularDashboard`: una fila por categoría con gasto o presupuesto | Categorías esperadas | R1.1 |
| `calcularDashboard`: una categoría sin gasto ni presupuesto no aparece | Ausencia de esa fila | R1.2 |
| `calcularDashboard`: suma solo los movimientos de la categoría y del mes | Gastado correcto con movimientos de otro mes y otra categoría mezclados | R1.3 |
| `calcularDashboard`: categoría con presupuesto | `presupuestado` igual al del archivo | R1.4, R5.1 |
| `calcularDashboard`: % truncado (p. ej. 2999 / 10000 → 29) | `porcentaje` entero hacia abajo | R1.5 |
| `comandoDashboard` sin mes, con `hoy` fijo | Usa `mesDe(hoy)` | R1.6 |
| `mesDe`: fecha → AAAA-MM con mes de dos dígitos | `2026-03` | R1.6 |
| `formatearDashboard`: primera línea con el mes | Contiene `2026-12` | R1.7 |
| `calcularDashboard`: gastado == presupuestado | `alerta: true` | R2.1 |
| `calcularDashboard`: gastado > presupuestado | `alerta: true` | R2.1 |
| `formatearDashboard`: fila con alerta | Contiene `ALERTA` | R2.1 |
| `calcularDashboard`: gastado < presupuestado, incluido el borde 99,99% | `alerta: false` | R2.2 |
| `calcularDashboard` + `formatearDashboard`: gasto sin presupuesto | `sin definir` en presupuestado | R3.1 |
| ídem | `sin definir` en % | R3.2 |
| ídem | Sin `ALERTA` | R3.3 |
| `calcularDashboard`: presupuesto sin gasto | gastado 0 | R3.4 |
| ídem | % 0 | R3.5 |
| `formatearDashboard`: la fila `Total` es la última | Orden | R4.1 |
| `calcularDashboard`: el total gastado incluye categorías sin presupuesto | Suma | R4.2 |
| `calcularDashboard`: total presupuestado | Suma de los definidos | R4.3 |
| `calcularDashboard`: % total truncado | Entero | R4.4 |
| Sin ningún presupuesto: total presupuestado | `sin definir` | R4.5 |
| ídem: % total | `sin definir` | R4.6 |
| `formatearDashboard`: total ≥ presupuestado total | La fila `Total` no contiene `ALERTA` | R4.8 |
| `interpretarPresupuestos(null)` | `{ ok: true, presupuestos: {} }` | R5.2 |
| `comandoDashboard` con texto `null` | Código 0; todas las filas sin presupuesto | R5.2 |
| `comandoDashboard` con JSON roto y con un array | Código 1, sin salida | R5.3 |
| `comandoDashboard` con monto 0, negativo y `"abc"` | Código 1, sin salida | R5.4 |
| `comandoDashboard` con clave `Viajes` | Código 1, sin salida | R5.5 |
| `comandoDashboard`: cada uno de los tres errores de presupuestos | `errores` nombra el problema | R5.6 |
| `comandoDashboard` con `2026-13`, `dic` y `2026-1` | Código 1, sin salida | R6.1 |
| ídem | `errores` dice `mes inválido` | R6.2 |
| `esMesValido`: `2026-01` y `2026-12` válidos | Bordes | R6.1 |

**Casos borde sin criterio propio:**
- Suma con decimales que en punto flotante no da exacta (`0.1 + 0.2` contra un presupuesto de
  `0.3`): tiene que dar alerta.
- Un mes sin movimientos ni presupuestos muestra solo la fila `Total`.

**Sin cobertura automática:** el cableado de `cli.ts` (leer de disco, `new Date()`,
`process.exit`). Son pocas líneas sin lógica, y se prueban a mano en el paso 8 con `npm run build`
y `node dist/cli.js dashboard`.

## Cambios a la arquitectura actual

`docs/system/` no existe todavía y no hay features cerradas bajo `docs/`. El registro de
movimientos es anterior al harness y no está documentado. Este design crea las dos primeras áreas
y solo describe lo que esta feature toca.

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `cli.md` | agrega el archivo | Comandos de `finanzas`: `agregar`, `listar [AAAA-MM]` y `dashboard [AAAA-MM]`. Para `dashboard`: qué muestra, cuándo lleva `ALERTA`, que errores van por stderr con código 1, y que `cli.ts` solo cablea: la lógica está en `comando-dashboard.ts` y las funciones puras que usa. |
| `datos.md` | agrega el archivo | `data/movimientos.json` (`FINANZAS_DATOS`): array de `Movimiento`. `data/presupuestos.json` (`FINANZAS_PRESUPUESTOS`): objeto categoría → monto > 0, editado a mano, opcional. `CATEGORIAS` en `movimientos.ts` es la lista canónica de categorías. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Presupuestos en un JSON plano | YAML, TOML o CSV | YAML y TOML suman una dependencia; CSV obliga a escribir un parser. El JSON ya es el formato de los datos del proyecto. |
| Archivo aparte para presupuestos | Guardarlos en `movimientos.json` | Cambiaría el formato de un archivo que hoy es un array, y mezclaría lo que escribe la CLI con lo que se edita a mano. |
| `comandoDashboard` con entorno inyectado y devolviendo el código | Tests que lanzan `node dist/cli.js` | Haría falta compilar antes de testear (el build es de la ranura de higiene, no de la de corrección) o sumar `tsx`. Además, los tests serían más lentos y frágiles. |
| `% = floor`, con gastado redondeado a centavos | `Math.round` | Con redondeo, 99,6% se mostraría «100%» sin alerta: la pantalla contradiría a R2. |
| Alerta comparando montos (`gastado >= presupuestado`) | Comparar el % mostrado | Equivalen por el invariante, pero comparar montos no depende del formato. |
| `ALERTA` en texto plano | Colores ANSI o emoji | Fuera de alcance (requirements). Además, el texto plano se puede testear y buscar con grep. |

## Riesgos y preguntas abiertas

- **Movimientos con categorías desconocidas.** Hoy `agregar` no valida la categoría (la castea), así
  que el archivo puede tener movimientos con una categoría inventada. El dashboard los muestra como
  una fila sin presupuesto, al final. No los rechaza: R1.1 pide mostrar toda categoría con gasto.
  Validar la categoría en `agregar` le corresponde a otra feature: anotado en
  `docs/pendientes.md` como P1.
- Que un `movimientos.json` corrupto rompa la lectura es un comportamiento que ya existe y queda
  igual.

## Enmiendas
