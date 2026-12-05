# <Nombre del área>

<Qué es esta parte del sistema **hoy**, no cómo llegó hasta acá: eso está en las carpetas de feature
que nombra `docs/INDEX.md`. Un archivo por área, con el nombre que le da el propio código del
proyecto (`servidor`, `pantalla`…), no una lista fija; la de la base se llama siempre `data.md`. Como mucho 150 líneas: si un cierre
lo deja más largo, `close-feature` propone partirlo en dos, con el sí — nunca recortarlo para que
entre.>

<Quién lo escribe: `harness-init` la primera vez, en un proyecto que ya tenía features; después solo
`close-feature`, aplicando los «Cambios a la arquitectura actual» de cada diseño y contrastándolos
con el código. Quién lo lee: `brainstorming` y `specify` (fase 2), antes que cualquier otra cosa de
`docs/`.>

<Lo que no va acá: el Stack, los comandos y las reglas, que viven en `CLAUDE.md`. Una frase que
repite el contrato envejece dos veces.>

## Qué hace

<Un párrafo: de qué se encarga, y dónde termina.>

## Unidades

| Unidad | Dónde | Responsabilidad |
|---|---|---|
| <nombre> | <ruta en el repo> | <qué hace, en una línea> |

## Interfaces

<Lo que cruza el borde de esta área: las rutas, firmas o eventos que usan otras áreas. Lo interno no
va acá.>

## Invariantes

- <lo que siempre es cierto acá y se podría romper sin darse cuenta, con el criterio del que sale:
  `AAAA-MM-DD-feature` R2.1>

## Evolución

<Solo en `data.md`; borrala en cualquier otra área. Dónde vive el esquema —la carpeta de migraciones,
o el archivo de esquema— y una línea por cambio, la más vieja primero. El esquema no se copia acá: se
lee en su fuente.>

- <`0001_crear_socios.sql` · `AAAA-MM-DD-feature` · qué cambió, en una línea>
