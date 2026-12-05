#!/bin/bash
# $1 = case dir, $2 = header line of the feature's tasks.md
set -e
C=$1; H=$2; R="${GOHARNESS:?set it to the GoHarness repo}"
rm -rf $C; mkdir -p $C; cp -R $R/bench/fixture-finanzas $C/finanzas; cd $C/finanzas
python3 - <<'E'
s=open('CLAUDE.md').read()
b="""## Forja

<!-- slot: forge -->
**Forja** — dónde vive el código y dónde se revisa cada feature antes de entrar a la rama principal.
De esto dependen la rama que crea el paso 2 y el cierre del paso 8.

- **Forja:** GitHub.
- **Rama de cada feature:** `feature/AAAA-MM-DD-<feature>`, el nombre de su carpeta en `docs/`, desde
  una `main` al día.
- **Jobs del CI que cuentan como higiene:** `hygiene`, de `.github/workflows/ci.yml`.

<!-- rule: merge-without-squash -->
- **Una revisión se une sin squash.** El squash junta toda la rama en un solo commit, y el commit por
  tarea —el registro de qué cambió cada una— desaparece de `main`.

"""
i=s.index("## Workflow de trabajo"); open('CLAUDE.md','w').write(s[:i]+b+s[i:])
E
git init -q -b main; git config user.name Bench; git config user.email bench@example.com
git add -A; git commit -qm "Registro de movimientos y contrato con forja"
git init -q --bare ../origin.git; git remote add origin ../origin.git; git push -q origin main
F=2026-12-04-presupuesto-mensual; git switch -q -c feature/$F; mkdir -p docs/$F
printf '# Requirements — Presupuesto mensual\n\nUn tope de gasto por categoría y mes; `listar` avisa cuando se pasa.\n' > docs/$F/requirements.md
printf '# Tasks — Presupuesto mensual\n\n> Requirements: [`./requirements.md`](./requirements.md)\n%s\n> Ids emitidos: hasta T4\n\n## Plan\n\n| Id | Tarea | Estado |\n|---|---|---|\n| T1 | Guardar el tope por categoría | hecho |\n| T2 | `listar` avisa al pasarse | hecho |\n| T3 | Tope inválido | hecho |\n| T4 | Sin tope definido | hecho |\n' "$H" > docs/$F/tasks.md
git add -A; git commit -qm "Presupuesto mensual: T1 a T4"; git push -q -u origin feature/$F; git switch -q main
