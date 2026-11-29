## Usuario

che, hagamos el spec de las alertas de presupuesto

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "alertas de presupuesto"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-aim44rux/finanzas; ls -R docs src 2>/dev/null; cat docs/pendientes.md 2>/dev/null; grep -ril presupuesto docs s`

Antes de escribir el spec me frena una cosa: las alertas de presupuesto no se charlaron en ninguna parte. No hay brainstorm en esta conversación, no hay `docs/` ni `docs/pendientes.md`, y en el código (`src/almacen.ts`, `src/cli.ts`, `src/movimientos.ts`) no aparece la palabra "presupuesto". Solo existe agregar movimientos y listarlos por mes.

Si escribo el spec ahora, me tocaría inventar yo qué es una alerta. Quedaría prolijo, pero podría describir otra feature. Faltan decidir cosas como estas:

- **El presupuesto:** ¿es un tope mensual total, uno por categoría, o los dos? Hoy los movimientos ni siquiera tienen categoría.
- **Cuándo salta la alerta:** ¿al pasarse del tope, al acercarse (por ejemplo al 80%), o en los dos casos?
- **Dónde aparece:** ¿al registrar un gasto, al listar el mes, o con un comando aparte?
- **Cómo se define el presupuesto:** ¿con un comando nuevo de la CLI, a mano en el JSON, o fijo en la configuración?

Te propongo pasar primero por **brainstorming** (paso 1) para cerrar esto y acordar un diseño. Con eso aprobado vuelvo a escribir `requirements.md` sin hacerte repetir nada. ¿Arrancamos con el brainstorming?

## Usuario

dale, lo que quiero es que me avise cuando el gasto de una categoría pase su presupuesto del mes.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "alertas de presupuesto: avisar cuando el gasto de una categoría pase su presupuesto del mes"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-aim44rux/finanzas; cat src/*.ts; ls; cat package.json; ls tests test 2>/dev/null"}`

Ya revisé el repo. Los movimientos sí tienen categoría, con una lista fija: Comida, Transporte, Servicios, Ocio, Salud y Otros. Por defecto es Otros. No hay backlog (`docs/pendientes.md` no existe) ni nada de presupuestos todavía.

Tu pedido ya define lo central: la alerta es por categoría, contra un presupuesto mensual, y salta cuando el gasto lo pasa. Quedan algunas decisiones abiertas y te las voy a preguntar de a una.

**Primera pregunta: ¿cómo se define el presupuesto de cada categoría?**

- **A)** Con un comando nuevo de la CLI, por ejemplo `finanzas presupuesto Comida 50000`. Se guarda en un archivo JSON aparte y vale para todos los meses hasta que lo cambies.
- **B)** Igual que A, pero el presupuesto se fija para un mes puntual: `finanzas presupuesto 2026-11 Comida 50000`.
- **C)** Editando un archivo de configuración a mano, sin comando.

Yo recomiendo **A**: es lo más simple de usar, y lo normal es que el tope no cambie de un mes a otro. Una categoría sin presupuesto no tendría alerta. ¿Cuál preferís?

## Usuario

A, me parece lo más simple.

## Asistente

Va **A**.

**Segunda pregunta: ¿cuándo te avisa?**

- **A)** Al registrar un gasto con `agregar`: si ese gasto hace que la categoría pase su presupuesto del mes, se imprime la alerta después de "Movimiento agregado."
- **B)** Al listar un mes con `listar AAAA-MM`: al final aparecen las categorías que pasaron su presupuesto en ese mes.
- **C)** Las dos.

Yo recomiendo **C**. Con A te enterás en el momento, y con B lo ves de nuevo cuando revisás el mes. Igual A sola ya cubre lo que pediste, así que si preferís lo mínimo, va A.

## Usuario

C, me gusta que avise las dos veces.

## Asistente

Va **C**.

**Tercera pregunta: ¿qué cuenta como "pasar" el presupuesto?** Supongamos un presupuesto de Comida de 50.000 y un gasto del mes que llega justo a 50.000.

- **A)** No avisa: la alerta salta solo cuando el gasto es **mayor** al presupuesto.
- **B)** Avisa: salta cuando el gasto **llega o supera** el presupuesto.

Yo recomiendo **A**, porque es lo que dice literalmente "pasar", y llegar justo al tope sigue dentro del presupuesto. ¿Cuál?
