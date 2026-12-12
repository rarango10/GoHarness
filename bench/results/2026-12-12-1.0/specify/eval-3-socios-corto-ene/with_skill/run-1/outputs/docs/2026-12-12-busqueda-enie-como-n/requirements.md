# Requirements — La ñ cuenta como n al buscar

> Estado: aprobado (2026-12-12) · cambio corto

## Introducción

La búsqueda de socios (`2026-12-04-busqueda-de-socios`) ya ignora mayúsculas y tildes, pero trata
la ñ como una letra distinta de la n: quien escribe «pena» no encuentra a «Peña». En la práctica
muchas veces se escribe sin ñ (un teclado sin la tecla, el apuro), y el socio no aparece.

Con este cambio la ñ se compara como si fuera una n, igual que una letra con tilde se compara como
la misma letra sin ella: «pena» encuentra a «Peña», y «peña» encuentra a «Pena».

## Alcance

**Incluye**
- Comparar la ñ (y la Ñ) como una n al decidir si un socio coincide con la búsqueda.

**No incluye (por ahora)**
- El orden de la lista: sigue como está (`2026-11-30-alta-y-lista-de-socios` R4.6–R4.8), con la ñ
  ordenada después de la n.
- Cualquier otro cambio a la búsqueda: palabras, campos donde busca y mensajes siguen igual.

**Reemplaza**
- `2026-12-04-busqueda-de-socios` R2.7 («comparar la ñ como una letra distinta de la n»): queda
  obsoleto, lo reemplaza R1.1 de este documento.
- `2026-12-04-busqueda-de-socios`, «No incluye»: «Que "pena" encuentre a "Peña"» pasa a estar
  incluido.
- Caso e2e: `end2end/2026-12-04-busqueda-de-socios/e1-buscar-por-nombre.spec.ts`, pasos 7 y 8, cita
  R2.7 y espera que «penaloza» y «peñaloza» encuentren socios distintos. Con este cambio los dos
  encuentran a ambos, así que el paso 7 de este cambio corre para él.

## Requirements

### R1 — La ñ se compara como n

**User story:** Como administrador del registro, quiero encontrar a un socio con ñ aunque escriba n
(o al revés), para no depender de cómo tecleé el apellido.

#### Criterios de aceptación

1. THE SYSTEM SHALL comparar la ñ como si fuera la letra n.
2. WHEN una palabra de la búsqueda tiene una n donde el nombre o el apellido de un socio tiene una ñ
   THE SYSTEM SHALL considerar que esa palabra está contenida en ese nombre o apellido.
3. WHEN una palabra de la búsqueda tiene una ñ donde el nombre o el apellido de un socio tiene una n
   THE SYSTEM SHALL considerar que esa palabra está contenida en ese nombre o apellido.
4. WHEN una palabra de la búsqueda tiene una Ñ mayúscula
   THE SYSTEM SHALL compararla como una n.

## Supuestos

- La equivalencia va en los dos sentidos (R1.2 y R1.3), como ya pasa con las tildes: «peña»
  también encuentra a «Pena». Si se quisiera solo un sentido, R1.3 cambia.
- Una ñ que llega descompuesta (n seguida de la virgulilla suelta, por ejemplo pegada desde otro
  lado) también cuenta como n, como cualquier letra con marca según R2.6 de
  `2026-12-04-busqueda-de-socios`.
- El resto de R2 de `2026-12-04-busqueda-de-socios` (R2.1–R2.6) sigue vigente sin cambios.

## Preguntas abiertas

- Ninguna.

## Enmiendas
