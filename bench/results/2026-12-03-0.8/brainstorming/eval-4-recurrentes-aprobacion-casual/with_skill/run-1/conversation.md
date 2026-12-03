## Usuario

¿Cómo deberíamos manejar las transacciones recurrentes, tipo Netflix o el gym, para que no tenga que categorizarlas cada mes a mano?

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "¿Cómo deberíamos manejar las transacciones recurrentes, tipo Netflix o el gym, para que no tenga que categorizarlas cada mes a mano?"}`
- `Bash: {"command": "git ls-files; git log --stat -3 | head -40; cat package.json README* docs/pendientes.md; find src test tests -name '*.ts' | xargs tail -n +1; find . -name '*.json' -not -path './node_modu`

Miré el repo y hoy no existe nada para recurrentes. `agregar` recibe todo a mano, con la categoría como cuarto argumento. Si la omitís, queda en `Otros`. Cada movimiento se guarda suelto, sin relación con los de meses anteriores. Tampoco hay backlog (`docs/pendientes.md` no existe), así que no hay nada previo que sumar.

"Recurrentes" puede apuntar a dos problemas distintos, y las soluciones cambian bastante:

| | Qué te ahorra | Cómo se vería |
|---|---|---|
| **A. Categoría automática** | Elegir la categoría | Seguís cargando el gasto (`agregar 2026-12-03 Netflix 4500`), pero si omitís la categoría, la CLI sabe que Netflix es `Ocio` |
| **B. Carga automática** | Cargar el gasto | Definís una vez «Netflix, 4500, día 3, Ocio» y un comando genera los movimientos del mes |
| **C. Las dos** | Ambas cosas | B para montos fijos y A para el resto |

**Mi recomendación es A.** Es lo que pediste literalmente («que no tenga que categorizarlas»), y sirve para cualquier gasto repetido aunque cambien el monto o la fecha. B agrega problemas propios: precios que cambian, suscripciones canceladas, duplicados si corrés el comando dos veces y gastos registrados que quizá no ocurrieron. Se puede sumar después como otra feature.

**¿Qué te molesta hoy: elegir la categoría (A), cargar el gasto entero (B) o las dos cosas (C)?**

Después quedan por definir, de a una, cosas como de dónde sale la categoría (reglas tuyas o tu historial) y qué cuenta como «el mismo» gasto. Con eso te presento el diseño para que lo apruebes. Si lo aprobás, el paso siguiente es `specify`, que lo convierte en `requirements.md`. Hasta entonces no escribo código ni archivos.

## Usuario

A, elegir la categoría es lo que me molesta.

## Asistente

Perfecto, queda **A** (lo pediste vos): vos cargás el gasto y la CLI pone la categoría. La carga automática queda fuera.

La siguiente decisión es **de dónde saca la CLI la categoría cuando la omitís**:

1. **De tu historial (recomendada).** Busca el último movimiento con la misma descripción y copia su categoría. Categorizás Netflix una vez y desde ahí se repite. No hay nada que configurar ni otro archivo que mantener, y para corregirla alcanza con cargar el próximo con la categoría correcta. La contra es que un error también se repite hasta que lo corrijas.
2. **De reglas que definís vos.** Por ejemplo, «si contiene `netflix`, `Ocio`». Es más explícito y cubre variantes como `NETFLIX.COM 866`, pero hay que crear, guardar y mantener las reglas.
3. **Reglas primero, historial después.** Cubre más casos, pero es la más grande. Hoy no veo qué la justifique.

Recomiendo la 1 porque escribís las descripciones a mano, así que es probable que las repitas casi igual. Si en cambio las pegás del resumen del banco, con códigos que varían, conviene la 2.

Hay un detalle del código que afecta a la 1: hoy, omitir la categoría guarda `Otros`, y en el archivo no se distingue de un `Otros` elegido a propósito. Si vamos por historial, vemos después cómo tratarlo.

**¿Cuál preferís: 1, 2 o 3?**

## Usuario

1, del historial.

## Asistente

Queda **historial** (lo elegiste vos). Ahora, el detalle de `Otros`.

Si cargás Netflix sin categoría y no hay historial, se guarda como `Otros`. Si más tarde cargás uno como `Ocio` y el siguiente sin categoría, se copia `Ocio`, sin problema. El caso conflictivo es el inverso: un `Otros` que quedó por omisión y es el más reciente, por ejemplo por cargas viejas, anteriores a esta feature.

**¿Qué hacemos con los `Otros` al buscar en el historial?**

1. **Ignorarlos (recomendada).** Se copia la última categoría que no sea `Otros`; si no hay ninguna, queda `Otros`. Un olvido viejo nunca tapa una categoría real, y no cambia el formato del archivo. La contra es que, si un gasto que era `Ocio` pasa a ser `Otros` a propósito, tenés que escribir `Otros` cada vez.
2. **Tratarlos como cualquier otra categoría.** Se copia siempre la última, sea cual sea. Es más simple de explicar, pero un `Otros` por olvido se repite hasta que lo corrijas.
3. **Guardar si la categoría fue elegida o puesta por omisión.** Distingue los dos casos de acá en adelante, pero agrega un campo al archivo y los movimientos viejos siguen siendo ambiguos.

Recomiendo la 1: `Otros` casi siempre significa «no la categoricé», y reclasificar algo a `Otros` debería ser raro.

**¿1, 2 o 3?**

## Usuario

1, ignorarlos.

## Asistente

Queda **ignorar los `Otros`** (lo elegiste vos). Sigue **qué cuenta como «el mismo» gasto** al comparar descripciones:

1. **Igual, salvo mayúsculas, tildes y espacios sobrantes (recomendada).** `Netflix`, `netflix` y ` NETFLIX ` coinciden, igual que `Café` y `cafe`. `Netflix` y `Netflix diciembre` no coinciden. Es predecible: nunca asigna la categoría de un gasto distinto. La contra es que una variante nueva se categoriza a mano la primera vez.
2. **Exactamente igual.** Es lo más simple, pero `netflix` y `Netflix` serían gastos distintos, y vas a tropezar con eso al tipear.
3. **Parcial: que una descripción contenga a la otra.** Reconoce `Netflix diciembre`, pero también confunde: `Gas` coincidiría con `Gaseosa`, y la categoría equivocada se guardaría y se seguiría copiando.

Recomiendo la 1: si no reconoce un gasto, queda en `Otros` y lo ves. Si lo confunde con otro, el error puede pasar inadvertido.

La comparación no cambiaría lo guardado: la descripción queda tal como la escribiste.

**¿1, 2 o 3?**

## Usuario

1, igual salvo mayúsculas, tildes y espacios.

## Asistente

Con eso ya puedo presentarte el diseño.

## Diseño: categoría automática desde el historial

Al correr `agregar` sin categoría, la CLI busca movimientos con la misma descripción y copia la categoría del más reciente que no sea `Otros`. Si no hay ninguno, usa `Otros`, como hoy. Si escribís una categoría, siempre gana la tuya.

```
$ finanzas agregar 2026-11-03 Netflix 4500 Ocio
Movimiento agregado.
$ finanzas agregar 2026-12-03 netflix 4900
Movimiento agregado. Categoría: Ocio (según tu historial)
```

**Lo pediste o elegiste vos**
- Automatizar solo la categoría, no la carga del gasto.
- Sacarla del historial e ignorar los `Otros`.
- Comparar sin distinguir mayúsculas, tildes ni espacios sobrantes.

**Lo decidí yo, decime si va**
- **El más reciente** es el de mayor `fecha`, no el último cargado. Ante la misma fecha, gana el último cargado. Si cargás un gasto atrasado, también se miran los de fecha posterior.
- **Aviso:** se muestra la categoría copiada, para que notes un error. Sin coincidencias: `Categoría: Otros (sin historial)`. Si la escribiste vos, el mensaje no cambia.
- **Categorías desconocidas:** hoy `agregar` acepta cualquier texto, como `Osio`. El historial las ignora para no propagar errores de tipeo. Validar lo que escribís queda fuera; podría ir al backlog.
- **Código:** una función pura en `movimientos.ts` recibe la descripción y el historial y devuelve la categoría. `cli.ts` solo la usa y muestra el aviso. El formato del JSON no cambia y no hay dependencias nuevas.

**Lo supuse**
- Los movimientos ya guardados no se recategorizan, porque hablaste de los de cada mes.
- Una categoría vacía (`""`) cuenta como omitida, porque tampoco elige ninguna.
- Los espacios repetidos en el medio cuentan como uno, porque los entiendo como «sobrantes».
- `ñ` y `n` siguen siendo letras distintas, porque la virgulilla no es una tilde en sentido estricto.

**Tests:** unitarios con Vitest sobre la función pura (coincidencias, `Otros`, categorías desconocidas, fechas y empates, sin historial) y uno de la CLI con un archivo temporal para el aviso y la prioridad de la categoría escrita. No tiene interfaz, así que no lleva e2e.

**¿Aprobás este diseño o cambiarías algo?** Si lo aprobás, el paso siguiente es `specify`, que lo convierte en `requirements.md` con criterios de aceptación numerados. No lo arranco hasta que lo pidas.

## Usuario

sí, está bien, hazlo así.

## Asistente

El diseño queda **aprobado** tal como está, incluidas mis decisiones y los supuestos.

El paso siguiente es **`specify`**, que escribe primero `requirements.md` y, cuando lo apruebes, `design.md`, en `docs/2026-12-03-<feature>/`. Tomo tu «hazlo así» como aprobación del diseño, así que no escribí código ni archivos.

Cuando quieras seguir, decime **«escribamos el spec»**.
