# Requirements — Dashboard de presupuesto mensual

> Estado: aprobado (2026-12-12) · enmendado (2026-12-12): R2.9

## Introducción

Hoy la CLI registra gastos y los lista por mes, pero no hay forma de saber si un mes se está yendo
de las manos: no existe la noción de cuánto se pensaba gastar en cada categoría. La persona tiene
que sumar a mano y comparar contra una cifra que lleva en la cabeza.

Con esta feature, la persona define para cada mes cuánto planea gastar por categoría y, con un
comando, ve para ese mes una tabla por categoría con lo gastado, lo presupuestado, el porcentaje
usado y una alerta en las categorías que se pasaron. Las categorías a las que les falta uno de los
dos datos aparecen igual, marcadas como "sin definir", para que nada quede oculto.

## Alcance

**Incluye**
- Definir (y redefinir) el presupuesto de una categoría para un mes concreto, desde la CLI.
- Un comando que muestra, para un mes, gastado / presupuestado / % usado por categoría.
- Alerta en las categorías cuyo gasto supera el presupuesto.
- Categorías con gasto y sin presupuesto, o con presupuesto y sin gasto, marcadas "sin definir".
- Mes por defecto: el mes en curso.

**No incluye (por ahora)**
- Borrar un presupuesto ya definido: se puede redefinir con otro monto; borrar no se pidió.
- Copiar presupuestos de un mes al siguiente o presupuestos "fijos" para todos los meses: se acordó
  presupuesto por mes.
- Totales generales del mes (suma de todas las categorías): no salió en el brainstorm.
- Validar la categoría en `agregar` (hoy acepta cualquier texto): es comportamiento de la feature
  anterior; si molesta, va al backlog.
- Salida en otro formato que texto en consola (CSV, JSON, gráficos).

## Requirements

### R1 — Definir el presupuesto de una categoría para un mes

**User story:** Como persona que registra sus gastos, quiero fijar cuánto planeo gastar en cada
categoría en un mes, para después compararlo contra lo que realmente gasté.

#### Criterios de aceptación

1. WHEN la persona define un presupuesto con un mes, una categoría y un monto válidos
   THE SYSTEM SHALL conservarlo de modo que esté disponible en ejecuciones posteriores.
2. WHEN la persona define un presupuesto con un mes, una categoría y un monto válidos
   THE SYSTEM SHALL mostrar un mensaje de confirmación.
3. WHEN la persona define un presupuesto para un mes y una categoría que ya tenían uno
   THE SYSTEM SHALL reemplazar el monto anterior por el nuevo.
4. WHEN la persona define un presupuesto para un mes
   THE SYSTEM SHALL dejar sin cambios los presupuestos de los demás meses.
5. IF el monto no es un número mayor que 0
   THEN THE SYSTEM SHALL rechazar la definición sin guardar nada.
6. IF la categoría no es una de las categorías que el sistema conoce
   (Comida, Transporte, Servicios, Ocio, Salud, Otros)
   THEN THE SYSTEM SHALL rechazar la definición sin guardar nada.
7. IF el mes no tiene la forma AAAA-MM con un mes entre 01 y 12
   THEN THE SYSTEM SHALL rechazar la definición sin guardar nada.
8. WHEN una definición es rechazada
   THE SYSTEM SHALL indicar el motivo del rechazo.
9. WHEN una definición es rechazada
   THE SYSTEM SHALL terminar con un código de salida distinto de 0.

### R2 — Ver el dashboard de un mes

**User story:** Como persona que registra sus gastos, quiero ver para un mes cuánto gasté y cuánto
había presupuestado en cada categoría, para saber cómo vengo.

#### Criterios de aceptación

1. WHEN la persona pide el dashboard de un mes
   THE SYSTEM SHALL mostrar una fila por cada categoría que tenga al menos un gasto o un
   presupuesto en ese mes.
2. WHEN la persona pide el dashboard de un mes
   THE SYSTEM SHALL omitir las categorías que no tienen ni gasto ni presupuesto en ese mes.
3. WHEN la persona pide el dashboard de un mes
   THE SYSTEM SHALL mostrar en cada fila con gasto el total gastado en esa categoría, sumando
   solo los movimientos de ese mes.
4. WHEN la persona pide el dashboard de un mes
   THE SYSTEM SHALL mostrar en cada fila con presupuesto el monto presupuestado para esa
   categoría en ese mes.
5. WHEN una categoría tiene gasto y presupuesto en el mes
   THE SYSTEM SHALL mostrar el porcentaje usado como gastado / presupuestado × 100, redondeado al
   entero más cercano.
6. WHEN la persona pide el dashboard de un mes
   THE SYSTEM SHALL mostrar los montos con dos decimales.
7. WHEN la persona pide el dashboard de un mes
   THE SYSTEM SHALL ordenar las filas según el orden fijo de categorías: Comida, Transporte,
   Servicios, Ocio, Salud, Otros.
8. IF el mes pedido no tiene ningún gasto ni ningún presupuesto
   THEN THE SYSTEM SHALL mostrar un mensaje que diga que no hay datos para ese mes, en lugar de
   una tabla vacía.
9. WHEN el mes tiene gastos en categorías que no son de las que el sistema conoce
   THE SYSTEM SHALL mostrar esas categorías después de las conocidas, en orden alfabético.

### R3 — Alerta por presupuesto excedido

**User story:** Como persona que registra sus gastos, quiero que las categorías en las que me pasé
salten a la vista, para no tener que leer número por número.

#### Criterios de aceptación

1. WHEN el gastado de una categoría es mayor que su presupuesto en el mes
   THE SYSTEM SHALL marcar esa fila con una alerta.
2. WHEN el gastado de una categoría es menor o igual que su presupuesto en el mes
   THE SYSTEM SHALL mostrar esa fila sin alerta.

### R4 — Categorías sin definir

**User story:** Como persona que registra sus gastos, quiero ver también las categorías a las que
les falta el gasto o el presupuesto, para darme cuenta de lo que no planifiqué o no usé.

#### Criterios de aceptación

1. WHEN una categoría tiene gasto en el mes y no tiene presupuesto para ese mes
   THE SYSTEM SHALL mostrar "sin definir" en el lugar del presupuesto.
2. WHEN una categoría tiene presupuesto para el mes y no tiene gasto en ese mes
   THE SYSTEM SHALL mostrar "sin definir" en el lugar del gastado.
3. WHEN una categoría está sin definir (le falta el gasto o el presupuesto)
   THE SYSTEM SHALL mostrar "sin definir" en el lugar del porcentaje usado.
4. WHEN una categoría está sin definir
   THE SYSTEM SHALL mostrar esa fila sin alerta.

### R5 — Elección del mes del dashboard

**User story:** Como persona que registra sus gastos, quiero consultar el mes en curso sin tener
que escribirlo, y cualquier otro mes indicándolo.

#### Criterios de aceptación

1. WHEN la persona pide el dashboard sin indicar un mes
   THE SYSTEM SHALL mostrar el dashboard del mes en curso según la fecha local.
2. WHEN la persona pide el dashboard indicando un mes AAAA-MM válido
   THE SYSTEM SHALL mostrar el dashboard de ese mes.
3. IF el mes indicado no tiene la forma AAAA-MM con un mes entre 01 y 12
   THEN THE SYSTEM SHALL indicar que el mes es inválido.
4. IF el mes indicado no tiene la forma AAAA-MM con un mes entre 01 y 12
   THEN THE SYSTEM SHALL terminar con un código de salida distinto de 0.

## Supuestos

- La alerta (R3) se decide comparando los montos sin redondear: un gasto de 100,40 contra un
  presupuesto de 100 alerta aunque el porcentaje mostrado sea 100 %. "Pasa el 100 %" se lee como
  estrictamente mayor; exactamente igual no alerta.
- "Sin definir" se interpreta como: el dato que falta (presupuesto o gastado) se muestra como
  "sin definir", y el porcentaje también, porque no se puede calcular. Una categoría con
  presupuesto y sin gasto **no** muestra 0 % sino "sin definir", tal como se acordó.
- Los presupuestos se guardan localmente, junto a los movimientos, y son de una sola persona como
  el resto de la app. Dónde y en qué formato es decisión de diseño.
- Los nombres de los comandos y la forma exacta de la tabla (columnas, alineación, cómo se ve la
  alerta) se fijan en el diseño; ningún sistema externo depende de ellos.
- Los montos están en pesos y siguen el formato de `listar` (punto decimal, dos decimales).
- Un dashboard exitoso termina con código de salida 0.

## Preguntas abiertas

- Ninguna bloqueante.

## Enmiendas

- 2026-12-12 · R2.9 · se agrega dónde van las categorías desconocidas (`agregar` no valida la categoría, así que pueden existir en los datos) · revisión previa al diseño (fase 2)
