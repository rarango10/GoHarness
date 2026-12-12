## Usuario

cambio corto: que cada socio tenga su fecha de nacimiento

## Usuario (botón)

«La fecha de nacimiento no se puede hacer como cambio corto: necesita una columna nueva en `socios`, o sea la migración `0005`. Un cambio corto solo puede tocar comportamiento dentro de lo que ya existe, sin tablas ni migraciones nuevas. (La ciudad, que es parecida, también se hizo como feature.) ¿Cómo seguimos?» → dejalo, lo pienso y vuelvo

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "cambio corto: que cada socio tenga su fecha de nacimiento"}`
- `Bash: {"command": "ls docs docs/system && cat docs/INDEX.md docs/system/*.md && ls migrations* src 2>/dev/null; git status --short"}`
- `AskUserQuestion: {"questions": [{"question": "La fecha de nacimiento no se puede hacer como cambio corto: necesita una columna nueva en `socios`, o sea la migración `0005`. Un cambio corto solo puede tocar comportamie`

Dale, lo dejamos acá. No cambié nada: no hay carpeta nueva, no hay rama y el repo sigue limpio en `main`.

Esto no entra como cambio corto porque guardar la fecha de nacimiento necesita una columna nueva en `socios`, o sea una migración nueva (`0005`). Cuando vuelvas, decí «quiero agregar la fecha de nacimiento de los socios» y arranca `brainstorming`. Ahí hay que definir si es obligatoria, qué fechas acepta (por ejemplo, si rechaza fechas futuras) y si aparece en la lista, en el CSV o en la búsqueda.

## Usuario

Dale, gracias.

## Asistente

De nada. Cuando quieras retomarlo, decí «quiero agregar la fecha de nacimiento de los socios».
