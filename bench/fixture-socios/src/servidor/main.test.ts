// @vitest-environment node
import { type ChildProcess, spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { join } from 'node:path'
import type pg from 'pg'
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import { crearBaseDeTest } from '../../test/base-de-test.ts'

const MAIN = join(import.meta.dirname, 'main.ts')

let pool: pg.Pool
let databaseUrl: string
const procesos: ChildProcess[] = []

beforeAll(async () => {
  // Base vacía (template0), no la plantilla: así el arranque tiene que aplicar las migraciones.
  pool = await crearBaseDeTest('template0')
  databaseUrl = pool.options.connectionString as string
})
afterEach(async () => {
  await Promise.all(procesos.splice(0).map(terminar))
})
afterAll(async () => {
  await pool.end()
})

/** Un puerto que el sistema acaba de dar por libre. */
async function puertoLibre(): Promise<number> {
  const servidor = createServer()
  await new Promise<void>((listo) => servidor.listen(0, '127.0.0.1', listo))
  const { port } = servidor.address() as { port: number }
  await new Promise((listo) => servidor.close(listo))
  return port
}

/** Arranca `node src/servidor/main.ts` y espera a que GET /api/socios responda. */
async function arrancar(): Promise<{ base: string; proceso: ChildProcess }> {
  const port = await puertoLibre()
  const proceso = spawn(process.execPath, [MAIN], {
    env: { ...process.env, DATABASE_URL: databaseUrl, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  procesos.push(proceso)
  let salida = ''
  proceso.stdout?.on('data', (trozo) => (salida += trozo))
  proceso.stderr?.on('data', (trozo) => (salida += trozo))

  const base = `http://127.0.0.1:${port}`
  const limite = Date.now() + 20_000
  while (Date.now() < limite) {
    if (proceso.exitCode !== null) throw new Error(`main.ts terminó con ${proceso.exitCode}:\n${salida}`)
    try {
      if ((await fetch(`${base}/api/socios`)).ok) return { base, proceso }
    } catch {
      // todavía no escucha
    }
    await new Promise((listo) => setTimeout(listo, 100))
  }
  throw new Error(`main.ts no respondió en 20 s:\n${salida}`)
}

async function terminar(proceso: ChildProcess): Promise<void> {
  if (proceso.exitCode !== null || proceso.signalCode !== null) return
  const salio = once(proceso, 'exit')
  proceso.kill('SIGTERM')
  await salio
}

it('tras reiniciar el proceso contra la misma base, el socio guardado sigue y /app.js responde', async () => {
  const primero = await arrancar()
  const alta = await fetch(`${primero.base}/api/socios`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ nombre: 'Ana', apellido: 'Pérez', documento: '12.345.678', email: '', telefono: '' }),
  })
  expect(alta.status).toBe(201)
  const migracionesAntes = (await pool.query('SELECT nombre, aplicada FROM migraciones ORDER BY nombre')).rows
  await terminar(primero.proceso)

  const segundo = await arrancar()

  const socios = (await (await fetch(`${segundo.base}/api/socios`)).json()) as { documento: string }[]
  expect(socios.map((s) => s.documento)).toEqual(['12345678'])
  const appJs = await fetch(`${segundo.base}/app.js`)
  expect(appJs.status).toBe(200)
  expect((await appJs.text()).length).toBeGreaterThan(0)
  // Las migraciones no se volvieron a aplicar: mismas filas, mismas fechas.
  expect(migracionesAntes.length).toBeGreaterThan(0)
  expect((await pool.query('SELECT nombre, aplicada FROM migraciones ORDER BY nombre')).rows).toEqual(
    migracionesAntes,
  )
}, 60_000)
