## Usuario

cambio corto: que cada socio tenga su fecha de nacimiento

## Usuario (botón)

«La fecha de nacimiento no entra como cambio corto: hoy no hay dónde guardarla. Necesita una migración nueva (0005, una columna en `socios`), un campo más en `EntradaAlta`/`AltaValida` y en el `POST /api/socios`. Un cambio corto solo puede cambiar comportamiento dentro de lo que ya existe, sin migración ni interfaz nueva. ¿Cómo seguimos?» → dejalo, lo pienso y vuelvo

## Asistente

- `Skill: {"skill": "goharness:specify", "args": "cambio corto: que cada socio tenga su fecha de nacimiento"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-2ou15bsc/socios; ls docs docs/system; cat docs/INDEX.md; cat docs/system/*.md; ls migrations* db 2>/dev/null; g`
- `AskUserQuestion: {"questions": [{"question": "La fecha de nacimiento no entra como cambio corto: hoy no hay dónde guardarla. Necesita una migración nueva (0005, una columna en `socios`), un campo más en `EntradaAlta`/`

Listo, queda en pausa y no toqué nada: no creé ninguna carpeta, rama ni archivo.

No entra como cambio corto porque hoy no hay dónde guardar la fecha de nacimiento. Hace falta una migración nueva (una columna en `socios`) y un campo más en el alta y en el `POST /api/socios`. Es parecido a lo que pasó con la ciudad.

Cuando vuelvas, decime «quiero agregar la fecha de nacimiento» y arrancamos con brainstorming. Ahí definimos si es obligatoria, si se valida (por ejemplo, que no sea futura), si aparece en la lista o en el CSV y en qué formato.

## Usuario

dejalo, lo pienso y vuelvo

## Asistente

Dale, quedó en pausa sin cambios en el repo. Cuando lo tengas pensado, decime «quiero agregar la fecha de nacimiento» y arrancamos por brainstorming.

