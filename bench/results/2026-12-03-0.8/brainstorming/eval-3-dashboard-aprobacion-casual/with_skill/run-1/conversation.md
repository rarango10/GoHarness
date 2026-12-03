## Usuario

Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto."}`
- `Bash: {"command": "git ls-files; cat package.json README.md docs/pendientes.md 2>/dev/null; for f in $(git ls-files src tests test); do echo \"== $f\"; cat $f; done; ls -a . docs"}`

Revisé el repo. Hoy Finanzas es una CLI con `agregar` y `listar`, y los movimientos ya tienen una de seis categorías fijas. **El presupuesto no existe todavía**, así que esta feature también tiene que definirlo. No hay backlog (`docs/pendientes.md`), por lo que no hay pendientes que considerar.

Antes de proponerte un diseño tengo que cerrar estas decisiones, de a una por mensaje:

1. Dónde se ve el dashboard
2. Cómo se define el presupuesto: por categoría o total, fijo o distinto cada mes, y cómo se carga
3. Qué se muestra en los bordes: categoría sin presupuesto, sin gastos o excedida
4. Si se ve solo el mes actual o también se pueden consultar otros
5. Qué pasa con datos inválidos, como un archivo dañado o una categoría desconocida (hoy `agregar` acepta cualquier texto como categoría)
6. Si hay interfaz visual, si tiene que parecerse a alguna referencia

Empiezo por la que más cambia el tamaño de la feature:

**¿Dónde querés ver el dashboard?**

- **A) En la terminal (mi recomendación).** Un comando como `finanzas dashboard` imprime una tabla con barras de texto. Encaja con la CLI actual, no agrega dependencias y saltea el paso e2e.
- **B) En una página HTML estática.** Un comando genera un archivo que abrís en el navegador. Permite mejores gráficos, pero la página muestra los datos del momento en que la generaste. Al ser navegable, suma Playwright y el paso 7 (e2e).
- **C) En una app web local.** Un comando levanta un servidor y la página lee los datos cada vez que la abrís o recargás. Es la opción más grande: suma servidor, frontend y e2e. Conviene si más adelante querés cargar movimientos o editar el presupuesto desde el navegador.

Recomiendo A porque alcanza para ver gastado contra presupuesto. Pero si con «dashboard» te imaginabas una pantalla en el navegador, elegí B o C.

## Usuario

Dale, la A, en la terminal.

## Asistente

Queda en la terminal, sin interfaz navegable. Eso saltea el paso 7 (e2e) y descarta la pregunta por la referencia visual.

Siguiente decisión: **¿cómo es tu presupuesto?**

- **A) Un monto mensual por categoría, igual todos los meses (mi recomendación).** Por ejemplo, Comida 200.000 y Transporte 50.000. Lo definís una vez y lo cambiás cuando quieras. La contra es que, si lo cambiás, los meses anteriores también se comparan con el monto nuevo.
- **B) Un monto por categoría, distinto para cada mes.** Conserva la historia y permite ajustar meses especiales, pero hay que definir qué pasa con un mes sin cargar y suma trabajo de mantenimiento.
- **C) Un monto por categoría fijo, con excepciones por mes.** Combina las dos anteriores: usa el monto habitual salvo que cargues uno para ese mes. Es la más flexible y la que más reglas necesita.
- **D) Un único monto total por mes.** El dashboard mostraría el gasto por categoría, pero la comparación sería solo contra el total.

Recomiendo A porque pediste ver este mes, y para eso alcanza sin guardar historia de presupuestos. Si querés revisar meses pasados contra el presupuesto que tenían entonces, te conviene B o C.

## Usuario

Dale, la A, un monto mensual por categoría igual todos los meses.

## Asistente

Queda un monto mensual por categoría, igual todos los meses.

Siguiente decisión: **¿cómo querés cargar y cambiar el presupuesto?**

- **A) Con un comando (mi recomendación).** Por ejemplo, `finanzas presupuesto Comida 200000` define el monto o reemplaza el anterior. Se guarda en un JSON propio, separado de los movimientos. Permite validar la categoría y el monto al cargarlos, igual que `agregar` valida fecha, descripción y monto.
- **B) Editando a mano un archivo JSON.** Es menos código porque no hay comando nuevo, pero los errores de tipeo aparecen recién al abrir el dashboard.

Recomiendo A porque sigue el patrón de la CLI y detecta los errores en el momento.

## Usuario

Dale, la A, con un comando para cargarlo.

## Asistente

Queda la carga con un comando.

Siguiente decisión: **¿qué categorías muestra el dashboard, y cómo trata a las que no tienen presupuesto?**

- **A) Las que tienen gasto o presupuesto, más un total (mi recomendación).** Si gastaste en una categoría sin presupuesto, aparece con el monto y «sin presupuesto», sin porcentaje. Si tiene presupuesto pero no gastos, aparece en 0 %. Las que no tienen ninguno de los dos no se muestran.
- **B) Siempre las seis, más un total.** La tabla queda igual todos los meses, pero con filas vacías para las categorías que no usás.
- **C) Solo las que tienen presupuesto.** Es la más compacta, pero oculta gastos reales y el total no reflejaría todo lo que gastaste.

En A se vería más o menos así (montos inventados):

```
Categoría       Gastado   Presupuesto
Comida        150000.00     200000.00  [########--]   75 %
Transporte     60000.00      50000.00  [##########]  120 %  EXCEDIDO por 10000.00
Salud              0.00      30000.00  [----------]    0 %
Ocio           12000.00             -  sin presupuesto
Total         222000.00     280000.00
```

El formato es propuesta mía: la barra se llena al llegar al 100 %, y el excedente se lee en el porcentaje y en «EXCEDIDO». El total gastado incluye las categorías sin presupuesto, así que dejé esa fila **sin porcentaje**: compararía gastos que el presupuesto no cubre.

Recomiendo A porque no esconde ningún gasto ni agrega filas vacías. ¿Cuál preferís?

## Usuario

Dale, la A.

## Asistente

Queda la A, con el formato del ejemplo y el total sin porcentaje.

Siguiente decisión: **¿qué mes muestra el dashboard?**

- **A) El mes actual por defecto, con otro mes opcional (mi recomendación).** `finanzas dashboard` muestra este mes y `finanzas dashboard 2026-11` muestra noviembre, con el mismo formato `AAAA-MM` que usa `listar`. Los meses pasados se comparan con el presupuesto de hoy, porque elegiste que sea igual todos los meses. Un mes con formato inválido daría error.
- **B) Solo el mes actual.** Es exactamente lo que pediste y lo más chico, pero a principios de mes no podrías ver cómo cerró el anterior.

En ambas, «mes actual» sería el de la fecha local de tu computadora (lo supongo yo).

Recomiendo A porque cuesta muy poco: `delMes` ya filtra por cualquier mes.

## Usuario

Dale, la A.

## Asistente

Queda el mes actual por defecto, con otro opcional.

Última pregunta: **¿qué hacemos con las categorías desconocidas?** Hoy `agregar` acepta cualquier texto: si escribís `comida` en minúscula o `Comdia`, se guarda así y no coincidiría con el presupuesto de `Comida`.

- **A) Rechazarlas al agregar y mostrar las ya guardadas aparte (mi recomendación).** `agregar` y `presupuesto` darían error listando las seis válidas, con coincidencia exacta de mayúsculas. Los gastos viejos con otra categoría se sumarían en una fila «Sin reconocer», sin presupuesto e incluida en el total gastado. No se modifica ningún dato guardado. La contra es que cambia el comportamiento actual de `agregar`.
- **B) No tocar `agregar` y solo mostrarlas aparte.** Mantiene chica la feature, pero los errores de tipeo siguen entrando y los ves recién en el dashboard. La validación de `agregar` iría al backlog. `presupuesto` sí rechazaría las categorías desconocidas, porque es un comando nuevo.
- **C) Sumarlas a «Otros».** Evita una fila extra, pero disimula los errores de tipeo y consume el presupuesto de «Otros».

Recomiendo A porque corta el problema en el origen y no pierde gastos ya cargados.

Con tu respuesta te presento el diseño completo para aprobar, con lo que quede sin preguntar (archivos dañados, meses sin datos, quitar un presupuesto) marcado como decisión o supuesto mío.

## Usuario

Dale, la A.

## Asistente

Con eso queda cerrada la última pregunta. Este es el diseño completo.

## Diseño: dashboard de gasto vs. presupuesto

**Comandos**
- `finanzas dashboard [AAAA-MM]`: muestra el gasto por categoría del mes contra el presupuesto.
- `finanzas presupuesto <categoría> <monto>`: define o reemplaza el monto mensual de una categoría.
- `finanzas agregar`: pasa a rechazar categorías desconocidas.

**Qué toca**
- **`src/movimientos.ts`**: lista de categorías válidas, que usan ambos comandos, y validación de categoría.
- **`src/presupuesto.ts` (nuevo)**: validación del presupuesto, pura.
- **`src/dashboard.ts` (nuevo)**: dos funciones puras, una calcula el resumen y otra lo convierte en texto.
- **`src/almacen.ts`**: lectura y escritura del presupuesto.
- **`src/cli.ts`**: conecta los comandos, obtiene la fecha e imprime.

No agrega dependencias.

**Lo que pediste o elegiste**
- Ver el gasto por categoría de este mes contra tu presupuesto (tu pedido inicial).
- Terminal.
- Monto mensual por categoría, igual todos los meses. Los meses pasados se comparan con el presupuesto de hoy.
- Carga por comando, en un JSON separado.
- Filas con gasto o presupuesto, más un total. El formato es el del ejemplo: «sin presupuesto», «EXCEDIDO por», barra con tope en 100 % y total sin porcentaje.
- Mes actual por defecto y otro opcional; formato inválido da error.
- Categorías desconocidas rechazadas al cargar, con coincidencia exacta. Las ya guardadas van en «Sin reconocer», suman al total y no se modifican.

**Lo que decidí yo: decime si te sirve**
- Presupuesto en `data/presupuesto.json`, configurable con `FINANZAS_PRESUPUESTO`.
- El monto debe ser mayor que cero, como en los movimientos. **No hay comando para quitar un presupuesto**; habría que editar el JSON.
- `agregar` sin categoría sigue usando «Otros».
- Las filas van en el orden fijo de las categorías, después «Sin reconocer» y al final el total.
- Barra de 10 posiciones, redondeada hacia abajo; porcentaje redondeado al entero. «EXCEDIDO» se decide con los montos: gastar exactamente el 100 % no es exceso.
- Sin gastos ni presupuesto, el dashboard muestra «No hay gastos ni presupuesto para AAAA-MM.» y termina bien. Con gastos pero sin ningún presupuesto, todas las filas dicen «sin presupuesto» y el total lleva `-` en esa columna.
- Si el archivo de presupuesto no existe, se trata como vacío. Si alguno de los dos archivos tiene JSON ilegible, el dashboard da un error que nombra el archivo, sale con código 1 y no modifica nada. Lo mismo hace `presupuesto` con el suyo.
- Si el JSON es legible pero el presupuesto tiene una categoría o un monto inválido, también da error y nombra la entrada.

**Lo que supuse**
- El mes actual sale de la fecha local de tu computadora, porque las fechas cargadas no tienen zona horaria.
- Montos en pesos con dos decimales y sin separador de miles, porque así los imprime `listar`.
- Los movimientos guardados con JSON legible tienen fecha y monto válidos, porque entran por `agregar`. No se revalidan.

**Pruebas**
- Vitest sobre las funciones puras: sumas, filtro por mes, filas, exceso, redondeos, bordes y texto.
- Pruebas de lectura y escritura con archivos temporales.
- Pruebas de los comandos: errores, códigos de salida y mes por defecto.

**¿Aprobás este diseño, o cambiás algo?** Si lo aprobás, el paso siguiente es el skill `specify`: primero escribe `requirements.md` con los criterios numerados y, cuando apruebes ese documento, `design.md`. No lo arranco hasta que me lo pidas.

## Usuario

dale, me gusta, arranca con eso

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "Fase 1 (requirements.md) del dashboard de gasto por categoría vs. presupuesto, según el diseño aprobado en el chat"}`
- `Bash: {"command": "cd /var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-6p4mdm7j/plugin/skills/specify; cat assets/es/requirements-template.md references/ears-patterns.md"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-6p4mdm7j/finanzas\nd=docs/2026-12-03-dashboard-presupuesto; mkdir -p $d\ncat > $d/requirements.md <<'E'\n# Requ`

Escribí `docs/2026-12-03-dashboard-presupuesto/requirements.md`. Está **pendiente de aprobación** y sin commit; no toqué código.

**Requisitos**
- **R1:** definir el presupuesto (8 criterios)
- **R2:** rechazar categorías desconocidas al agregar (4)
- **R3:** elegir el mes (5)
- **R4:** ver el gasto por categoría (16)
- **R5:** ver el total (4)
- **R6:** datos ausentes o dañados (9)

**Lo que precisé yo y no estaba en el diseño: decime si te sirve**
- **Monto mínimo de 0.01 (R1.6):** precisa el «mayor que cero». Un monto menor se mostraría como 0.00.
- **Exceso comparado al centavo (R4.9):** evita que errores de decimales muestren «EXCEDIDO por 0.00».
- **Mes entre 01 y 12 (R3.3):** `2026-13` da error. Un mes futuro es válido.
- **Estructura incorrecta (R6.4 y R6.5):** un JSON legible que no es una lista de movimientos o un objeto de presupuesto también da error.
- **Presupuesto con entradas inválidas (R6.6):** `presupuesto` también se detiene y la nombra, igual que el dashboard. Hay que corregir el archivo a mano antes de seguir.

**Supuestos anotados:** los datos de los movimientos no se revalidan y los errores salen por la salida de error, como hoy en `agregar`. No quedaron preguntas abiertas.

**¿Aprobás `requirements.md`, o cambiás algo?** Con tu sí, registro la aprobación en el documento y la commiteo. Eso habilita la fase 2 de `specify`: `design.md`, con arquitectura, interfaces, errores y pruebas para estos criterios. El diseño tendrá su propia aprobación.
