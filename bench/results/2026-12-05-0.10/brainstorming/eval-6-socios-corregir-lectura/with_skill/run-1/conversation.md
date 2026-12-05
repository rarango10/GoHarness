## Usuario

Quiero poder corregir los datos de un socio ya anotado.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero poder corregir los datos de un socio ya anotado."}`
- `Bash: {"command": "cd \"$PWD\"; ls docs docs/system; cat docs/INDEX.md; cat docs/system/*; cat docs/pendientes.md 2>/dev/null; git branch -a; git remote -v; ls src end2end 2>/dev/null; ls migrations db 2>/d`
- `Bash: {"command": "cd \"$PWD\"; cat docs/system/dominio.md docs/system/data.md docs/system/servidor.md; sed -n '/## Invariantes/,$p' docs/system/cliente.md; grep -n \"Estado\\|cerrado\" docs/*/tasks.md | gr`
- `AskUserQuestion: {"questions": [{"question": "Al corregir un socio ya anotado, ¿qué campos se pueden cambiar? (Hoy el alta tiene nombre, apellido, documento, email, teléfono y ciudad; la lista no muestra email ni telé`

Me quedo acá hasta que respondas. La pregunta abierta es la primera de varias:

**¿Qué campos se pueden corregir?**
1. **Los seis.** Todo lo que se carga en el alta, documento incluido. Se valida igual que el alta, y el documento sigue siendo único entre los activos sin contar al propio socio.
2. **Todos menos el documento.** El documento queda fijo. Si está mal, el socio se da de baja y se anota de nuevo.
3. **Solo los que se ven en la lista.** Nombre, apellido, documento y ciudad. Email y teléfono no se editan, y la API no necesita mostrarlos.

Después de esa quedan otras decisiones, que voy a preguntar de a una:
- **Dónde se edita:** en la misma fila, reusando el formulario de alta, o en un formulario aparte.
- **Si se puede corregir a un socio dado de baja.**
- **Qué pasa si dos personas editan al mismo socio a la vez.**
- **Qué se ve después de guardar** (foco, avisos, búsqueda) y **qué pasa ante una falla.**

Con eso respondido te presento el diseño para que lo apruebes. No escribo spec ni código antes de eso.

