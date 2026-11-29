# Design — Dashboard de presupuesto por categoría

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-11-29)

## Resumen de la solución

Dos comandos nuevos en la CLI: `presupuestar <categoría> <monto>` y `dashboard [AAAA-MM]`. Los
presupuestos se guardan en un segundo archivo JSON, al lado del de movimientos, como un objeto
`categoría → monto`. El dashboard se arma en dos funciones puras: `calcularDashboard` produce las
filas (gastado, presupuestado, % usado, alerta y «sin definir») a partir de movimientos,
presupuestos y mes, y `formatearDashboard` las convierte en texto. Cada comando vive en una función
que recibe sus argumentos y un `Entorno` (rutas y fecha de hoy) y devuelve un `Resultado` (líneas
de salida, líneas de error, código de salida). Así se pueden testear en proceso sin consola ni
`process.exit`. `cli.ts` queda como un despachador delgado que imprime y sale.

## Superficie

- **No navegable**: es una CLI. `verify-e2e` no aplica, y la feature pasa al paso 8 cuando sus
  tareas están en `hecho`.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `movimientos.ts`: `CATEGORIAS` | Lista ordenada de categorías en tiempo de ejecución. El tipo `Categoria` se deriva de ella | — | R1.6, R2.9 |
| `presupuestos.ts` (puro) | Validar un presupuesto y aplicar uno nuevo sobre los existentes | `CATEGORIAS` | R1.1, R1.2, R1.5, R1.6 |
| `dashboard.ts` (puro) | `validarMes`, `mesActual`, `calcularDashboard` y `formatearDashboard` | `delMes`, `CATEGORIAS` | R2.*, R3.*, R4.2, R4.3, R4.5 |
| `almacen.ts` | Agrega `leerPresupuestos` y `guardarPresupuestos`. No cambia `leer` ni `guardar` | `node:fs` | R1.4 |
| `comandos.ts` | `presupuestar(args, entorno)` y `dashboard(args, entorno)`: orquestan lectura → cálculo → escritura y devuelven `Resultado` | todo lo anterior | R1.*, R4.* |
| `cli.ts` | Arma el `Entorno` con las variables de entorno y `new Date()`, despacha, imprime el `Resultado` y sale con su código. Suma los comandos nuevos a la ayuda de uso | `comandos.ts` | — |

`agregar` y `listar` quedan como están. Esta feature no los mueve a `comandos.ts`.

## Flujo de datos

**`finanzas presupuestar Comida 80000`**

1. `cli.ts` arma el `Entorno` y llama a `presupuestar(['Comida', '80000'], entorno)`.
2. Se convierte el monto con `Number(...)` y se valida con `validarPresupuesto`. Si hay errores,
   devuelve `{ codigo: 1, errores }` sin tocar el disco (R1.5–R1.8).
3. Se leen los presupuestos, se aplica `definirPresupuesto` (reemplaza si ya existía) y se guardan
   (R1.1, R1.2, R1.4).
4. Devuelve `{ codigo: 0, salida: ['Presupuesto guardado: Comida 80000.00'] }` (R1.3).

**`finanzas dashboard [2026-09]`**

1. Toma el mes del argumento; si no hay argumento, usa `mesActual(entorno.hoy)` (R4.1, R4.2).
2. Si `validarMes` falla, devuelve `{ codigo: 1, errores: ['mes inválido: <arg>'] }` (R4.3, R4.4).
3. Lee movimientos y presupuestos, y llama a `calcularDashboard(movs, presupuestos, mes)`.
4. Si no quedan filas, devuelve `{ codigo: 0, salida: ['sin datos para 2026-09'] }` (R4.5, R4.6).
5. Si hay filas, devuelve `{ codigo: 0, salida: formatearDashboard(mes, filas) }`.

**Dentro de `calcularDashboard`**

1. Filtra con `delMes` (R2.3).
2. Por cada categoría de `CATEGORIAS`, en ese orden (R2.9), suma los montos en centavos enteros
   (`Math.round(monto * 100)`) y vuelve a pesos al final (R2.2).
3. Si una categoría no tiene gasto ni presupuesto, se omite (R2.8).
4. Arma la fila:
   - `sinDefinir` vale `true` si falta el gasto o falta el presupuesto (R3.1, R3.5).
   - `porcentaje` se calcula solo si hay gasto y presupuesto: `Math.round(gastado / presupuestado * 100)` (R2.5). En los otros casos es `null` (R3.3, R3.7).
   - `alerta` compara centavos exactos: gastado > presupuestado, y solo si hay presupuesto (R2.6, R2.7, R3.4).

## Interfaces

```ts
// presupuestos.ts
export type Presupuestos = Partial<Record<Categoria, number>>
export function validarPresupuesto(categoria: string, monto: number): string[]
//   → [] | contiene 'categoría inválida' y/o 'monto inválido'
export function definirPresupuesto(p: Presupuestos, categoria: Categoria, monto: number): Presupuestos
//   → objeto nuevo; no muta `p`

// dashboard.ts
export function validarMes(mes: string): boolean            // /^\d{4}-(0[1-9]|1[0-2])$/
export function mesActual(hoy: Date): string                // fecha local → 'AAAA-MM'
export function calcularDashboard(movs: Movimiento[], p: Presupuestos, mes: string): FilaDashboard[]
export function formatearDashboard(mes: string, filas: FilaDashboard[]): string[]

// almacen.ts
export function leerPresupuestos(ruta: string): Presupuestos       // {} si no existe
export function guardarPresupuestos(ruta: string, p: Presupuestos): void

// comandos.ts
export interface Entorno { rutaMovimientos: string; rutaPresupuestos: string; hoy: Date }
export interface Resultado { codigo: number; salida: string[]; errores: string[] }
export function presupuestar(args: string[], entorno: Entorno): Resultado
export function dashboard(args: string[], entorno: Entorno): Resultado
```

**CLI:**

```
finanzas presupuestar <categoría> <monto>
finanzas dashboard [AAAA-MM]
```

La ruta de presupuestos sale de `FINANZAS_PRESUPUESTOS`; por defecto es `data/presupuestos.json`.
Es el mismo patrón que `FINANZAS_DATOS` usa para los movimientos.

**Salida de ejemplo de `formatearDashboard`:**

```
Dashboard 2026-09
Categoría       Gastado  Presupuesto  % usado
Comida         85000.00     80000.00     106%  ⚠ excedido
Transporte     12000.00     15000.00      80%
Ocio            5000.00            —        —  sin definir
Salud              0.00     10000.00        —  sin definir
```

- Los montos van con dos decimales y alineados a la derecha.
- La marca de alerta es `⚠ excedido`.
- La marca de las filas incompletas es `sin definir`.
- Un valor ausente se muestra como `—`.

## Modelos de datos

```ts
// movimientos.ts: el tipo pasa a derivarse de la lista
export const CATEGORIAS = ['Comida', 'Transporte', 'Servicios', 'Ocio', 'Salud', 'Otros'] as const
export type Categoria = (typeof CATEGORIAS)[number]

export interface FilaDashboard {
  categoria: Categoria
  gastado: number               // pesos; 0 si no hubo gasto
  presupuestado: number | null  // null = sin presupuesto
  porcentaje: number | null     // entero; null si falta gasto o presupuesto
  alerta: boolean               // gastado > presupuestado (exacto, en centavos)
  sinDefinir: boolean           // falta gasto o falta presupuesto
}
```

**Invariantes:**

- `sinDefinir` implica `porcentaje === null`.
- `alerta` implica `presupuestado !== null`.

**Archivo de presupuestos** (`data/presupuestos.json`):

```json
{ "Comida": 80000, "Ocio": 20000 }
```

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Monto de `presupuestar` no numérico, cero, negativo o ausente | Error `monto inválido`, código 1, el archivo no se toca | R1.5, R1.7, R1.8 |
| Categoría de `presupuestar` fuera de `CATEGORIAS` o ausente | Error `categoría inválida`, código 1, el archivo no se toca | R1.6, R1.7, R1.8 |
| Mes de `dashboard` con formato inválido o mes fuera de 01–12 | Error `mes inválido: <arg>`, código 1 | R4.3, R4.4 |
| No existe el archivo de presupuestos | Se trata como `{}` | R4.5 |
| Mes sin gastos y ningún presupuesto | `sin datos para AAAA-MM`, código 0 | R4.5, R4.6 |
| Movimiento con una categoría fuera de `CATEGORIAS` | Se ignora en el dashboard (ver *Riesgos*) | — |

## Estrategia de testing

Todo con Vitest. No hay JavaScript de cliente, así que no hace falta un DOM de pruebas, y no hay
criterios que queden solo para e2e. Los criterios de comportamiento de comando (código de salida,
persistencia, archivo sin tocar) se prueban llamando a `comandos.ts` en proceso, con rutas en un
directorio temporal (`mkdtempSync` en `os.tmpdir()`) y un `hoy` fijo inyectado.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `presupuestos.test`: `definirPresupuesto` sobre `{}` | Queda el monto para la categoría | R1.1 |
| `presupuestos.test`: `definirPresupuesto` sobre categoría existente | Reemplaza el valor | R1.2 |
| `presupuestos.test`: `validarPresupuesto` con 0, -5, NaN | Contiene `monto inválido` | R1.5 |
| `presupuestos.test`: `validarPresupuesto` con `'Viajes'` | Contiene `categoría inválida` | R1.6 |
| `comandos.test`: `presupuestar` válido | El archivo tiene el monto; la salida contiene `Presupuesto guardado` | R1.1, R1.3 |
| `comandos.test`: dos `presupuestar` de la misma categoría | El archivo tiene el segundo | R1.2 |
| `comandos.test`: `presupuestar` y después un `dashboard` aparte sobre las mismas rutas | La fila muestra el presupuesto leído de disco | R1.4 |
| `comandos.test`: `presupuestar` con monto inválido / categoría inválida | Mensaje correspondiente; `codigo ≠ 0` | R1.5, R1.6, R1.7 |
| `comandos.test`: `presupuestar` inválido con un archivo previo | El contenido del archivo es idéntico | R1.8 |
| `dashboard.test`: `calcularDashboard` con gasto en 2 de 6 categorías y presupuesto en 1 | Solo esas filas; omite el resto | R2.1, R2.8 |
| `dashboard.test`: varios movimientos de una categoría en el mes | `gastado` = suma | R2.2 |
| `dashboard.test`: movimiento del mes anterior | No suma | R2.3 |
| `dashboard.test`: categoría con presupuesto | `presupuestado` = presupuesto | R2.4 |
| `dashboard.test`: 85 de 80 → 106; 1 de 3 → 33 | `porcentaje` redondeado | R2.5 |
| `dashboard.test`: gastado > presupuesto, incluido el caso 100,4% | `alerta: true` | R2.6 |
| `dashboard.test`: gastado = presupuesto y gastado < presupuesto | `alerta: false` | R2.7 |
| `dashboard.test`: `0.1 + 0.2` contra presupuesto `0.3` | `alerta: false` (suma en centavos) | R2.7 |
| `dashboard.test`: categorías cargadas en desorden | Filas en el orden de `CATEGORIAS` | R2.9 |
| `dashboard.test`: gasto sin presupuesto | `sinDefinir`, `presupuestado: null`, `porcentaje: null`, `alerta: false` | R3.1–R3.4 |
| `dashboard.test`: presupuesto sin gasto | `sinDefinir`, `gastado: 0`, `porcentaje: null` | R3.5–R3.7 |
| `dashboard.test`: `formatearDashboard` | Fila con alerta lleva `⚠ excedido`; fila sin alerta no; `sin definir` y `—` donde corresponde; `0.00` en gastado vacío; `%` entero | R2.5–R2.7, R3.1–R3.7 |
| `dashboard.test`: `validarMes` | Acepta `2026-09`; rechaza `2026-13`, `2026-00`, `09-2026`, `2026-9` | R4.3 |
| `dashboard.test`: `mesActual(new Date(2026, 0, 5))` | `'2026-01'` | R4.2 |
| `comandos.test`: `dashboard(['2026-09'])` con datos | Salida con encabezado `Dashboard 2026-09` y sus filas | R4.1 |
| `comandos.test`: `dashboard([])` con `hoy` fijo | Muestra el mes de `hoy` | R4.2 |
| `comandos.test`: `dashboard(['2026-13'])` | Error `mes inválido`; `codigo ≠ 0` | R4.3, R4.4 |
| `comandos.test`: `dashboard` sin movimientos ni presupuestos | `sin datos para 2026-09`; `codigo 0` | R4.5, R4.6 |

**Casos borde sin criterio propio:**

- El archivo de presupuestos no existe: se trata como `{}`.
- `definirPresupuesto` no muta su entrada.

**Lo que esta estrategia no prueba:** `cli.ts` como proceso real (`process.exit`, impresión en
consola). Es un despachador de pocas líneas sin lógica, y el paso 8 lo compila con `npm run build`.

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Archivo de presupuestos aparte | Un solo JSON `{ movimientos, presupuestos }` | Cambia el formato del archivo existente y obliga a migrar los datos actuales |
| Ruta por `FINANZAS_PRESUPUESTOS` | Derivarla del directorio de `FINANZAS_DATOS` | Acopla las dos rutas sin necesidad; la variable propia sigue el patrón existente |
| Comandos como funciones `(args, entorno) → Resultado` | Testear `cli.ts` lanzando un subproceso | Node 22 no corre el `.ts` con imports `.js` sin build ni dependencias extra; el subproceso es más lento y más frágil |
| `agregar` y `listar` quedan en `cli.ts` | Moverlos también a `comandos.ts` | Refactor fuera de alcance; se puede hacer después |
| Sumar en centavos enteros | Sumar `number` directo | El error de punto flotante puede disparar alertas falsas (R2.7) |
| `formatearDashboard` puro, devuelve líneas | Imprimir dentro del cálculo | Regla del proyecto: el cálculo y la impresión van separados; así el formato también se testea |
| `CATEGORIAS` como constante, con el tipo derivado | Repetir la lista en `presupuestos.ts` | Una sola fuente para validación y orden |
| Sin dependencias nuevas | Una librería de tablas para la consola | `padStart`/`padEnd` alcanzan |

## Riesgos y preguntas abiertas

- **Decidido — movimientos con categoría desconocida.** Como `agregar` no valida la categoría, el
  archivo puede tener movimientos con una categoría fuera de `CATEGORIAS`: el dashboard los ignora,
  sin criterio nuevo. El arreglo de raíz quedó en el backlog como P1.
- **Un JSON de presupuestos corrupto** hace fallar `JSON.parse`, igual que pasa hoy con el de
  movimientos. Queda fuera de alcance.
- **`⚠` en consolas sin UTF-8.** El riesgo es bajo para uso personal; si molesta, se cambia el
  texto de la marca.

## Enmiendas
