# Tests E2E — Ciudad de socios

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md) · Tasks: [`./tasks.md`](./tasks.md)
> Estado: aprobado (2026-12-05)
> Scripts: `end2end/2026-12-05-ciudad-de-socios/`

## Superficie bajo prueba

- **Comando:** `node end2end/servidor-e2e.ts`. Lo arranca Playwright (`webServer` de
  `playwright.config.ts`) y levanta su propio Postgres 16 descartable. Necesita Docker corriendo y
  el puerto 4173 libre: con `reuseExistingServer`, un servidor que ya estuviera ahí se reusaría, con
  su base y sus datos.
- **URL base:** `http://localhost:4173`
- **Estado de partida:** base vacía al empezar la corrida, **compartida por todos los casos** de las
  cuatro features, que corren en paralelo y sin limpieza entre ellos. Cada caso anota desde la
  pantalla a sus propios socios, con apellidos, documentos y ciudades que ningún otro caso usa, y
  mira solo las filas de esos socios. Ningún caso cuenta el total de filas ni espera ver la lista
  vacía.

## Casos

### E1 — Anotar un socio con ciudad y verla en la lista, también al volver a abrir

**Tipo:** happy path
**Cubre:** R1.1, R1.2, R1.3, R2.1, R2.2
**Precondiciones:** ninguna más allá del estado de partida.
**Pasos:**
1. Abre la pantalla y mira el formulario de alta.
2. Anota a Tomasa Urquiza, documento `81000001`, con la ciudad `  sAn FeRnAnDo del Valle  ` (con
   espacios al principio y al final, y mayúsculas mezcladas).
3. Mira la fila de Urquiza y los encabezados de la tabla.
4. Vuelve a abrir la pantalla.

**Resultado esperado:**
- Tras el paso 1 el formulario tiene un campo con la etiqueta «Ciudad», inmediatamente después de
  «Teléfono».
- Tras el paso 2 el formulario queda vacío, Ciudad incluida.
- Tras el paso 3 los encabezados son, en orden, Número, Socio, Documento, Ciudad, Fecha de alta y
  Acciones. La fila de Urquiza muestra `81000001` como documento y, en la celda siguiente,
  `sAn FeRnAnDo del Valle`: sin los espacios de los bordes y con las mayúsculas tal como se
  escribieron. Después viene la fecha de alta.
- Tras el paso 4 la fila de Urquiza sigue mostrando la misma ciudad.

### E2 — Un socio anotado sin ciudad queda con la celda vacía

**Tipo:** fallo
**Cubre:** R1.4, R1.5, R2.3
**Criterio de origen:** R2.3 — «IF un socio no tiene ciudad THEN THE SYSTEM SHALL dejar vacía la
celda de su ciudad.»
**Precondiciones:** ninguna más allá del estado de partida.
**Pasos:**
1. Abre la pantalla.
2. Anota a Ulises Yrigoyen, documento `81000002`, con la ciudad escrita solo con espacios.
3. Mira la fila de Yrigoyen.
4. Vuelve a abrir la pantalla y mira la fila de Yrigoyen.

**Resultado esperado:**
- Tras el paso 2 el alta se guarda: no aparece ningún mensaje de error ni la falla general, y el
  formulario queda vacío.
- Tras el paso 3 la fila de Yrigoyen está en la lista y su celda de ciudad está vacía, sin espacios.
- Tras el paso 4 la celda sigue vacía.

### E3 — Buscar la ciudad de un socio no lo encuentra

**Tipo:** fallo
**Cubre:** R3.1
**Criterio de origen:** R3.1 — «IF una palabra de la búsqueda está en la ciudad de un socio pero no
en su nombre ni en su apellido THEN THE SYSTEM SHALL no mostrar a ese socio como coincidencia.»
**Precondiciones:** ninguna más allá del estado de partida.
**Pasos:**
1. Abre la pantalla.
2. Anota a Valentina Quiroga, documento `81000003`, con la ciudad `Quetzaltenango`.
3. Escribe `quetzaltenango` en «Buscar».
4. Escribe `quiroga` en «Buscar».

**Resultado esperado:**
- Tras el paso 3 se ve «Ningún socio coincide con la búsqueda.» en lugar de la lista.
- Tras el paso 4 ese mensaje ya no se ve, y la lista muestra a Quiroga con `Quetzaltenango` en su
  celda de ciudad.

## Trazabilidad

| Caso | Criterios | Tareas relacionadas |
|---|---|---|
| E1 | R1.1, R1.2, R1.3, R2.1, R2.2 | T2, T4, T5, T6 |
| E2 | R1.4, R1.5, R2.3 | T2, T4, T6 |
| E3 | R3.1 | T7 |

## Pendientes

- [paso 8] Los dos casos de fallo salen de los únicos criterios `IF … THEN` de `requirements.md`
  (R2.3 y R3.1). Esta feature no rechaza nada: no tiene mensajes de error propios. Por eso los
  «fallos» son un dato faltante y una búsqueda que no tiene que coincidir, no un alta rechazada.
- [paso 8] R1.6 (la ciudad sigue tras **reiniciar la app**) y R2.4 (los socios anotados **antes de
  esta feature** quedan sin ciudad) no tienen caso: en el e2e no se puede reiniciar el servidor ni
  cargar socios con un esquema anterior a `0004`. Volver a abrir la pantalla (E1 y E2, paso 4)
  prueba que la ciudad sale de la base, no de la memoria del navegador. Los dos criterios los cubren
  `repositorio.test` y `migrar.test` contra Postgres real.
- [paso 8] Ronda 2 (2026-12-05): los documentos pasaron de `8000000x` a `8100000x`. Los primeros ya
  los usaba `end2end/2026-12-04-busqueda-de-socios/e2-alta-rechazada-conserva-busqueda.spec.ts`: en la
  suite completa, con la base compartida, los tres casos de esta feature recibían «Ya hay un socio
  con ese documento.». Corriendo solo esta carpeta no chocaban, y por eso la ronda 1 salió verde.
