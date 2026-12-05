# Tests E2E — Búsqueda de socios

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md) · Tasks: [`./tasks.md`](./tasks.md)
> Estado: aprobado (2026-12-04)
> Scripts: `end2end/2026-12-04-busqueda-de-socios/`

## Superficie bajo prueba

- **Comando:** `node end2end/servidor-e2e.ts`. Lo arranca Playwright (`webServer` de
  `playwright.config.ts`) y levanta su propio Postgres 16 descartable. Necesita Docker corriendo y
  el puerto 4173 libre: con `reuseExistingServer`, un servidor que ya estuviera ahí se reusaría, con
  su base y sus datos.
- **URL base:** `http://localhost:4173`
- **Estado de partida:** base vacía al empezar la corrida, **compartida por todos los casos** de las
  tres features, que corren en paralelo y sin limpieza entre ellos. La búsqueda filtra la lista
  entera, así que cada caso anota desde la pantalla a sus propios socios, con apellidos y documentos
  que ningún otro caso usa, y busca solo palabras que nadie más tiene. Ningún caso cuenta el total de
  filas ni espera ver la lista vacía.

## Casos

### E1 — Buscar por partes del nombre, sin tildes, con la ñ, sin coincidencias, y tras una baja y un alta

**Tipo:** happy path
**Cubre:** R1.1, R1.2, R1.3, R1.4, R1.5, R2.1, R2.2, R2.3, R2.4, R2.5, R2.6, R2.7, R3.1, R3.4, R4.1,
R4.2, R4.5, R4.6
**Precondiciones:** el caso anota antes, desde la pantalla, a Ofelia Zabaleta (documento `70000001`),
Óscar Zabalza (`70000002`), Pía Peñaloza (`70000003`) y Néstor Penaloza (`70000004`).
**Pasos:**
1. Vuelve a abrir la pantalla y mira el campo «Buscar».
2. Escribe `zabal` en «Buscar».
3. Escribe `ZABALZA`.
4. Escribe `  óscar   zabalza ` (con espacios de más al principio, en el medio y al final).
5. Escribe `zabalza oscar`.
6. Escribe `zabal ofelia zabalza`.
7. Escribe `penaloza`.
8. Escribe `peñaloza`.
9. Escribe `xqzw`.
10. Escribe `zabal`.
11. Aprieta «Dar de baja» en la fila de Zabalza, escribe el motivo `Se mudó` y acepta.
12. Anota a Ximena Zubiría, documento `70000005`.

**Resultado esperado:**
- Tras el paso 1 hay un campo con la etiqueta «Buscar» entre el título «Socios» y la lista, vacío, y
  la lista muestra a los cuatro socios del caso.
- Tras el paso 2 se ven Zabaleta y Zabalza, en el mismo orden relativo que en la lista completa, y no
  se ven Peñaloza ni Penaloza. Nadie apretó un botón ni recargó la página.
- Tras los pasos 3, 4 y 5 se ve solo a Zabalza.
- Tras el paso 6 no se ve a nadie del caso: `zabalza` no está en Ofelia Zabaleta y `ofelia` no está
  en Óscar Zabalza.
- Tras el paso 7 se ve solo a Penaloza, y tras el paso 8 solo a Peñaloza.
- Tras el paso 9 se ve «Ningún socio coincide con la búsqueda.» en lugar de la lista.
- Tras el paso 10 ese mensaje ya no se ve, y vuelven Zabaleta y Zabalza.
- Tras el paso 11 el campo sigue diciendo `zabal`, y la lista muestra solo a Zabaleta.
- Tras el paso 12 el campo «Buscar» está vacío, y la lista muestra a Zabaleta, Peñaloza, Penaloza y
  Zubiría, pero no a Zabalza.

### E2 — Un alta rechazada no borra la búsqueda

**Tipo:** fallo
**Cubre:** R4.4, R4.1
**Criterio de origen:**
- R4.4: «IF el alta no se guarda THEN THE SYSTEM SHALL conservar el texto del campo Buscar.»

**Precondiciones:** el caso anota antes, desde la pantalla, a Rita Ríos (documento `80000001`) y a
Raúl Rocha (`80000002`).
**Pasos:**
1. Escribe `rios` en «Buscar».
2. Completa el formulario con nombre `Rita`, apellido `Ríos` y documento `80.000.001`, y aprieta
   Guardar.
3. Cambia el documento por `80000003` y aprieta Guardar.

**Resultado esperado:**
- Tras el paso 1 se ve solo a Ríos.
- Tras el paso 2 se ve «Ya hay un socio con ese documento.» debajo de Documento, el campo «Buscar»
  sigue diciendo `rios` y la lista sigue mostrando solo a una Ríos.
- Tras el paso 3 el campo «Buscar» está vacío y la lista muestra a Rocha y a las dos Ríos.

### E3 — Un alta guardada cuya lista no se puede recargar muestra la lista anterior sin filtrar

**Tipo:** fallo
**Cubre:** R4.3, R4.1
**Criterio de origen:**
- R4.3: «IF se guarda un alta y falla la recarga de la lista THEN THE SYSTEM SHALL mostrar en la
  lista, sin filtrar, a los socios que se mostraban antes del alta.»

**Precondiciones:** el caso anota antes, desde la pantalla, a Sara Soria (documento `90000001`) y a
Tomás Toledo (`90000002`).
**Pasos:**
1. Escribe `soria` en «Buscar».
2. Desde esta pestaña deja de poder pedirse la lista; guardar sí funciona.
3. Anota a Úrsula Ugarte, documento `90000003`.
4. Abre la pantalla en otra pestaña, que sí puede pedir la lista, y la mira.

**Resultado esperado:**
- Tras el paso 1 se ve solo a Soria.
- Tras el paso 3 se ve «La lista puede estar desactualizada, recargá la página.», el campo «Buscar»
  está vacío y la lista muestra a Soria y a Toledo, sin filtrar. Ugarte no está: la lista es la de
  antes del alta.
- Tras el paso 4, en la otra pestaña está Ugarte: el alta se guardó.

## Trazabilidad

| Caso | Criterios | Tareas relacionadas |
|---|---|---|
| E1 | R1.1–R1.5, R2.1–R2.7, R3.1, R3.4, R4.1, R4.2, R4.5, R4.6 | T4 (campo); T5 (filtro en pantalla); T1, T2, T3 (`filtrarSocios`); T6 (mensaje); T7 (baja); T8 (alta) |
| E2 | R4.4, R4.1 | T8 |
| E3 | R4.3, R4.1 | T9; T8 (vaciar el campo) |

**Fuera de este plan**, cubiertos por sus tareas:
- R3.2 y R3.3 (sin ningún socio activo): con la base compartida y los casos en paralelo, ninguno
  puede contar con un club vacío.
- R4.4 con un `500` o con la red caída: E2 prueba el rechazo por validación, el que se puede
  provocar desde la pantalla sin cortar nada; los otros dos están en `cliente.test` (T8).

## Pendientes

- ninguno
