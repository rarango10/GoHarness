# Design — Alertas de presupuesto por categoría

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-12)

## Resumen de la solución

Los topes se guardan en un JSON propio (`data/presupuestos.json`, una entrada por categoría) con el
mismo patrón de lectura/escritura que ya usa `almacen.ts` para los movimientos. Toda la lógica —
validar un tope, fijarlo, decidir si un movimiento recién agregado deja su categoría excedida y
formatear los mensajes — vive en funciones puras de un módulo nuevo, `presupuestos.ts`. El despacho
de comandos se saca de `cli.ts` a una función `ejecutar` que recibe los argumentos y las rutas y
devuelve qué imprimir y con qué código salir; `cli.ts` queda como un envoltorio de tres líneas. Así
los criterios de CLI (códigos de salida, persistencia, mensajes) se prueban con Vitest sin compilar
ni lanzar procesos.

## Superficie

- **No navegable** — es una CLI. `verify-e2e` no aplica: la feature termina en el paso 8 en cuanto
  sus tareas están en `hecho`.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `movimientos.ts` (cambio) | Exporta la lista `CATEGORIAS`; el tipo `Categoria` pasa a derivarse de ella | — | R1.6 |
| `presupuestos.ts` (nuevo, puro) | Validar y fijar topes, calcular la alerta de un movimiento, formatear confirmación, listado y alerta | `movimientos.ts` | R1.1, R1.2, R1.6, R1.7, R2.1–R2.3, R3.1–R3.8 |
| `almacen.ts` (cambio) | Leer y guardar el archivo de topes (`leerPresupuestos`, `guardarPresupuestos`) | `node:fs` | R1.5 |
| `comandos.ts` (nuevo) | `ejecutar(args, rutas)`: despacha `agregar`, `listar` y `presupuesto`; lee y guarda vía `almacen`, calcula vía funciones puras, devuelve salida y código | `almacen.ts`, `presupuestos.ts`, `movimientos.ts` | R1.3, R1.4, R1.8, R1.9, R3.9–R3.11 |
| `cli.ts` (cambio) | Arma las rutas desde el entorno, llama a `ejecutar`, imprime y sale con el código | `comandos.ts` | — |

`agregar` y `listar` conservan su comportamiento actual: solo se mudan de `cli.ts` a `ejecutar`.

## Flujo de datos

**`finanzas presupuesto <categoría> <monto>`**
1. `ejecutar` convierte el monto con `Number(...)` y llama a `validarTope(categoria, monto)`.
2. Si hay errores: los devuelve en `stderr`, código 1, y no toca el archivo (R1.6–R1.9).
3. Si no: lee los topes, aplica `fijarTope`, guarda el resultado y devuelve la confirmación con
   código 0 (R1.1–R1.5).

**`finanzas presupuesto`** (sin argumentos)
1. Lee los topes y devuelve `formatearTopes(topes)` en `stdout`, código 0 (R2).

**`finanzas agregar ...`**
1. Valida el movimiento como hoy; si falla, devuelve los errores con código 1, sin alerta (R3.11).
2. Guarda el movimiento y agrega «Movimiento agregado.» a la salida.
3. Lee los topes y llama a `calcularAlerta(movimientosConElNuevo, topes, nuevo)`.
4. Si devuelve una alerta, agrega `formatearAlerta(alerta)` a la salida después de la confirmación.
   El código sigue siendo 0 (R3.1–R3.10).

## Interfaces

```ts
// presupuestos.ts — todas puras
export type Presupuestos = Partial<Record<Categoria, number>>

export interface Alerta {
  categoria: Categoria
  mes: string    // AAAA-MM
  total: number  // gastado en la categoría ese mes, incluido el movimiento nuevo
  tope: number
  exceso: number // total - tope, > 0
}

export function validarTope(categoria: string, monto: number): string[]
//  [] si es válido; si no, contiene 'categoría inválida: <categoria>' y/o 'monto inválido'

export function fijarTope(p: Presupuestos, categoria: Categoria, monto: number): Presupuestos
//  devuelve un objeto nuevo; no muta p

export function calcularAlerta(movs: Movimiento[], topes: Presupuestos, nuevo: Movimiento): Alerta | null
//  null si la categoría no tiene tope o si el total del mes de `nuevo` es <= tope

export function formatearConfirmacion(categoria: Categoria, monto: number): string
//  'Tope de Ocio fijado en 50000.00.'
export function formatearTopes(p: Presupuestos): string[]
//  una línea por categoría con tope, en el orden de CATEGORIAS: 'Ocio        50000.00'
//  sin topes: ['No hay topes cargados.']
export function formatearAlerta(a: Alerta): string
//  'Alerta: Ocio superó su tope en 2026-09 — gastado 52000.00, tope 50000.00, exceso 2000.00.'

// almacen.ts
export function leerPresupuestos(ruta: string): Presupuestos   // {} si el archivo no existe
export function guardarPresupuestos(ruta: string, p: Presupuestos): void

// comandos.ts
export interface Rutas { movimientos: string; presupuestos: string }
export interface Resultado { stdout: string[]; stderr: string[]; codigo: 0 | 1 }
export function ejecutar(args: string[], rutas: Rutas): Resultado
```

**CLI**

```
finanzas presupuesto <categoría> <monto>   fija o reemplaza el tope mensual
finanzas presupuesto                       lista los topes cargados
```

La ruta del archivo de topes es `data/presupuestos.json`, sobreescribible con
`FINANZAS_PRESUPUESTOS`, igual que `FINANZAS_DATOS` para los movimientos.

## Modelos de datos

```ts
// movimientos.ts
export const CATEGORIAS = ['Comida', 'Transporte', 'Servicios', 'Ocio', 'Salud', 'Otros'] as const
export type Categoria = (typeof CATEGORIAS)[number]
```

`data/presupuestos.json`:

```json
{ "Ocio": 50000, "Comida": 200000 }
```

Invariantes: las claves son siempre de `CATEGORIAS`; los valores, números finitos mayores a 0. Una
categoría sin clave no tiene tope. El tope vale para cualquier mes.

**Comparación en centavos.** `calcularAlerta` suma y compara en centavos enteros
(`Math.round(x * 100)`) para que, por ejemplo, 0.1 + 0.2 contra un tope de 0.3 no dispare una
alerta falsa por error de coma flotante. `total`, `tope` y `exceso` se devuelven en pesos.

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Categoría fuera de `CATEGORIAS` (incluye minúsculas, p. ej. `ocio`) | `stderr`: `categoría inválida: ocio`; código 1; archivo intacto | R1.6, R1.8, R1.9 |
| Monto ausente, no numérico, 0 o negativo | `stderr`: `monto inválido`; código 1; archivo intacto | R1.7, R1.8, R1.9 |
| Categoría y monto inválidos a la vez | Ambos errores, uno por línea; código 1 | R1.6, R1.7 |
| Archivo de topes inexistente | Se trata como sin topes: `agregar` no alerta, el listado dice que no hay topes | R2.3, R3.6 |
| Movimiento rechazado por la validación existente | Errores de siempre, código 1; no se calcula alerta | R3.11 |

Un archivo de topes con JSON roto falla con la excepción de `JSON.parse`, igual que hoy el de
movimientos; no lo cubre ningún criterio y no se trata en esta feature.

## Estrategia de testing

Todo con Vitest, en `test/presupuestos.test.ts` (funciones puras) y `test/comandos.test.ts`
(`ejecutar` contra archivos reales en un directorio temporal por test, `mkdtempSync` en `os.tmpdir()`).
Sin dependencias nuevas.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `fijarTope` sobre topes vacíos | queda la categoría con el monto | R1.1 |
| `fijarTope` sobre una categoría con tope | el monto nuevo reemplaza al anterior; las otras no cambian | R1.2 |
| `ejecutar presupuesto Ocio 50000` | `stdout` contiene la confirmación | R1.3 |
| ídem | `codigo` es 0 | R1.4 |
| fijar con un `ejecutar` y listar con otro sobre el mismo archivo | el tope aparece en la segunda ejecución | R1.5 |
| `validarTope('Viajes', 100)` y `('ocio', 100)` | contiene `categoría inválida: <cat>` | R1.6 |
| `validarTope('Ocio', x)` con 0, -5, NaN | contiene `monto inválido` | R1.7 |
| `ejecutar presupuesto` con categoría o monto inválido | `codigo` es 1 | R1.8 |
| ídem, con topes previos en el archivo | el archivo queda igual que antes | R1.9 |
| `formatearTopes` con dos topes | una línea por categoría con su monto | R2.1 |
| ídem, con una categoría sin tope | esa categoría no aparece | R2.2 |
| `formatearTopes({})` y `ejecutar presupuesto` sin archivo | `No hay topes cargados.` | R2.3 |
| `calcularAlerta` con total por encima | devuelve alerta con la categoría; `formatearAlerta` la nombra | R3.1 |
| ídem | `total` correcto y presente en el texto | R3.2 |
| ídem | `tope` correcto y presente en el texto | R3.3 |
| ídem | `exceso = total - tope` y presente en el texto | R3.4 |
| `calcularAlerta` con total por debajo y con total exactamente igual | `null` | R3.5 |
| `calcularAlerta` con categoría sin tope | `null` | R3.6 |
| movimientos de la misma categoría en otro mes, y de otro año con el mismo mes | no suman al total | R3.7 |
| dos `ejecutar agregar` seguidos de la misma categoría y mes ya excedidos | los dos imprimen alerta | R3.8 |
| `ejecutar agregar` que excede | el movimiento está en el archivo | R3.9 |
| ídem | `codigo` es 0 | R3.10 |
| `ejecutar agregar` con monto inválido en una categoría con tope | `codigo` 1 y ninguna línea de alerta | R3.11 |

Casos borde sin criterio propio: la alerta sale después de «Movimiento agregado.»; montos con
decimales que suman exactamente el tope (comparación en centavos); `agregar` y `listar` siguen
dando la misma salida que antes de mudarse a `ejecutar`.

No hay JavaScript de cliente ni base de datos: todos los criterios son de estado o de salida de
consola, y ninguno queda «solo e2e».

## Cambios a la arquitectura actual

`docs/system/` todavía no existe: no hay ninguna feature cerrada. Este design suma sus primeras
áreas, solo con lo que esta feature agrega; documentar el registro de movimientos ya existente le
toca a `harness-init` en modo revisión.

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `cli.md` | agrega el archivo | Comandos: `agregar`, `listar [AAAA-MM]`, `presupuesto [<categoría> <monto>]`. El despacho vive en `comandos.ts` (`ejecutar(args, rutas) → { stdout, stderr, codigo }`); `cli.ts` solo arma rutas desde el entorno, imprime y sale. `agregar` imprime una alerta cuando deja su categoría por encima del tope del mes. |
| `datos.md` | agrega el archivo | Topes en `data/presupuestos.json` (`FINANZAS_PRESUPUESTOS`): objeto `{ categoría: monto }`, claves de `CATEGORIAS`, montos > 0, mensuales y sin mes. Lectura y escritura en `almacen.ts`. Categorías: lista `CATEGORIAS` en `movimientos.ts`. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Archivo de topes propio | Guardarlos dentro de `movimientos.json` | Cambia el formato del archivo existente (hoy es un array) y obliga a migrarlo |
| Sacar el despacho a `ejecutar` | Probar el CLI lanzando `node dist/cli.js` | Obliga a compilar antes de testear, y el comando de corrección es solo typecheck y tests; además es más lento y frágil |
| Comparar en centavos | Comparar `number` directo | Error de coma flotante puede disparar o esconder la alerta en el borde exacto del tope |
| Validar categoría contra `CATEGORIAS` | Aceptar cualquier texto, como hoy hace `agregar` | R1.6 lo pide; un tope a una categoría inexistente nunca alertaría |
| Sin dependencias nuevas | Una librería de parseo de argumentos | Dos comandos con argumentos posicionales no la justifican |

## Riesgos y preguntas abiertas

- `agregar` hoy no valida la categoría (castea lo que llegue). Un movimiento con categoría
  inexistente nunca va a tener tope, así que no alerta; arreglar esa validación queda fuera de esta
  feature. Vale una entrada en `docs/pendientes.md` si se quiere.
- Mudar `agregar` y `listar` a `ejecutar` toca código que no tiene tests de CLI hoy; los tests de
  `comandos.test.ts` lo cubren a partir de esta feature.

## Enmiendas
