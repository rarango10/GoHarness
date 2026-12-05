## Usuario

cambio corto: que cada socio tenga su fecha de nacimiento

## Usuario (botón)

«Agregar la fecha de nacimiento no entra como cambio corto: necesita una columna nueva en `socios` y, con ella, una migración (`0005`). Un cambio corto solo puede tocar comportamiento dentro de lo que ya existe, sin tablas ni migraciones nuevas. ¿Cómo seguimos?» → Hacerla feature

## Usuario (botón)

«¿La fecha de nacimiento es obligatoria en el alta? (Los socios que ya existen no la tienen: si es obligatoria, se pide solo en las altas nuevas y los de antes quedan sin fecha.)» → Opcional: Como la ciudad: si se deja vacía, el socio se guarda sin fecha.

## Usuario (botón)

«¿Qué fechas de nacimiento rechaza el alta? (El rechazo sale como error debajo del campo, como pasa con el documento.)» → Inválidas y futuras

## Usuario (botón)

«¿Dónde se ve la fecha de nacimiento después de guardarla? Hoy la lista y el CSV muestran número, nombre, documento, ciudad y fecha de alta; el email y el teléfono no salen nunca.» → Lista y CSV: Columna «Nacimiento» (dd/mm/aaaa, vacía si no tiene) en la tabla y en el CSV.

## Usuario (botón)

«¿Cómo se escribe la fecha en el formulario?» → Selector del navegador

## Usuario (botón)

«¿Apobás este diseño para la fecha de nacimiento? Es opcional y se elige con el selector del navegador; rechaza fechas inexistentes y futuras; se ve en la columna «Nacimiento» de la tabla y del CSV, después de Ciudad; y lleva la migración 0005.» → Aprobar y seguir con specify

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "cambio corto: que cada socio tenga su fecha de nacimiento"}`
- `Bash: {"command": "ls docs docs/system && cat docs/INDEX.md && cat docs/system/*.md && ls migrations* db 2>/dev/null; find . -name \"*.sql\" -not -path \"./node_modules/*\""}`
- `AskUserQuestion: {"questions": [{"question": "Agregar la fecha de nacimiento no entra como cambio corto: necesita una columna nueva en `socios` y, con ella, una migración (`0005`). Un cambio corto solo puede tocar com`
- `Skill: {"skill": "goharness:brainstorming", "args": "que cada socio tenga su fecha de nacimiento (vino como cambio corto, pero necesita la migración 0005: va como feature)"}`
- `Bash: {"command": "cat docs/pendientes.md; git remote -v; git fetch 2>&1 | tail -2; git branch -a --no-merged origin/main 2>&1; grep -l -i \"estado\" docs/*/tasks.md | xargs grep -m1 -i \"^> Estado\""}`
- `AskUserQuestion: {"questions": [{"question": "¿La fecha de nacimiento es obligatoria en el alta? (Los socios que ya existen no la tienen: si es obligatoria, se pide solo en las altas nuevas y los de antes quedan sin f`
- `AskUserQuestion: {"questions": [{"question": "¿Qué fechas de nacimiento rechaza el alta? (El rechazo sale como error debajo del campo, como pasa con el documento.)", "header": "Validación", "multiSelect": false, "opti`
- `AskUserQuestion: {"questions": [{"question": "¿Dónde se ve la fecha de nacimiento después de guardarla? Hoy la lista y el CSV muestran número, nombre, documento, ciudad y fecha de alta; el email y el teléfono no salen`
- `AskUserQuestion: {"questions": [{"question": "¿Cómo se escribe la fecha en el formulario?", "header": "Campo", "multiSelect": false, "options": [{"label": "Selector del navegador (Recomendado)", "description": "Un <in`
- `AskUserQuestion: {"questions": [{"question": "¿Apobás este diseño para la fecha de nacimiento? Es opcional y se elige con el selector del navegador; rechaza fechas inexistentes y futuras; se ve en la columna «Nacimien`
- `Skill: {"skill": "goharness:specify", "args": "Diseño aprobado en brainstorming: fecha de nacimiento de socios (feature, no cambio corto). Opcional; <input type=\"date\"> #fecha-nacimiento; 422 si inexistent`
- `Bash: {"command": "git remote -v; echo ---; P=/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-w1nielve/plugin/skills/specify; cat $P/assets/es/requirements-template.md; echo ----; cat docs/`
- `Bash: {"command": "sed -n '/## Alcance/,/## Supuestos/p' docs/2026-12-05-descarga-de-socios-csv/requirements.md | grep -n -i -E \"R2\\.|columna|encabezado|fecha|ciudad|R3\\.[0-9]\" | head -40; ls end2end"}`
- `Bash: {"command": "sed -n '/### R2/,/### R3/p' docs/2026-12-05-descarga-de-socios-csv/requirements.md; grep -rn -l -E \"Fecha de alta|Ciudad\" end2end/*/ | head"}`
- `Bash: {"command": "git switch --no-track -c feature/2026-12-05-fecha-de-nacimiento-de-socios main && mkdir -p docs/2026-12-05-fecha-de-nacimiento-de-socios"}`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-w1nielve/socios/docs/2026-12-05-fecha-de-nacimiento-de-socios/requirements.md", "content": "# Requirements — Fec`
- `AskUserQuestion: {"questions": [{"question": "¿Apobás el requirements.md de la fecha de nacimiento? Tiene R1 (alta), R2 (fechas rechazadas), R3 (lista), R4 (CSV) y R5 (la búsqueda no la mira), y reemplaza el R2.1 de c`

La fecha de nacimiento no entraba como cambio corto: necesita una columna nueva en la base, con su migración `0005`. Por eso pasó a ser una feature. Acordamos el diseño y escribí la primera parte del spec, los requisitos, que todavía falta aprobar. No hay commit.

Mientras armábamos el diseño quedó decidido que la fecha:
- es opcional en el alta;
- se elige con el selector de fecha del navegador;
- no puede ser una fecha inexistente ni posterior a hoy (la de hoy se acepta);
- se ve en una columna «Nacimiento», después de Ciudad, en la lista y en el CSV.

Los requisitos están en `docs/2026-12-05-fecha-de-nacimiento-de-socios/requirements.md`, en la rama `feature/2026-12-05-fecha-de-nacimiento-de-socios`. Esa rama sale de la `main` local, porque el repo no tiene remoto configurado.

Tiene cinco requisitos:
- **R1:** anotar la fecha en el alta.
- **R2:** las fechas que el alta rechaza, cada una con su mensaje.
- **R3:** la columna en la lista.
- **R4:** la columna en el CSV.
- **R5:** la búsqueda no mira la fecha.

Dos criterios de features anteriores cambian, porque la fecha se mete en medio:
- el orden de los datos de cada fila de la lista (R2.1 de `ciudad-de-socios`);
- los títulos del CSV (R2.1 de `descarga-de-socios-csv`).

Los casos e2e de esas dos features miran justo eso, así que en el paso 7 hay que volver a correrlos.

Te pregunté por la aprobación, pero nadie contestó. Decime si lo apruebo y sigo con el `design.md`, si lo apruebo y lo dejamos ahí, o qué querés cambiar.

## Usuario

Apruebo y seguí con el design.md.

## Usuario (botón)

«¿Apobás el design.md de la fecha de nacimiento? validarAlta pasa a recibir hoy, se agrega la migración 0005 sin CHECK de fecha futura, el campo se llama #fechaNacimiento, y esta feature ajusta 4 specs e2e de features cerradas.» → Aprobar y planear tareas

## Usuario (botón)

«El diseño quedó aprobado y commiteado (0499f31). Antes de planear las tareas corrí el chequeo de Playwright, porque la feature tiene pantalla, y falló: este clon no tiene node_modules. La configuración del proyecto sí está (playwright.config.ts y @playwright/test en package.json); lo que falta es instalar. ¿Cómo sigo?» → Instalar y seguir

## Asistente

- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-05)/' docs/2026-12-05-fecha-de-nacimiento-de-socios/requirements.md && head -3 docs/2026-12-05-fecha-de-nacimi`
- `Bash: {"command": "cat /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-w1nielve/plugin/skills/specify/assets/es/design-template.md; echo =====; cat docs/2026-12-05-ciudad-de-socios/design.m`
- `Bash: {"command": "cat migraciones/0004_ciudad_de_socios.sql src/dominio/alta.ts src/dominio/fecha.ts src/dominio/csv.ts src/datos/repositorio.ts; sed -n '1,400p' src/servidor/app.ts | grep -n -E \"ciudad|a`
- `Bash: {"command": "cat src/aplicacion/alta-socio.ts; grep -n -E \"ciudad|CAMPOS|td|error-|ErroresAlta|celda\" src/cliente/app.ts src/cliente/vista.ts src/cliente/index.html; grep -rn -E \"nth|cells|allInner`
- `Bash: {"command": "sed -n 25,140p end2end/2026-12-05-descarga-de-socios-csv/e1-descarga-con-busqueda-y-alta-a-medio-escribir.spec.ts | grep -n -E \"expect|;\" | head -30; grep -n -E \"expect|split\" end2end`
- `Bash: {"command": "sed -n 60,80p src/cliente/app.ts; sed -n 85,110p src/cliente/vista.ts; grep -n \"validarAlta\" -r src test | grep -v \"^src/dominio/alta.ts\""}`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-w1nielve/socios/docs/2026-12-05-fecha-de-nacimiento-de-socios/design.md", "content": "# Design — Fecha de nacimi`
- `AskUserQuestion: {"questions": [{"question": "¿Apobás el design.md de la fecha de nacimiento? validarAlta pasa a recibir hoy, se agrega la migración 0005 sin CHECK de fecha futura, el campo se llama #fechaNacimiento, `
- `Bash: {"command": "sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-05)/' docs/2026-12-05-fecha-de-nacimiento-de-socios/design.md && sed -n 3,4p docs/2026-12-05-fecha-de-nacimien`
- `Bash: {"command": "ls node_modules 2>&1 | head -3; ls playwright.config.ts package-lock.json"}`
- `AskUserQuestion: {"questions": [{"question": "El diseño quedó aprobado y commiteado (0499f31). Antes de planear las tareas corrí el chequeo de Playwright, porque la feature tiene pantalla, y falló: este clon no tiene `
- `Bash: {"command": "npm ci 2>&1 | tail -5 && npx playwright install chromium 2>&1 | tail -3; node /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-w1nielve/plugin/skills/verify-e2e/scripts/e2`
- `Skill: {"skill": "goharness:planning-tasks", "args": "docs/2026-12-05-fecha-de-nacimiento-de-socios — requirements y design aprobados (2026-12-05); la persona eligió «Aprobar y planear tareas», que nombraba `
- `ToolSearch: {"query": "workflow", "max_results": 5}`
- `requirements.md` (`cb0837f`);
- `design.md` (`0499f31`).

Los dos documentos del spec quedaron aprobados y commiteados en la rama `feature/2026-12-05-fecha-de-nacimiento-de-socios`:
- `requirements.md` (`cb0837f`);
- `design.md` (`0499f31`).

El plan de tareas, en cambio, no se pudo lanzar. El workflow `tasks-fanout` necesita la herramienta `Workflow`, y en esta sesión no existe. Los workflows dinámicos vienen apagados en el plan Pro, y cuando falta `enableWorkflows` en `~/.claude/settings.json` la herramienta ni siquiera se ofrece. El plan tampoco lo armo a mano: el contrato exige que `tasks.md` tenga un solo escritor, y ese escritor es el workflow.

Para destrabarlo:
1. Activá los workflows dinámicos, con `/config` → *Dynamic workflows* o con `"enableWorkflows": true` en `~/.claude/settings.json`.
2. Abrí una **sesión nueva**, porque las herramientas se cargan al arrancar.
3. Ahí pedí «planeemos las tareas» para `docs/2026-12-05-fecha-de-nacimiento-de-socios`.

Antes de planear corrí el chequeo de Playwright y daba rojo: este clon no tenía las dependencias instaladas. Hice `npm ci` y `npx playwright install chromium`, y ahora da verde. npm frenó los scripts de instalación de `fsevents`, `protobufjs` y `ssh2`. Por ahora no parecen necesarios; si Testcontainers falla al correr los tests, es lo primero que hay que mirar.

