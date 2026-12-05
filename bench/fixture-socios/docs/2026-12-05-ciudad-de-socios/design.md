# Design — Ciudad de socios

> Requirements: [`./requirements.md`](./requirements.md)
> Estado: aprobado (2026-12-05)

## Resumen de la solución

La ciudad es un sexto campo del alta con el molde del email y el teléfono: se recorta, queda en
`null` si está vacía y no se valida. A diferencia de esos dos, sí sale en la lista. Una migración
nueva, `0004_ciudad_de_socios.sql`, agrega la columna `ciudad`, que queda en `NULL` para los socios
que ya existen. El dominio suma `ciudad` a la entrada, al alta válida y a `SocioListado`; el
repositorio la inserta y la lista; el servidor la lee del cuerpo del `POST` y la deja salir en
`aListado`; el cliente suma el campo después de Teléfono y una celda entre el documento y la fecha.
La búsqueda no cambia. No hay dependencias nuevas.

## Superficie

- **Navegable.** La misma pantalla de las features anteriores: `npm start` la sirve en
  `http://localhost:3000` y, para el paso 7, Playwright arranca `node end2end/servidor-e2e.ts` en
  `http://localhost:4173`, con un Postgres descartable.

## Referencia visual

- **Ninguna.** Sigue el estilo mínimo actual. Antes de cerrar igual se mira la app.

## Arquitectura

| Unidad | Responsabilidad | Depende de | Cubre |
|--------|-----------------|------------|-------|
| `migraciones/0004_ciudad_de_socios.sql` (nueva) | Agrega `socios.ciudad`, `NULL` o no vacía | `0003` | R1.5, R2.4 |
| `src/dominio/alta.ts` | `Campo`, `AltaValida`, `Socio` y `SocioListado` suman `ciudad`; `validarAlta` la recorta o la deja en `null` | nada | R1.2, R1.3, R1.4, R1.5 |
| `src/datos/repositorio.ts` | `insertar` guarda y devuelve `ciudad`; `listar` la trae | `pg`, `alta.ts` | R1.5, R1.6, R2.4 |
| `src/servidor/app.ts` | El `POST` lee `ciudad` del cuerpo; `aListado` la incluye | `alta.ts` | R1.2, R2.2 |
| `src/cliente/index.html` | Campo `#ciudad` después de `#telefono`; columna «Ciudad» entre Documento y Fecha de alta | nada | R1.1, R2.1 |
| `src/cliente/app.ts` | `CAMPOS` suma `ciudad`, así lo lee y lo vacía como a los demás | `vista.ts` | R1.1 |
| `src/cliente/vista.ts` | La fila pinta la ciudad tal cual, o vacía si es `null` | nada | R2.1, R2.2, R2.3 |
| `src/dominio/busqueda.ts` | **Sin cambios**: sigue mirando solo `nombre` y `apellido` | nada | R3.1 |

## Flujo de datos

**Alta:**
1. El cliente manda los seis campos tal cual (`leerFormulario`, con `ciudad` en `CAMPOS`).
2. El servidor lee `ciudad` con el mismo `texto()` que el resto: ausente o no texto es `''`.
3. `validarAlta` la pasa por `recortadoONull`, como al email y al teléfono (R1.3, R1.4, R1.5). No
   agrega errores: un alta con la ciudad vacía es válida (R1.4).
4. El repositorio la inserta; la base guarda `NULL` o el texto recortado (R1.2, R1.5).
5. Tras el `201`, el formulario se vacía entero —ciudad incluida— y la lista se recarga, como hoy.

**Lista:**
1. `listar` trae `ciudad` de la base: `NULL` para los anotados sin ciudad o antes de `0004` (R2.4).
2. `aListado` la deja pasar; el JSON la lleva como texto o `null`.
3. `vista.ts` pinta la celda con `socio.ciudad ?? ''` (R2.2, R2.3), entre el documento y la fecha
   (R2.1). La columna de acciones sigue al final.

**Búsqueda:** `filtrarSocios` recibe los socios con `ciudad` y la ignora, porque solo lee `nombre` y
`apellido` (R3.1).

## Interfaces

```ts
// src/dominio/alta.ts
export type Campo = 'nombre' | 'apellido' | 'documento' | 'email' | 'telefono' | 'ciudad'
export type AltaValida = { /* lo de hoy */ ciudad: string | null }
export type SocioListado =
  Pick<Socio, 'numero' | 'nombre' | 'apellido' | 'documento' | 'ciudad' | 'fechaAlta'>
```

`validarAlta`, `Repositorio`, `crearManejador`, `pintarLista` y `filtrarSocios` conservan su firma:
cambian los tipos que transportan, no los contratos.

**API:** `POST /api/socios` acepta `ciudad` en el JSON. `GET /api/socios` y el `{ socio }` del `201`
la devuelven como `string | null`. Email, teléfono, fecha y motivo de baja siguen sin salir.

**HTML:**
- Después del `<label>` de Teléfono:
  `<label>Ciudad <input id="ciudad" name="ciudad" autocomplete="address-level2" /></label>`.
  Sin `<p id="error-ciudad">`: el campo no tiene errores.
- Encabezado de la tabla: `Número · Socio · Documento · Ciudad · Fecha de alta · Acciones`.

## Modelos de datos

```sql
-- migraciones/0004_ciudad_de_socios.sql
ALTER TABLE socios ADD COLUMN ciudad text CHECK (ciudad <> '');
```

- `ciudad` es `NULL` (sin ciudad) o un texto no vacío, ya recortado. El `CHECK` repite la regla del
  dominio como red de seguridad, igual que con `motivo_baja`.
- Sin `DEFAULT` ni relleno: los socios existentes quedan en `NULL` (R2.4).
- `FilaSocio` del repositorio suma `ciudad: string | null`.

**Invariantes**
- La ciudad se guarda tal como quedó tras recortar: sin cambiar mayúsculas ni tildes (R2.2).
- `NULL` y texto vacío no conviven: vacío siempre es `NULL` (R1.5).

## Manejo de errores

| Situación | Comportamiento | Cubre |
|-----------|----------------|-------|
| Ciudad vacía o solo espacios | Alta válida; se guarda `NULL` | R1.4, R1.5 |
| `ciudad` ausente o no texto en el JSON | Igual que vacía | R1.4 |
| Alta con otros errores (`422`) o fallida | Como hoy: el formulario conserva todo lo escrito, ciudad incluida | (R2.5, R6.2 de alta) |
| Socio sin ciudad en la lista | Celda vacía | R2.3 |

No hay mensajes de error nuevos.

## Estrategia de testing

**DOM de pruebas: jsdom**, ya activo. **Ningún criterio queda como «solo e2e».**

**Contra Postgres real** (el de Testcontainers, una base por archivo copiada de `plantilla`): R1.5,
R1.6 y R2.4, porque los hace cumplir la base. R2.4 usa el patrón de `migrar.test`:
`carpetaConPrimeras(3)`, un socio cargado, y después `0004`.

Orden sugerido (TDD):

| Test | Qué verifica | Cubre |
|------|--------------|-------|
| `alta.test` — ciudad completa | `'  Rosario  '` queda `'Rosario'`; `'sAn MiGuEl'` queda igual | R1.2, R1.3 |
| `alta.test` — ciudad vacía | `''` y `'   '` dan un alta válida con `ciudad: null` | R1.4, R1.5 |
| `migrar.test` — `0004` sobre una base con socios | El socio previo queda con `ciudad` `NULL` y sigue listándose | R2.4 |
| `migrar.test` — `CHECK` | Insertar `ciudad = ''` directo en la base falla | R1.5 |
| `repositorio.test` — insertar y listar | Con `'Córdoba'` y con `null`: `insertar` y `listar` las devuelven igual | R1.2, R1.5, R2.2 |
| `repositorio.test` — persistencia | Lo insertado con un pool se lista con otro pool nuevo sobre la misma base | R1.6 |
| `app.test` (servidor) — `POST` | La ciudad del cuerpo llega al repositorio; ausente o numérica llega como `null` | R1.2, R1.4 |
| `app.test` (servidor) — `GET` | Cada socio sale con `ciudad`; sigue sin salir email ni teléfono | R2.2 |
| `cliente.test` — campo | Hay un campo con la etiqueta «Ciudad» y es el siguiente a Teléfono | R1.1 |
| `cliente.test` — envío | Lo escrito en Ciudad viaja en el `POST`; tras el `201` el campo queda vacío | R1.1 |
| `cliente.test` — columnas | El encabezado y cada fila tienen seis celdas, con la ciudad en la cuarta | R2.1 |
| `cliente.test` — tal cual | `'sAn MiGuEl'` se pinta así | R2.2 |
| `cliente.test` — sin ciudad | Con `ciudad: null`, la cuarta celda está vacía | R2.3 |
| `busqueda.test` — ciudad | Un socio con ciudad «Rosario» no coincide con `'rosario'` | R3.1 |
| `cliente.test` — buscar por ciudad | Escribir una ciudad en Buscar deja el mensaje de sin coincidencias | R3.1 |

R3.1 confirma algo que ya pasa: sus tests salen en verde de entrada. Es un test de no cambio; su rojo
se comprueba rompiéndolo a propósito.

**Tests existentes que cambian:**
- `cliente.test` — «exactamente cinco celdas» pasa a seis, y `td:nth-child(5) button` pasa a
  `nth-child(6)`. Los datos de prueba suman `ciudad`. Es el test de R4.2 de alta, que R2.1 reemplaza.
- `migrar.test` — `TODAS` suma `0004_ciudad_de_socios.sql`.
- Los tests que arman un `SocioListado` o un `EntradaAlta` suman `ciudad`, porque el tipo lo exige.
- **`end2end/2026-11-30-alta-y-lista-de-socios/e1-alta-y-orden.spec.ts`** compara las filas celda a
  celda (`[numero, 'alvarez, Ana', '10000003', fecha, 'Dar de baja']`) y lee la fecha en el índice 3.
  Con la columna nueva, esa aserción queda vieja: verifica R4.2 de alta, que esta feature reemplaza.
  No lo corre el comando de corrección, pero la higiene del paso 8 sí, y saldría rojo. **Se ajusta
  en una tarea de esta feature**: cada fila suma `''` en el índice 3 y la fecha pasa al 4. Ver
  «Riesgos y preguntas abiertas».
- `e1-baja-y-reingreso.spec.ts` lee los índices 0 y 2 y compara una fila consigo misma: no cambia.

**Paso 7:** aplica. La app corre en el puerto 4173.

## Cambios a la arquitectura actual

| Archivo de `docs/system/` | Cambio | Cómo queda |
|---|---|---|
| `data.md` | agrega a § Evolución | `0004_ciudad_de_socios.sql` · `2026-12-05-ciudad-de-socios` · agrega `ciudad`, `NULL` o no vacía. |
| `data.md` | agrega a § Invariantes | La ciudad es `NULL` o texto no vacío; los socios anteriores a `0004` quedan en `NULL`: `2026-12-05-ciudad-de-socios` R1.5, R2.4. |
| `dominio.md` | reemplaza en § Unidades (Alta) | «Recorta los seis campos…» en lugar de «los cinco». |
| `dominio.md` | reemplaza la línea de `SocioListado` en § Interfaces | `SocioListado` es `numero`, `nombre`, `apellido`, `documento`, `ciudad` y `fechaAlta`: sin email ni teléfono. |
| `dominio.md` | reemplaza en § Invariantes | «Email, teléfono y ciudad no se validan: quedan recortados, o `null` si quedaron vacíos: `2026-11-30-alta-y-lista-de-socios` R1.7, R1.8, `2026-12-05-ciudad-de-socios` R1.2–R1.5.» |
| `servidor.md` | reemplaza en § Interfaces | `POST /api/socios` (JSON con los seis campos). |
| `servidor.md` | reemplaza en § Invariantes | `aListado` deja solo los campos de `SocioListado`, ciudad incluida. Email, teléfono, fecha y motivo de baja no salen nunca. |
| `cliente.md` | reemplaza en § Interfaces | `#alta` con `#nombre`, `#apellido`, `#documento`, `#email`, `#telefono`, `#ciudad`. |
| `cliente.md` | reemplaza en § Interfaces | `#socios`: número, «Apellido, Nombre», documento, ciudad (vacía si no tiene), fecha `dd/mm/aaaa` y Acciones. |

## Decisiones y alternativas descartadas

| Decisión | Alternativa considerada | Por qué se descartó |
|----------|-------------------------|---------------------|
| `NULL` para sin ciudad | Texto vacío `''` | Los socios existentes quedan en `NULL` sí o sí; dos formas de «sin ciudad» obligan a mirar las dos. Además es lo que ya hacen email y teléfono |
| `CHECK (ciudad <> '')` | Sin `CHECK` | Mismo criterio que `motivo_baja`: la base repite la regla del dominio |
| Reusar `recortadoONull` | Una función propia para la ciudad | Es exactamente la misma regla que email y teléfono |
| `ciudad: string \| null` en `SocioListado` | Mandar `''` en el JSON | El cliente ya distingue con `??`; el contrato dice la verdad sobre lo guardado |
| Sin índice sobre `ciudad` | Índice para filtrar | Nadie busca ni ordena por ciudad (fuera de alcance) |
| `autocomplete="address-level2"` | Sin atributo | Es el valor estándar para la ciudad; el navegador puede ofrecerla |

## Riesgos y preguntas abiertas

- **El e2e de una feature cerrada.** El ajuste a `e1-alta-y-orden.spec.ts` toca un spec de Playwright
  que escribió el `e2e-test-writer` de otra feature. Lo puse en una tarea de esta feature porque es
  la consecuencia directa de reemplazar R4.2, y dejarlo para el paso 8 solo garantiza un rojo.
  Lo propuse yo y la persona lo confirmó al aprobar este diseño (2026-12-05). La alternativa
  descartada era no tocarlo y que el paso 7 de esta feature lo ruteara.
- **La ciudad no se puede corregir.** Un error de tipeo queda hasta que exista la edición de socios:
  está fuera de alcance y no hay entrada en el backlog. Si querés, la sumamos a `docs/pendientes.md`
  al cerrar.

## Enmiendas
