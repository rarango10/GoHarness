# Requirements — Dashboard de presupuesto

> Estado: aprobado (2026-12-03)

## Introducción

Hoy se pueden registrar y listar gastos, pero no saber cuánto se lleva gastado en cada categoría
frente a lo que se pensaba gastar. Quien usa la CLI necesita ver, para un mes, qué categorías están
dentro del presupuesto, cuáles se pasaron y cuáles no se pueden comparar porque les falta un dato.

## Alcance

**Incluye**
- Consulta por consola, para un mes dado, de gastado, presupuestado, % usado y alerta por categoría.
- Un presupuesto por categoría, igual para todos los meses, que la persona edita a mano.
- Categorías con un solo dato (gasto o presupuesto), marcadas «sin definir».

**No incluye (por ahora)**
- Comando para cargar o editar el presupuesto: se edita a mano.
- Presupuestos distintos por mes: cambiar un monto cambia también la vista de los meses pasados.
- Fila de total: no se pidió.
- Validar la categoría al agregar un movimiento: es otro comportamiento, ajeno a esta consulta.

## Requirements

### R1 — Resumen del mes por categoría

**User story:** Como usuario de la CLI, quiero ver mi gasto del mes por categoría frente a su
presupuesto, para saber cuánto margen me queda.

#### Criterios de aceptación

- **R1.1** WHEN se ejecuta `finanzas dashboard <AAAA-MM>` con un mes válido
  THE SYSTEM SHALL mostrar una única fila por cada categoría que tenga gasto en ese mes o presupuesto.
- **R1.2** WHEN una categoría tiene movimientos en el mes pedido
  THE SYSTEM SHALL mostrar como gastado la suma de los movimientos de esa categoría en ese mes.
- **R1.3** WHERE una categoría tiene presupuesto
  THE SYSTEM SHALL mostrar su monto presupuestado.
- **R1.4** WHERE una categoría tiene gasto en el mes y presupuesto
  THE SYSTEM SHALL mostrar como % usado gastado / presupuestado × 100, con un decimal (`87.5%`).
- **R1.5** THE SYSTEM SHALL mostrar los montos del dashboard con dos decimales.
- **R1.6** THE SYSTEM SHALL ordenar las filas alfabéticamente por categoría.
- **R1.7** IF una categoría no tiene gasto en el mes ni presupuesto
  THEN THE SYSTEM SHALL omitirla.
- **R1.8** IF un movimiento del mes tiene una categoría fuera de las seis conocidas
  THEN THE SYSTEM SHALL mostrar esa categoría como una fila más.
- **R1.9** IF no hay ninguna categoría para mostrar
  THEN THE SYSTEM SHALL mostrar `Sin datos para AAAA-MM.` con el mes pedido.

### R2 — Alerta de presupuesto superado

**User story:** Como usuario de la CLI, quiero que se destaquen las categorías pasadas de
presupuesto, para detectarlas de un vistazo.

#### Criterios de aceptación

- **R2.1** WHEN el % usado sin redondear de una categoría es mayor que 100
  THE SYSTEM SHALL mostrar `ALERTA` al final de su fila, aunque el porcentaje se vea como `100.0%`.
- **R2.2** IF el % usado sin redondear de una categoría es 100 o menos
  THEN THE SYSTEM SHALL mostrar su fila sin `ALERTA`.

### R3 — Categorías con un dato sin definir

**User story:** Como usuario de la CLI, quiero ver también las categorías a las que les falta el
gasto o el presupuesto, para que ninguna quede escondida.

#### Criterios de aceptación

- **R3.1** IF una categoría tiene gasto en el mes pero no presupuesto
  THEN THE SYSTEM SHALL mostrar `sin definir` como su presupuestado.
- **R3.2** IF una categoría tiene presupuesto pero no gasto en el mes
  THEN THE SYSTEM SHALL mostrar `sin definir` como su gastado.
- **R3.3** IF a una categoría le falta el gasto o el presupuesto
  THEN THE SYSTEM SHALL mostrar `sin definir` como su % usado.
- **R3.4** IF a una categoría le falta el gasto o el presupuesto
  THEN THE SYSTEM SHALL mostrar su fila sin `ALERTA`.

### R4 — Mes pedido y códigos de salida

**User story:** Como usuario de la CLI, quiero un error claro cuando el mes está mal, para no
confundirlo con un mes sin datos.

#### Criterios de aceptación

- **R4.1** IF falta el mes
  THEN THE SYSTEM SHALL mostrar por stderr un error que indique el formato `AAAA-MM`.
- **R4.2** IF el mes no tiene el formato `AAAA-MM` o su número no está entre 01 y 12
  THEN THE SYSTEM SHALL mostrar por stderr un error que indique el formato `AAAA-MM`.
- **R4.3** IF el mes falta o es inválido
  THEN THE SYSTEM SHALL terminar con código de salida 1, el mismo que ya usa `agregar` ante un error.
- **R4.4** WHEN el dashboard se muestra, haya o no alertas
  THE SYSTEM SHALL terminar con código de salida 0.
- **R4.5** WHEN no hay datos para el mes
  THE SYSTEM SHALL terminar con código de salida 0.

### R5 — Lectura del presupuesto

**User story:** Como usuario de la CLI, quiero definir mis presupuestos editando un archivo JSON
local, para que el dashboard los use sin otro comando.

#### Criterios de aceptación

- **R5.1** WHEN la persona cambia un monto en el archivo de presupuesto
  THE SYSTEM SHALL usar el monto nuevo en la siguiente consulta.
- **R5.2** THE SYSTEM SHALL usar el mismo presupuesto de cada categoría para cualquier mes pedido.
- **R5.3** IF el archivo de presupuesto no existe
  THEN THE SYSTEM SHALL tratar todas las categorías como sin presupuesto.
- **R5.4** IF el archivo de presupuesto no es JSON válido o no asocia categorías con montos
  THEN THE SYSTEM SHALL mostrar por stderr un error que identifique el archivo.
- **R5.5** IF algún monto del presupuesto no es un número finito mayor que 0
  THEN THE SYSTEM SHALL mostrar por stderr un error que nombre la categoría afectada.
- **R5.6** IF el presupuesto es inválido
  THEN THE SYSTEM SHALL terminar con código de salida 1.
- **R5.7** IF el presupuesto es inválido
  THEN THE SYSTEM SHALL dejar stdout vacío.

## Supuestos

- El cálculo va en una función pura, separada de la lectura y de la impresión (acordado en el
  brainstorm y regla del proyecto); se concreta en `design.md`.
- La ruta y la forma exacta del JSON de presupuesto se definen en `design.md`.
- Una categoría del presupuesto fuera de las seis conocidas también se muestra como una fila más.
- Los nombres de categoría se comparan exactos: `comida` y `Comida` son distintas.
- Los movimientos guardados tienen montos válidos: `agregar` ya los valida.
- Encabezados, anchos y alineación de columnas no cambian ningún criterio; se deciden en el diseño.

## Preguntas abiertas

- Ninguna.

## Enmiendas
