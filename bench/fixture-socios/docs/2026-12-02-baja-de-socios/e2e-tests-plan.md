# Tests E2E — Baja de socios

> Requirements: [`./requirements.md`](./requirements.md) · Design: [`./design.md`](./design.md) · Tasks: [`./tasks.md`](./tasks.md)
> Estado: aprobado (2026-12-03)
> Scripts: `end2end/2026-12-02-baja-de-socios/`

## Superficie bajo prueba

- **Comando:** `node end2end/servidor-e2e.ts`. Lo arranca Playwright (`webServer` de
  `playwright.config.ts`) y levanta su propio Postgres 16 descartable. Necesita Docker corriendo y
  el puerto 4173 libre: con `reuseExistingServer`, un servidor que ya estuviera ahí se reusaría, con
  su base y sus datos.
- **URL base:** `http://localhost:4173`
- **Estado de partida:** base vacía al empezar la corrida, **compartida por todos los casos**, los de
  esta feature y los de la anterior, que corren en paralelo y sin limpieza entre ellos. Por eso cada
  caso crea lo que necesita desde la pantalla, con apellidos y documentos que ningún otro usa, y solo
  mira sus propios socios: nunca el total de filas ni un número de socio exacto.

**Cambio en un spec existente, a cargo de `e2e-test-writer`:**
`end2end/2026-11-30-alta-y-lista-de-socios/e1-alta-y-orden.spec.ts` espera exactamente cuatro celdas
por fila. Cada fila tiene ahora una quinta, con el botón «Dar de baja» (R1.1). Se ajusta solo esa
comparación, en las tres filas; lo demás de ese spec queda igual. Lo anticipa `design.md`.

## Casos

### E1 — Dar de baja a un socio y anotarlo de nuevo con el mismo documento

**Tipo:** happy path
**Cubre:** R1.1, R1.4, R1.8, R1.9, R1.10, R1.11, R1.12, R1.13, R2.1, R2.2, R3.1, R3.2, R3.5
**Precondiciones:** el caso anota antes, desde la pantalla, a Hilda Herrera con documento `40000001`
y a Irene Ibarra con documento `40000002`.
**Pasos:**
1. Mira las filas de Herrera e Ibarra.
2. Aprieta «Dar de baja» en la fila de Herrera, lee el cuadro y lo cancela.
3. Completa el formulario con nombre `Hilda`, apellido `Herrera`, documento `40.000.001`, email
   `h@club.test` y teléfono `444`, y aprieta Guardar.
4. Aprieta «Dar de baja» en la fila de Herrera, escribe el motivo `Se mudó` y acepta.
5. Sin recargar, mira la lista, el foco y el formulario.
6. Abre la pantalla en otra pestaña y mira la lista.
7. Vuelve a la primera pestaña y aprieta Guardar, sin tocar ningún campo.
8. Vuelve a abrir la pantalla.

**Resultado esperado:**
- Tras el paso 1, cada una de las dos filas tiene un botón «Dar de baja».
- En los pasos 2 y 4 el cuadro es el del navegador, con un campo de texto vacío y el texto «¿Dar de
  baja a Herrera, Hilda (socio N)? Escribí el motivo.», donde N es el número de esa fila.
- Tras cancelar, Herrera sigue en la lista.
- Tras el paso 3 se ve «Ya hay un socio con ese documento.» debajo de Documento.
- Tras el paso 4, sin recargar la página, Herrera ya no está en la lista e Ibarra sigue con los
  mismos datos. El foco está en el título «Socios». Los cinco campos conservan lo escrito, incluido
  `40.000.001` con sus puntos, y sigue el mensaje debajo de Documento. No se ve ningún aviso arriba
  de la lista.
- Tras el paso 6, en la otra pestaña está Ibarra y no está Herrera.
- Tras el paso 7 el mensaje de Documento ya no se ve y «Herrera, Hilda» aparece una sola vez, con
  documento `40000001` y un número mayor que el que tenía antes y que el de Ibarra.
- Al volver a abrir la pantalla, Herrera (con el número nuevo) e Ibarra aparecen una sola vez cada
  una.

### E2 — Una baja con el motivo vacío no se hace, y se puede completar con motivo

**Tipo:** fallo
**Cubre:** R4.11, R4.12, R4.13, R4.16, R4.17
**Criterio de origen:**
- R4.11: «IF el usuario acepta la confirmación con el motivo vacío THEN THE SYSTEM SHALL no dar de
  baja al socio.»
- R4.12: «IF el usuario acepta la confirmación con el motivo vacío THEN THE SYSTEM SHALL mostrar
  arriba de la lista el mensaje «Escribí el motivo de la baja.».»
- R4.13: «IF el usuario acepta la confirmación con el motivo vacío THEN THE SYSTEM SHALL dejar la
  lista sin cambios.»

**Precondiciones:** el caso anota antes, desde la pantalla, a Julio Juárez con documento `50000001`.
**Pasos:**
1. Aprieta «Dar de baja» en la fila de Juárez y acepta sin escribir nada.
2. Mira el aviso y la lista, y abre la pantalla en otra pestaña.
3. Vuelve a la primera pestaña y anota a Karina Keller, documento `50000002`.
4. Aprieta «Dar de baja» en la fila de Juárez, escribe solo espacios y acepta.
5. Aprieta «Dar de baja» en la fila de Juárez, escribe el motivo `No paga la cuota` y acepta.

**Resultado esperado:**
- Tras el paso 1 se ve «Escribí el motivo de la baja.» entre el título «Socios» y la lista, la lista
  de la pantalla tiene las mismas filas que antes, y en la otra pestaña Juárez también está.
- Tras el paso 3 el aviso ya no se ve y Keller está en la lista.
- Tras el paso 4 vuelve a verse el mismo aviso y Juárez sigue en la lista.
- Tras el paso 5 el aviso ya no se ve y Juárez no está en la lista; Keller sigue.

### E3 — Se corta la conexión al dar de baja y, al reintentar, falla solo la recarga de la lista

**Tipo:** fallo
**Cubre:** R4.1, R4.2, R4.6, R4.8, R4.10, R5.2, R5.4, R5.6, R5.9
**Criterio de origen:**
- R4.1: «IF la baja falla THEN THE SYSTEM SHALL mostrar arriba de la lista el mensaje «No se pudo dar
  de baja, probá de nuevo.».»
- R4.2: «IF la baja falla THEN THE SYSTEM SHALL dejar la lista sin cambios.»
- R5.2: «IF se hizo una baja y falla la recarga de la lista THEN THE SYSTEM SHALL mostrar arriba de
  la lista el mensaje de R5.1.» (R5.1: «La lista puede estar desactualizada, recargá la página.»)
- R5.9: «IF se hizo una baja y falla la recarga de la lista THEN THE SYSTEM SHALL dejar la lista como
  estaba.»

**Precondiciones:** el caso anota antes, desde la pantalla, a Lucas Luna con documento `60000001` y a
Marta Molina con documento `60000002`.
**Pasos:**
1. Se corta la conexión del navegador.
2. Aprieta «Dar de baja» en la fila de Luna, escribe el motivo `Renunció` y acepta.
3. Vuelve la conexión, salvo para volver a pedir la lista desde esta pestaña. Aprieta «Dar de baja» en
   la fila de Luna, escribe el motivo `Renunció` y acepta.
4. Abre la pantalla en otra pestaña, que sí puede pedir la lista, y la mira.
5. En la primera pestaña ya se puede pedir la lista. Aprieta «Dar de baja» en la fila de Luna, que
   sigue ahí, escribe el motivo `Otro` y acepta.

**Resultado esperado:**
- Tras el paso 2 se ve «No se pudo dar de baja, probá de nuevo.» entre el título «Socios» y la lista,
  y la lista de la pantalla tiene las mismas filas que antes.
- Tras el paso 3 ya no se ve ese aviso; en su lugar, entre el título y la lista, se ve «La lista puede
  estar desactualizada, recargá la página.». La lista sigue con las mismas filas, Luna incluido.
- Tras el paso 4, en la otra pestaña está Molina y no está Luna: la baja se hizo.
- Tras el paso 5 Luna ya no está en la lista, Molina sigue, y no se ve ningún aviso arriba de la
  lista: ni el de baja fallida ni el de lista desactualizada.

## Trazabilidad

| Caso | Criterios | Tareas relacionadas |
|---|---|---|
| E1 | R1.1, R1.4, R1.8–R1.13, R2.1, R2.2, R3.1, R3.2, R3.5 | T10, T11 (pantalla); T2, T19 (texto y motivo); T3, T5, T6, T20, T21 (baja en repositorio, caso de uso y API); T7 (solo activos); T1, T18 (migraciones); T8 (reingreso) |
| E2 | R4.11–R4.13, R4.16, R4.17 | T23, T24 (pantalla); T19 (validación del motivo) |
| E3 | R4.1, R4.2, R4.6, R4.8, R4.10, R5.2, R5.4, R5.6, R5.9 | T12, T13 (baja fallida); T15, T17 (lista desactualizada); T10 (baja y recarga); T4, T22 (baja repetida) |

**Fuera de este plan**, cubiertos por sus tareas:
- R1.5, R1.6, R1.14, R1.15, R3.6, R4.4 y R4.14: fecha, motivo y datos guardados, que no se ven en
  pantalla.
- R3.3, R3.4, R4.7 y R4.15: pedidos simultáneos, contra la base real.
- R2.3 (lista vacía): con la base compartida y los casos en paralelo, ninguno puede contar con verla
  vacía.
- R2.4 (reinicio): el servidor de e2e tira la base al bajar. R2.5: exige una base anterior a la
  feature.
- R4.3 (número inexistente): desde la pantalla no hay cómo pedirlo.
- R4.9: lo mismo que E3 pero con Guardar. R5.1 y R5.3: lo mismo que E3 pero tras un alta. R5.5 y
  R5.10: recarga vieja que falla, y aviso que se mantiene.

## Pendientes

- ninguno
