# Requirements — Dashboard de gasto vs. presupuesto

> Estado: pendiente de aprobación

## Introducción

Hoy se pueden registrar y listar gastos, pero no saber cuánto se lleva gastado en cada categoría ni
cómo se compara con lo previsto. Esta feature le permite a la única persona que usa Finanzas definir
un presupuesto mensual por categoría y ver en la terminal el gasto de un mes contra él.

## Alcance

**Incluye**
- Definir y reemplazar el monto mensual de una categoría con un comando.
- Ver el dashboard del mes actual o de otro mes.
- Rechazar categorías desconocidas al agregar un movimiento.

**No incluye (por ahora)**
- Interfaz en el navegador: se eligió la terminal.
- Presupuestos distintos por mes: los meses pasados se comparan con el presupuesto vigente.
- Comando para quitar un presupuesto.
- Corregir movimientos ya guardados con categorías desconocidas.

## Requirements

**Categorías válidas**, en orden fijo: Comida, Transporte, Servicios, Ocio, Salud, Otros.

### R1 — Definir el presupuesto

**User story:** Como usuario, quiero definir un monto mensual por categoría, para tener contra qué comparar mis gastos.

#### Criterios de aceptación

1. WHEN el usuario ejecuta `finanzas presupuesto <categoría> <monto>` con datos válidos
   THE SYSTEM SHALL conservar ese monto para las ejecuciones siguientes.
2. WHEN el usuario define el monto de una categoría que ya tenía presupuesto
   THE SYSTEM SHALL reemplazar el monto anterior.
3. WHEN el usuario define el presupuesto de una categoría
   THE SYSTEM SHALL mantener sin cambios los presupuestos de las demás.
4. WHEN se guarda un presupuesto
   THE SYSTEM SHALL confirmarlo en la salida estándar.
5. IF la categoría no coincide exactamente con una válida
   THEN THE SYSTEM SHALL mostrar un error que liste las seis válidas.
6. IF el monto no es un número finito de al menos 0.01
   THEN THE SYSTEM SHALL mostrar el error «monto inválido».
7. IF la categoría o el monto es inválido
   THEN THE SYSTEM SHALL terminar con código 1.
8. IF la categoría o el monto es inválido
   THEN THE SYSTEM SHALL dejar sin cambios el presupuesto guardado.

### R2 — Rechazar categorías desconocidas al agregar

**User story:** Como usuario, quiero que se detecten los errores de tipeo al cargar un gasto, para que cuente en la categoría correcta.

#### Criterios de aceptación

1. IF la categoría de `finanzas agregar` no coincide exactamente con una válida
   THEN THE SYSTEM SHALL mostrar un error que liste las seis válidas.
2. IF la categoría de `finanzas agregar` es desconocida
   THEN THE SYSTEM SHALL terminar con código 1.
3. IF la categoría de `finanzas agregar` es desconocida
   THEN THE SYSTEM SHALL dejar sin cambios los movimientos guardados.
4. WHEN el usuario agrega un movimiento sin indicar categoría
   THE SYSTEM SHALL guardarlo en «Otros».

### R3 — Elegir el mes

**User story:** Como usuario, quiero ver este mes o elegir otro, para seguir el gasto actual y revisar cómo cerró uno anterior.

#### Criterios de aceptación

1. WHEN el usuario ejecuta `finanzas dashboard` sin mes
   THE SYSTEM SHALL mostrar el mes actual según la fecha local.
2. WHEN el usuario ejecuta `finanzas dashboard <AAAA-MM>`
   THE SYSTEM SHALL mostrar ese mes.
3. IF el mes no tiene formato `AAAA-MM` con mes entre 01 y 12
   THEN THE SYSTEM SHALL mostrar el error «mes inválido».
4. IF el mes es inválido
   THEN THE SYSTEM SHALL terminar con código 1.
5. THE SYSTEM SHALL comparar cualquier mes con el presupuesto vigente.

### R4 — Ver el gasto por categoría

**User story:** Como usuario, quiero ver lo gastado por categoría contra mi presupuesto, para saber dónde me estoy pasando.

#### Criterios de aceptación

1. WHEN una categoría válida tiene gastos en el mes
   THE SYSTEM SHALL mostrar en su fila la suma de esos gastos.
2. WHERE una categoría tiene presupuesto y no tiene gastos en el mes
   THE SYSTEM SHALL mostrar su fila con gasto 0.00.
3. WHERE una categoría válida no tiene gastos en el mes ni presupuesto
   THE SYSTEM SHALL omitir su fila.
4. WHERE una categoría tiene presupuesto
   THE SYSTEM SHALL mostrar el monto presupuestado en su fila.
5. WHERE una categoría tiene presupuesto
   THE SYSTEM SHALL mostrar el porcentaje gastado redondeado al entero más cercano.
6. WHERE una categoría tiene presupuesto
   THE SYSTEM SHALL mostrar una barra `[…]` de 10 posiciones con una `#` por cada 10 % completo gastado (hasta 10) y `-` en las restantes.
7. IF el gasto de una categoría supera su presupuesto
   THEN THE SYSTEM SHALL mostrar «EXCEDIDO por» seguido de la diferencia.
8. WHILE el gasto de una categoría es menor o igual que su presupuesto
   THE SYSTEM SHALL omitir «EXCEDIDO».
9. THE SYSTEM SHALL decidir el exceso comparando montos redondeados al centavo.
10. WHERE una fila de categoría no tiene presupuesto
    THE SYSTEM SHALL mostrar `-` en la columna de presupuesto.
11. WHERE una fila de categoría no tiene presupuesto
    THE SYSTEM SHALL mostrar «sin presupuesto» en lugar de la barra y el porcentaje.
12. WHEN hay gastos del mes con categorías desconocidas
    THE SYSTEM SHALL mostrar la suma de todos ellos en una única fila «Sin reconocer», sin presupuesto.
13. WHILE no hay gastos del mes con categorías desconocidas
    THE SYSTEM SHALL omitir la fila «Sin reconocer».
14. THE SYSTEM SHALL ordenar las filas según el orden fijo de categorías, seguidas de «Sin reconocer» y del total.
15. THE SYSTEM SHALL mostrar los montos con dos decimales y sin separador de miles.
16. THE SYSTEM SHALL encabezar la tabla con las columnas «Categoría», «Gastado» y «Presupuesto».

### R5 — Ver el total

**User story:** Como usuario, quiero ver el total del mes, para conocer mi gasto completo.

#### Criterios de aceptación

1. WHEN se muestra la tabla
   THE SYSTEM SHALL mostrar en la fila «Total» la suma de todos los gastos del mes, incluidos los que no tienen presupuesto.
2. WHERE hay al menos un presupuesto definido
   THE SYSTEM SHALL mostrar en el total la suma de los presupuestos.
3. WHERE no hay ningún presupuesto definido
   THE SYSTEM SHALL mostrar `-` en la columna de presupuesto del total.
4. THE SYSTEM SHALL mostrar la fila de total sin barra, porcentaje ni indicador de exceso.

### R6 — Datos ausentes o dañados

**User story:** Como usuario, quiero distinguir la falta de datos de un problema, para no confiar en un resultado equivocado.

#### Criterios de aceptación

1. IF nunca se guardó un presupuesto
   THEN THE SYSTEM SHALL tratarlo como vacío.
2. IF el mes no tiene gastos y no hay ningún presupuesto
   THEN THE SYSTEM SHALL mostrar «No hay gastos ni presupuesto para AAAA-MM.», con el mes consultado.
3. IF el mes no tiene gastos y no hay ningún presupuesto
   THEN THE SYSTEM SHALL terminar con código 0.
4. IF los movimientos guardados no son una lista JSON legible al ejecutar `dashboard`
   THEN THE SYSTEM SHALL mostrar un error que nombre ese archivo.
5. IF el presupuesto guardado no es un objeto JSON legible al ejecutar `dashboard` o `presupuesto`
   THEN THE SYSTEM SHALL mostrar un error que nombre ese archivo.
6. IF el presupuesto guardado tiene una categoría desconocida o un monto inválido al ejecutar `dashboard` o `presupuesto`
   THEN THE SYSTEM SHALL mostrar un error que nombre la entrada inválida.
7. IF se detecta alguno de los errores de R6.4, R6.5 o R6.6
   THEN THE SYSTEM SHALL terminar con código 1.
8. IF se detecta alguno de los errores de R6.4, R6.5 o R6.6
   THEN THE SYSTEM SHALL dejar sin cambios los archivos guardados.
9. THE SYSTEM SHALL dejar sin cambios los datos guardados al ejecutar `dashboard`.

## Supuestos

- El presupuesto se guarda en `data/presupuesto.json`, con ruta configurable mediante
  `FINANZAS_PRESUPUESTO` (aprobado en el diseño; el mecanismo se precisa en `design.md`).
- Los movimientos de una lista JSON legible tienen fecha y monto válidos; no se revalidan.
- El mínimo de 0.01 precisa el «mayor que cero» aprobado: un monto menor se mostraría como 0.00.
- Un mes con formato correcto es válido aunque sea futuro.
- Los errores van a la salida de error, como hoy en `agregar`.

## Preguntas abiertas

- Ninguna.

## Enmiendas

