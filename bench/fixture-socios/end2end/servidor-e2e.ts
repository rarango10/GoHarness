/**
 * Servidor del paso 7: lo arranca Playwright (webServer de playwright.config.ts). Levanta un
 * Postgres 16 descartable con Testcontainers, y `arrancar` aplica las migraciones sobre esa base
 * vacía y sirve la app en http://localhost:4173. Al recibir SIGTERM o SIGINT baja todo, también el
 * contenedor: cada corrida e2e arranca de una base vacía y no deja nada atrás.
 */
import { PostgreSqlContainer } from '@testcontainers/postgresql'
import { arrancar } from '../src/servidor/main.ts'

const PUERTO = 4173

const contenedor = await new PostgreSqlContainer('postgres:16-alpine').start()
const { servidor, pool } = await arrancar({ databaseUrl: contenedor.getConnectionUri(), port: PUERTO })
console.log(`Servidor e2e en http://localhost:${PUERTO}`)

let bajando = false
async function bajar(): Promise<void> {
  if (bajando) return
  bajando = true
  servidor.closeAllConnections()
  await new Promise((listo) => servidor.close(listo))
  await pool.end()
  await contenedor.stop()
  process.exit(0)
}
process.on('SIGTERM', bajar)
process.on('SIGINT', bajar)
