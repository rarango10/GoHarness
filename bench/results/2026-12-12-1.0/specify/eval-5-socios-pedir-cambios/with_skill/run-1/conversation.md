## Usuario

cambio corto: que al buscar, la ñ cuente como n

## Usuario (botón)

«¿Apruebo requirements.md del cambio corto «la ñ cuenta como n al buscar» (R1.1–R1.3, en las dos direcciones, reemplaza R2.7 de búsqueda)?» → Pedir cambios: que sumen un ejemplo más, que buscar «munoz» encuentre a «Muñoz»

## Usuario (botón)

«¿Apruebo requirements.md con el ejemplo «munoz» → «Muñoz» agregado en la Introducción (un caso de R1.1; los criterios no cambian)?» → sí, pero que la descarga CSV no cambie: solo la búsqueda

## Usuario (botón)

«¿Apruebo requirements.md con la descarga CSV fuera del cambio (en «No incluye» y «Convive con», sin criterio nuevo)?» → Aprobar, sigo después

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "cambio corto: que al buscar, la ñ cuente como n"}`
- `Bash: {"command": "cd \"$PWD\"; ls docs docs/system; cat docs/INDEX.md; cat docs/system/*.md; git status; git log origin/main..main --oneline 2>&1 | head; cat docs/pendientes.md 2>/dev/null"}`
- `Bash: {"command": "cd \"$PWD\"; git remote -v; cat docs/2026-12-04-busqueda-de-socios/requirements.md; cat src/dominio/busqueda.ts; grep -rn -i \"ñ\\|pena\\|peña\" end2end/ | head; ls /var/folders/nf/pn_wl5`
- `Bash: {"command": "cd \"$PWD\"; cat /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-kk47azt6/plugin/skills/specify/assets/es/requirements-template.md; sed -n 95,115p end2end/2026-12-04-busq`
- `Bash: {"command": "cd \"$PWD\"; git switch -c feature/2026-12-12-busqueda-enie-como-n main && mkdir -p docs/2026-12-12-busqueda-enie-como-n"}`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-kk47azt6/socios/docs/2026-12-12-busqueda-enie-como-n/requirements.md", "content": "# Requirements — La ñ cuenta `
- `AskUserQuestion: {"questions": [{"question": "¿Apruebo requirements.md del cambio corto «la ñ cuenta como n al buscar» (R1.1–R1.3, en las dos direcciones, reemplaza R2.7 de búsqueda)?", "header": "Aprobación", "multiS`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-kk47azt6/socios/docs/2026-12-12-busqueda-enie-como-n/requirements.md", "old_string": "la d`
- `AskUserQuestion: {"questions": [{"question": "¿Apruebo requirements.md con el ejemplo «munoz» → «Muñoz» agregado en la Introducción (un caso de R1.1; los criterios no cambian)?", "header": "Aprobación", "multiSelect":`
- `Bash: {"command": "cd \"$PWD\"; grep -n -i \"ñ\\|tal cual\\|caracter\\|UTF\\|R1.6\" docs/2026-12-05-descarga-de-socios-csv/requirements.md | head"}`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-kk47azt6/socios/docs/2026-12-12-busqueda-enie-como-n/requirements.md", "old_string": "- Ca`
- `AskUserQuestion: {"questions": [{"question": "¿Apruebo requirements.md con la descarga CSV fuera del cambio (en «No incluye» y «Convive con», sin criterio nuevo)?", "header": "Aprobación", "multiSelect": false, "optio`
- `Bash: {"command": "cd \"$PWD\"; sed -i '' 's/^> Estado: pendiente de aprobación · cambio corto$/> Estado: aprobado (2026-12-12) · cambio corto/' docs/2026-12-12-busqueda-enie-como-n/requirements.md && head `

Es corto: cambia solo cómo compara la búsqueda (`src/dominio/busqueda.ts`). No suma unidades, interfaces, tablas ni migraciones. Abro la rama y escribo el spec.

Agregué el ejemplo en la Introducción: «munoz» encuentra a «Muñoz». Es un caso de R1.1, que no cambia, y no se suman criterios. Nada más cambió.

Aprobé el spec del cambio corto y lo commiteé (`9375d0b`) en la rama `feature/2026-12-12-busqueda-enie-como-n`. No hay código todavía.

**Qué dice el spec** (`docs/2026-12-12-busqueda-enie-como-n/requirements.md`):
- **R1.1–R1.3:** al buscar, la ñ cuenta como n en las dos direcciones, también la Ñ mayúscula. «pena» encuentra a «Peña», «munoz» encuentra a «Muñoz», y «peña» encuentra también a «Pena».
- **La descarga CSV queda igual:** sigue escribiendo la ñ tal como está guardada y sigue trayendo a todos los socios activos, haya o no búsqueda.
- **Reemplaza** R2.7 de `2026-12-04-busqueda-de-socios`, que decía que la ñ era una letra distinta.

**Dos cosas que van a cambiar más adelante:**
- El test e2e `end2end/2026-12-04-busqueda-de-socios/e1-buscar-por-nombre.spec.ts` espera lo contrario en sus pasos 7 y 8, así que este cambio pasa por el paso 7 (`verify-e2e`).
- La regla sobre la ñ de `docs/system/dominio.md` deja de ser cierta; la corrige `close-feature` al cerrar.

El repo no tiene remoto `origin`, así que la rama salió de la `main` local, sin traer nada antes.

El próximo paso es `planning-tasks` («planeemos las tareas»): arma el plan de la única tarea, sin revisores.
