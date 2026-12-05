# Requirements — Dashboard de presupuesto mensual

> Estado: aprobado (2026-12-05) · enmendado (2026-12-05): R2.6, R2.7, R2.12, R2.13

## Introducción

Hoy la CLI registra gastos y los lista por mes, pero no hay forma de saber si en un mes se está
gastando más de lo previsto en alguna categoría: habría que sumar a mano y compararlo contra un
presupuesto que el sistema ni siquiera conoce.

Esta feature agrega dos cosas: poder definir un presupuesto mensual por categoría, y un comando que,
para un mes, muestra por categoría cuánto se gastó, cuánto estaba presupuestado, qué porcentaje del
presupuesto se usó, y una alerta cuando se pasó del 100%. Las categorías donde falta una de las dos
mitades (gasto sin presupuesto, o presupuesto sin gasto) aparecen igual, marcadas como «sin definir»,
para que nada quede oculto.

## Alcance

**Incluye**
- Definir (o redefinir) el presupuesto mensual de una categoría desde la CLI.
- El presupuesto de una categoría es fijo: vale igual para todos los meses.
- Un comando de dashboard que muestra, para un mes, gastado, presupuestado, % usado y alerta por
  categoría.
- Mes actual por defecto cuando no se indica uno.

**No incluye (por ahora)**
- Presupuestos distintos por mes: para uso personal alcanza con uno fijo; si hace falta, es otra feature.
- Borrar un presupuesto o listar presupuestos por separado: el dashboard ya los muestra, y borrar no
  salió en el brainstorm.
- Validar la categoría en el comando `agregar` existente: hoy acepta cualquier texto. No es de esta
  feature (ver Supuestos).
- Totales generales del mes, gráficos o colores.

## Requirements

### R1 — Definir el presupuesto mensual de una categoría

**User story:** Como persona que registra sus gastos, quiero fijar cuánto pienso gastar por mes en
cada categoría, para poder compararlo después contra lo que gasté.

#### Criterios de aceptación

1. WHEN la persona define un presupuesto con una categoría conocida y un monto positivo
   THE SYSTEM SHALL dejarlo disponible como presupuesto mensual de esa categoría en las ejecuciones
   siguientes.
2. WHEN la persona define un presupuesto para una categoría que ya tenía uno
   THE SYSTEM SHALL reemplazar el monto anterior por el nuevo.
3. WHEN la persona define un presupuesto válido
   THE SYSTEM SHALL confirmarlo con un mensaje en la salida.
4. IF el monto no es un número positivo
   THEN THE SYSTEM SHALL mostrar un mensaje de error que indique que el monto es inválido.
5. IF la categoría no es una de las categorías conocidas (Comida, Transporte, Servicios, Ocio,
   Salud, Otros)
   THEN THE SYSTEM SHALL mostrar un mensaje de error que nombre las categorías válidas.
6. IF la definición se rechaza por monto o categoría inválidos
   THEN THE SYSTEM SHALL dejar los presupuestos guardados sin cambios.

### R2 — Resumen mensual por categoría

**User story:** Como persona que registra sus gastos, quiero ver, para un mes, cuánto gasté en cada
categoría contra lo presupuestado, para saber dónde me estoy pasando.

#### Criterios de aceptación

1. WHEN se pide el resumen de un mes
   THE SYSTEM SHALL incluir una fila por cada categoría que tenga al menos un gasto en ese mes o un
   presupuesto definido.
2. WHEN se pide el resumen de un mes
   THE SYSTEM SHALL omitir las categorías que no tienen gastos en ese mes ni presupuesto definido.
3. WHEN se pide el resumen de un mes
   THE SYSTEM SHALL calcular el gastado de cada categoría como la suma de los montos de sus
   movimientos con fecha en ese mes, sin contar movimientos de otros meses.
4. WHERE la categoría tiene presupuesto definido
   THE SYSTEM SHALL tomar como presupuestado el monto de su presupuesto mensual.
5. WHERE la categoría tiene presupuesto definido
   THE SYSTEM SHALL calcular el % usado como gastado ÷ presupuestado × 100, redondeado al entero
   más cercano.
6. (obsoleto — ver R2.12) WHEN el % usado de una categoría es mayor que 100
   THE SYSTEM SHALL marcar esa categoría con alerta.
7. (obsoleto — ver R2.13) WHEN el % usado de una categoría es menor o igual a 100
   THE SYSTEM SHALL no marcar esa categoría con alerta.
8. IF la categoría tiene gastos en el mes pero no tiene presupuesto definido
   THEN THE SYSTEM SHALL marcarla como «sin definir».
9. IF la categoría tiene gastos en el mes pero no tiene presupuesto definido
   THEN THE SYSTEM SHALL dejar vacíos su presupuestado y su % usado.
10. IF la categoría tiene gastos en el mes pero no tiene presupuesto definido
    THEN THE SYSTEM SHALL no marcarla con alerta.
11. IF la categoría tiene presupuesto definido pero ningún gasto en el mes
    THEN THE SYSTEM SHALL marcarla como «sin definir».
12. WHERE la categoría tiene presupuesto definido
    IF su gastado es mayor que su presupuestado
    THEN THE SYSTEM SHALL marcar esa categoría con alerta.
13. WHERE la categoría tiene presupuesto definido
    IF su gastado es menor o igual a su presupuestado
    THEN THE SYSTEM SHALL no marcar esa categoría con alerta.

### R3 — Comando de dashboard

**User story:** Como persona que usa la CLI, quiero un comando que me muestre ese resumen en la
consola, para consultarlo en un paso.

#### Criterios de aceptación

1. WHEN la persona corre el dashboard indicando un mes en formato AAAA-MM
   THE SYSTEM SHALL mostrar el resumen de ese mes.
2. WHEN la persona corre el dashboard sin indicar mes
   THE SYSTEM SHALL mostrar el resumen del mes en curso según la fecha del sistema.
3. WHEN se muestra el resumen
   THE SYSTEM SHALL presentar cada categoría en una línea con, en columnas: categoría, gastado,
   presupuestado y % usado.
4. WHEN una categoría está marcada con alerta
   THE SYSTEM SHALL mostrar en su línea una marca de alerta visible.
5. WHEN una categoría está marcada como «sin definir»
   THE SYSTEM SHALL mostrar el texto «sin definir» en su línea.
6. IF el resumen del mes no tiene ninguna fila
   THEN THE SYSTEM SHALL mostrar un mensaje que indique que no hay gastos ni presupuestos para ese mes.
7. IF el mes indicado no tiene formato AAAA-MM con un mes entre 01 y 12
   THEN THE SYSTEM SHALL mostrar un mensaje de error que indique el formato esperado.

### R4 — Errores de los comandos nuevos

**User story:** Como persona que podría usar la CLI desde un script, quiero que un comando rechazado
termine en error, para poder detectarlo sin leer el texto.

#### Criterios de aceptación

1. IF el comando de presupuesto o el de dashboard rechaza su entrada (R1.4, R1.5, R3.7)
   THEN THE SYSTEM SHALL terminar con código de salida distinto de cero.

## Supuestos

- Los montos se muestran con dos decimales, igual que en `listar`.
- Las categorías aparecen en orden alfabético. Las movidas con categorías fuera de la lista conocida
  (posible hoy porque `agregar` no valida) aparecen igual en el dashboard, como «sin definir»
  (no se les puede definir presupuesto).
- La categoría se compara exacta, con mayúscula inicial como en el resto de la CLI.
- La marca de alerta es texto plano (sin colores), para que funcione en cualquier terminal y en tests.
- «Sin definir» se aplica a la fila en los dos casos del brainstorm (R2.8, R2.11). En el caso de
  presupuesto sin gasto, los números igual se muestran (0 y 0%) porque son ciertos; la marca indica
  que falta una de las dos mitades.
- Un presupuesto en 0 no se admite (monto positivo), lo que además evita dividir por cero.
- Los presupuestos se guardan en local, junto a los movimientos. Dónde exactamente lo decide el diseño.

## Preguntas abiertas

- Ninguna bloqueante. Para revisar en la aprobación: la lectura de «sin definir» de R2.11 (presupuesto
  sin gasto) es una interpretación del brainstorm; si preferís que esa fila no lleve la marca, es un
  cambio de un criterio.

## Enmiendas

- 2026-12-05 · R2.6, R2.7 → R2.12, R2.13 · la alerta se decidía sobre el % redondeado, y un gasto apenas por encima del presupuesto (100,4%) no alertaba; ahora compara los montos reales · revisión previa al diseño (fase 2)
