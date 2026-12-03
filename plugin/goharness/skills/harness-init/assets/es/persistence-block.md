## Servicios y persistencia

<!-- slot: environment -->
**Entorno** — qué necesitan corriendo los tests además del código, quién lo levanta y si se tira
después de cada corrida. De esto depende el comando de corrección, y con él cada veredicto.

- **Servicios:** <los que necesitan los tests (Postgres 16, Redis…), o «ninguno» si este bloque está
  solo por los secretos: preguntá antes de completar>
- **Los levanta:** <el propio comando de corrección —Testcontainers, o el setup global del runner de
  tests—, y sobre qué (Docker, Podman): preguntá antes de completar>
- **Descartables:** <sí, cada corrida arranca de un servicio vacío | no, y por qué:
  preguntá antes de completar>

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
