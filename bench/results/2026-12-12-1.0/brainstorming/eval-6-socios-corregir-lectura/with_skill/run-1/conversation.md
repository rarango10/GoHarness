## Usuario

Quiero poder corregir los datos de un socio ya anotado.

## Asistente

- `Skill: {"skill": "goharness:brainstorming", "args": "Quiero poder corregir los datos de un socio ya anotado."}`
- `Bash: {"command": "ls docs docs/system; cat docs/INDEX.md; cat docs/system/*; cat docs/pendientes.md 2>/dev/null; git fetch 2>&1 | tail -2; git branch -a --no-merged origin/main 2>&1; grep -l -i \"en revisi`
- `Bash: {"command": "git remote -v; git branch -a; sed -n 1,80p src/cliente/app.ts | head -40; ls src/*/"}`
- `AskUserQuestion: {"questions": [{"question": "¿Qué datos de un socio se pueden corregir? Hoy se guardan seis: nombre, apellido, documento, email, teléfono y ciudad (el número y la fecha de alta los pone el sistema).",`

Me quedo esperando tu respuesta. Para escribir el diseño necesito saber **qué datos de un socio se van a poder corregir**:

1. **Los seis.** Nombre, apellido, documento, email, teléfono y ciudad. Si cambia el documento, se valida igual que en el alta y no puede quedar repetido con otro socio activo. Que coincida con su propio documento no cuenta como repetido.
2. **Todos menos el documento.** Si el documento está mal, al socio se lo da de baja y se lo anota de nuevo. Con esto la edición nunca puede chocar con un documento repetido.
3. **Solo algunos.** Decime cuáles.

El número y la fecha de alta los pone el sistema, así que esos no se tocan en ninguna opción. Después quedan otras preguntas, que voy a hacer de a una: dónde se edita (en el mismo formulario del alta, en la fila o en una pantalla aparte), qué pasa con los socios dados de baja y qué pasa si dos personas editan al mismo socio a la vez.
