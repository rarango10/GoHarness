## Usuario

¿Cómo deberíamos manejar las transacciones recurrentes, tipo Netflix o el gym, para que no tenga que categorizarlas cada mes a mano?

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Transacciones recurrentes (Netflix, gym) para no categorizarlas cada mes a mano"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-ou0nyzao/finanzas; git ls-files; cat docs/pendientes.md 2>/dev/null; ls docs; for f in $(git ls-files src | gre`

Miré el repo antes de preguntar. Esto es lo que hay hoy: los movimientos se cargan a mano con `finanzas agregar <fecha> <descripción> <monto> [categoría]`. Si no ponés categoría queda en `Otros`. No hay importación desde el banco, así que nada entra solo. Tampoco existe `docs/pendientes.md`, así que no hay pendientes que se crucen con esto.

Por eso «no categorizarlas cada mes a mano» puede querer decir dos cosas bastante distintas, y conviene separarlas antes de diseñar:

**¿Cuál es la molestia real?**

- **A) Escribir la categoría.** Igual cargás el movimiento cada mes, pero querés que `agregar ... "Netflix" 4500` sepa solo que es `Ocio`. Eso serían reglas del tipo «descripción → categoría», que sirven para cualquier gasto que se repite, no solo para las suscripciones.
- **B) Cargar el movimiento entero.** Netflix y el gym son fijos. Querés declararlos una vez (descripción, monto, categoría, día del mes) y que se generen solos en cada mes, sin volver a tipearlos.
- **C) Las dos cosas.**

Te recomiendo empezar por B: es lo que más se parece a «recurrente» y es lo que más trabajo te ahorra. Pero la decisión es tuya, porque cambia todo el diseño.

## Usuario

Dale, vamos con B.

## Asistente

Vamos con B, entonces: declarar cada recurrente una vez y que el movimiento aparezca solo cada mes.

Lo siguiente es decidir **cuándo aparece el movimiento de un mes**:

- **1) Con un comando explícito:** `finanzas generar 2026-12` crea los movimientos recurrentes de ese mes y los guarda en `movimientos.json`. Si se corre dos veces, no duplica. Es lo más predecible, pero te tenés que acordar de correrlo.
- **2) Al consultar, solo en pantalla:** `listar 2026-12` muestra los recurrentes junto con los reales sin guardarlos nunca, porque se calculan en el momento. No hay nada que acordarse ni nada que duplicar. La contra: un movimiento que solo existe en pantalla no se puede corregir para un mes puntual (por ejemplo, si un mes el gym te cobró distinto).
- **3) Al consultar, y además se guardan:** cualquier `listar` de un mes guarda los recurrentes que falten. Es automático como la 2 y deja movimientos reales como la 1, pero un comando de lectura pasa a escribir el archivo.

Te recomiendo la **1**. Es explícita, quedan movimientos reales que podés ajustar uno por uno, y mantiene `listar` como un comando que solo lee. ¿Cuál preferís?

## Usuario

Dale, la 1.

## Asistente

Queda la 1: `finanzas generar AAAA-MM`.

Ahora, **cómo administrás la lista de recurrentes**. Te propongo esto:

- `finanzas recurrente agregar <descripción> <monto> <categoría> <día>`, por ejemplo `recurrente agregar Netflix 4500 Ocio 5`
- `finanzas recurrente listar`
- `finanzas recurrente quitar <descripción>`, para cuando das de baja el gym

No habría un `editar`: si Netflix aumenta, hacés `quitar` y `agregar` con el monto nuevo. Los meses que ya generaste no cambian, porque son movimientos reales.

¿Con estos tres comandos te alcanza, o necesitás algo más? Por ejemplo, un `editar`, o que una recurrente tenga fecha de inicio y de fin en vez de quitarla a mano.

## Usuario

Con esos tres me alcanza, no necesito nada más.

## Asistente

Con eso cierro las preguntas. Lo que todavía estaba abierto lo resolví yo y te lo marco abajo para que lo revises. Este es el diseño completo:

## Diseño: movimientos recurrentes

**Qué hace.** Declarás cada gasto fijo una vez y `finanzas generar AAAA-MM` crea los movimientos de ese mes en `movimientos.json`. Desde ahí son movimientos comunes: los ve `listar` y se pueden corregir de a uno.

**Comandos**
- `recurrente agregar <descripción> <monto> <categoría> <día>`, `recurrente listar` y `recurrente quitar <descripción>`. *Lo pediste vos* (solo estos tres, sin editar ni fechas de inicio y fin).
- `generar <AAAA-MM>`: explícito y guarda los movimientos. *Lo pediste vos* (opción 1).

**Decisiones mías, decime si te sirven**
- **Dónde se guardan:** en un archivo aparte, `data/recurrentes.json`, al lado de `movimientos.json`, para no cambiar el formato que ya existe. Siguiendo el patrón de `FINANZAS_DATOS`, se podría cambiar la ruta con una variable de entorno, `FINANZAS_RECURRENTES`.
- **Cómo se evita duplicar:** al generar un mes, una recurrente se saltea si ese mes ya tiene un movimiento con la misma descripción y la misma fecha. Así, correr `generar` dos veces no duplica nada, y si agregás una recurrente nueva a mitad de mes, la próxima corrida crea solo esa.
  - Tiene una consecuencia: si corregiste a mano el movimiento generado y le cambiaste la descripción o la fecha, `generar` lo vuelve a crear. Me parece aceptable para uso personal.
- **Día 29, 30 o 31 en meses más cortos:** se usa el último día del mes (un día 31 en febrero cae el 28 o el 29).
- **La descripción identifica a la recurrente:** agregar una con una descripción que ya existe da error; `quitar` una que no existe también da error. La comparación sería sin distinguir mayúsculas.
- **Validación:** el monto y la descripción se validan con las mismas reglas que `agregar`. La categoría tiene que ser una de las seis válidas (hoy `agregar` no lo controla, pero acá un error se repetiría todos los meses). El día va de 1 a 31 y el mes tiene que tener formato `AAAA-MM`.
- **`generar` informa** cuántos movimientos creó y cuántos salteó porque ya existían. Si no hay recurrentes declaradas, lo dice y termina sin error.

**Supuesto:** todo es en pesos y mensual. No hay recurrentes anuales ni semanales, porque los ejemplos que diste (Netflix y el gym) son mensuales.

**Cómo queda el código** (según la regla de funciones puras del `CLAUDE.md`)
- `src/recurrentes.ts`, todo funciones puras: `validarRecurrente`, `generarMes(recurrentes, movimientos, mes) → { nuevos, salteados }` y el cálculo del día que se ajusta al largo del mes.
- `almacen.ts` suma la lectura y escritura de `recurrentes.json`, y `cli.ts` suma los comandos nuevos.
- **Tests:** unitarios con Vitest sobre las funciones puras. Cubren que no duplique, el ajuste de fin de mes (incluido febrero bisiesto), las validaciones y la lista vacía.

¿Lo aprobás así, o cambiamos alguna de mis decisiones? Si me das el sí, el paso siguiente es el skill **`specify`**. Convierte este diseño en `requirements.md`, con criterios de aceptación numerados, y después en `design.md`, dentro de `docs/2026-12-05-recurrentes/`.

## Usuario

sí, está bien, hazlo así

## Asistente

Diseño aprobado tal como lo dejamos arriba, incluidas mis decisiones: el archivo aparte para las recurrentes, que no duplique si el mes ya tiene un movimiento con la misma descripción y fecha, el ajuste al último día del mes y las validaciones.

Hoy no se escribe ni código ni ningún archivo. El paso siguiente es el skill **`specify`**, que convierte este diseño en `requirements.md` con criterios de aceptación numerados y después en `design.md`, dentro de `docs/2026-12-05-recurrentes/`. Cada uno pasa por tu aprobación antes de seguir. El plan de tareas (`tasks.md`) es un paso aparte que viene después.

Cuando quieras arrancar, decime «escribamos el spec».
