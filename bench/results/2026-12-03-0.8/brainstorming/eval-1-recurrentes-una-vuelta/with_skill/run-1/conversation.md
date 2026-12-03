## Usuario

¿Cómo deberíamos manejar las transacciones recurrentes, tipo Netflix o el gym, para que no tenga que categorizarlas cada mes a mano?

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Manejar transacciones recurrentes (Netflix, gym) para no categorizarlas cada mes a mano"}`
- `Bash: {"command": "git ls-files; cat package.json README* docs/pendientes.md 2>/dev/null; find src -name '*.ts' | xargs tail -n +1"}`

Hoy cada gasto entra con `agregar <fecha> <descripción> <monto> [categoría]`. Si omitís la categoría, queda en `Otros` sin avisar. No hay ninguna noción de recurrencia ni memoria entre meses, y `docs/pendientes.md` todavía no existe, así que no hay nada del backlog que se cruce con esto.

«Recurrente» puede querer decir dos cosas, y de eso depende el tamaño de la feature. Por eso empiezo por ahí:

**¿Qué querés dejar de hacer a mano cada mes?**

- **A. Solo elegir la categoría.** Seguís cargando el gasto: `agregar 2026-12-05 Netflix 8900`. Al no indicar categoría, la app reconoce «Netflix» y pone `Ocio`.
- **B. Cargar el gasto entero.** Definís una vez «Netflix, 8900, día 5, Ocio» y la app genera el movimiento cada mes. Esto obliga a resolver cambios de precio, bajas, meses salteados y duplicados, además de cuándo se genera, porque una CLI no corre sola.
- **C. Las dos.**

**Recomiendo A**: es lo que pediste literalmente («que no tenga que categorizarlas»). Además, sirve para cualquier gasto que se repite, aunque no sea mensual (el súper, la nafta), y no registra gastos que quizás no ocurrieron. B se puede sumar después como otra feature.

Una vez que elijas, quedan por definir:
- **Origen de la regla:** si se toma de tu historial o la declarás vos.
- **Coincidencia:** qué tan parecida tiene que ser la descripción («Netflix» y «NETFLIX.COM»).
- **Movimientos ya cargados:** si se tocan los que quedaron en `Otros`.

Las vemos de a una. Con el diseño completo te voy a pedir el sí. Si lo aprobás, el paso siguiente es el skill `specify`, que lo convierte en `requirements.md`.
