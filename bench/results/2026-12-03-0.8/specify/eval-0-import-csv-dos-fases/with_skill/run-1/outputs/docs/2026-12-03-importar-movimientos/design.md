# Design — Importar movimientos del banco

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-03)

## Resumen de la solución

Tres módulos puros —parsear el CSV, categorizar y armar la importación— reciben texto o datos y
devuelven datos o errores. Una capa fina lee los archivos, los llama en orden y guarda una sola vez
al final, solo si no hubo errores. La CLI imprime el resultado. Sin dependencias nuevas.

## Superficie

- **No navegable** — es un comando de CLI. `verify-e2e` no aplica: la feature termina en el paso 8
  en cuanto sus tareas están en `hecho`.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `src/csv.ts` (puro) | Texto → filas válidas (con signo) y errores por línea | — | R1.1–R1.5, R1.7, R1.9–R1.11, R5.1–R5.6, R5.8 |
| `src/reglas.ts` (puro) | Validar reglas; categorizar una descripción | `movimientos` | R2.1–R2.5, R2.8–R2.10 |
| `src/importacion.ts` (puro) | Separar ingresos, categorizar, quitar duplicados, armar el resumen | `csv`, `reglas`, `movimientos` | R1.8, R3.1–R3.6, R4.3–R4.6 |
| `src/importar.ts` (E/S) | Leer archivos, orquestar, guardar; devolver código y textos | los anteriores, `almacen` | R1.6, R2.6, R2.7, R4.1, R4.2, R4.7, R5.7, R5.9–R5.13 |
| `src/cli.ts` (cambia) | Rama `importar`; imprimir, fijar el código de salida, sumar el uso | `importar` | R4.1, R4.7, R5.11, R5.13 |
| `src/movimientos.ts` (cambia) | Admitir "Sin categoría" en el tipo | — | R2.5 |

`almacen.ts` no cambia. En `listar`, la columna de categoría pasa de 10 a 13 caracteres, el largo de
"Sin categoría".

## Flujo de datos

1. Sin argumento: mostrar el uso y terminar con 1.
2. Leer las reglas. Si el archivo no existe, usar una lista vacía; si hay errores, rechazar.
3. Leer el CSV como bytes y decodificarlo en UTF-8 estricto (ignora el BOM si lo hay).
4. Parsear. Si hay filas inválidas, rechazar con todas ellas.
5. Leer los movimientos guardados.
6. `prepararImportacion`: apartar ingresos, categorizar y quitar duplicados.
7. Si hay nuevos, guardar `[...existentes, ...nuevos]` en una única escritura.
8. Devolver el resumen y la lista de duplicados con código 0.

## Interfaces

```ts
// csv.ts
export interface FilaBanco { fecha: string; descripcion: string; monto: number } // monto con signo
export interface ErrorFila { linea: number; motivo: string } // linea: 1 = encabezado
export function parsearCsv(texto: string): { filas: FilaBanco[]; errores: ErrorFila[] }

// reglas.ts
export function validarReglas(texto: string):
  | { ok: true; reglas: Regla[] }
  | { ok: false; errores: string[] }
export function categorizar(descripcion: string, reglas: Regla[]): Categoria

// importacion.ts
export function prepararImportacion(
  filas: FilaBanco[], existentes: Movimiento[], reglas: Regla[],
): ResultadoImportacion
export function formatearResultado(r: ResultadoImportacion): string

// importar.ts
export function importar(
  rutaCsv: string | undefined, rutas: { datos: string; reglas: string },
): { codigo: 0 | 1; salida: string; error: string }
```

CLI: `finanzas importar <archivo.csv>`. Resumen a stdout; errores a stderr, como `agregar`.

**Reglas de parseo**
- Líneas separadas por LF o CRLF; las vacías se ignoran pero cuentan para el número de línea.
- Campos: `;` separa; `"` al inicio del campo lo abre y `""` adentro es una comilla. Una comilla sin
  cerrar, o texto después de cerrarla, vuelve inválida la fila.
- Monto: `-?` + miles agrupados con punto o sin agrupar + `,` + dos decimales exactos.
  `-1.234,56` y `-1234,56` valen; `-1.234`, `-500` y `$-5,00` no.

**Comparaciones**
- Reglas: minúsculas y sin tildes (NFD, quitando marcas combinantes **salvo la de la ñ**: `año` no
  es `ano`). La palabra clave se busca literal.
- Duplicados: fecha + descripción con `trim` + monto en centavos (`Math.round(monto * 100)`).

## Modelos de datos

```ts
// movimientos.ts
export const CATEGORIAS = ['Comida', 'Transporte', 'Servicios', 'Ocio', 'Salud', 'Otros'] as const
export type Categoria = (typeof CATEGORIAS)[number] | 'Sin categoría'

// reglas.ts — invariante: palabra no vacía; categoría de CATEGORIAS
export interface Regla { palabra: string; categoria: (typeof CATEGORIAS)[number] }

// importacion.ts
export interface ResultadoImportacion {
  nuevos: Movimiento[]
  duplicados: FilaBanco[] // monto ya positivo
  ingresosOmitidos: number
  sinCategoria: number // entre los nuevos
}
```

Archivo de reglas: `data/reglas.json`, o la ruta de `FINANZAS_REGLAS`, en paralelo a
`FINANZAS_DATOS`. El orden del array es la prioridad:

```json
[{ "palabra": "super", "categoria": "Comida" }, { "palabra": "uber", "categoria": "Transporte" }]
```

`data/` está en `.gitignore`: las reglas son personales y no se versionan.

## Manejo de errores

Todos terminan con código 1 (R5.13) y sin escribir (R5.12).

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Reglas: JSON inválido o forma inesperada | Mensaje con la ruta del archivo de reglas | R2.8 |
| Reglas: categoría desconocida | Mensaje con la categoría | R2.9 |
| Reglas: palabra vacía o solo espacios | Mensaje con la posición de la regla | R2.10 |
| Filas inválidas | Todas, con línea y motivo | R5.1–R5.8 |
| CSV inexistente | Mensaje con la ruta | R5.9 |
| CSV ilegible (permisos, directorio, no UTF-8) | Mensaje con la ruta | R5.10 |
| Falta el argumento | Uso del comando | R5.11 |
| Movimientos guardados ilegibles o corruptos | Mensaje con la ruta de datos | R5.12, R5.13 |
| Falla al guardar | Mensaje con la ruta de datos; si el disco falla a mitad de la escritura no se garantiza el contenido previo | R5.13 |

## Estrategia de testing

Vitest. Sin DOM ni servicios: no hay JavaScript de cliente ni base. Los puros se prueban con valores;
`importar` con un directorio temporal. La CLI se prueba importando `cli.ts` con `process.argv`,
entorno, consola y `process.exit` sustituidos y `vi.resetModules()`: cubre el cableado sin depender
del build, que no es parte del comando de corrección.

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `csv`: encabezado, columnas, `;` entre comillas | No genera fila; campos correctos | R1.1, R1.2, R1.3 |
| `csv`: fecha y monto | `2026-09-03`; −1234.56 | R1.4, R1.5 |
| `csv`: espacios | Descripción sin espacios en los bordes | R1.9 |
| `csv`: vacío / solo encabezado | Cero filas, cero errores | R1.10, R1.11 |
| `csv`: un caso por tipo de fila inválida | Fila marcada inválida | R5.1–R5.6 |
| `csv`: dos filas malas no contiguas | Ambas con línea y motivo | R5.8 |
| `reglas`: subcadena, mayúsculas, tildes | Categoría esperada | R2.1, R2.2, R2.3 |
| `reglas`: dos coinciden / ninguna | Primera / "Sin categoría" | R2.4, R2.5 |
| `reglas`: malformadas, categoría, palabra vacía | Error con el dato pedido | R2.8, R2.9, R2.10 |
| `importacion`: signo | Negativo entra en positivo; positivo se omite | R1.7, R1.8 |
| `importacion`: contra guardado, manual, mismo archivo | Se omite; queda el primero | R3.1, R3.2, R3.3 |
| `importacion`: espacios / mayúsculas y tildes | Iguales / distintas | R3.4, R3.5 |
| `importacion`: formato del resultado | Duplicados detallados y las cuatro cantidades | R3.6, R4.3–R4.6 |
| `importar`: UTF-8, reglas ausentes, reglas cambiadas | Conserva texto; "Sin categoría"; usa las nuevas | R1.6, R2.6, R2.7 |
| `importar`: previos, segunda corrida | Previos intactos; código 0 sin nuevos | R4.2, R4.7 |
| `importar`: vacío / solo encabezado | Informa 0 importados | R1.10, R1.11 |
| `importar`: una fila mala entre buenas | Nada guardado; bytes idénticos | R5.7, R5.12 |
| `importar`: inexistente / directorio | Mensaje con la ruta | R5.9, R5.10 |
| `importar`: reglas rechazadas | Nada guardado, código 1, causa en el mensaje | R2.8–R2.10, R5.12, R5.13 |
| CLI: importar y luego listar | El gasto aparece; código 0 | R4.1, R4.7 |
| CLI: sin archivo / con error | Uso; código 1 | R5.11, R5.13 |

Bordes sin criterio propio: CRLF, BOM, `""`, comilla sin cerrar, línea en blanco antes de una fila
mala, `ñ` frente a `n`, CSV en Latin-1, datos guardados corruptos.

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| Parser propio | Librería de CSV | Formato fijo y chico; el contrato pide no sumar dependencias |
| Reglas en JSON | YAML o texto propio | Necesitan dependencia u otro parser; los datos ya son JSON |
| Array ordenado de reglas | Objeto categoría → palabras | No expresa prioridad entre categorías (R2.4) |
| Comparar en centavos | Comparar decimales | Evita diferencias de punto flotante |
| Rechazar lo que no es UTF-8 | Decodificar tolerante | Guardaría caracteres rotos sin avisar, que además eluden R3.1 |
| No tocar `almacen.ts` | Escritura atómica | Ningún criterio la pide; afecta también a `agregar` |

## Riesgos y preguntas abiertas

- El encabezado se saltea sin validar su texto, que no se especificó: si el banco deja de enviarlo, se
  perdería la primera fila sin aviso.
- La importación no es segura con dos procesos a la vez; es una app de una sola persona.

## Enmiendas
