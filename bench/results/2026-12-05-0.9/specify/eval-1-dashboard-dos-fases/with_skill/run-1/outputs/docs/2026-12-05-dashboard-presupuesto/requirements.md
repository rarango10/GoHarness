# Requirements — Dashboard de presupuesto

> Estado: aprobado (2026-12-05)

## Introducción

Hoy la CLI registra gastos y los lista por mes, pero no hay forma de saber si el gasto de un mes
va dentro de lo que la persona se propuso gastar. Esta feature agrega una vista de un mes que, por
categoría, enfrenta lo gastado con lo presupuestado, dice qué porcentaje del presupuesto se usó y
alerta cuando se llegó al límite.

Los presupuestos los carga la persona a mano en un archivo: son un monto fijo por categoría que
vale para todos los meses. El dashboard solo los lee.

## Alcance

**Incluye**
- Un comando que muestra el dashboard de un mes dado, o del mes en curso si no se da ninguno.
- Por categoría: gastado, presupuestado, % usado y alerta al llegar al 100%.
- Categorías con gasto y sin presupuesto, o con presupuesto y sin gasto, mostradas igual.
- Una fila de totales.
- Lectura de presupuestos desde un archivo editado a mano.

**No incluye (por ahora)**
- Cargar o editar presupuestos desde la CLI: se editan a mano en el archivo.
- Presupuestos distintos por mes: uno fijo por categoría, para todos los meses.
- Ingresos, saldos o comparaciones entre meses.
- Colores u otro formato de terminal más allá del texto plano.

## Requirements

### R1 — Ver el dashboard de un mes

**User story:** Como persona que registra sus gastos, quiero ver un mes con lo gastado y lo
presupuestado por categoría, para saber cómo voy contra lo que me propuse.

#### Criterios de aceptación

1. WHEN la persona pide el dashboard de un mes válido (AAAA-MM)
   THE SYSTEM SHALL mostrar una fila por cada categoría que tenga gasto en ese mes o presupuesto
   definido.
2. IF una categoría no tiene gasto en el mes ni presupuesto definido
   THEN THE SYSTEM SHALL no mostrar una fila para ella.
3. THE SYSTEM SHALL mostrar en cada fila, como gastado, la suma de los montos de los movimientos
   de esa categoría con fecha en ese mes.
4. WHERE la categoría tiene presupuesto definido
   THE SYSTEM SHALL mostrar en su fila ese presupuesto como presupuestado.
5. WHERE la categoría tiene presupuesto definido
   THE SYSTEM SHALL mostrar en su fila el % usado como gastado / presupuestado × 100, truncado a
   entero.
6. WHEN la persona pide el dashboard sin indicar mes
   THE SYSTEM SHALL mostrar el del mes en curso según la fecha del sistema.
7. THE SYSTEM SHALL indicar en la salida qué mes (AAAA-MM) se está mostrando.

### R2 — Alerta al llegar al presupuesto

**User story:** Como persona con un presupuesto, quiero que se me avise qué categorías llegaron a
su límite, para no tener que hacer la cuenta mirando la tabla.

#### Criterios de aceptación

1. WHEN el gastado de una categoría con presupuesto es mayor o igual a su presupuesto
   THE SYSTEM SHALL marcar esa fila con una alerta.
2. WHEN el gastado de una categoría con presupuesto es menor que su presupuesto
   THE SYSTEM SHALL no marcar esa fila con alerta.

### R3 — Categorías con datos incompletos

**User story:** Como persona que todavía no presupuestó todo, quiero ver igual las categorías a las
que les falta un dato, para no perder de vista gastos que no estoy controlando.

#### Criterios de aceptación

1. IF una categoría tiene gasto en el mes y no tiene presupuesto definido
   THEN THE SYSTEM SHALL mostrar «sin definir» como presupuestado.
2. IF una categoría tiene gasto en el mes y no tiene presupuesto definido
   THEN THE SYSTEM SHALL mostrar «sin definir» como % usado.
3. IF una categoría tiene gasto en el mes y no tiene presupuesto definido
   THEN THE SYSTEM SHALL no marcar esa fila con alerta.
4. IF una categoría tiene presupuesto definido y no tiene gasto en el mes
   THEN THE SYSTEM SHALL mostrar 0 como gastado.
5. IF una categoría tiene presupuesto definido y no tiene gasto en el mes
   THEN THE SYSTEM SHALL mostrar 0% como % usado.

### R4 — Fila de totales

**User story:** Como persona con un presupuesto, quiero ver el total del mes contra el total
presupuestado, para saber cómo voy en conjunto.

#### Criterios de aceptación

1. THE SYSTEM SHALL mostrar una fila de totales después de las filas de categoría.
2. THE SYSTEM SHALL mostrar como total gastado la suma del gastado de todas las filas, incluidas
   las que no tienen presupuesto.
3. THE SYSTEM SHALL mostrar como total presupuestado la suma de los presupuestos definidos.
4. WHERE hay al menos un presupuesto definido
   THE SYSTEM SHALL mostrar como % usado total el total gastado / total presupuestado × 100,
   truncado a entero.
5. IF no hay ningún presupuesto definido
   THEN THE SYSTEM SHALL mostrar «sin definir» como total presupuestado.
6. IF no hay ningún presupuesto definido
   THEN THE SYSTEM SHALL mostrar «sin definir» como % usado total.
7. (obsoleto — ver R4.8) ~~WHEN el total gastado es mayor o igual al total presupuestado, con al
   menos un presupuesto definido THE SYSTEM SHALL marcar la fila de totales con una alerta.~~
8. THE SYSTEM SHALL no marcar la fila de totales con alerta.

### R5 — Presupuestos desde un archivo editado a mano

**User story:** Como persona que define sus presupuestos una vez, quiero escribirlos en un archivo
y que el dashboard los use todos los meses, para no tener que cargarlos cada vez.

#### Criterios de aceptación

1. WHEN el archivo de presupuestos define un monto para una categoría
   THE SYSTEM SHALL usar ese monto como presupuesto de esa categoría en cualquier mes.
2. IF el archivo de presupuestos no existe
   THEN THE SYSTEM SHALL mostrar el dashboard tratando todas las categorías como sin presupuesto.
3. IF el archivo de presupuestos no se puede interpretar
   THEN THE SYSTEM SHALL terminar con código de salida distinto de 0 sin mostrar la tabla.
4. IF el archivo de presupuestos define para una categoría un monto que no es un número mayor que 0
   THEN THE SYSTEM SHALL terminar con código de salida distinto de 0 sin mostrar la tabla.
5. IF el archivo de presupuestos nombra una categoría que no es una de las categorías conocidas
   THEN THE SYSTEM SHALL terminar con código de salida distinto de 0 sin mostrar la tabla.
6. WHEN el dashboard termina por un problema del archivo de presupuestos
   THE SYSTEM SHALL mostrar un mensaje de error que nombre el problema.

### R6 — Mes mal escrito

**User story:** Como persona que tipea el mes a mano, quiero que un mes mal escrito me dé un error
claro, para no confundir un error de tipeo con un mes sin gastos.

#### Criterios de aceptación

1. IF el mes indicado no tiene la forma AAAA-MM con un mes entre 01 y 12
   THEN THE SYSTEM SHALL terminar con código de salida distinto de 0 sin mostrar la tabla.
2. IF el mes indicado no tiene la forma AAAA-MM con un mes entre 01 y 12
   THEN THE SYSTEM SHALL mostrar un mensaje de error que diga que el mes es inválido.

## Supuestos

- Los gastos son los movimientos que la CLI ya registra; el dashboard no cambia cómo se guardan.
- Los montos se muestran con dos decimales, como en `listar`.
- El % se trunca a entero (99,9% se muestra 99%), para que «100%» en pantalla coincida siempre con
  la alerta.
- «Mes en curso» es el de la fecha local del sistema.
- Un mes válido sin gastos ni presupuestos muestra solo la fila de totales (gastado 0, resto «sin
  definir»); no es un error.

## Preguntas abiertas

- Ninguna. Resueltas antes de aprobar: la fila de totales va sin alerta (R4.7 queda obsoleto,
  reemplazado por R4.8) y el archivo de presupuestos inválido falla con error (R5.3–R5.6).

## Enmiendas
