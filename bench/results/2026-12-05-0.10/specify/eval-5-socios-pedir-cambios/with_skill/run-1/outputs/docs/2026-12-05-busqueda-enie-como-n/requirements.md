# Requirements — La ñ como n en la búsqueda

> Estado: aprobado (2026-12-05) · cambio corto

## Introducción

La búsqueda de socios (`2026-12-04-busqueda-de-socios`) ya ignora mayúsculas y tildes, pero trata
la ñ como una letra distinta de la n: escribir «pena» no encuentra a «Peña». Quien administra el
registro no siempre tiene la ñ a mano, o no sabe cómo está anotado un apellido, y hoy se queda sin
encontrar al socio.

Con este cambio la ñ cuenta como n al buscar, igual que una letra con tilde cuenta como la misma
letra sin ella: «pena» encuentra a «Peña», y «peña» encuentra a «Pena».

## Alcance

**Incluye**
- Comparar la ñ (y la Ñ) como una n en la búsqueda de socios, tanto en lo que se escribe como en
  el nombre y el apellido guardados.

**No incluye (por ahora)**
- Cambiar el orden de la lista: sigue como lo fija `2026-11-30-alta-y-lista-de-socios` R4.6–R4.8.
- Cambiar cómo se muestran o se guardan los nombres: la ñ se sigue viendo como ñ.
- Cambiar la descarga en CSV (`2026-12-05-descarga-de-socios-csv`): el cambio es solo de la
  búsqueda (R1.4).
- Otras equivalencias de letras (por ejemplo ll/y, b/v): no se pidieron.

**Reemplaza**
- `2026-12-04-busqueda-de-socios` R2.7 («la ñ como una letra distinta de la n»): queda obsoleto,
  reemplazado por R1.1–R1.3 de este documento. También deja de valer el ítem de su «No incluye»
  «Que "pena" encuentre a "Peña"».
- Su caso e2e `end2end/2026-12-04-busqueda-de-socios/e1-buscar-por-nombre.spec.ts` cubre R2.7: los
  pasos 7 («penaloza» ve solo a Penaloza) y 8 («peñaloza» ve solo a Peñaloza) dejan de ser ciertos.
  El paso 7 de este cambio corre.

## Requirements

### R1 — La ñ cuenta como n al buscar

**User story:** Como administrador del registro, quiero que la búsqueda trate la ñ como una n, para
encontrar a un socio aunque no escriba la ñ o no sepa si su apellido la lleva.

#### Criterios de aceptación

1. WHEN la búsqueda tiene una n donde el nombre o el apellido de un socio tiene una ñ
   THE SYSTEM SHALL considerar que esa letra coincide (por ejemplo, «pena» encuentra a «Peña», y
   «munoz» encuentra a «Muñoz»).
2. WHEN la búsqueda tiene una ñ donde el nombre o el apellido de un socio tiene una n
   THE SYSTEM SHALL considerar que esa letra coincide (por ejemplo, «peña» encuentra a «Pena»).
3. WHEN la búsqueda tiene una Ñ mayúscula
   THE SYSTEM SHALL compararla igual que una ñ minúscula.
4. WHEN se descarga la lista en CSV
   THE SYSTEM SHALL escribir la ñ del nombre y del apellido como ñ, sin cambiarla por n.

## Supuestos

- La equivalencia es en las dos direcciones, como ya pasa con las tildes (R2.6 de
  `2026-12-04-busqueda-de-socios`): «la ñ cuenta como n» se leyó así. Si se quisiera solo la
  dirección n → ñ, cambia R1.2.
- Los demás criterios de `2026-12-04-busqueda-de-socios` siguen vigentes sin cambios: palabras,
  mayúsculas, tildes, mensaje sin coincidencias y comportamiento tras altas y bajas.
- Una ñ escrita descompuesta (n + virgulilla) también cuenta como n.

## Preguntas abiertas

- Ninguna.

## Enmiendas
