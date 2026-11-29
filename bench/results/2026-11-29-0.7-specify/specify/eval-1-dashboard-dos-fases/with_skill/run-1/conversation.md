## Usuario

Del brainstorm quedó aprobado esto para el dashboard: un comando de CLI que para un mes dado muestra por categoría gastado, presupuestado, % usado y una alerta si pasa el 100%; las categorías que tienen gasto pero no presupuesto (o al revés) se muestran igual marcadas como "sin definir"; el cálculo va en una función pura testeable, separada de la impresión. Pasemos a la spec.

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-as7mrxgy; ls -R finanzas | grep -v node_modules | head -50; cat finanzas/package.json; find finanzas/src finanz`

Antes de escribir `requirements.md` miré el código, y hay un hueco que no se puede saltear: **hoy no existen presupuestos en ningún lado.** `Movimiento` solo tiene fecha, descripción, monto y categoría, y no hay ni archivo ni comando para presupuestos. Hay algunos detalles más que cambian lo que dirían los tests. Te los pregunto todos juntos y pongo mi propuesta en cada uno, así podés contestar con un «dale» o corregir solo lo que no te cierre:

**1. ¿De dónde salen los presupuestos?**
- Propuesta: un comando nuevo `presupuestar <categoría> <monto>` que los guarda junto a los datos actuales.
- Alternativa: un archivo JSON que editás a mano, y la feature solo lo lee.

**2. ¿El presupuesto es por mes o fijo?**
- Propuesta: un monto fijo por categoría que vale para todos los meses.
- Alternativa: un presupuesto por categoría y por mes.

**3. ¿Cómo se pide el mes?** Propuesta: `finanzas dashboard AAAA-MM`. Si no ponés el mes, toma el mes actual.

**4. ¿Qué pasa con un mes inválido?** Propuesta: si el mes no tiene formato AAAA-MM, muestra un mensaje de error y sale con código ≠ 0, igual que hace hoy `agregar`.

**5. ¿Desde cuándo salta la alerta?** Lo acordado fue «si pasa el 100%». Propuesta: la alerta salta solo por encima del 100% (por ejemplo 100,5%). Exactamente 100% no alerta.

**6. ¿Cómo se muestra el %?** Propuesta: entero, redondeado.

**7. ¿Qué muestran las columnas en las filas «sin definir»?**
- Gasto sin presupuesto: el presupuesto y el % aparecen como «—».
- Presupuesto sin gasto: gastado 0, y el % aparece como «—».

**8. ¿Qué pasa con las categorías que no tienen ni gasto ni presupuesto en ese mes?** Propuesta: no se muestran.

**9. ¿Qué pasa si el mes no tiene ni gastos ni presupuestos?** Propuesta: muestra un mensaje del tipo «sin datos para AAAA-MM» y sale con código 0.

**10. ¿En qué orden van las filas?** Propuesta: en el orden fijo de las categorías del sistema (Comida, Transporte, Servicios, Ocio, Salud, Otros).

**11. ¿Lleva fila de totales?** Propuesta: no; queda en «No incluye».

Lo más importante es la 1, porque si elegís el comando, la feature suma un requisito entero. Con tus respuestas escribo `docs/2026-11-29-dashboard-presupuesto/requirements.md` y te lo traigo para aprobar.

## Usuario

Dale, va el comando nuevo y todo lo demás como lo propusiste.

## Asistente

- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-as7mrxgy/finanzas/docs/2026-11-29-dashboard-presupuesto/requirements.md", "content": "# Requirements — Dashboard`

Escribí el spec de requisitos: `docs/2026-11-29-dashboard-presupuesto/requirements.md`. Está pendiente de tu aprobación. Quedaron cuatro requisitos con 30 criterios en total; cada criterio describe un solo comportamiento:

- **R1 — Definir el presupuesto de una categoría:** guardar, reemplazar, confirmar, conservar entre ejecuciones, rechazar un monto o una categoría inválidos con código ≠ 0 y sin tocar los presupuestos que ya existen.
- **R2 — Gastado, presupuestado y % usado por categoría:** el cálculo, el redondeo, la alerta, las categorías que se omiten y el orden fijo.
- **R3 — Categorías «sin definir»:** los dos casos (gasto sin presupuesto y presupuesto sin gasto), con qué muestra cada columna.
- **R4 — Pedir el dashboard de un mes:** con mes o sin mes, mes inválido, y «sin datos para AAAA-MM».

**Supuestos que dejé por escrito** (avisame si alguno no te cierra):
- **La alerta se decide sobre el valor exacto, no sobre el % redondeado.** Un gasto del 100,4% se ve como «100%» y aun así lleva alerta.
- **Una categoría con presupuesto aparece en cualquier mes**, porque el presupuesto es fijo. Por eso «sin datos para AAAA-MM» solo sale cuando no hay ningún presupuesto definido.
- **Los montos se muestran con dos decimales**, como en `listar`.
- **El mes actual sale de la fecha local** de la máquina.
- **La función pura queda para `design.md`.** No es un criterio, es una decisión de diseño.

**Algo que vi en el código y que no entra en esta feature:** hoy `agregar` no valida la categoría, así que acepta cualquier texto. Un gasto con una categoría inexistente no tendría fila en el dashboard. Si te parece, lo anoto en `docs/pendientes.md`, que todavía no existe.

Si lo aprobás, lo marco como aprobado, lo commiteo y paso a la **fase 2**, que convierte estos criterios en `design.md`: arquitectura, la función pura de cálculo, dónde se guardan los presupuestos y qué test cubre cada criterio.

## Usuario

Aprobado, seguí con el diseño.

## Asistente

- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-11-29)/' docs/2026-11-29-dashboard-presupuesto/requirements.md && head -3 docs/2026-11-29-dashboard-presupuesto/r`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-as7mrxgy/finanzas/docs/2026-11-29-dashboard-presupuesto/design.md", "content": "# Design — Dashboard de presupue`

Aprobé los requisitos y los commiteé (`490842d`). Escribí el diseño en `docs/2026-11-29-dashboard-presupuesto/design.md`; está pendiente de tu aprobación.

**Cómo queda armado:**
- **Funciones puras:** `calcularDashboard` arma las filas (gastado, presupuestado, %, alerta y «sin definir») y `formatearDashboard` las convierte en texto. Ninguna de las dos toca la consola ni el disco.
- **Presupuestos:** se guardan en un archivo aparte, `data/presupuestos.json`, como un objeto `categoría → monto`. La ruta se puede cambiar con `FINANZAS_PRESUPUESTOS`, igual que `FINANZAS_DATOS` para los movimientos.
- **Comandos testeables:** `presupuestar` y `dashboard` son funciones que reciben los argumentos, las rutas y la fecha de hoy, y devuelven salida, errores y código de salida. Así los tests prueban el código de salida, que los datos persistan y que un error no toque el archivo, sin lanzar un proceso. `cli.ts` solo despacha e imprime, y `agregar` y `listar` no cambian.
- **Sumas en centavos enteros:** así el error de punto flotante no dispara alertas falsas.
- **Categorías:** `CATEGORIAS` pasa a ser una constante de la que se deriva el tipo. Sirve para validar `presupuestar` y para el orden de las filas.
- **Sin dependencias nuevas.** No hay superficie navegable, así que el paso 7 (e2e) no aplica.
- **Tests:** la estrategia asigna un test a cada uno de los 30 criterios, y ningún criterio queda «solo e2e».

**Una pregunta antes de aprobar:** como `agregar` no valida la categoría, puede haber movimientos con una que no existe, y ningún criterio dice qué hace el dashboard con ellos.
- Mi propuesta: el dashboard los ignora, y anotamos en el backlog que `agregar` valide la categoría.
- La alternativa: una enmienda corta a los requisitos con un criterio nuevo, por ejemplo una fila «Desconocida».

Si aprobás el diseño (y la propuesta), lo marco como aprobado y lo commiteo. El paso siguiente sería el skill **`planning-tasks`**, que revisa el spec y lanza el workflow `tasks-fanout`. Ese workflow arma un borrador del plan, lo revisa con un agente por tarea en paralelo y lo escribe en `tasks.md` con un único escritor. Lo nombro pero no lo arranco; espera tu sí.

## Usuario

Aprobado.

## Asistente

- `Bash: {"command": "python3 - <<'EOF'\np='docs/2026-11-29-dashboard-presupuesto/design.md'\ns=open(p).read()\ns=s.replace('> Estado: pendiente de aprobación','> Estado: aprobado (2026-11-29)',1)\nold=s[s.ind`

Marqué el diseño como aprobado y lo commiteé (`07a17fb`).

- **Categorías desconocidas:** el dashboard ignora los movimientos con una categoría que no existe. En `design.md` quedó registrado como decisión tomada, ya no como pregunta abierta.
- **Backlog:** como `docs/pendientes.md` no existía, lo creé con la entrada **P1**: que `agregar` valide la categoría.
- **e2e:** el diseño no tiene superficie navegable, así que no hizo falta revisar Playwright.

Ya están los requisitos y el diseño. Falta el plan de tareas: el próximo paso es el skill **`planning-tasks`**, que revisa el spec y lanza el workflow `tasks-fanout` para generar `tasks.md`. Cuando quieras, decime «planeemos las tareas».
