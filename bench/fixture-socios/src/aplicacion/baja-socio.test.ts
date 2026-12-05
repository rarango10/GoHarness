// @vitest-environment node
import type { Pool } from 'pg'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearBaseDeTest } from '../../test/base-de-test.ts'
import { crearRepositorio, type Repositorio } from '../datos/repositorio.ts'
import { darDeBaja } from './baja-socio.ts'

let pool: Pool
let repositorio: Repositorio
let numero: number
beforeAll(async () => {
  pool = await crearBaseDeTest()
  repositorio = crearRepositorio(pool)
})
afterAll(async () => {
  await pool.end()
})
beforeEach(async () => {
  await pool.query('TRUNCATE socios RESTART IDENTITY')
  const socio = await repositorio.insertar({
    nombre: 'Ana',
    apellido: 'Pérez',
    documento: '12345678',
    email: null,
    telefono: null,
    ciudad: null,
    fechaAlta: '2026-03-07',
  })
  numero = socio.numero
})
afterEach(() => {
  vi.unstubAllEnvs()
})

const fechasDeBaja = async () =>
  (await pool.query('SELECT fecha_baja FROM socios ORDER BY numero')).rows.map((f) => f.fecha_baja)

describe('darDeBaja', () => {
  it('registra el día local del reloj, aunque en UTC ya sea el siguiente', async () => {
    vi.stubEnv('TZ', 'America/Argentina/Buenos_Aires')
    const reloj = () => new Date('2026-12-03T02:30:00Z') // 23:30 del 2 en Buenos Aires
    // Guarda: si la TZ no se aplicara, el test podría pasar o fallar por otra razón.
    expect(reloj().getHours()).toBe(23)

    expect(await darDeBaja(numero, 'Se mudó', { repositorio, reloj })).toBe('hecha')

    expect(await fechasDeBaja()).toEqual(['2026-12-02'])
  })

  it('guarda el motivo recortado', async () => {
    const reloj = () => new Date(2026, 11, 2, 12, 0, 0)

    expect(await darDeBaja(numero, '  Se mudó  ', { repositorio, reloj })).toBe('hecha')

    const { rows } = await pool.query('SELECT motivo_baja FROM socios')
    expect(rows).toEqual([{ motivo_baja: 'Se mudó' }])
  })

  it('repetida también es hecha, y conserva la primera fecha', async () => {
    const dia = (d: number) => () => new Date(2026, 11, d, 12, 0, 0)

    expect(await darDeBaja(numero, 'Se mudó', { repositorio, reloj: dia(2) })).toBe('hecha')
    expect(await darDeBaja(numero, 'Se mudó', { repositorio, reloj: dia(3) })).toBe('hecha')

    expect(await fechasDeBaja()).toEqual(['2026-12-02'])
  })

  it.each(['', '   '])('con el motivo «%s» es sin-motivo y la fila no cambia', async (motivo) => {
    const reloj = () => new Date(2026, 11, 2, 12, 0, 0)

    expect(await darDeBaja(numero, motivo, { repositorio, reloj })).toBe('sin-motivo')

    expect(await fechasDeBaja()).toEqual([null])
  })

  it('con un número que no existe es inexistente', async () => {
    const reloj = () => new Date(2026, 11, 2, 12, 0, 0)

    expect(await darDeBaja(numero + 1, 'Se mudó', { repositorio, reloj })).toBe('inexistente')

    expect(await fechasDeBaja()).toEqual([null])
  })

  it('una falla del repositorio se propaga', async () => {
    const falla = new Error('la base no responde')
    const roto: Repositorio = {
      ...repositorio,
      darDeBaja: async () => {
        throw falla
      },
    }

    await expect(darDeBaja(numero, 'Se mudó', { repositorio: roto, reloj: () => new Date() })).rejects.toBe(falla)
  })
})
