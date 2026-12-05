# Registro de socios

App chica para el registro de socios de un club: anotar socios y verlos en una lista.

## Idioma

<!-- slot: language -->
Los documentos del ciclo —este archivo, los specs, los planes, los reportes y el backlog— se
escriben en **español**, palabras clave incluidas. La charla
no: cada persona habla en su idioma.

## Stack

<!-- slot: stack -->
- TypeScript sobre Node (ESM, `"type": "module"`), con `@types/node`.
- Tests unitarios: Vitest, con jsdom como DOM de test (la interfaz tiene JavaScript en el cliente).
- Tests end to end: Playwright con Chromium.
- Base de datos: Postgres 16, levantada en Docker por los propios tests (ver «Servicios y
  persistencia»).
- Servidor: `pg` (con `@types/pg`) para hablar con Postgres, y `esbuild` para empaquetar el cliente
  al arrancar. Las eligió `2026-11-30-alta-y-lista-de-socios` en su `design.md`.
- Tests contra la base: `@testcontainers/postgresql`, de la misma feature y el mismo `design.md`.
- `overrides` del manifiesto: `glob` dentro de `archiver-utils`, que llega por Testcontainers, para
  dejar `npm audit` en 0. Lo agregó T5 de `2026-11-30-alta-y-lista-de-socios`, y su `Registro` dice
  por qué.
- Las librerías de una feature nueva se deciden en su `design.md`. La feature que suma una al
  manifiesto la suma también a esta lista, por `harness-init` en modo revisión.

## Comandos de verificación

Son **dos ranuras con propósitos distintos**. Conflacionarlas ensucia el veredicto de cada tarea,
que es el registro durable de qué está hecho.

<!-- slot: correctness -->
**Corrección** — la del paso 5 al cerrar una tarea, y la que corre `dod-checker` en el paso 6.
Contesta «¿el código cumple los criterios de aceptación?». Typecheck y tests; nada más.

```bash
npx tsc --noEmit
npx vitest run
```

<!-- slot: hygiene -->
**Higiene** — la del paso 8, una vez, sobre el estado final del repo. Contesta otra cosa: «¿el repo
entero está sano con todo esto adentro?». Acá sí van lint, formato, build y el e2e.

```bash
npx tsc --noEmit && npx vitest run && npx playwright test
```

**Provisional:** son los de corrección más el e2e. Si el proyecto suma lint, formato o build, entran
acá.

**Migraciones:** `npx vitest run` las aplica todas desde cero sobre una base vacía antes de correr
los tests, y por eso no llevan una pierna aparte. Si una feature cambia eso, en el mismo cambio la
higiene gana la suya: aplicar todas las migraciones desde cero sobre una base vacía.

<!-- slot: auditor -->
**Auditor de dependencias** — lo corre el paso 8 para ver qué vulnerabilidades trajo la feature.
Es informativo, no es parte de la higiene: bloquea solo lo que la feature introdujo.

```bash
npm audit
```

**Por qué separadas, en las dos direcciones.** Con lint, build o e2e adentro del comando de
corrección, una queja de formato o un browser que falta hace fallar la verificación de una tarea por
una razón que no tiene nada que ver con su criterio. Y al revés: si la única corrida es la de
corrección, tarea por tarea, **nadie comprueba nunca el conjunto** — que es como un `hecho` puede
volverse mentira sin que la tarea cambie una línea.

## Servicios y persistencia

<!-- slot: environment -->
**Entorno** — qué necesitan corriendo los tests además del código, quién lo levanta y si se tira
después de cada corrida. De esto depende el comando de corrección, y con él cada veredicto.

- **Servicios:** Postgres 16.
- **Los levanta:** el propio comando de corrección, con Testcontainers sobre Docker. Si
  Testcontainers no está instalado, lo instala la primera feature que testee contra la base.
- **Descartables:** sí, cada corrida arranca de un Postgres vacío y lo tira al terminar.

<!-- rule: self-sufficient-correctness -->
- **El comando de corrección levanta lo que necesita, y lo baja.** Con Docker corriendo y el repo
  clonado, ese comando solo da el veredicto: nada de «primero levantá la base». Un paso que hay que
  acordarse de hacer se saltea, y entonces el veredicto es sobre lo que ya estuviera corriendo.
<!-- rule: known-state-per-test -->
- **Cada test arranca de un estado conocido de la base**: el esquema de la última migración y los
  datos que pone el propio test, nunca lo que dejó el anterior. Cómo —una transacción que se
  deshace, un truncate, una base por archivo— se decide en cada `design.md`.
<!-- rule: migrations-are-immutable -->
- **Una migración commiteada no se edita nunca.** Para entonces puede estar aplicada en otro clon, en
  la CI o en un entorno, y editarla los deja con un esquema que el archivo ya no describe. Un cambio
  al esquema es una migración nueva.
<!-- rule: secrets-out-of-repo -->
- **Los secretos quedan fuera del repo.** `.env` está en `.gitignore`; `.env.example` se versiona,
  con cada variable que lee el código y ningún valor real. Los tests usan valores hechos para ellos,
  nunca una credencial real.

<!--
Este bloque no es parte de todo contrato. `harness-init` lo pega después de «Comandos de
verificación» solo cuando los tests del proyecto necesitan un servicio corriendo —una base de datos,
casi siempre— o el proyecto tiene secretos: al sembrar, o en modo revisión cuando una feature trae el
primero. Una calculadora no lo lleva nunca, y su revisión nunca lo propone.

Una vez pegado, sus marcas se revisan como las de la plantilla: una marca que falta acá y existe en
`persistence-block.md` es una ranura o una regla agregada después, y se propone.
-->

## Forja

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

## Workflow de trabajo

| # | Producto | Lo produce | Se pide diciendo |
|---|----------|------------|------------------|
| 0 | este archivo | skill `harness-init` | «armemos el contrato», «preparemos el proyecto» |
| 1 | diseño acordado (en el chat, sin archivo) | skill `brainstorming` | «quiero agregar X», «cómo construimos Y» |
| 2 | `requirements.md` | skill `specify`, fase 1 | «escribamos el spec» |
| 3 | `design.md` | skill `specify`, fase 2 | «pasemos al diseño» |
| 4 | `tasks.md` | skill `planning-tasks` → workflow `tasks-fanout` | «planeemos las tareas» |
| 5 | código + tests | skill `implement-task` (TDD) | «implementemos T3» |
| 6 | veredicto por tarea (en el chat) | subagente `dod-checker` | «verificá T3» |
| 7 | `e2e-tests-plan.md` + `e2e-test-report.md` — **condicional** | skill `verify-e2e` | «verifiquemos e2e» |
| 8 | corrida de higiene + `docs/system/` y `docs/INDEX.md` al día + commit de cierre | skill `close-feature` | «cerremos la feature» |

**El paso 7 no es de todas las features.** Aplica solo si el `design.md` de la feature declara
superficie navegable — algo que Playwright pueda abrir. Una feature sin interfaz (una CLI, una
librería, un job) termina sus tareas en `hecho` y salta directo al paso 8: no es una excepción, es
el camino para ese tipo de feature.

Todo el papeleo de una feature vive en `docs/AAAA-MM-DD-<feature>/`, salvo los specs de Playwright,
que van en `end2end/` en la raíz porque son código y los tiene que ver `playwright.config.ts`.
Lo que el sistema **es hoy** vive en `docs/system/`, un archivo por área, y `docs/INDEX.md` tiene una
línea por feature cerrada: `close-feature` mantiene los dos al cerrar, y se leen antes que cualquier
carpeta de feature — `docs/` no se recorre entero.

<!-- slot: backlog -->
**Backlog del proyecto:** `docs/pendientes.md`, que se crea la primera vez que hace falta. Es
el lugar de lo que aparece en una feature y le corresponde a otra.

Los pasos 6, 7 y 8 verifican cosas distintas y ninguno reemplaza a otro: `dod-checker` pregunta si
*una tarea* cumple los criterios que dice cubrir; `verify-e2e` pregunta si *la feature entera*
funciona; `close-feature` pregunta si *todos los veredictos siguen siendo ciertos juntos*, sobre el
estado final.

Cada documento tiene **un solo productor**: si una frase te deja dudando entre dos skills, gana esta
tabla. Cada paso espera aprobación humana antes del siguiente, y ningún skill arranca al que le
sigue — solo lo nombra.

## Reglas

<!-- rule: one-feature-at-a-time -->
- Una feature a la vez. No abrir frentes en paralelo.
<!-- rule: tdd -->
- TDD: test que falla → implementar → test que pasa.
<!-- rule: no-needless-deps -->
- No agregar dependencias sin necesidad.
<!-- rule: single-producer -->
- **El plan lo escribe solo el workflow `tasks-fanout`**, nunca a mano ni con otro subagente: qué
  tareas existen, sus ids, su orden, su título y su `Cubre`. El workflow revisa en paralelo con
  agentes de solo lectura y materializa con un único escritor; planificar por afuera reintroduce el
  segundo escritor que eso elimina.
<!-- rule: progress-by-implementer -->
- **El avance lo escribe quien implementa**, y solo en las regiones de la tarea que está haciendo:
  su celda de `Estado` y su bloque de `Registro` — más el encabezado de aprobación de `tasks.md`,
  una vez, cuando la persona confirma el plan. Son regiones distintas con dueños distintos. Lo único
  prohibido es implementar mientras hay una corrida de `tasks-fanout` en vuelo: entre que el scout
  lee y el escritor guarda, tu `hecho` se pierde.
<!-- rule: done-means-verified -->
- **`hecho` significa verificado.** Una tarea pasa a `hecho` solo cuando `dod-checker` devolvió
  `cumple` y su `Registro` deja asentado ese veredicto; cualquier resultado menor la deja en
  `en curso`. Ese es el **DoD** del proyecto. La columna `Estado` es el registro durable de qué está
  terminado de verdad.
<!-- rule: task-is-the-unit -->
- **La unidad del paso 5 es la tarea, no la fase.** Once tareas son once ciclos. La compuerta entre
  tareas se renuncia solo con el vocabulario de `implement-task` (`--modo corrido`), nunca por
  inferencia; que cada tarea se verifique y que un veredicto menor corte la corrida no se renuncian
  en ningún modo. Y la segunda ronda de una misma tarea —cuando un veredicto salió menor que
  `cumple`— también espera el sí, siempre, en cualquier modo: no es «la tarea siguiente», así que
  `--modo corrido` no la alcanza.
<!-- rule: one-commit-per-task -->
- **Un commit por tarea, con su id en el mensaje.**
<!-- rule: verdict-on-a-state -->
- **Un veredicto se toma sobre un estado.** El `cumple` de `dod-checker` vale para el repo tal como
  estaba al tomarlo, y puede volverse falso sin que la tarea cambie una línea. Por eso el paso 8
  corre la higiene sobre el estado final, y un rojo ahí reabre la tarea afectada.
<!-- rule: e2e-does-not-fix-code -->
- **El ciclo e2e no repara código.** `e2e-triager` diagnostica y rutea; si la causa es el código, la
  tarea baja a `en curso` y se arregla con el TDD de siempre.
<!-- rule: change-enters-at-top -->
- **Un cambio entra por el documento más alto que toca.** Lo que a mitad de camino obliga a volver
  atrás —un criterio mal, un design que ya no describe lo que existe, una tarea que falta— no se
  arregla donde apareció: se clasifica y entra por el productor de ese documento (`specify` con una
  enmienda corta, `planning-tasks` para el plan, `harness-init` en modo revisión para este
  archivo), y baja en cascada. Todo `cumple` que se apoyaba en
  lo enmendado deja de valer, y su tarea vuelve a `en curso` con el sí. Lo que le corresponde a otra
  feature va al backlog del proyecto. Las clases y sus caminos están en el router `goharness`.
- **La lógica de negocio va en funciones puras**, separada de la UI y de la base: no lee el DOM ni
  habla con Postgres, recibe datos y devuelve datos.

<!--
Qué NO va en este archivo, y por qué importa:

- **Nombres de archivos, módulos o componentes concretos.** Nada de una sección «Estructura» con un
  árbol de archivos. Eso lo decide `specify` en la fase 2, feature por feature, y es justo donde se
  consideran alternativas. Con la estructura ya escrita acá, el `design.md` ratifica en vez de
  diseñar y la regla de un solo productor se rompe antes de que el ciclo arranque.
  El límite es este: una regla que vale para toda feature es del contrato; un árbol de archivos
  concreto no.
- **Requisitos ni criterios de aceptación.** Son de `requirements.md`.
- **El plan de trabajo.** Es de `tasks.md`, y lo escribe un workflow.

Este archivo es el contrato permanente: stack, comandos, reglas que sobreviven a todas las
features. Si algo cambia feature por feature, no va acá.
-->
