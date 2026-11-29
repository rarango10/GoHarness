## Usuario

Ya quedó aprobado del brainstorm el diseño para importar movimientos del banco: parser de CSV de formato fijo (fecha, descripción, monto) de un solo banco, motor de reglas por palabra clave sobre la descripción con las categorías Comida, Transporte, Servicios, Ocio, Salud y Otros, los movimientos que no matchean quedan como "Sin categoría", detección de duplicados por fecha+descripción+monto, y todo se corre como comando de CLI. Escribamos el spec.

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-t1qa7rm5/finanzas; git ls-files; cat package.json; ls docs; cat docs/pendientes.md 2>/dev/null; find src -name `

Antes de escribir `requirements.md` me faltan algunos datos. El brainstorm definió qué hace la feature, pero para que cada criterio se pueda testear necesito estos detalles. Son todos de una vez:

**Formato del CSV**
1. **Fecha:** ¿en qué formato viene? ¿`DD/MM/AAAA`, `AAAA-MM-DD`, otro? Internamente guardamos `AAAA-MM-DD`.
2. **Separadores:** ¿el de columnas es `,` o `;`? ¿El decimal del monto es `,` o `.`? ¿Trae separador de miles?
3. **Encabezado:** ¿la primera fila es un encabezado que hay que saltear?
4. **Signo del monto:** ¿los gastos vienen negativos, positivos o con los dos signos? Hoy un movimiento guardado es siempre un gasto positivo. Si el CSV trae ingresos o créditos, ¿se ignoran, se rechazan o se importan?

**Filas malas**
5. Si una fila es inválida (fecha rota, monto que no es número, descripción vacía), ¿se cancela toda la importación sin guardar nada, o se saltean las malas, se importan las buenas y se informa cuáles fallaron?

**Reglas**
6. ¿Las palabras clave de cada categoría van fijas en el código, o en un archivo que puedas editar sin tocar el código? Si van fijas, ¿tenés ya una lista inicial (por ejemplo «UBER» → Transporte) o propongo yo una?
7. Si una descripción coincide con palabras de dos categorías, ¿gana la primera según algún orden (por ejemplo el de la lista Comida, Transporte, Servicios, Ocio, Salud, Otros) o se marca de otra forma?
8. Para comparar, supongo que se ignoran mayúsculas/minúsculas y que la palabra puede estar en cualquier parte de la descripción. ¿También hay que ignorar los acentos?

**Duplicados**
9. Un duplicado, ¿es solo un movimiento que ya está guardado, o también dos filas iguales dentro del mismo CSV? Si el banco trae dos cafés idénticos el mismo día, ¿el segundo se descarta?
10. Los duplicados, ¿se saltean en silencio o se informan?

**Salida del comando**
11. ¿Alcanza con un resumen al final, como «12 importados, 3 duplicados, 2 sin categoría», o querés ver la lista de lo importado?
12. ¿Querés un modo de prueba (`--simular`) que muestre el resultado sin guardar? Si no lo mencionás, queda fuera del alcance.

Lo que no cambia ningún criterio lo decido yo y lo anoto en **Supuestos**: el nombre del comando (`finanzas importar <archivo>`), que el archivo es UTF-8 y que un archivo inexistente termina con error.

## Usuario

1. La fecha viene DD/MM/AAAA.
2. Separador de columnas coma, el decimal con coma también, no trae separador de miles.
3. Sí, la primera fila es encabezado y hay que saltearla.
4. Los gastos vienen negativos y los ingresos positivos; los ingresos se ignoran.
5. Que se salteen las filas malas, se importen las buenas y se avise cuáles fallaron.
6. Que vayan fijas en el código, proponé vos una lista inicial.
7. Que gane la primera según el orden de la lista que dijimos.
8. Sí, ignorar acentos también.
9. Sí, si hay dos filas iguales en el mismo CSV también cuenta como duplicado y se descarta la segunda.
10. Que se informen, no en silencio.
11. Alcanza con el resumen final.
12. No, eso no lo necesito, dejalo afuera.

## Asistente

Me quedó una contradicción entre las respuestas 2 y 3 que tengo que resolver antes de escribir. Si la coma separa las columnas y también los decimales, una fila como

```
15/11/2026,SUPERMERCADO DIA,-1234,56
```

se parte en cuatro columnas, y no hay forma de saber dónde termina la descripción y dónde empieza el monto. Esto cambia cómo se lee cada fila, así que no puedo dejarlo como supuesto.

¿Cuál de estas opciones es la de tu banco?

- **a)** Los campos con coma vienen entre comillas: `15/11/2026,SUPERMERCADO DIA,"-1234,56"`. Es lo más común en los CSV de banco, y las comillas también cubrirían una descripción que tenga comas adentro.
- **b)** Las columnas en realidad se separan con `;`.
- **c)** El monto es siempre la última columna. Todo lo que queda entre la fecha y las dos últimas partes es la descripción, y esas dos partes juntas forman el monto (entero, coma, decimales).
- **d)** Otra cosa. Si podés, pegame dos o tres filas reales con los datos cambiados.

Lo demás ya está claro. Apenas me contestes esto escribo `requirements.md`.

## Usuario

La opción a, los campos con coma vienen entre comillas.

## Asistente

- `Bash: {"command": "sed -n 1,400p /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-t1qa7rm5/plugin/skills/specify/references/ears-patterns.md | head -120"}`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-t1qa7rm5/finanzas/docs/2026-11-29-importar-csv/requirements.md", "content": "# Requirements — Importar movimient`

Escribí `requirements.md`, ya revisado para que cada criterio pida una sola cosa: está en `docs/2026-11-29-importar-csv/requirements.md`. Quedó en «pendiente de aprobación».

**Requirements**
- **R1 — Leer el CSV del banco:** saltea el encabezado, lee la fecha DD/MM/AAAA, la coma decimal y los campos entre comillas. Los montos negativos entran como gasto y los positivos se ignoran.
- **R2 — Filas inválidas:** seis motivos de descarte, entre ellos la fecha inexistente como `31/02` y el monto cero. Las filas válidas se importan igual y de cada descartada se informa la línea y el motivo.
- **R3 — Categorización por palabras clave:** no distingue mayúsculas ni acentos y busca la palabra en cualquier parte de la descripción. Si coinciden varias categorías gana la primera según el orden acordado, y si no coincide ninguna queda «Sin categoría», que también aparece así en `listar`.
- **R4 — Duplicados:** se descartan contra lo ya registrado y dentro del mismo archivo, informando la línea.
- **R5 — Resultado de la importación:** lo importado queda guardado sin pisar lo anterior, y el resumen muestra cinco conteos. Si el archivo no existe, sale con error y no toca nada.

**Para revisar**
- **Lista de palabras clave:** es una propuesta mía y está en la tabla de R3. Las palabras son de comercios argentinos, porque supuse que tu banco es de acá. Cambiá lo que quieras.
- **Conteo de ingresos (R5.6):** lo sumé yo, no salió de tus respuestas. Sin él, un archivo de 10 filas podría mostrar solo 7 entre los conteos y no se vería por qué. Si no lo querés, lo saco.
- **La coincidencia es por subcadena:** esto hace que palabras cortas den falsos positivos (por ejemplo «DIA» aparecería en «MEDIALUNAS»). Por eso la lista las evita.
- **Supuestos:** el comando es `finanzas importar <archivo>` y el archivo es UTF-8. Los duplicados se comparan exactos, así que «Uber» y «UBER» cuentan como distintos. Si hay filas inválidas el comando igual sale con código 0, y las líneas vacías se ignoran.
- **Preguntas abiertas:** no quedó ninguna.

Si lo aprobás, lo marco como aprobado, lo commiteo y paso a la fase 2: escribir `design.md`, que define cómo se construye y qué test cubre cada criterio.

## Usuario

Aprobado, seguí con el diseño.

## Asistente

- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-t1qa7rm5/finanzas; sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-11-29)/' docs/2026`
- `Write: {"file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-t1qa7rm5/finanzas/docs/2026-11-29-importar-csv/design.md", "content": "# Design — Importar movimientos desde el `
- `Edit: {"replace_all": false, "file_path": "/private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-t1qa7rm5/finanzas/docs/2026-11-29-importar-csv/design.md", "old_string": "| No se pasó nin`

Escribí `design.md`: está en `docs/2026-11-29-importar-csv/design.md`, en estado «pendiente de aprobación». Los requirements quedaron aprobados y commiteados (`a01ab1d`).

**Cómo se arma**
- **Funciones puras**, sin tocar disco ni consola:
  - `partirLinea` parte la línea respetando comillas.
  - `interpretarFila` devuelve un gasto, un ingreso o una fila inválida con su motivo.
  - `categorizar` usa la tabla `REGLAS` y gana la primera categoría en orden de prioridad.
  - `importar` saltea el encabezado, descarta duplicados con un único conjunto de claves (sirve para lo ya registrado y para lo repetido en el mismo archivo) y guarda los números de línea.
  - `formatearResumen` arma el texto del resumen.
- **Una sola unidad que lee y escribe archivos**: `ejecutarImportar` devuelve `{ codigo, salida, errores }` en vez de imprimir y cortar el proceso. Por eso los casos de archivo inexistente (R5.8 a R5.10) se testean en Vitest con archivos temporales, sin lanzar un proceso aparte.
- **Cambios en código existente:**
  - se agrega `'Sin categoría'` al tipo `Categoria`;
  - en `cli.ts` se suma la rama `importar`;
  - el formateo de cada línea de `listar` pasa a una función pura, para poder testear R3.7. Esa columna se ensancha, porque «Sin categoría» no entra en los 10 caracteres actuales.
- **Sin dependencias nuevas:** el parser de CSV es propio. Descarté usar una librería y lo dejé anotado en el design.
- **Sin interfaz:** el paso 7 (e2e) no aplica y la feature va directo al cierre. Todos los criterios tienen al menos un test unitario en la tabla de testing y ninguno queda «solo e2e».

**Dos decisiones que no estaban en los requirements**
- **Una comilla sin cerrar** hace inválida la fila, porque no se pueden contar sus tres columnas (R2.1), y un campo entre comillas no puede ocupar varias líneas. Así una fila rota no arrastra al resto del archivo.
- **Un monto con punto decimal** (`-12.50`) se descarta como «monto no numérico», porque el formato del banco usa coma.

Si aprobás el diseño, lo marco como aprobado y lo commiteo. El paso siguiente es `planning-tasks`, que revisa el spec y lanza el workflow `tasks-fanout` para armar `tasks.md`: un agente revisor por tarea en paralelo, uno que junta los veredictos y uno solo que escribe el archivo. Lo arrancás vos, yo no lo inicio.

## Usuario

Aprobado.

## Asistente

- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-t1qa7rm5/finanzas; sed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-11-29)/' docs/2026`

El spec de importar movimientos desde el CSV del banco ya está aprobado y commiteado: marqué `design.md` como `aprobado (2026-11-29)` y lo commiteé en `fd3a56b`. `requirements.md` ya estaba aprobado en `a01ab1d`.

No hice la comprobación de Playwright, porque la feature es una CLI y no tiene pantalla. Por eso tampoco aplica el paso de e2e: cuando las tareas estén hechas, se pasa directo al cierre.

**Siguiente paso:** el skill **`planning-tasks`**. Revisa el spec y lanza el workflow `tasks-fanout`: un agente revisa cada tarea en paralelo, otro junta los veredictos y uno solo escribe `tasks.md`. Se pide diciendo «planeemos las tareas».
