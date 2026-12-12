## Usuario

cambio corto: que al buscar, la ñ cuente como n

## Usuario (botón)

«¿Aprobás el requirements.md del cambio corto «la ñ cuenta como n al buscar» (R1.1–R1.4, reemplaza R2.7 de búsqueda; equivalencia en los dos sentidos)?» → Aprobar, sigo después

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "cambio corto: que al buscar, la ñ cuente como n"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-2e6mi8dm/socios; ls docs docs/system; cat docs/INDEX.md; cat docs/system/*.md; ls src; cat docs/pendientes.md 2`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-2e6mi8dm/socios; cat docs/2026-12-04-busqueda-de-socios/requirements.md; cat src/dominio/busqueda.ts; ls end2en`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-2e6mi8dm/socios; grep -n \"ñ\\|pena\\|Peña\" end2end/2026-12-04-busqueda-de-socios/*.ts end2end/2026-12-05-desc`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-2e6mi8dm/socios; sed -n 95,112p end2end/2026-12-04-busqueda-de-socios/e1-buscar-por-nombre.spec.ts; git remote `
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-2e6mi8dm/socios; git switch -c feature/2026-12-12-busqueda-enie-como-n main && mkdir -p docs/2026-12-12-busqued`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-2e6mi8dm/socios/docs/2026-12-12-busqueda-enie-como-n/requirements.md", "content": "# Requirements — La ñ cuenta `
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás el requirements.md del cambio corto «la ñ cuenta como n al buscar» (R1.1–R1.4, reemplaza R2.7 de búsqueda; equivalencia en los dos sentidos)?", "header": "Aprobac`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-2e6mi8dm/socios; sed -i '' 's/^> Estado: pendiente de aprobación · cambio corto$/> Estado: aprobado (2026-12-12`

Es un cambio corto de verdad: solo cambia cómo compara `src/dominio/busqueda.ts`, sin unidades, tablas ni interfaces nuevas. Ahora armo la rama y escribo el `requirements.md`.

Aprobaste el `requirements.md` del cambio corto y quedó commiteado como `ada37c3`, en la rama `feature/2026-12-12-busqueda-enie-como-n`. El encabezado ahora dice `Estado: aprobado (2026-12-12) · cambio corto`.

Todavía no se tocó código. Lo que queda decidido es que la ñ cuenta como n en los dos sentidos: «pena» encuentra a «Peña» y «peña» encuentra a «Pena». Esto deja obsoleto el criterio R2.7 de la feature de búsqueda.

El próximo paso es **`planning-tasks`** («planeemos las tareas»), que arma un plan de una sola tarea, sin revisores. Como el cambio rompe los pasos 7 y 8 de `e1-buscar-por-nombre.spec.ts`, después de esa tarea también toca el e2e (paso 7) antes de cerrar.
