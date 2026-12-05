# Servidor

## Qué hace

Un único proceso Node (`node:http`, sin framework) que sirve la página, el JavaScript del cliente,
una API JSON y la descarga de la lista en CSV. Al arrancar lee la configuración, aplica las migraciones pendientes y empaqueta el
cliente en memoria con esbuild. Los casos de uso de `src/aplicacion/` juntan las reglas del dominio
con el repositorio; el manejador HTTP traduce sus resultados a códigos. Termina donde empieza el
navegador (`cliente.md`) y donde empieza la base (`data.md`).

## Unidades

| Unidad | Dónde | Responsabilidad |
|---|---|---|
| Caso de uso de alta | `src/aplicacion/alta-socio.ts` | Valida, consulta si el documento existe aunque haya otros errores, pone la fecha y guarda. Convierte `DocumentoDuplicado` en el mismo error de duplicado. |
| Caso de uso de baja | `src/aplicacion/baja-socio.ts` | Valida el motivo, pone la fecha local y da de baja. Resultado `hecha`, `inexistente` o `sin-motivo`. |
| Manejador HTTP | `src/servidor/app.ts` | Las rutas, la lectura del cuerpo, el orden de la lista y qué campos salen. |
| Arranque | `src/servidor/main.ts` | Lee `DATABASE_URL` y `PORT`, migra, empaqueta el cliente y escucha. Cierra con `SIGTERM`. |
| Servidor e2e | `end2end/servidor-e2e.ts` | Lo arranca Playwright: un Postgres descartable con Testcontainers y la app en el puerto 4173. |

## Interfaces

| Ruta | Respuesta |
|---|---|
| `GET /` | `200` con `src/cliente/index.html` |
| `GET /app.js` | `200` con el bundle del cliente |
| `GET /api/socios` | `200` `SocioListado[]`, solo activos, ya ordenado |
| `GET /api/socios.csv` | `200` `text/csv` con `attachment; filename="socios-AAAA-MM-DD.csv"` · `500 { error: 'falla' }` sin archivo |
| `POST /api/socios` (JSON con los seis campos) | `201 { socio }` · `422 { errores }` · `400` si no es JSON · `500 { error: 'falla' }` |
| `POST /api/socios/<número>/baja` (JSON `{ motivo }`) | `204` hecha o ya estaba · `422 { errores: { motivo } }` · `400` si no es JSON · `404` inexistente · `500` |
| cualquier otra | `404` |

Un campo ausente o que no sea texto en un cuerpo se trata como vacío.

```ts
darDeAlta(entrada, { repositorio, reloj }): Promise<{ tipo: 'creado'; socio } | { tipo: 'invalido'; errores }>
darDeBaja(numero, motivo, { repositorio, reloj }): Promise<'hecha' | 'inexistente' | 'sin-motivo'>
crearManejador({ repositorio, reloj, clienteJs }): (req, res) => void
leerConfiguracion(env): { databaseUrl, port }   // lanza si falta DATABASE_URL o PORT no sirve
arrancar(config): Promise<{ servidor, pool }>
```

`npm start` corre `src/servidor/main.ts` con Node, que ejecuta el TypeScript sin compilar; lee `.env`
si existe. El puerto por defecto es 3000.

## Invariantes

- Las reglas viven solo en el servidor: el cliente no valida el alta, pinta los errores que vuelven
  en el `422`. La única regla que se repite en el cliente es `validarMotivo`, con la misma función:
  `2026-12-02-baja-de-socios` R4.11.
- La frontera HTTP decide qué sale, en JSON y en CSV: `aListado` deja solo los campos de
  `SocioListado`, ciudad incluida, aunque el repositorio trajera más. Email, teléfono, fecha y motivo
  de baja no salen nunca: `2026-11-30-alta-y-lista-de-socios` R4.5, `2026-12-05-ciudad-de-socios`
  R2.2, `2026-12-05-descarga-de-socios-csv` R2.7–R2.9.
- La descarga trae todos los activos aunque el cliente esté filtrando: la búsqueda vive solo en el
  navegador: `2026-12-05-descarga-de-socios-csv` R1.6.
- Los headers del CSV se escriben recién después de leer la base: si la lectura falla, el `500` sale
  sin `content-disposition` y no hay archivo: `2026-12-05-descarga-de-socios-csv` R1.10.
- El duplicado se consulta aunque otros campos tengan error, así se informan todos juntos:
  `2026-11-30-alta-y-lista-de-socios` R2.6 con R3.4.
- Dar de baja a un socio que ya estaba de baja responde `204`, no un error:
  `2026-12-02-baja-de-socios` R4.6.
- Las fallas del repositorio se propagan desde los casos de uso y el manejador las responde con
  `500`: `2026-11-30-alta-y-lista-de-socios` R6.1, `2026-12-02-baja-de-socios` R4.1.
- La fecha la pone el reloj inyectado, nunca la base: los tests la fijan.
