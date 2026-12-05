## Usuario

Necesito poder importar mis movimientos bancarios desde un CSV y que la app intente categorizarlos automáticamente.

## Asistente

- `Skill: {"skill": "goharness:brainstorming"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-v13xlmdm/finanzas; ls -R docs src 2>/dev/null | head -50; cat docs/INDEX.md docs/pendientes.md 2>/dev/null; ls `
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-v13xlmdm/finanzas; cat src/*.ts; ls; ls test* tests 2>/dev/null"}`

Antes de proponer nada, miré el estado del repo:

- **Lo que existe hoy:** una CLI con `agregar` y `listar [AAAA-MM]`. Un `Movimiento` tiene `fecha` (AAAA-MM-DD), `descripcion`, `monto` (siempre positivo, porque es un gasto) y `categoria`, que es una de seis fijas: Comida, Transporte, Servicios, Ocio, Salud, Otros. Los datos se guardan en `data/movimientos.json`.
- **No hay `docs/`:** ni `docs/system/`, ni `docs/INDEX.md`, ni backlog (`docs/pendientes.md`). La feature ya cerrada («Registro de movimientos») es anterior al contrato y no dejó papeles. No bloquea esta conversación, pero en el paso de diseño `specify` va a necesitar describir el sistema actual. Si querés, más adelante `harness-init` en modo revisión arma esa documentación.

Hay varias decisiones abiertas: qué pasa con los ingresos, cómo se categoriza, los duplicados al reimportar y las filas inválidas. Las voy a preguntar de a una.

**Primera pregunta: ¿cómo es el CSV de tu banco?**

Lo más útil es que pegues el encabezado y 2 o 3 filas de ejemplo, con los datos cambiados si querés. Necesito saber:
- el separador (`,` o `;`);
- el formato de la fecha (¿`DD/MM/AAAA`?);
- el formato del monto (¿`1.234,56`?);
- si los gastos vienen negativos o en una columna aparte de débito y crédito.

Si no lo tenés a mano, decime: **(a)** es de un solo banco, o **(b)** pueden ser CSV de varios bancos con formatos distintos.
