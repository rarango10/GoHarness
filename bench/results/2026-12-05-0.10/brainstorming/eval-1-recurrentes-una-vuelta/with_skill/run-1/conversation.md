## Usuario

¿Cómo deberíamos manejar las transacciones recurrentes, tipo Netflix o el gym, para que no tenga que categorizarlas cada mes a mano?

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Transacciones recurrentes (Netflix, gym) para no categorizarlas a mano cada mes"}`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-kepwpla9/finanzas; ls -R docs src 2>/dev/null | head -50; cat docs/system/* docs/INDEX.md docs/pendientes.md 2>`
- `Bash: {"command": "cd /private/var/folders/nf/pn_wl51x55dbxmwfqn07tjm40000gn/T/goharness-bench-kepwpla9/finanzas; ls -a; ls docs 2>&1; cat src/*.ts; ls test* tests 2>/dev/null"}`

Ya miré el repo: hoy `agregar` recibe la categoría como argumento opcional (si no la pasás, queda `Otros`). No hay datos de ninguna otra cosa: no existe `docs/`, ni backlog, ni features cerradas (la primera feature quedó solo como commit). Así que no hay nada previo que choque con esta idea.

Antes de proponer un enfoque necesito entender qué es lo que hoy te cansa, porque «recurrentes» puede querer decir dos cosas bastante distintas:

**¿Cuál de estas describe mejor el problema?**

- **A) Recordar la categoría.** Cada mes cargás «Netflix» a mano igual, y lo que querés es que la CLI se acuerde de que Netflix es `Ocio` sin tener que escribirlo. Sería una regla del tipo «descripción → categoría» que se aplica sola al agregar.
- **B) No cargarlo directamente.** Querés declarar una vez «Netflix, $X, `Ocio`, todos los meses» y que el movimiento aparezca solo en cada mes, sin escribir `agregar`.
- **C) Las dos cosas.**

Te recomiendo empezar por **A** si el dolor de verdad es categorizar, como dice tu pregunta. Es más chica y no tiene que resolver las preguntas difíciles de B: qué hacer cuando cambia el monto, qué día del mes, cómo evitar que se genere dos veces o cómo dar de baja una suscripción. Pero eso lo decidís vos.

