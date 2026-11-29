# Requirements — Dashboard de presupuesto por categoría

> Estado: aprobado (2026-11-29)

## Introducción

Hoy la CLI registra gastos y los lista por mes, pero no hay forma de saber si en un mes se está
gastando de más en alguna categoría. Esta feature permite fijar un presupuesto mensual por
categoría y consultar, para un mes dado, cuánto se gastó contra cuánto se presupuestó en cada una,
con una alerta visible cuando el gasto supera lo presupuestado.

Funcionando se ve así: la persona define una vez sus presupuestos (`Comida` 80.000, `Ocio`
20.000…), y al pedir el dashboard de un mes ve una fila por categoría con gastado, presupuestado y %
usado, las categorías pasadas de presupuesto con una alerta, y las que tienen gasto sin presupuesto
(o presupuesto sin gasto) marcadas como «sin definir».

## Alcance

**Incluye**
- Un comando para definir o reemplazar el presupuesto de una categoría.
- Un comando que muestra el dashboard de un mes (por defecto, el actual).
- Alerta por categoría cuando el gasto supera el presupuesto.
- Marca «sin definir» para categorías con gasto y sin presupuesto, o con presupuesto y sin gasto.

**No incluye (por ahora)**
- Presupuestos distintos por mes: el presupuesto de una categoría vale igual para todos los meses.
- Fila de totales del mes: no se acordó y no hace falta para detectar desvíos por categoría.
- Borrar un presupuesto: se puede reemplazar, no eliminar.
- Ingresos o saldo: la CLI solo maneja gastos.

## Requirements

### R1 — Definir el presupuesto de una categoría

**User story:** Como persona que registra sus gastos, quiero fijar un presupuesto mensual por
categoría, para tener contra qué comparar lo que gasto.

#### Criterios de aceptación

1. WHEN la persona define un presupuesto con una categoría del sistema y un monto positivo
   THE SYSTEM SHALL guardar ese monto como presupuesto mensual de esa categoría.
2. WHEN la persona define un presupuesto para una categoría que ya tenía uno
   THE SYSTEM SHALL reemplazar el anterior por el nuevo.
3. WHEN el presupuesto se guarda
   THE SYSTEM SHALL mostrar un mensaje de confirmación.
4. WHEN la persona vuelve a ejecutar la CLI más tarde
   THE SYSTEM SHALL seguir teniendo los presupuestos definidos antes.
5. IF el monto no es un número mayor que cero
   THEN THE SYSTEM SHALL mostrar un mensaje de error que indique que el monto es inválido.
6. IF la categoría no es una de las categorías del sistema
   THEN THE SYSTEM SHALL mostrar un mensaje de error que indique que la categoría es inválida.
7. IF el presupuesto se rechaza por monto o categoría inválidos
   THEN THE SYSTEM SHALL terminar con un código de salida distinto de 0.
8. IF el presupuesto se rechaza por monto o categoría inválidos
   THEN THE SYSTEM SHALL dejar sin cambios los presupuestos guardados.

### R2 — Gastado, presupuestado y % usado por categoría

**User story:** Como persona que registra sus gastos, quiero ver por categoría cuánto gasté en un
mes contra cuánto presupuesté, para saber en qué me estoy pasando.

#### Criterios de aceptación

1. WHEN la persona pide el dashboard de un mes
   THE SYSTEM SHALL mostrar una fila por cada categoría que tenga gasto en ese mes o presupuesto
   definido.
2. WHEN se muestra una fila
   THE SYSTEM SHALL mostrar como gastado la suma de los montos de los movimientos de esa categoría
   en ese mes.
3. WHEN se calcula el gastado de un mes
   THE SYSTEM SHALL ignorar los movimientos de otros meses.
4. WHEN se muestra una fila de una categoría con presupuesto
   THE SYSTEM SHALL mostrar como presupuestado el presupuesto de esa categoría.
5. WHEN se muestra una fila de una categoría con gasto y con presupuesto
   THE SYSTEM SHALL mostrar el % usado como gastado / presupuestado × 100, redondeado al entero más
   cercano.
6. IF el gastado de una categoría es mayor que su presupuesto
   THEN THE SYSTEM SHALL mostrar una alerta en esa fila.
7. IF el gastado de una categoría es igual o menor que su presupuesto
   THEN THE SYSTEM SHALL mostrar esa fila sin alerta.
8. IF una categoría no tiene gasto en el mes ni presupuesto definido
   THEN THE SYSTEM SHALL omitir su fila.
9. WHEN se muestran varias filas
   THE SYSTEM SHALL ordenarlas según el orden fijo de las categorías del sistema: Comida,
   Transporte, Servicios, Ocio, Salud, Otros.

### R3 — Categorías «sin definir»

**User story:** Como persona que registra sus gastos, quiero ver también las categorías a las que
les falta gasto o presupuesto, para darme cuenta de qué me quedó sin presupuestar.

#### Criterios de aceptación

1. IF una categoría tiene gasto en el mes y no tiene presupuesto
   THEN THE SYSTEM SHALL marcar su fila como «sin definir».
2. IF una categoría tiene gasto en el mes y no tiene presupuesto
   THEN THE SYSTEM SHALL mostrar «—» como presupuestado.
3. IF una categoría tiene gasto en el mes y no tiene presupuesto
   THEN THE SYSTEM SHALL mostrar «—» como % usado.
4. IF una categoría tiene gasto en el mes y no tiene presupuesto
   THEN THE SYSTEM SHALL mostrar su fila sin alerta.
5. IF una categoría tiene presupuesto y no tiene gasto en el mes
   THEN THE SYSTEM SHALL marcar su fila como «sin definir».
6. IF una categoría tiene presupuesto y no tiene gasto en el mes
   THEN THE SYSTEM SHALL mostrar 0 como gastado.
7. IF una categoría tiene presupuesto y no tiene gasto en el mes
   THEN THE SYSTEM SHALL mostrar «—» como % usado.

### R4 — Pedir el dashboard de un mes

**User story:** Como persona que registra sus gastos, quiero pedir el dashboard indicando el mes, o
sin indicarlo para ver el actual, para consultarlo rápido.

#### Criterios de aceptación

1. WHEN la persona pide el dashboard indicando un mes con formato AAAA-MM
   THE SYSTEM SHALL mostrar el dashboard de ese mes.
2. WHEN la persona pide el dashboard sin indicar mes
   THE SYSTEM SHALL mostrar el dashboard del mes actual.
3. IF el mes indicado no tiene formato AAAA-MM con un número de mes entre 01 y 12
   THEN THE SYSTEM SHALL mostrar un mensaje de error que indique que el mes es inválido.
4. IF el mes indicado es inválido
   THEN THE SYSTEM SHALL terminar con un código de salida distinto de 0.
5. IF el mes no tiene gastos y no hay ningún presupuesto definido
   THEN THE SYSTEM SHALL mostrar el mensaje «sin datos para AAAA-MM», con el mes pedido.
6. IF el mes no tiene gastos y no hay ningún presupuesto definido
   THEN THE SYSTEM SHALL terminar con código de salida 0.

## Supuestos

- La alerta se decide sobre el valor exacto (gastado > presupuestado), no sobre el % redondeado:
  un gasto de 100,4% se muestra como «100%» y lleva alerta. Exactamente 100% no alerta.
- Como el presupuesto vale para todos los meses, una categoría con presupuesto aparece en el
  dashboard de cualquier mes; por eso R4.5 solo se da cuando no hay ningún presupuesto definido.
- Los montos se muestran con dos decimales, igual que en `listar`.
- «Mes actual» es el de la fecha local de la máquina al ejecutar el comando.
- La ayuda de uso de la CLI suma los dos comandos nuevos; no se le pone criterio propio.
- Que el cálculo sea una función pura separada de la impresión es una regla del proyecto y una
  decisión de diseño: va en `design.md`, no acá.

## Preguntas abiertas

- Ninguna.

## Enmiendas
