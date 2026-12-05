## Usuario

Quiero poder corregir los datos de un socio ya anotado.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero poder corregir los datos de un socio ya anotado."}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-w39i2d9x/socios; ls docs docs/system; cat docs/system/*; cat docs/INDEX.md; cat docs/pendientes.md 2>/dev/null;`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-w39i2d9x/socios; git remote -v; for f in docs/*/tasks.md; do echo \"== $f\"; head -8 $f | grep -iE \"estado|cer`

Miré el contexto antes de preguntar:

- **Lo que está en curso:** no hay nada. Las cinco features dicen `cerrado` en `main`. Este clon no tiene remoto configurado, así que no pude hacer `git fetch` contra `origin/main` y lo revisé sobre la `main` local.
- **El backlog:** la única entrada `abierto` es P3, sobre la inyección de fórmulas en el CSV. No toca la edición, así que no la sumaría.
- **Lo que existe hoy:** la lista solo muestra número, nombre, apellido, documento, ciudad y fecha de alta. Email y teléfono se guardan, pero la API no los devuelve nunca: `servidor.md` dice que «no salen nunca». Para corregirlos, la pantalla tiene que poder leerlos, y eso cambiaría esa regla.

Por eso la primera pregunta es sobre los campos:

**¿Qué datos de un socio se tienen que poder corregir?**

- **a)** Los seis del alta: nombre, apellido, documento, email, teléfono y ciudad. Para email y teléfono hace falta una ruta nueva que devuelva un socio con todos sus datos, solo para editarlo. La lista y el CSV seguirían sin mostrarlos.
- **b)** Solo los que ya se ven en la lista: nombre, apellido, documento y ciudad. Email y teléfono no se tocan y la regla de que no salen queda igual.
- **c)** Otra combinación. Decime cuál.

Ninguna opción incluye el número ni la fecha de alta. Eso lo decidí yo: el número lo pone la base y la fecha registra cuándo entró la persona, así que no los veo como «datos a corregir». Avisame si pensás distinto.
