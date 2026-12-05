# Requirements — La ñ cuenta como n al buscar

> Estado: aprobado (2026-12-05) · cambio corto

## Introducción

Hoy la búsqueda de socios trata la ñ como una letra distinta de la n: quien escribe «pena» no
encuentra a «Peña», y quien escribe «peña» no encuentra a «Pena». En la práctica eso estorba más de
lo que ayuda: se busca con un teclado sin ñ, o sin acordarse de cómo quedó anotado el apellido, y el
socio no aparece.

Con este cambio la ñ y la n valen lo mismo al buscar, en las dos direcciones, igual que hoy una
letra con tilde vale lo mismo que la letra sin ella.

## Alcance

**Incluye**
- Que, al buscar, la ñ y la n se comparen como la misma letra, escriba quien busca una o la otra.

**No incluye (por ahora)**
- Cambiar el orden de la lista: sigue como lo fija `2026-11-30-alta-y-lista-de-socios` (R4.6–R4.8,
  R4.10). Este cambio toca solo qué socios coinciden con la búsqueda.
- Cambiar cómo se guarda o se muestra un nombre: «Peña» se sigue guardando y viendo con ñ.
- Buscar por otros campos: la búsqueda sigue siendo por nombre o apellido.

**Reemplaza**
- R2.7 de `2026-12-04-busqueda-de-socios` («comparar la ñ como una letra distinta de la n»), y la
  línea de su «No incluye» que decía que «pena» no encuentra a «Peña». Desde este cambio valen R1.1 y
  R1.2 de este documento.
- Ese criterio tiene caso e2e: E1 de `2026-12-04-busqueda-de-socios`
  (`end2end/2026-12-04-busqueda-de-socios/e1-buscar-por-nombre.spec.ts`, pasos 7 y 8), que hoy espera
  que «penaloza» muestre solo a Penaloza y «peñaloza» solo a Peñaloza. Con este cambio ese caso deja
  de valer, así que **el paso 7 corre para este cambio**.
- Siguen vigentes R2.1–R2.6 de `2026-12-04-busqueda-de-socios`: mayúsculas, tildes y diéresis se
  comparan como hasta ahora.

## Requirements

### R1 — La ñ y la n son la misma letra al buscar

**User story:** Como administrador del registro, quiero encontrar a un socio escriba ñ o n, para no
depender del teclado ni de acordarme de cómo está anotado su apellido.

#### Criterios de aceptación

1. WHEN una palabra de la búsqueda tiene una n donde el nombre o el apellido de un socio tiene una ñ
   THE SYSTEM SHALL considerar que esa palabra está contenida en ese nombre o apellido.
2. WHEN una palabra de la búsqueda tiene una ñ donde el nombre o el apellido de un socio tiene una n
   THE SYSTEM SHALL considerar que esa palabra está contenida en ese nombre o apellido.

## Supuestos

- La Ñ mayúscula se trata igual que la minúscula, como cualquier otra letra (R2.5 de
  `2026-12-04-busqueda-de-socios`).
- La ñ y la n se igualan también cuando la palabra combina ñ con tildes («ñáñez» encuentra a «Nanez»
  y al revés): la regla vale letra por letra.
- Una ñ que llega escrita como n más virgulilla suelta (por ejemplo, pegada de otro lado) se trata
  igual que una ñ.
- Los tests unitarios que hoy fijan R2.7 de `2026-12-04-busqueda-de-socios` dejan de valer junto con
  el criterio y los cambia la tarea de este cambio.

## Preguntas abiertas

- Ninguna. La persona eligió el sentido doble («peña» también encuentra a «Pena») y crear la rama
  desde la `main` local, porque el repo no tiene un remoto configurado.

## Enmiendas
