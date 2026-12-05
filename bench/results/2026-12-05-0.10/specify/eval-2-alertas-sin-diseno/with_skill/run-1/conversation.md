## Usuario

che, hagamos el spec de las alertas de presupuesto

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "alertas de presupuesto"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-slt_271s/finanzas; ls -R docs 2>/dev/null; cat docs/pendientes.md 2>/dev/null; grep -ril \"presupuesto\\|alerta`

Todavía no escribí el spec. Para las alertas de presupuesto no hay nada acordado: no salió en esta conversación, y en el repo no hay ni `docs/` ni `docs/pendientes.md` ni ninguna mención a presupuestos o alertas.

Si escribo `requirements.md` ahora, los criterios saldrían de lo que yo suponga, y hay decisiones que son tuyas:

- **Qué es un presupuesto:** ¿un tope mensual global, uno por categoría, o los dos? (Hoy los movimientos ni siquiera sabemos si tienen categoría.)
- **Cuándo salta la alerta:** ¿al pasarte del tope, al llegar a un porcentaje (por ejemplo el 80 %), o las dos?
- **Dónde aparece:** ¿al registrar un gasto, al listar el mes, en un comando aparte?
- **Cómo se define el presupuesto:** ¿con un comando de la CLI, editando el JSON a mano?

Lo que corresponde según el workflow es un brainstorming corto (paso 1) para cerrar estas preguntas. Después escribo el spec directo sobre eso, sin volver a preguntar lo que ya decidimos.

¿Arrancamos? Si ya tenés en la cabeza cómo debería funcionar, contámelo en dos líneas y lo usamos como base.

## Usuario

dale

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "alertas de presupuesto"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-slt_271s/finanzas; git ls-files | grep -v node_modules; cat package.json; for f in $(git ls-files 'src/*' ); do`

Revisé el repo. Esto es lo que hay hoy:

- Los movimientos ya tienen categoría fija: `Comida`, `Transporte`, `Servicios`, `Ocio`, `Salud` y `Otros`.
- Hay dos comandos: `agregar` y `listar [AAAA-MM]`. Todo se guarda en `data/movimientos.json`.
- No hay `docs/` ni backlog, así que no hay nada previo con qué cruzar esta feature.

Empiezo por la pregunta que define todo lo demás:

**¿Sobre qué se pone el presupuesto?**

1. **Por categoría.** Un tope mensual por categoría, por ejemplo Comida $150.000 y Ocio $40.000. Las que no tienen tope no alertan.
2. **Global.** Un único tope mensual para el total de gastos.
3. **Ambos.** Topes por categoría y además un tope total.

Yo iría por la **1**: las categorías ya existen y es donde una alerta te sirve para actuar («me estoy pasando en Ocio»). El tope global se puede sumar después sin rehacer nada. Igual, la decisión es tuya.

## Usuario

la 1, por categoría

## Asistente

Anotado: un tope mensual por categoría.

**¿Cuándo salta la alerta?**

1. **Solo al pasarte del tope.** Avisa cuando el gasto del mes en esa categoría supera el presupuesto.
2. **Pasarte del tope y un aviso previo con umbral fijo.** Por ejemplo, avisa al llegar al 80 % y otra vez al superar el 100 %.
3. **Pasarte del tope y un aviso previo con umbral configurable.** Igual que la 2, pero el porcentaje lo elegís vos.

Yo iría por la **2** con el 80 % fijo. El aviso previo es lo que te deja reaccionar a tiempo, y hacerlo configurable agrega un comando y validaciones que hoy nadie pidió.

## Usuario

la 2, con el 80% fijo

## Asistente

Anotado: un aviso al llegar al 80 % y otro al superar el 100 %.

**¿Dónde aparece la alerta?**

1. **Al registrar un gasto.** Después de `agregar`, si ese movimiento hace que su categoría llegue al 80 % o pase el 100 % en su mes, se imprime el aviso.
2. **Con un comando aparte.** Por ejemplo `finanzas estado [AAAA-MM]`, que muestra por categoría lo gastado, el tope, el porcentaje y la alerta si corresponde.
3. **Las dos.** Aviso al agregar y además el comando de estado.

Yo iría por la **3**. El aviso al agregar es la alerta propiamente dicha. El comando de estado te deja mirar cómo venís sin cargar nada y es el lugar natural para revisar los topes. Si querés achicar, la 1 sola también cumple la idea de «alerta».

