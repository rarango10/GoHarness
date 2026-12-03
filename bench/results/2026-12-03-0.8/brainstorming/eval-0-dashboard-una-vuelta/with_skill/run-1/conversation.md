## Usuario

Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero que la app tenga un dashboard donde vea cuánto llevo gastado por categoría este mes comparado con mi presupuesto."}`
- `Bash: {"command": "git ls-files; cat docs/pendientes.md package.json; for f in $(git ls-files src test tests | head -20); do echo \"== $f\"; cat $f; done; ls -a . docs; cat README.md; cat *.json | head -0; `

Antes de diseñar, revisé el repo:

- **Lo que ya sirve:** hay una CLI con `agregar` y `listar [AAAA-MM]`, seis categorías fijas y `delMes`, una función pura que filtra por mes.
- **Lo que falta:** el presupuesto no existe en ningún lado, ni el dato ni cómo cargarlo. Tampoco hay interfaz visual ni dependencias de runtime.
- **Un detalle que afecta los totales:** `agregar` no valida la categoría. Hoy acepta «comida» o «Vivienda», así que pueden aparecer gastos fuera de las seis.
- **Backlog:** `docs/pendientes.md` todavía no existe, así que no hay nada abierto para sumar.

Quedan varias decisiones abiertas, que vamos viendo de a una:

1. Qué forma tiene el dashboard y, si hay pantalla, si sigue alguna referencia visual.
2. Cómo se define el presupuesto: por categoría o total, fijo o distinto cada mes, y cómo se carga y edita.
3. Qué se muestra si una categoría no tiene presupuesto, no tiene gastos o se pasó.
4. Qué se hace con las categorías desconocidas.
5. Si muestra solo el mes actual o también otros, y cuándo se actualiza.

Empiezo por la primera, que define buena parte del resto.

**¿Dónde querés ver el dashboard?**

- **A. En la terminal (mi recomendación):** un comando como `finanzas dashboard`, que imprime una tabla con gastado, presupuesto, porcentaje y una barra de texto por categoría. Es lo más chico, encaja con lo que ya existe y no necesita dependencias. Sin pantalla, el paso 7 (e2e) no aplica.
- **B. Un HTML estático:** el comando genera un archivo que abrís en el navegador. Permite mejores gráficos, pero es una foto que hay que regenerar. Suma el paso 7 con Playwright y habría que ver la referencia visual.
- **C. Una app web local:** un comando levanta un servidor y la página muestra los datos actuales cada vez que la recargás. Es lo más cercano a un dashboard clásico y lo más grande. También suma el paso 7 y la referencia visual.
