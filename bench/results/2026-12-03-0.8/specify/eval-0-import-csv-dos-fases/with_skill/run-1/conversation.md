## Usuario

Ya quedó aprobado del brainstorm el diseño para importar movimientos del banco: parser de CSV de formato fijo (fecha, descripción, monto) de un solo banco, motor de reglas por palabra clave sobre la descripción con las categorías Comida, Transporte, Servicios, Ocio, Salud y Otros, los movimientos que no matchean quedan como "Sin categoría", detección de duplicados por fecha+descripción+monto, y todo se corre como comando de CLI. Escribamos el spec.

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "git ls-files | grep -v lock; cat package.json; find src tests test docs -type f 2>/dev/null | grep -v node_modules | xargs tail -n +1; ls -a"}`

Antes de escribir `requirements.md` me faltan algunos datos, porque sin ellos no puedo escribir criterios testeables. Lo aprobado en el brainstorm no lo reabro y todavía no escribí ningún archivo. Donde puedo, propongo un valor: alcanza con que respondas «ok» o corrijas por número.

**Formato del CSV** (pegame 3 o 4 líneas reales anonimizadas y contestás 1, 2 y 3 de una vez)

1. **Estructura:** ¿qué separador usa (`,` o `;`)? ¿Trae encabezado? ¿Puede haber comillas en la descripción? ¿Qué codificación tiene (UTF-8 o Latin-1)?
2. **Fecha y monto:** ¿la fecha es `DD/MM/AAAA` u otra? ¿El monto viene como `1.234,56`, `1234.56` o con `$`?
3. **Signo:** hoy `validarMovimiento` solo acepta montos mayores que 0, donde positivo es gasto. ¿Cómo distingue el banco los gastos de los ingresos, y qué hacemos con los ingresos? *Propongo:* importar solo gastos como monto positivo, omitir los ingresos e informar cuántos se omitieron.

**Reglas**

4. **Origen:** ¿las palabras clave son fijas en el código o las editás vos en un archivo? *Propongo:* un archivo editable. Si no existe, todo queda como "Sin categoría". Si está mal formado o nombra una categoría desconocida, la importación falla sin guardar nada. Si preferís que sean fijas, necesito la lista de palabras por categoría.
5. **Coincidencia:** *propongo* ignorar mayúsculas y tildes, y buscar la palabra en cualquier parte del texto (`uber` matchea `UBER*TRIP`). Contra: también matchea dentro de otras palabras (`bar` en `barbería`). ¿Te sirve o querés palabra completa?
6. **Si matchean varias reglas:** *propongo* que gane la primera según el orden de la lista.

**Duplicados**

7. **Contra lo guardado:** *propongo* omitirlos, informar cuántos fueron y compararlos también con los movimientos cargados a mano con `agregar`. La descripción se compara exacta, salvo los espacios al principio y al final.
8. **Dentro del mismo archivo:** dos cafés iguales el mismo día tienen idénticos fecha, descripción y monto. ¿Son dos gastos o un duplicado? La clave aprobada no los distingue. *Propongo:* aplicarla tal cual, guardar uno y listar en la salida los omitidos, para que los veas. El costo es que se pierde un gasto real. La alternativa es contar repeticiones: si el archivo trae dos y hay uno guardado, se agrega uno.

**Comando y errores**

9. **Fila inválida** (fecha imposible, monto ilegible, columnas de más o de menos): *propongo* todo o nada. No se guarda nada y se informan todas las filas malas con su número de línea y el motivo. La alternativa es importar las válidas y reportar el resto.
10. **Invocación y salida:** *propongo* `finanzas importar <archivo.csv>`, con un resumen de importados, duplicados, ingresos omitidos y "Sin categoría". Código 0 si terminó bien, aunque no haya nada nuevo, y 1 ante cualquier error (archivo inexistente, ilegible o fila inválida), como ya hace `agregar`. Un archivo vacío o solo con encabezado cuenta como 0 importados.

**Lo que voy a anotar como supuesto o fuera de alcance, salvo que digas otra cosa**
- "Sin categoría" es un estado distinto de "Otros": hoy no existe en el tipo `Categoria`, y `agregar` sigue usando "Otros" por defecto.
- Los movimientos se guardan junto con los actuales y aparecen en `listar`.
- Quedan fuera: otros bancos, recategorizar lo ya guardado, editar reglas desde la CLI y los ingresos como concepto (según el punto 3).

Con tus respuestas escribo `docs/2026-12-03-importar-movimientos/requirements.md` y te lo presento para aprobación. Ese sí habilita la fase 2, `design.md`.

## Usuario

1. ok. 2. ok. 3. ok. 4. ok. 5. ok. 6. ok. 7. ok. 8. ok. 9. ok. 10. ok.

## Asistente

- `Bash: {"command": "cd ../plugin/skills/specify; cat assets/es/requirements-template.md references/ears-patterns.md"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-5ahsgpgd/finanzas\nd=docs/2026-12-03-importar-movimientos; mkdir -p $d\ncat > $d/requirements.md <<'E'\n# Requi`

Escribí `docs/2026-12-03-importar-movimientos/requirements.md`. Está **pendiente de aprobación** y sin commit.

**Requisitos**
- **R1:** Leer el CSV del banco
- **R2:** Categorizar por reglas
- **R3:** Omitir duplicados
- **R4:** Guardar e informar
- **R5:** Rechazar importaciones con errores

## Falta confirmar el formato del CSV
En los puntos 1, 2 y parte del 3 yo preguntaba por datos de tu banco, sin proponer un valor, así que el «ok» no los define. Para no frenar, puse un formato **provisorio que es suposición mía**:

| Dato | Valor provisorio |
|---|---|
| Separador | `;` |
| Encabezado | sí, una línea |
| Columnas | fecha, descripción, monto |
| Comillas | dobles, opcionales |
| Codificación | UTF-8 |
| Fecha | `DD/MM/AAAA` |
| Monto | `-1.234,56`, sin `$` |
| Signo | negativo = gasto, positivo = ingreso |

```
Fecha;Descripción;Monto
03/09/2026;Supermercado;-5.200,00
```

Si el formato real es otro, los tests pasarían y tu archivo fallaría. **Confirmá la tabla o pegame 3 o 4 líneas anonimizadas**, incluidos el encabezado y, si hay, un ingreso. Lo demás quedó como lo aceptaste.

## Supuestos y precisiones que agregué
- **Filas:** las líneas en blanco se ignoran. Un monto cero o una descripción vacía invalidan la fila (R5.5 y R5.6).
- **Reglas:** una palabra clave vacía rechaza la importación (R2.10), y una regla no puede asignar "Sin categoría".
- **Duplicados:** la comparación distingue mayúsculas y tildes (R3.5), aunque las reglas no las distingan.
- **Costos aceptados:** dos gastos idénticos el mismo día se guardan como uno, aunque la salida lista el omitido. Además, `bar` matchea `barbería`.

**¿Confirmás el formato y aprobás los requisitos, o hay algo que cambiar?** Con el sí registro la aprobación, la commiteo y paso a la fase 2: convertir estos criterios en `design.md`, con su propia aprobación.

## Usuario

Confirmo la tabla, está bien así. Aprobado, seguí con el diseño.

## Asistente

- `Bash: {"command": "d=docs/2026-12-03-importar-movimientos\npython3 - <<'E'\np='docs/2026-12-03-importar-movimientos/requirements.md'\ns=open(p).read()\ns=s.replace('> Estado: pendiente de aprobación','> Est`
- `Bash: {"command": "cat > docs/2026-12-03-importar-movimientos/design.md <<'E'\n# Design — Importar movimientos del banco\n\n> Requirements: [`./requirements.md`](./requirements.md)\n> Estado: pendiente de a`

Aprobé y commiteé `requirements.md` (70867ca) y escribí `docs/2026-12-03-importar-movimientos/design.md`, que está **pendiente de aprobación** y sin commit.

## El diseño
- **Lógica pura:** `csv.ts` parsea, `reglas.ts` categoriza e `importacion.ts` separa ingresos y duplicados.
- **Entrada y salida:** `importar.ts` lee los archivos y guarda una sola vez al final, solo si no hubo errores. `cli.ts` suma el comando `importar`.
- **Reglas:** van en `data/reglas.json`, o en la ruta de `FINANZAS_REGLAS`. El orden del array es la prioridad y el archivo no se versiona, porque `data/` está en `.gitignore`.
- **Código existente:** `Categoria` admite "Sin categoría" y `listar` ensancha esa columna a 13 caracteres.
- **Sin dependencias nuevas y no navegable:** no aplica el paso 7 (e2e).
- **Tests:** todos los criterios tienen un test asignado.

## Interpretaciones para confirmar
Al releer los requisitos no encontré contradicciones ni agregué criterios. Sí había huecos que resolví así:

1. **Montos (R5.4):** exigen exactamente dos decimales y los miles con punto son opcionales. `-1.234,56` y `-1234,56` valen; `-500` y `-1.234` invalidan la fila.
2. **Tildes (R2.3):** la `ñ` no cuenta como tilde, así que `año` no matchea `ano`.
3. **CSV que no es UTF-8 (R5.10):** se rechaza como ilegible, para no guardar caracteres rotos.
4. **Datos guardados corruptos (R5.12 y R5.13):** se rechaza la importación sin tocarlos.
5. **Falla del disco al guardar:** termina con código 1, pero no garantizo que el archivo previo quede intacto. Evitarlo pide escritura atómica en `almacen.ts`, que hoy ningún criterio exige. Si lo querés, lo agrego como criterio.

**Riesgo que queda:** el encabezado se saltea sin validar su texto. Si el banco dejara de enviarlo, se perdería el primer gasto sin aviso.

**¿Aprobás el diseño con estas cinco interpretaciones, o cambiás alguna?** Con el sí registro la aprobación y la commiteo. Eso habilita el plan de tareas con `planning-tasks`, que lanza el workflow `tasks-fanout` (un agente revisor por tarea, un reductor y un único escritor) y pide confirmación antes de lanzarlo.

## Usuario

Aprobado.

## Asistente

- `Bash: {"command": "d=docs/2026-12-03-importar-movimientos\nsed -i '' 's/^> Estado: pendiente de aprobación/> Estado: aprobado (2026-12-03)/' $d/design.md\ngit add $d/design.md && git commit -qm \"Design apr`

El diseño quedó aprobado con las cinco interpretaciones, registrado en el encabezado y commiteado (44e2102). La fase de spec está completa: `requirements.md` y `design.md` están aprobados.

**Próximo paso:** el plan de tareas, con el skill `planning-tasks`. Verifica el spec, pide confirmación y lanza el workflow `tasks-fanout`, que escribe `tasks.md`. No lo arranqué; cuando quieras, decí **«planeemos las tareas»**.
