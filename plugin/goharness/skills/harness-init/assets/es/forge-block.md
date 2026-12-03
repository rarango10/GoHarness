## Forja

<!-- slot: forge -->
**Forja** — dónde vive el código y dónde se revisa cada feature antes de entrar a la rama principal.
De esto dependen la rama que crea el paso 2 y el cierre del paso 8.

- **Forja:** <GitHub: preguntá antes de completar>
- **Rama de cada feature:** <`feature/AAAA-MM-DD-<feature>`, el nombre de su carpeta en `docs/`, desde
  una `main` al día: preguntá antes de completar>
- **Jobs del CI que cuentan como higiene:** <sus nombres, o «ninguno» y por qué: preguntá antes de completar>

<!-- rule: merge-without-squash -->
- **Una revisión se une sin squash.** El squash junta toda la rama en un solo commit, y el commit por
  tarea —el registro de qué cambió cada una— desaparece de `main`.

<!--
Este bloque no es parte de todo contrato. `harness-init` lo pega antes de «Workflow de trabajo» solo
cuando el código del proyecto vive en una forja: al sembrar, o en modo revisión cuando pasa a tener
una. Un contrato sin él no tiene forja: las features cierran en el repo, y su revisión nunca lo
propone.

Una vez pegado, sus marcas se revisan como las de la plantilla: una marca que falta acá y existe en
`forge-block.md` es una ranura o una regla agregada después, y se propone.
-->
