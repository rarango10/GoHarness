# Requirements — Alertas de presupuesto por categoría

> Estado: aprobado (2026-12-12)

## Introducción

Hoy el CLI registra gastos y los lista por mes, pero no avisa cuando el gasto de una categoría se
va de lo previsto: para darse cuenta hay que listar el mes y sumar a mano. La persona que lo usa
quiere fijarse un tope mensual por categoría y enterarse en el momento en que carga un gasto que la
deja por encima de ese tope.

Funcionando, se ve así: la persona fija, por ejemplo, un tope de 50000 para Ocio; mientras el gasto
en Ocio del mes no pase de 50000, agregar movimientos se comporta como siempre; en cuanto un
movimiento deja a Ocio por encima, y con cada movimiento de Ocio de ese mes a partir de ahí, el CLI
avisa cuánto lleva gastado, cuál es el tope y por cuánto lo superó.

## Alcance

**Incluye**
- Fijar o reemplazar el tope mensual de una categoría.
- Ver los topes cargados.
- Alerta al agregar un movimiento que deja su categoría por encima del tope en el mes del movimiento,
  repetida en cada agregado mientras siga excedida.

**No incluye (por ahora)**
- Quitar el tope de una categoría — no se pidió en esta feature.
- Tope total del mes, sin categoría — se eligió presupuesto solo por categoría.
- Avisos previos por porcentaje (ej. 80 %) — se eligió alertar solo al superar el tope.
- Un comando aparte que liste las categorías excedidas de un mes — la alerta vive solo en `agregar`.
- Topes distintos según el mes — el tope de una categoría vale igual para todos los meses.

## Requirements

### R1 — Fijar el tope de una categoría

**User story:** Como persona que registra sus gastos, quiero fijar un tope mensual para una
categoría, para que el sistema sepa cuándo avisarme.

#### Criterios de aceptación

1. WHEN la persona fija un tope con una categoría válida y un monto mayor a 0
   THE SYSTEM SHALL guardar ese monto como tope mensual de esa categoría.
2. WHEN la persona fija un tope para una categoría que ya tenía uno
   THE SYSTEM SHALL reemplazar el tope anterior por el nuevo.
3. WHEN la persona fija un tope válido
   THE SYSTEM SHALL imprimir un mensaje de confirmación.
4. WHEN la persona fija un tope válido
   THE SYSTEM SHALL terminar con código de salida 0.
5. WHEN la persona fija un tope válido
   THE SYSTEM SHALL conservarlo para las ejecuciones siguientes del CLI.
6. IF la categoría indicada no es una de las categorías existentes (Comida, Transporte, Servicios,
   Ocio, Salud, Otros)
   THEN THE SYSTEM SHALL imprimir un error que nombre la categoría rechazada.
7. IF el monto indicado no es un número mayor a 0
   THEN THE SYSTEM SHALL imprimir un error de monto inválido.
8. IF el tope indicado es rechazado por categoría o por monto
   THEN THE SYSTEM SHALL terminar con código de salida 1.
9. IF el tope indicado es rechazado por categoría o por monto
   THEN THE SYSTEM SHALL dejar los topes guardados sin cambios.

### R2 — Ver los topes cargados

**User story:** Como persona que registra sus gastos, quiero ver qué topes tengo cargados, para
saber contra qué me va a avisar el sistema.

#### Criterios de aceptación

1. WHEN la persona pide ver los topes y hay al menos uno cargado
   THE SYSTEM SHALL imprimir una línea por categoría con tope, con la categoría y su monto.
2. WHEN la persona pide ver los topes
   THE SYSTEM SHALL omitir del listado las categorías sin tope.
3. IF la persona pide ver los topes y no hay ninguno cargado
   THEN THE SYSTEM SHALL imprimir un mensaje que diga que no hay topes cargados.

### R3 — Alerta al agregar un movimiento que excede el tope

**User story:** Como persona que registra sus gastos, quiero que al cargar un gasto el sistema me
avise si su categoría quedó por encima del tope del mes, para enterarme en el momento y no al
revisar.

#### Criterios de aceptación

1. WHERE la categoría del movimiento agregado tiene tope
   WHEN el total gastado en esa categoría en el mes del movimiento, incluido el movimiento recién
   agregado, es mayor que el tope
   THE SYSTEM SHALL imprimir una alerta que nombre la categoría.
2. WHEN se imprime una alerta de presupuesto
   THE SYSTEM SHALL incluir en ella el total gastado en la categoría en ese mes.
3. WHEN se imprime una alerta de presupuesto
   THE SYSTEM SHALL incluir en ella el tope de la categoría.
4. WHEN se imprime una alerta de presupuesto
   THE SYSTEM SHALL incluir en ella el exceso, es decir, el total menos el tope.
5. WHEN el total de la categoría en el mes del movimiento, incluido el recién agregado, es menor o
   igual que el tope
   THE SYSTEM SHALL no imprimir ninguna alerta.
6. WHEN la categoría del movimiento agregado no tiene tope
   THE SYSTEM SHALL no imprimir ninguna alerta.
7. WHEN se calcula el total de la categoría para la alerta
   THE SYSTEM SHALL contar solo los movimientos de esa categoría cuya fecha cae en el mismo mes
   (año y mes) que el movimiento agregado.
8. WHILE la categoría siga por encima del tope en ese mes
   THE SYSTEM SHALL imprimir la alerta con cada nuevo movimiento de esa categoría y ese mes que se
   agregue.
9. WHEN se imprime una alerta de presupuesto
   THE SYSTEM SHALL guardar igualmente el movimiento agregado.
10. WHEN se imprime una alerta de presupuesto
    THE SYSTEM SHALL terminar con código de salida 0.
11. IF el movimiento a agregar es rechazado por la validación existente
    THEN THE SYSTEM SHALL no imprimir ninguna alerta de presupuesto.

## Supuestos

- El tope de una categoría es mensual y vale igual para todos los meses (decidido como supuesto en
  el brainstorming; nadie pidió topes por mes puntual).
- «Superar el tope» es estrictamente mayor: gastar exactamente el tope no alerta.
- La alerta se imprime después de la confirmación «Movimiento agregado.»; no altera el código de
  salida.
- Los nombres de categoría se aceptan tal como los usa hoy el CLI (con mayúscula inicial,
  distinguiendo mayúsculas).
- Los montos de topes, totales y excesos se muestran con dos decimales, como en `listar`.
- Los topes se guardan en un lugar propio, separado de los movimientos; dónde exactamente es una
  decisión de design.md.

## Preguntas abiertas

- Ninguna.

## Enmiendas
