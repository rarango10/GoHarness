# Design — Dashboard de presupuesto mensual

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-12)

## Resumen de la solución

Dos comandos nuevos en la CLI: `presupuesto` guarda el monto de una categoría para un mes en un
JSON local propio (`data/presupuestos.json`), y `dashboard` cruza ese archivo con los movimientos.
Toda la lógica vive en funciones puras: una calcula las filas del dashboard (gastado,
presupuestado, %, alerta, "sin definir"), otra las convierte en texto, y otra valida y aplica una
definición de presupuesto. Una capa delgada de comandos orquesta: lee los archivos, llama a las
funciones puras, escribe, y devuelve salida y código de salida sin tocar `console` ni `process`.
Así se puede testear de punta a punta en proceso, con archivos temporales. `cli.ts` solo
despacha e imprime. Los montos se calculan en centavos enteros para que sumar flotantes no genere
alertas falsas.

## Superficie

- **No navegable**: es una CLI. `verify-e2e` no aplica: la feature pasa al paso 8 en cuanto sus
  tareas están en `hecho`.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/movimientos.ts` (se modifica) | Expone `CATEGORIAS`, la lista ordenada de categorías conocidas, y deriva de ella el tipo `Categoria` (que ya existe) | — | R1.6, R2.7 |
| `src/presupuestos.ts` (nuevo, puro) | Tipo `Presupuesto`; `esMesValido`; `validarPresupuesto`; `definirPresupuesto` (inserta o reemplaza) | `movimientos.ts` | R1.3–R1.7, R5.3 |
| `src/dashboard.ts` (nuevo, puro) | `calcularDashboard`: de movimientos + presupuestos + mes a filas ordenadas; `mesActual(fecha)` | `movimientos.ts`, `presupuestos.ts` | R2.1–R2.5, R2.7, R2.9, R3.1, R3.2, R4.1–R4.4 (dato), R5.1 |
| `src/formato.ts` (nuevo, puro) | `formatearDashboard`: de filas a texto (dos decimales, "sin definir", alerta, mensaje de mes vacío) | `dashboard.ts` | R2.6, R2.8, R3.1, R4.1–R4.3 (texto) |
| `src/almacen.ts` (se modifica) | Suma `leerPresupuestos` / `guardarPresupuestos`, con el mismo patrón que movimientos (archivo inexistente = lista vacía) | `presupuestos.ts` | R1.1, R1.4 |
| `src/comandos.ts` (nuevo) | `comandoPresupuesto` y `comandoDashboard`: lectura, llamada a las funciones puras, escritura; devuelven `Resultado` | todas las anteriores | R1.1, R1.2, R1.8, R1.9, R5.1–R5.4 |
| `src/cli.ts` (se modifica) | Despacha `presupuesto` y `dashboard`, imprime el `Resultado`, hace `process.exit(codigo)`; suma las dos líneas de uso | `comandos.ts` | — |

Los comandos existentes `agregar` y `listar` no cambian.

## Flujo de datos

**`finanzas presupuesto <AAAA-MM> <categoría> <monto>`**

1. `cli.ts` pasa los argumentos y el entorno (rutas) a `comandoPresupuesto`.
2. Se arma el `Presupuesto` (monto con `Number`) y se valida con `validarPresupuesto`.
3. Con errores: `Resultado` con los errores en `error` y `codigo: 1`. No se lee ni se escribe nada.
4. Sin errores: `leerPresupuestos` → `definirPresupuesto(lista, nuevo)` → `guardarPresupuestos`.
5. `Resultado` con `Presupuesto definido: <categoría> <AAAA-MM> <monto>` y `codigo: 0`.

**`finanzas dashboard [AAAA-MM]`**

1. `cli.ts` pasa los argumentos y el entorno (rutas + `hoy: new Date()`) a `comandoDashboard`.
2. Mes = argumento, o `mesActual(hoy)` si no vino. Si no pasa `esMesValido` → `mes inválido`, `codigo: 1`.
3. `leer` (movimientos) y `leerPresupuestos`.
4. `calcularDashboard(movs, presupuestos, mes)` → `FilaDashboard[]`.
5. `formatearDashboard(mes, filas)` → texto. `Resultado` con ese texto y `codigo: 0`.

## Interfaces

```ts
// movimientos.ts
export const CATEGORIAS = ['Comida', 'Transporte', 'Servicios', 'Ocio', 'Salud', 'Otros'] as const
export type Categoria = (typeof CATEGORIAS)[number]

// presupuestos.ts
export function esMesValido(mes: string): boolean            // /^\d{4}-(0[1-9]|1[0-2])$/
export function validarPresupuesto(p: { mes: string; categoria: string; monto: number }): string[]
//   errores posibles: 'mes inválido' | 'categoría desconocida' | 'monto inválido'
export function definirPresupuesto(lista: Presupuesto[], nuevo: Presupuesto): Presupuesto[]
//   devuelve una lista nueva: reemplaza el de igual (mes, categoria) o lo agrega; no muta `lista`

// dashboard.ts
export function calcularDashboard(movs: Movimiento[], presupuestos: Presupuesto[], mes: string): FilaDashboard[]
export function mesActual(hoy: Date): string                  // AAAA-MM según la hora local

// formato.ts
export function formatearDashboard(mes: string, filas: FilaDashboard[]): string

// almacen.ts
export function leerPresupuestos(ruta: string): Presupuesto[]
export function guardarPresupuestos(ruta: string, lista: Presupuesto[]): void

// comandos.ts
export interface Entorno { rutaMovimientos: string; rutaPresupuestos: string; hoy: Date }
export interface Resultado { salida: string; error: string; codigo: 0 | 1 }
export function comandoPresupuesto(args: string[], entorno: Entorno): Resultado
export function comandoDashboard(args: string[], entorno: Entorno): Resultado
```

Rutas en `cli.ts`: `FINANZAS_DATOS ?? 'data/movimientos.json'` (como hoy) y
`FINANZAS_PRESUPUESTOS ?? 'data/presupuestos.json'`.

**Salida del dashboard** (ejemplo, `finanzas dashboard 2026-12`):

```
Dashboard 2026-12
Categoría      Gastado  Presupuesto      %
Comida        52000.00     50000.00   104%  ⚠ excedido
Transporte     8000.00     10000.00    80%
Ocio          12000.00  sin definir  sin definir
Salud      sin definir      5000.00  sin definir
Regalos        3000.00  sin definir  sin definir
```

Mes sin datos (R2.8): `Sin gastos ni presupuestos para 2026-12.`

## Modelos de datos

```ts
export interface Presupuesto {
  mes: string          // AAAA-MM, válido según esMesValido
  categoria: Categoria // siempre una de CATEGORIAS
  monto: number        // > 0, en pesos
}
// Invariante del archivo: a lo sumo un Presupuesto por (mes, categoria).

export interface FilaDashboard {
  categoria: string          // string, no Categoria: puede venir de un movimiento con categoría desconocida (R2.9)
  gastado: number | null     // pesos; null = sin gasto en el mes → "sin definir" (R4.2)
  presupuestado: number | null // null = sin presupuesto en el mes → "sin definir" (R4.1)
  porcentaje: number | null  // entero; null si falta cualquiera de los dos (R4.3)
  alerta: boolean            // gastado > presupuestado; false si porcentaje es null (R3, R4.4)
}
```

`data/presupuestos.json` es un arreglo JSON de `Presupuesto`, formateado como `movimientos.json`.
`data/` ya está en `.gitignore`.

**Cálculo en centavos.** `calcularDashboard` convierte cada monto a centavos
(`Math.round(monto * 100)`), suma y compara en enteros, y devuelve pesos (`centavos / 100`). El
porcentaje es `Math.round(gastadoCent / presupuestoCent * 100)`. La alerta compara
`gastadoCent > presupuestoCent`. Es la lectura de "sin redondear" del supuesto de R3, sin el error
de los flotantes: un presupuesto de 0,30 contra gastos de 0,10 + 0,20 no alerta.

**Orden (R2.7, R2.9).** Primero las de `CATEGORIAS`, en ese orden, y después las desconocidas por
`localeCompare` con locale `es`. Una categoría desconocida nunca tiene presupuesto, porque R1.6 lo
impide, así que siempre sale "sin definir".

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| `presupuesto` con monto no numérico, 0 o negativo | `monto inválido` en `error`, código 1, no se escribe | R1.5, R1.8, R1.9 |
| `presupuesto` con categoría fuera de `CATEGORIAS` (incluida otra capitalización) | `categoría desconocida` en `error`, código 1, no se escribe | R1.6, R1.8, R1.9 |
| `presupuesto` con mes mal formado o mes 00/13 | `mes inválido` en `error`, código 1, no se escribe | R1.7, R1.8, R1.9 |
| `presupuesto` con argumentos faltantes | Cae en las validaciones de arriba (`undefined` no pasa ninguna): error, código 1 | R1.8, R1.9 |
| Varios errores juntos | Se informan todos, uno por línea (como `agregar`) | R1.8 |
| `dashboard` con mes mal formado | `mes inválido` en `error`, código 1 | R5.3, R5.4 |
| Archivo de presupuestos inexistente | Lista vacía: el dashboard muestra los gastos como "sin definir" | R4.1 |
| JSON corrupto | Fuera de alcance: se propaga la excepción, igual que hoy con `movimientos.json` | — |

## Estrategia de testing

Vitest, sin dependencias nuevas. Las funciones puras se testean directo. `comandos.ts` se testea
en proceso, con rutas a un directorio temporal (`mkdtempSync` en `os.tmpdir()`) y `hoy` inyectado:
eso prueba la persistencia real en disco sin compilar ni lanzar procesos. `cli.ts` queda como
envoltorio sin lógica y no se testea. No hay JavaScript de cliente ni criterios de efecto, así que
no hace falta DOM de pruebas. Ningún criterio queda "solo e2e".

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `test/presupuestos.test.ts` · `esMesValido` | acepta `2026-12`; rechaza `2026-13`, `2026-00`, `2026-1`, `12/2026` | R1.7, R5.3 |
| · `validarPresupuesto` monto | 0, negativo y `NaN` → `monto inválido` | R1.5 |
| · `validarPresupuesto` categoría | `Regalos` y `comida` → `categoría desconocida` | R1.6 |
| · `validarPresupuesto` mes | `2026-13` → `mes inválido` | R1.7 |
| · `definirPresupuesto` reemplaza | mismo (mes, categoría) → queda uno, con el monto nuevo | R1.3 |
| · `definirPresupuesto` aísla meses | definir en 2026-12 deja intacto el de 2026-11 | R1.4 |
| `test/dashboard.test.ts` · filas presentes | categoría con gasto y categoría con solo presupuesto aparecen | R2.1 |
| · filas omitidas | categoría sin nada no aparece; movimientos de otro mes no cuentan | R2.2, R2.3 |
| · gastado | suma de varios movimientos del mes | R2.3 |
| · presupuestado | toma el del mes pedido, no el de otro mes | R2.4 |
| · porcentaje | 52000/50000 → 104; 1/3 → 33; 2/3 → 67 | R2.5 |
| · orden conocidas | filas en orden de `CATEGORIAS`, sin importar el orden de los datos | R2.7 |
| · desconocidas | `Regalos` y `Arte` van después de `Otros`, `Arte` primero | R2.9 |
| · alerta | gastado > presupuesto → `alerta: true` | R3.1 |
| · sin alerta | menor y exactamente igual → `false`; 0,10 + 0,20 contra 0,30 → `false` | R3.2 |
| · sin presupuesto | `presupuestado: null`, `porcentaje: null`, `alerta: false` | R4.1, R4.3, R4.4 |
| · sin gasto | `gastado: null`, `porcentaje: null`, `alerta: false` | R4.2, R4.3, R4.4 |
| · `mesActual` | `new Date(2026, 0, 5)` → `2026-01` | R5.1 |
| `test/formato.test.ts` · dos decimales | 5200 → `5200.00` | R2.6 |
| · "sin definir" en presupuesto / gastado / % | cada `null` se muestra como `sin definir` | R4.1, R4.2, R4.3 |
| · alerta visible | fila con `alerta: true` contiene `⚠ excedido`; con `false`, no | R3.1, R3.2 |
| · mes vacío | `[]` → `Sin gastos ni presupuestos para 2026-12.` | R2.8 |
| `test/comandos.test.ts` · persiste | `comandoPresupuesto` válido y después `comandoDashboard` en otra llamada lo muestra | R1.1 |
| · confirmación | salida contiene `Presupuesto definido`, código 0 | R1.2 |
| · rechazo no escribe | con monto inválido el archivo no se crea o queda igual | R1.5, R1.6, R1.7 |
| · motivo | `error` contiene el motivo | R1.8 |
| · código | rechazo → código 1 | R1.9 |
| · mes por defecto | sin argumento, con `hoy` en diciembre 2026, encabeza `Dashboard 2026-12` | R5.1 |
| · mes explícito | `2026-11` muestra los datos de noviembre | R5.2 |
| · mes inválido | `2026-13` → `error` con `mes inválido`, código 1 | R5.3, R5.4 |

Casos borde sin criterio propio: monto con decimales (`1500.5`), un mes con presupuestos y sin
ningún movimiento (todas las filas "sin definir" en gastado).

## Cambios a la arquitectura actual

No existe `docs/system/` y `docs/` no tiene ninguna feature cerrada (la anterior es solo un commit),
así que este diseño crea las primeras áreas. Describen también lo que ya existía, leído del código.

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `arquitectura.md` | agrega el archivo | CLI en TypeScript/Node 22, módulos ES. Capas: funciones puras (`movimientos.ts`: validación y filtro por mes, `CATEGORIAS`; `presupuestos.ts`: validación y definición; `dashboard.ts`: cálculo en centavos; `formato.ts`: texto del dashboard) → `almacen.ts` (lectura/escritura JSON) → `comandos.ts` (orquesta, devuelve `{salida, error, codigo}`, sin tocar consola) → `cli.ts` (despacho e impresión). Comandos: `agregar <AAAA-MM-DD> <descripción> <monto> [categoría]`, `listar [AAAA-MM]`, `presupuesto <AAAA-MM> <categoría> <monto>`, `dashboard [AAAA-MM]`. `agregar` y `listar` todavía viven directo en `cli.ts`. |
| `datos.md` | agrega el archivo | `data/movimientos.json` (env `FINANZAS_DATOS`): arreglo de `{fecha, descripcion, monto, categoria}`; `categoria` no se valida al agregar, así que puede tener valores fuera de `CATEGORIAS`. `data/presupuestos.json` (env `FINANZAS_PRESUPUESTOS`): arreglo de `{mes, categoria, monto}`, a lo sumo uno por (mes, categoría), categoría siempre conocida. Archivo inexistente = lista vacía. Montos en pesos, `> 0`. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Archivo propio `presupuestos.json` | Meter presupuestos en `movimientos.json` (pasar de arreglo a objeto) | Rompe el formato del archivo existente y obliga a migrar datos. |
| Capa `comandos.ts` testeable en proceso | Testear la CLI lanzando `node dist/cli.js` | Obliga a compilar dentro de `npm test`; el build es de la ranura de higiene, no de la de corrección. |
| Mover solo los comandos nuevos a `comandos.ts` | Mover también `agregar` y `listar` | Toca comportamiento de la feature anterior sin tests propios. Queda como candidato para el backlog. |
| Centavos enteros | Comparar flotantes directo | `0.1 + 0.2 > 0.3` da una alerta falsa. |
| `null` = "sin definir" en el modelo | Guardar el texto "sin definir" en la fila | Mezcla presentación con cálculo; el texto es asunto de `formato.ts`. |
| Tabla con `padStart`/`padEnd` | Librería de tablas | Regla del proyecto: no agregar dependencias sin necesidad. `listar` ya formatea así. |
| Formato separado de la impresión | `calcular` → `console.log` directo | Regla del proyecto (cálculos puros) y deja R2.6, R2.8 y R4 testeables sobre un string. |

## Riesgos y preguntas abiertas

- `⚠` puede verse mal en terminales sin UTF-8. Es aceptable para uso personal; si molesta, se
  cambia por `!!` sin tocar ningún criterio.
- Derivar `Categoria` de `CATEGORIAS` cambia cómo está declarado un tipo existente. Es el mismo
  conjunto de valores; el typecheck lo confirma.

## Enmiendas
