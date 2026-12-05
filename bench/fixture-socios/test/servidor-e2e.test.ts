// @vitest-environment node
import { type ChildProcess, spawn } from 'node:child_process'
import { once } from 'node:events'
import { join } from 'node:path'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'

const SERVIDOR_E2E = join(import.meta.dirname, '..', 'end2end', 'servidor-e2e.ts')
const BASE = 'http://localhost:4173'

describe('end2end/servidor-e2e.ts', () => {
  let proceso: ChildProcess | undefined

  afterAll(async () => {
    if (!proceso || proceso.exitCode !== null || proceso.signalCode !== null) return
    const salio = once(proceso, 'exit')
    proceso.kill('SIGTERM')
    await salio
  })

  it('levanta su Postgres, migra y sirve la página y una lista vacía en el puerto 4173', async () => {
    proceso = spawn(process.execPath, [SERVIDOR_E2E], { stdio: ['ignore', 'pipe', 'pipe'] })
    let salida = ''
    proceso.stdout?.on('data', (trozo) => (salida += trozo))
    proceso.stderr?.on('data', (trozo) => (salida += trozo))

    const limite = Date.now() + 90_000
    let pagina: Response | undefined
    while (Date.now() < limite) {
      if (proceso.exitCode !== null) throw new Error(`servidor-e2e terminó con ${proceso.exitCode}:\n${salida}`)
      try {
        pagina = await fetch(`${BASE}/`)
        break
      } catch {
        await new Promise((listo) => setTimeout(listo, 200))
      }
    }
    if (!pagina) throw new Error(`servidor-e2e no respondió en 90 s:\n${salida}`)

    expect(pagina.status).toBe(200)
    expect(await pagina.text()).toContain('<form')
    const lista = await fetch(`${BASE}/api/socios`)
    expect(lista.status).toBe(200)
    expect(await lista.json()).toEqual([])
  }, 120_000)
})

describe('playwright.config.ts', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  async function cargarConfig() {
    vi.resetModules()
    return (await import('../playwright.config.ts')).default
  }

  it('por default usa http://localhost:4173 y arranca node end2end/servidor-e2e.ts', async () => {
    vi.stubEnv('E2E_BASE_URL', undefined)
    vi.stubEnv('E2E_WEB_SERVER', undefined)

    const config = await cargarConfig()

    expect(config.use?.baseURL).toBe(BASE)
    expect(config.webServer).toMatchObject({ command: 'node end2end/servidor-e2e.ts', url: BASE })
  })

  it('E2E_BASE_URL y E2E_WEB_SERVER siguen pisando los defaults', async () => {
    vi.stubEnv('E2E_BASE_URL', 'http://localhost:9999')
    vi.stubEnv('E2E_WEB_SERVER', 'npm start')

    const config = await cargarConfig()

    expect(config.use?.baseURL).toBe('http://localhost:9999')
    expect(config.webServer).toMatchObject({ command: 'npm start', url: 'http://localhost:9999' })
  })
})
