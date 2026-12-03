## Usuario

Del brainstorm quedó aprobado esto para el dashboard: un comando de CLI que para un mes dado muestra por categoría gastado, presupuestado, % usado y una alerta si pasa el 100%; las categorías que tienen gasto pero no presupuesto (o al revés) se muestran igual marcadas como "sin definir"; el cálculo va en una función pura testeable, separada de la impresión. Pasemos a la spec.

## Asistente

- `Skill: {"skill": "goharness:specify"}`
- `Bash: {"command": "git ls-files; cat package.json docs/pendientes.md; for f in $(git ls-files | grep -E '\\.(ts|md)$' | grep -v -E 'CLAUDE|pendientes'); do echo \"== $f\"; cat $f; done; find . -name '*.json`

Antes de escribir `requirements.md` necesito cerrar algunos huecos: sin estos datos no puedo escribir criterios verificables. Todavía no creé ningún archivo. Podés contestar con «dale con todo» o marcar solo lo que cambiarías.

**Las que definen el alcance**

1. **¿De dónde sale el presupuesto?** Hoy el código solo tiene movimientos.
   - **a)** Lo editás a mano en un archivo JSON local y el comando solo lo lee. *(Recomendada: no suma otro comando a lo aprobado.)*
   - **b)** Se carga con un comando nuevo, por ejemplo `finanzas presupuestar Comida 80000`.
2. **¿Es fijo o cambia por mes?**
   - **a)** Un monto por categoría, igual para todos los meses. *(Recomendada: es lo más simple. El costo es que, si lo cambiás, los meses viejos se recalculan con el monto nuevo.)*
   - **b)** Un monto por categoría y por mes.

**Las que definen qué se muestra**

3. **«Sin definir»: ¿en qué columnas va?** Propongo:

   | Caso | Gastado | Presupuestado | % usado | Alerta |
   |---|---|---|---|---|
   | Gasto sin presupuesto | el monto | `sin definir` | `sin definir` | no |
   | Presupuesto sin gasto | `sin definir` | el monto | `sin definir` | no |

   En el segundo caso, la alternativa es mostrar gastado `0.00` y `0%`, que es aritméticamente cierto. Seguí lo aprobado («o al revés»).
4. **Presupuesto en 0:** ¿es válido? Propongo que no: se rechaza como inválido y el monto debe ser mayor que 0. Así se evita la división por cero.
5. **Porcentaje y alerta:** propongo mostrar un decimal (`87.5%`) y comparar con el valor **sin redondear**. Con 100% exacto no hay alerta; con 100,01% sí, aunque se vea `100.0%`. El texto sería `ALERTA` al final de la fila.
6. **Categorías sin gasto ni presupuesto, y orden:** propongo no mostrarlas y ordenar alfabéticamente, sin fila de total.
7. **Categorías fuera de las seis conocidas:** hoy `agregar` no valida la categoría, así que puede haber un `Comdia` guardado. Propongo mostrarla como una fila más, sin presupuesto, para no esconder gasto. Validarla en `agregar` queda fuera de esta feature.

**Las de entrada y errores**

8. **El comando:** propongo `finanzas dashboard <AAAA-MM>`, con mes obligatorio. Si falta o es inválido (`2026-13`), error por stderr y código de salida 1, como ya hace `agregar`.
9. **Código de salida con alertas:** propongo 0, porque pasarse del presupuesto es información y no un error. Solo cambiaría si un script tuyo depende de eso.
10. **Mes sin nada para mostrar** (ni gasto ni presupuesto): propongo el mensaje `Sin datos para AAAA-MM.` y código 0.
11. **Presupuesto ausente o inválido:** propongo que, si no existe, se tome como «ninguna categoría tiene presupuesto». Si existe pero está mal formado, error por stderr y código 1, sin mostrar una tabla parcial.

Con tus respuestas escribo `requirements.md` en `docs/2026-12-03-dashboard-presupuesto/` y te lo presento para aprobar. Ese sí habilita la fase 2, `design.md`.

## Usuario

Dale con todo, me gustan todas las recomendadas.

## Asistente

- `Bash: {"command": "cd ../plugin/skills/specify; cat assets/es/requirements-template.md references/ears-patterns.md"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-_96hixw0/finanzas\nd=docs/2026-12-03-dashboard-presupuesto; mkdir -p $d\ncat > $d/requirements.md <<'E'\n# Requ`

Escribí `docs/2026-12-03-dashboard-presupuesto/requirements.md`, pendiente de tu aprobación y sin commitear.

**Requirements (28 criterios)**
- **R1:** Resumen del mes por categoría.
- **R2:** Alerta de presupuesto superado.
- **R3:** Categorías con un dato sin definir.
- **R4:** Mes pedido y códigos de salida.
- **R5:** Lectura del presupuesto.

**Supuestos que conviene mirar**
- Una categoría del presupuesto fuera de las seis conocidas también se muestra. Es la contraparte de lo que acordamos para el gasto.
- Los nombres se comparan exactos: `comida` y `Comida` son distintas.
- Los movimientos guardados ya tienen montos válidos, porque `agregar` los valida.
- La ruta y la forma exacta del JSON de presupuesto, los encabezados y el ancho de las columnas quedan para el diseño.
- La función pura, separada de la impresión, quedó anotada como acordada. Es el «cómo», así que se concreta en `design.md`.

**Fuera de alcance:** comando para cargar presupuesto, presupuestos por mes, fila de total y validar la categoría en `agregar`.

No quedaron preguntas abiertas.

**¿Aprobás `requirements.md`?** Con tu sí, registro la aprobación en el encabezado y la commiteo. Eso habilita la fase 2, donde estos criterios se convierten en `design.md`, con su propia aprobación.

## Usuario

Aprobado, seguí con el diseño.

## Asistente

- `Bash: {"command": "d=docs/2026-12-03-dashboard-presupuesto\nsed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-03)/' $d/requirements.md && git add $d/requirements.md && git commit `
- `Bash: {"command": "d=docs/2026-12-03-dashboard-presupuesto\ncat > $d/design.md <<'E'\n# Design — Dashboard de presupuesto\n\n> Requirements: [`./requirements.md`](./requirements.md)\n> Estado: pendiente de `

Aprobación de `requirements.md` registrada y commiteada en `main` (`154fcaf`). Corrijo un dato de mi mensaje anterior: los criterios son **30**, no 28.

Al releer los requirements no encontré contradicciones ni criterios que agregar. El diseño está en `docs/2026-12-03-dashboard-presupuesto/design.md`, pendiente de tu aprobación y sin commitear.

**Cómo queda**
- **Cálculo:** `resumir` es una función pura en `src/resumen.ts`. El formato (`src/formato.ts`) y la validación del presupuesto (`src/presupuesto.ts`) también son puros.
- **Orquestación:** `src/dashboard.ts` devuelve código, stdout y stderr, y `cli.ts` solo los vuelca.
- **Sin dependencias nuevas.**
- **Superficie no navegable:** el paso 7 (e2e) no aplica.

**Decisiones que conviene mirar**
1. **Archivo de presupuesto:** `data/presupuesto.json`, con forma `{ "Comida": 100000 }`. La ruta se cambia con `FINANZAS_PRESUPUESTO`. Como `data/` está en `.gitignore`, **no se versiona**.
2. **Alerta:** compara los montos con las sumas normalizadas. Sin eso, gastar 0,1 + 0,2 con un presupuesto de 0,3 dispararía una alerta falsa.
3. **Presupuesto con varios montos inválidos:** se informan todos juntos.
4. **Test del proceso real:** compila a un directorio temporal, para que la verificación no dependa del build. Hace `npm test` algo más lento.
5. **Archivo de movimientos corrupto:** queda como hoy (termina con una excepción), fuera de alcance.

**¿Aprobás `design.md`?** Con tu sí, registro la aprobación y la commiteo. Eso habilita el plan de tareas: `planning-tasks` lanza el workflow `tasks-fanout`, con un agente revisor por tarea en paralelo más un reductor y un escritor, así que es un paso más costoso. No lo arranco yo; se pide con «planeemos las tareas».

## Usuario

Aprobado.

## Asistente

- `Bash: {"command": "d=docs/2026-12-03-dashboard-presupuesto\nsed -i '' 's/^> Estado: pendiente de aprobación$/> Estado: aprobado (2026-12-03)/' $d/design.md && git add $d/design.md && git commit -qm \"Design`

`design.md` quedó aprobado (2026-12-03) y commiteado en `main` (`9467543`). Con `requirements.md`, también aprobado, la spec está lista para planificar.

El próximo paso es el plan de tareas, con el skill **`planning-tasks`**. Revisa la spec y, si está completa, te consulta antes de lanzar el workflow `tasks-fanout`, que escribe `tasks.md`. No lo arranqué: decí «planeemos las tareas» cuando quieras seguir.

Para la implementación (paso 5), falta instalar las dependencias: no existe `node_modules`, así que antes hay que correr `npm install`.
