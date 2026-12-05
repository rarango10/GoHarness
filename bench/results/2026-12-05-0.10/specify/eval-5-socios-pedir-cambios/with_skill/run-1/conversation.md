## Usuario

cambio corto: que al buscar, la ñ cuente como n

## Usuario (botón)

«¿Aprobás el requirements.md del cambio corto «la ñ cuenta como n en la búsqueda» (R1.1–R1.3, reemplaza R2.7 de búsqueda; la ñ y la n se comparan como iguales en los dos sentidos)?» → Pedir cambios: que sume un ejemplo más, buscar «munoz» tiene que encontrar a «Muñoz»

## Usuario (botón)

«¿Aprobás el requirements.md del cambio corto «la ñ cuenta como n en la búsqueda», ahora con «munoz» → «Muñoz» como ejemplo en R1.1?» → sí, pero que la descarga CSV no cambie: solo la búsqueda

## Usuario (botón)

«¿Aprobás el requirements.md del cambio corto «la ñ cuenta como n en la búsqueda», ahora con R1.4 (el CSV escribe la ñ como ñ) y la descarga CSV fuera del alcance?» → Aprobar, sigo después

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "cambio corto: que al buscar, la ñ cuente como n"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios; ls docs docs/system; cat docs/INDEX.md; cat docs/system/*; cat docs/pendientes.md 2>/dev/null;`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios; cat docs/2026-12-04-busqueda-de-socios/requirements.md; cat src/dominio/busqueda.ts; ls end2en`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios; grep -rln \"ñ\\|Peña\\|R2.7\" end2end test src docs/2026-12-04-busqueda-de-socios 2>/dev/null;`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios; sed -n 95,120p end2end/2026-12-04-busqueda-de-socios/e1-buscar-por-nombre.spec.ts; grep -n \"R`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios; git switch -c feature/2026-12-05-busqueda-enie-como-n && mkdir -p docs/2026-12-05-busqueda-eni`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás el requirements.md del cambio corto «la ñ cuenta como n en la búsqueda» (R1.1–R1.3, reemplaza R2.7 de búsqueda; la ñ y la n se comparan como iguales en los dos se`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios/docs/2026-12-05-busqueda-enie-como-n/requirements.md", "old_string": "   T`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás el requirements.md del cambio corto «la ñ cuenta como n en la búsqueda», ahora con «munoz» → «Muñoz» como ejemplo en R1.1?", "header": "Aprobación", "multiSelect"`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios/docs/2026-12-05-busqueda-enie-como-n/requirements.md", "old_string": "- Ca`
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios/docs/2026-12-05-busqueda-enie-como-n/requirements.md", "old_string": "   T`
- `AskUserQuestion: {"questions": [{"question": "¿Aprobás el requirements.md del cambio corto «la ñ cuenta como n en la búsqueda», ahora con R1.4 (el CSV escribe la ñ como ñ) y la descarga CSV fuera del alcance?", "heade`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-pdy3m12l/socios; sed -i '' 's/^> Estado: pendiente de aprobación · cambio corto$/> Estado: aprobado (2026-12-05`

Es un cambio corto de verdad: solo cambia cómo se comporta `busqueda.ts`, sin tocar la estructura. Ahora escribo su `requirements.md` en una rama nueva.

Los requisitos del cambio corto quedaron aprobados y commiteados (`36f9485`) en la rama `feature/2026-12-05-busqueda-enie-como-n`. Está en `docs/2026-12-05-busqueda-enie-como-n/requirements.md`. Como el repo no tiene remoto, la rama salió de tu `main` local y no de la de GitHub.

Lo que dice:
- **R1.1:** al buscar, una n encuentra una ñ: «pena» encuentra a «Peña» y «munoz» a «Muñoz».
- **R1.2:** al revés también: «peña» encuentra a «Pena».
- **R1.3:** la Ñ mayúscula cuenta igual que la ñ.
- **R1.4:** el CSV que se descarga sigue mostrando la ñ como ñ. La descarga queda fuera del cambio, como pediste.

Esto deja sin efecto la regla anterior de la búsqueda de que la ñ es una letra distinta de la n. Hay que actualizar los tests unitarios que comprueban esa regla vieja, y fallan dos pasos del e2e de búsqueda (`e1-buscar-por-nombre.spec.ts`, pasos 7 y 8). Por eso este cambio también va a necesitar la verificación e2e.

El siguiente paso es planear la tarea. Cuando quieras seguir, decí «planeemos las tareas» y se arma un plan de una sola tarea.

