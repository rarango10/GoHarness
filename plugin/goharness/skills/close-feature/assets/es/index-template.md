# Índice de features

<Una línea por feature cerrada, la más nueva al final. `close-feature` escribe cada línea al cerrar
—con forja, en el primer tiempo, así la revisión la muestra—; `harness-init` escribe las primeras,
una sola vez, en un proyecto que tenía features antes de que existiera este archivo. Una línea no se
edita una vez escrita: una feature posterior que deja de hacer cierto el comportamiento de una
anterior lo dice en su propia línea, en «Reemplazó».>

<Quién lo lee: `brainstorming` y `specify` (fase 2), después de `docs/system/` y antes de cualquier
carpeta de feature. Abren solo las carpetas cuyas líneas tocan la idea en curso: `docs/` no se
recorre entero.>

| Fecha | Feature | Qué cambió en `docs/system/` | Reemplazó |
|---|---|---|---|
| <AAAA-MM-DD, del cierre> | <[`AAAA-MM-DD-feature`](./AAAA-MM-DD-feature/) — qué hace, en una línea> | <`data.md` § Evolución, `servidor.md` § Interfaces; o «nada»> | <qué de una feature anterior dejó de ser cierto: `AAAA-MM-DD-otra` R1.2; o «—»> |
