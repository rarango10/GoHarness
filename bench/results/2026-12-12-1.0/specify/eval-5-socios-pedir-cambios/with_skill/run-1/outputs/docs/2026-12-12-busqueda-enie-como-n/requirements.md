# Requirements — La ñ cuenta como n al buscar

> Estado: aprobado (2026-12-12) · cambio corto

## Introducción

Hoy la búsqueda de socios trata la ñ como una letra distinta de la n: quien escribe «pena» no
encuentra a «Peña». En la práctica, quien administra el registro escribe muchas veces sin ñ —por
apuro o por el teclado— y se queda sin el socio que busca.

Con este cambio, al buscar, la ñ se compara como si fuera una n, igual que ya pasa con las tildes y
la diéresis: «pena» encuentra a «Peña» y «Pena», «munoz» encuentra a «Muñoz», y «peña» encuentra
a «Peña» y a «Pena» también.

## Alcance

**Incluye**
- Que la ñ y la n sean la misma letra al comparar la búsqueda con el nombre y el apellido, en las
  dos direcciones.

**No incluye (por ahora)**
- Cambiar el orden de la lista: sigue como está (R4.6–R4.8 de `2026-11-30-alta-y-lista-de-socios`).
- Cambiar qué campos mira la búsqueda: siguen siendo nombre y apellido.
- Cambiar la descarga en CSV: el cambio es solo de la búsqueda. El archivo sigue escribiendo la ñ tal
  como está guardada y sigue trayendo a todos los activos, haya o no búsqueda.

**Convive con criterios de otras features**
- Todos los de `2026-12-05-descarga-de-socios-csv` siguen vigentes sin cambios, en particular R1.6
  (la descarga trae todos los activos aunque haya una búsqueda) y la ñ bien escrita en el archivo.

**Reemplaza**
- `2026-12-04-busqueda-de-socios` R2.7 («comparar la ñ como una letra distinta de la n»), y la
  exclusión de su `## Alcance` «Que "pena" encuentre a "Peña"». Lo fija el caso e2e
  `end2end/2026-12-04-busqueda-de-socios/e1-buscar-por-nombre.spec.ts`, pasos 7 y 8: «penaloza»
  muestra solo a Penaloza y «peñaloza» solo a Peñaloza. Ese caso deja de valer, así que el paso 7
  corre para este cambio.

## Requirements

### R1 — La ñ se compara como n

**User story:** Como administrador del registro, quiero encontrar a un socio con ñ aunque escriba
su apellido con n, para no depender de cómo tecleo.

#### Criterios de aceptación

1. WHEN una palabra de la búsqueda tiene una n donde el nombre o el apellido de un socio tiene una ñ
   THE SYSTEM SHALL considerar que esa palabra está contenida, si el resto de las letras coincide.
2. WHEN una palabra de la búsqueda tiene una ñ donde el nombre o el apellido de un socio tiene una n
   THE SYSTEM SHALL considerar que esa palabra está contenida, si el resto de las letras coincide.
3. THE SYSTEM SHALL comparar la Ñ mayúscula como la n, igual que la ñ minúscula.

## Supuestos

- «Cuenta como n» vale en las dos direcciones (R1.1 y R1.2): «peña» también encuentra a «Pena». Es
  lo mismo que ya pasa con las tildes, donde «José» encuentra a «Jose».
- Una ñ escrita como n seguida de la virgulilla suelta (pegada desde otro lado) se trata igual que
  una ñ.
- El resto de las reglas de `2026-12-04-busqueda-de-socios` R2 siguen vigentes sin cambios:
  palabras, contenidas enteras en nombre o apellido, mayúsculas y tildes.

## Preguntas abiertas

- Ninguna.

## Enmiendas
