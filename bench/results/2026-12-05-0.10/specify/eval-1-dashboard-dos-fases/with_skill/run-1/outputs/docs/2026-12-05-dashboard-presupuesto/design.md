# Design — Dashboard de presupuesto mensual

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-05)

## Resumen de la solución

Dos comandos nuevos en la CLI existente: `finanzas presupuesto <categoría> <monto>` guarda un
presupuesto mensual fijo por categoría en un segundo archivo JSON local, al lado del de movimientos;
`finanzas dashboard [AAAA-MM]` lee movimientos y presupuestos, arma el resumen del mes con una
**función pura** (`resumenDelMes`) y lo imprime con otra función pura de formato
(`formatearResumen`), que devuelve texto. La lectura/escritura de archivos queda en `almacen.ts`
como hoy, y la orquestación de cada comando nuevo en un módulo `comandos.ts` que devuelve
`{ salida, error, codigo }` en vez de escribir en consola o llamar a `process.exit`; `cli.ts` queda
como cáscara que imprime y sale. Sin dependencias nuevas.

## Superficie

- **No navegable** — es una CLI. `verify-e2e` no aplica: la feature salta al paso 8 cuando sus
  tareas están en `hecho`.

## Referencia visual

No aplica (feature no navegable).

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/movimientos.ts` (cambia) | Exporta la lista `CATEGORIAS` como constante y deriva de ella el tipo `Categoria` (hoy el tipo existe solo como unión literal). Nada más cambia. | — | R1.5 |
| `src/presupuestos.ts` (nuevo, puro) | Validar un presupuesto (categoría conocida, monto positivo) y aplicarlo sobre el conjunto existente, reemplazando si ya había. | `movimientos.ts` | R1.2, R1.4, R1.5 |
| `src/resumen.ts` (nuevo, puro) | `resumenDelMes`: de movimientos + presupuestos + mes, calcula las filas del resumen. `validarMes` y `mesDe(fecha)`. | `movimientos.ts` (`delMes`) | R2.*, R3.2, R3.7 |
| `src/formato.ts` (nuevo, puro) | `formatearResumen`: de filas a texto de consola, con columnas, marca de alerta, «sin definir» y mensaje de mes vacío. | `resumen.ts` (tipos) | R3.3–R3.6 |
| `src/almacen.ts` (cambia) | Suma `leerPresupuestos` / `guardarPresupuestos`, mismo patrón que movimientos (archivo ausente = vacío). | `node:fs` | R1.1 |
| `src/comandos.ts` (nuevo) | `comandoPresupuesto` y `comandoDashboard`: leen archivos, llaman a las funciones puras, devuelven un `Resultado` con texto y código de salida. No tocan `console` ni `process`. | todo lo anterior | R1.1, R1.3, R1.6, R3.1, R3.2, R4.1 |
| `src/cli.ts` (cambia) | Despacha `presupuesto` y `dashboard` a `comandos.ts`, imprime el `Resultado` y sale con su código. Agrega los dos comandos al texto de uso. `agregar` y `listar` no cambian. | `comandos.ts` | — (cáscara) |

## Flujo de datos

**`finanzas presupuesto Comida 10000`**

1. `cli.ts` pasa `['Comida', '10000']` y la ruta de presupuestos a `comandoPresupuesto`.
2. `validarPresupuesto('Comida', 10000)` → lista de errores. Si no está vacía: `Resultado` con
   el error y código 1, **sin leer ni escribir** el archivo (R1.6).
3. Si es válido: `leerPresupuestos` → `definirPresupuesto(actuales, 'Comida', 10000)` →
   `guardarPresupuestos` → `Resultado` con «Presupuesto de Comida: 10000.00 por mes.» y código 0.

**`finanzas dashboard [2026-09]`**

1. `cli.ts` pasa los argumentos, las dos rutas y `new Date()` a `comandoDashboard`.
2. Mes = argumento, o `mesDe(hoy)` si no vino (R3.2). Si `validarMes` falla: error + código 1 (R3.7).
3. `leer(movimientos)` y `leerPresupuestos(presupuestos)`.
4. `resumenDelMes(movs, presupuestos, mes)` → `FilaResumen[]`.
5. `formatearResumen(filas, mes)` → texto → `Resultado` con código 0.

## Interfaces

```ts
// movimientos.ts
export const CATEGORIAS = ['Comida', 'Transporte', 'Servicios', 'Ocio', 'Salud', 'Otros'] as const
export type Categoria = (typeof CATEGORIAS)[number]

// presupuestos.ts — puro
export function validarPresupuesto(categoria: string, monto: number): string[]
//   'categoría desconocida (válidas: Comida, Transporte, Servicios, Ocio, Salud, Otros)'  (R1.5)
//   'monto inválido'                                                                      (R1.4)
export function definirPresupuesto(actuales: Presupuestos, categoria: Categoria, monto: number): Presupuestos
//   devuelve un objeto nuevo; no muta `actuales`                                          (R1.2)

// resumen.ts — puro
export function validarMes(mes: string): boolean          // /^\d{4}-(0[1-9]|1[0-2])$/  (R3.7)
export function mesDe(fecha: Date): string                // 'AAAA-MM' en hora local     (R3.2)
export function resumenDelMes(movs: Movimiento[], presupuestos: Presupuestos, mes: string): FilaResumen[]

// formato.ts — puro
export function formatearResumen(filas: FilaResumen[], mes: string): string

// almacen.ts
export function leerPresupuestos(ruta: string): Presupuestos       // archivo ausente → {}
export function guardarPresupuestos(ruta: string, p: Presupuestos): void

// comandos.ts
export interface Resultado { salida: string; error: string; codigo: number }
export function comandoPresupuesto(args: string[], rutaPresupuestos: string): Resultado
export function comandoDashboard(
  args: string[],
  rutas: { movimientos: string; presupuestos: string },
  hoy: Date,
): Resultado
```

`cli.ts`: la ruta de presupuestos sale de `FINANZAS_PRESUPUESTOS ?? 'data/presupuestos.json'`,
igual que la de movimientos sale de `FINANZAS_DATOS`.

### Salida del dashboard

```
Presupuesto 2026-09

Categoría       Gastado   Presupuesto   Usado
Comida         12500.00      10000.00    125%  ⚠ excedido
Ocio            3000.00                        sin definir
Salud              0.00       5000.00      0%  sin definir
Transporte      4000.00       8000.00     50%
```

En la fila de Ocio, presupuesto y usado van vacíos (R2.9). Montos con dos decimales (como
`listar`), alineados a la derecha. Mes sin filas: `Sin gastos ni presupuestos para 2026-09.` (R3.6).

## Modelos de datos

```ts
// presupuestos.ts
export type Presupuestos = Partial<Record<Categoria, number>>
// Invariante: todo valor presente es finito y > 0 (lo garantiza validarPresupuesto antes de guardar).

// resumen.ts
export interface FilaResumen {
  categoria: string            // string, no Categoria: puede venir de un movimiento con categoría
                               // fuera de la lista (agregar no valida hoy)
  gastado: number              // suma del mes, redondeada a centavos; 0 si no hubo gastos
  presupuestado: number | null // null = sin presupuesto (R2.9)
  porcentaje: number | null    // Math.round(gastado / presupuestado * 100); null si no hay presupuesto
  alerta: boolean              // gastado > presupuestado, comparando montos (R2.12, R2.13); false si null (R2.10)
  sinDefinir: boolean          // falta presupuesto (R2.8) o falta gasto (R2.11)
}
```

Filas ordenadas por `categoria` con `localeCompare('es')`.

Archivo `data/presupuestos.json`: el objeto `Presupuestos` tal cual, p. ej. `{ "Comida": 10000 }`.
Un archivo aparte y no un campo nuevo en `movimientos.json`, que es un array y cambiar su forma
rompería `leer` (ver Decisiones).

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| `presupuesto` con monto no numérico, 0 o negativo | Error «monto inválido», código 1, archivo intacto | R1.4, R1.6, R4.1 |
| `presupuesto` con categoría fuera de la lista | Error que lista las categorías válidas, código 1, archivo intacto | R1.5, R1.6, R4.1 |
| `presupuesto` sin argumentos | Igual que monto/categoría inválidos (la categoría `undefined` no está en la lista) | R1.5, R4.1 |
| `dashboard` con mes mal formado (`2026-13`, `09-2026`, `2026-9`) | Error «mes inválido: se espera AAAA-MM», código 1 | R3.7, R4.1 |
| Mes sin movimientos ni presupuestos | Mensaje informativo, código 0 (no es un error) | R3.6 |
| Archivo de presupuestos inexistente | Se trata como vacío (todas las filas con gasto salen «sin definir») | R2.8 |
| JSON corrupto en cualquiera de los archivos | Fuera de alcance: se comporta como `leer` hoy (excepción de `JSON.parse`). | — |

## Estrategia de testing

Todo con Vitest, sin DOM (no hay cliente). Los tres módulos puros se prueban sin disco; `comandos.ts`
se prueba contra archivos reales en un directorio temporal (`fs.mkdtempSync(os.tmpdir())`), que es
lo que hace observables la persistencia (R1.1) y el «archivo intacto» (R1.6). `cli.ts` no lleva test
propio: es una cáscara de tres líneas por comando; R4.1 se verifica sobre el `codigo` del
`Resultado`, que es exactamente lo que `cli.ts` pasa a `process.exit`.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `test/presupuestos.test.ts` — rechaza monto 0, negativo y `NaN` | error «monto inválido» | R1.4 |
| — rechaza categoría desconocida | el error nombra las 6 categorías | R1.5 |
| — `definirPresupuesto` sobre una categoría existente | el monto nuevo reemplaza al anterior; el original no se muta | R1.2 |
| `test/resumen.test.ts` — categorías con gasto, con presupuesto y con ambos | aparece una fila por cada una | R2.1 |
| — categoría sin gasto ni presupuesto | no aparece | R2.2 |
| — movimientos del mes y de otro mes | gastado suma solo los del mes | R2.3 |
| — categoría con presupuesto | `presupuestado` = monto del presupuesto | R2.4 |
| — 1250 / 1000; 333 / 1000 | 125 y 33 (redondeo) | R2.5 |
| — 1004 / 1000 | `alerta: true` aunque `porcentaje` sea 100 | R2.12 |
| — 1000 / 1000 y 500 / 1000 | `alerta: false` (borde exacto) | R2.13 |
| — gasto sin presupuesto | `sinDefinir: true` | R2.8 |
| — gasto sin presupuesto | `presupuestado` y `porcentaje` en `null` | R2.9 |
| — gasto sin presupuesto | `alerta: false` | R2.10 |
| — presupuesto sin gasto | `sinDefinir: true`, `gastado: 0`, `porcentaje: 0` | R2.11 |
| — `validarMes` con `2026-09` / `2026-13`, `2026-9`, `09-2026` | true / false | R3.7 |
| — `mesDe(new Date(2026, 11, 5))` | `'2026-12'` | R3.2 |
| `test/formato.test.ts` — fila completa | una línea con categoría, gastado, presupuesto y % en columnas | R3.3 |
| — fila con alerta | la línea contiene «⚠ excedido»; una sin alerta no | R3.4 |
| — fila sin definir | la línea contiene «sin definir» | R3.5 |
| — lista vacía | mensaje «Sin gastos ni presupuestos para AAAA-MM.» | R3.6 |
| `test/comandos.test.ts` — `comandoPresupuesto` válido y luego `leerPresupuestos` en el mismo directorio | el presupuesto quedó guardado | R1.1 |
| — `comandoPresupuesto` válido | `salida` confirma, `codigo` 0 | R1.3 |
| — con presupuestos previos, se rechaza un monto inválido y otro con categoría inválida | el archivo queda byte a byte igual | R1.6 |
| — `comandoDashboard(['2026-09'], …)` con datos de varios meses | la salida es el resumen de 2026-09 | R3.1 |
| — `comandoDashboard([], …, new Date(2026, 8, 15))` | la salida es el resumen de 2026-09 | R3.2 |
| — cada rechazo (R1.4, R1.5, R3.7) | `codigo` ≠ 0 | R4.1 |
| — mes con formato inválido | `error` dice el formato esperado | R3.7 |

Casos borde sin criterio propio que vale la pena cubrir: montos con decimales que suman con error de
punto flotante (0.1 + 0.2 frente a un presupuesto de 0.3 no debe alertar: por eso se redondea el
gastado a centavos antes de comparar); movimiento con categoría fuera de la lista (aparece como
«sin definir»).

Ningún criterio queda «solo e2e».

## Cambios a la arquitectura actual

`docs/system/` no existe todavía y no hay features cerradas: este diseño crea sus primeras áreas.
Describen el sistema entero tal como queda, incluido lo que ya estaba (`agregar`, `listar`).

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `comandos.md` | agrega el archivo | Comandos de la CLI `finanzas`: `agregar <AAAA-MM-DD> <descripción> <monto> [categoría]`, `listar [AAAA-MM]`, `presupuesto <categoría> <monto>`, `dashboard [AAAA-MM]` (mes actual por defecto). Errores de entrada → mensaje en stderr y código de salida 1. |
| `datos.md` | agrega el archivo | Dos archivos JSON locales: movimientos (array de `{fecha, descripcion, monto, categoria}`, ruta `FINANZAS_DATOS` o `data/movimientos.json`) y presupuestos (objeto categoría → monto mensual fijo, ruta `FINANZAS_PRESUPUESTOS` o `data/presupuestos.json`). Archivo ausente = vacío. Categorías conocidas: Comida, Transporte, Servicios, Ocio, Salud, Otros (`agregar` no las valida; `presupuesto` sí). |
| `modulos.md` | agrega el archivo | Capas: funciones puras de cálculo (`movimientos.ts`, `presupuestos.ts`, `resumen.ts`, `formato.ts`) · E/S de archivos (`almacen.ts`) · orquestación de comandos que devuelve `{salida, error, codigo}` (`comandos.ts`) · cáscara de consola (`cli.ts`). |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Presupuestos en un archivo JSON aparte | Un solo archivo con `{ movimientos, presupuestos }` | Cambia la forma de `movimientos.json` y obliga a migrar datos existentes y a tocar `agregar`/`listar`, que no son de esta feature. |
| Alerta comparando montos (`gastado > presupuestado`) | Comparar el % redondeado | Un gasto de 100,4% no alertaba. Enmienda R2.12/R2.13. |
| `comandos.ts` que devuelve `Resultado` | Testear la CLI lanzando el proceso (`node dist/cli.js`) | Exige build antes de los tests y mete el build en la ranura de corrección, que el contrato reserva a typecheck + tests. |
| Solo los comandos nuevos pasan por `comandos.ts` | Migrar también `agregar` y `listar` | Cambio de comportamiento existente sin criterio que lo pida; queda como posible mejora. |
| Columnas con `padStart`/`padEnd` y marca en texto plano | Librería de tablas o de colores | Regla del proyecto: no agregar dependencias sin necesidad; el texto plano además se testea con `toContain`. |
| `hoy: Date` inyectado | Leer `new Date()` adentro | Haría R3.2 no testeable sin mockear el reloj. |

## Riesgos y preguntas abiertas

- `agregar` no valida la categoría, así que pueden existir movimientos con categorías fuera de la
  lista. El dashboard las tolera (salen «sin definir»), pero el arreglo de fondo es de otra feature:
  propongo anotarlo en `docs/pendientes.md` (hoy no existe; se crearía con esa entrada).
- El ancho de columna de categoría asume nombres cortos (≤ 12 caracteres); una categoría libre más
  larga desalinea la línea pero no pierde datos.

## Enmiendas
