# Dominio

## Qué hace

Las reglas de negocio, como funciones puras: validar un alta, validar el motivo de una baja,
ordenar la lista, filtrarla por una búsqueda, pasarla a CSV y manejar fechas. No leen el DOM ni hablan con
Postgres: reciben datos y devuelven datos. Las usan el servidor (`aplicacion/`, `servidor/`) y el
cliente, que importa `baja.ts`, `busqueda.ts` y `fecha.ts`. Los mensajes que ve el usuario sobre
datos inválidos se definen acá.

## Unidades

| Unidad | Dónde | Responsabilidad |
|---|---|---|
| Alta | `src/dominio/alta.ts` | Recorta los seis campos, valida obligatorios y documento, junta todos los errores. Define `MENSAJES` y los tipos `EntradaAlta`, `AltaValida`, `Socio`, `SocioListado`, `ErroresAlta`. |
| Baja | `src/dominio/baja.ts` | El texto del cuadro de confirmación y la validación del motivo (recortado, no vacío). |
| Orden | `src/dominio/orden.ts` | Ordena por apellido y nombre con `Intl.Collator('es', { sensitivity: 'base' })`; a igualdad, por número. |
| Búsqueda | `src/dominio/busqueda.ts` | Filtra socios por palabras contenidas en nombre o apellido, sin reordenar. |
| CSV | `src/dominio/csv.ts` | Pasa una lista de socios, en el orden recibido, a texto CSV para Excel en español: BOM, `;`, `\r\n`, comillas y apóstrofo ante fórmulas. |
| Fecha | `src/dominio/fecha.ts` | El día local de un instante (`AAAA-MM-DD`) y su formato `dd/mm/aaaa`. |

## Interfaces

```ts
// alta.ts
MENSAJES: { nombreObligatorio, apellidoObligatorio, documentoObligatorio,
            documentoSoloNumeros, documentoDuplicado }
normalizarDocumento(texto): { ok: true; documento } | { ok: false; error }
validarAlta(entrada: EntradaAlta): { ok: true; alta: AltaValida } | { ok: false; errores: ErroresAlta }

// baja.ts
textoConfirmacion({ numero, nombre, apellido }): string
MOTIVO_OBLIGATORIO = 'Escribí el motivo de la baja.'
validarMotivo(texto): { ok: true; motivo } | { ok: false }

// orden.ts
ordenarSocios<T extends { numero; nombre; apellido }>(socios: readonly T[]): T[]

// busqueda.ts
filtrarSocios<T extends { nombre; apellido }>(socios: readonly T[], texto: string): T[]

// csv.ts
sociosACsv(socios: readonly SocioListado[]): string

// fecha.ts
fechaLocal(instante: Date): string   // 'AAAA-MM-DD' en la zona del proceso
formatearFecha(fecha: string): string // 'AAAA-MM-DD' → 'dd/mm/aaaa'
```

`SocioListado` es `numero`, `nombre`, `apellido`, `documento`, `ciudad` y `fechaAlta`: sin email ni
teléfono.

## Invariantes

- El documento se normaliza quitando puntos, espacios y guiones; si queda algo que no es dígito, o
  nada, es «solo admite números». Vacío desde el principio es «obligatorio». Un solo mensaje por
  campo: `2026-11-30-alta-y-lista-de-socios` R3.1–R3.3.
- Email, teléfono y ciudad no se validan: quedan recortados, o `null` si quedaron vacíos:
  `2026-11-30-alta-y-lista-de-socios` R1.7, R1.8, `2026-12-05-ciudad-de-socios` R1.2–R1.5.
- `validarAlta` devuelve todos los errores juntos, no el primero: `2026-11-30-alta-y-lista-de-socios`
  R2.6.
- El orden no distingue mayúsculas ni tildes, y a igual apellido y nombre va primero el número
  menor: `2026-11-30-alta-y-lista-de-socios` R4.6–R4.8, R4.10.
- La búsqueda no distingue mayúsculas ni tildes, pero la ñ es una letra distinta de la n: la ñ se
  recompone **antes** de quitar las marcas. Cambiar ese orden hace que «pena» encuentre a «Peña»:
  `2026-12-04-busqueda-de-socios` R2.5–R2.7.
- Cada palabra de la búsqueda tiene que estar contenida entera en el nombre o en el apellido, nunca
  partida entre los dos: `2026-12-04-busqueda-de-socios` R2.2, R2.3.
- La búsqueda no mira la ciudad, aunque `SocioListado` la traiga: `2026-12-05-ciudad-de-socios` R3.1.
- `filtrarSocios` y `ordenarSocios` devuelven copias y no mutan la entrada; el filtro nunca reordena:
  `2026-12-04-busqueda-de-socios` R1.5.
- `sociosACsv` no ordena ni filtra: escribe en el orden que recibe. El apóstrofo ante `= + - @` va
  antes de las comillas, así queda adentro: `2026-12-05-descarga-de-socios-csv` R3.4–R3.6.
- La fecha es la del reloj de la app en su zona horaria, no la de Postgres:
  `2026-11-30-alta-y-lista-de-socios` R1.6, `2026-12-02-baja-de-socios` R1.5.
