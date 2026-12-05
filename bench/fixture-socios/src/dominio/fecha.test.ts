import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { fechaLocal, formatearFecha } from './fecha.ts'

describe('formatearFecha', () => {
  it('pasa de AAAA-MM-DD a dd/mm/aaaa, con ceros', () => {
    expect(formatearFecha('2026-03-07')).toBe('07/03/2026')
  })
})

describe('fechaLocal', () => {
  // Zona negativa y sin horario de verano: UTC-3 todo el año.
  const tzOriginal = process.env.TZ
  beforeAll(() => {
    process.env.TZ = 'America/Argentina/Buenos_Aires'
  })
  afterAll(() => {
    if (tzOriginal === undefined) delete process.env.TZ
    else process.env.TZ = tzOriginal
  })

  it('da el día local de un instante de las 23:30, aunque en UTC ya sea el día siguiente', () => {
    const instante = new Date('2026-03-08T02:30:00Z') // 23:30 del 2026-03-07 en Buenos Aires
    // Guarda: si la TZ no se aplicara, el test podría pasar o fallar por otra razón.
    expect(instante.getHours()).toBe(23)
    expect(instante.toISOString().slice(0, 10)).toBe('2026-03-08')

    expect(fechaLocal(instante)).toBe('2026-03-07')
  })
})
