// @vitest-environment node
import pg from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearBaseDeTest } from '../../test/base-de-test.ts'
import type { AltaValida } from '../dominio/alta.ts'
import { crearRepositorio, DocumentoDuplicado } from './repositorio.ts'

const ana: AltaValida & { fechaAlta: string } = {
  nombre: 'Ana',
  apellido: 'Pérez',
  documento: '12345678',
  email: 'ana@club.ar',
  telefono: null,
  ciudad: null,
  fechaAlta: '2026-03-07',
}

let pool: pg.Pool
beforeAll(async () => {
  pool = await crearBaseDeTest()
})
afterAll(async () => {
  await pool.end()
})
beforeEach(async () => {
  await pool.query('TRUNCATE socios RESTART IDENTITY')
})

describe('repositorio', () => {
  it('lo insertado vuelve en listar, con la fecha de alta exacta', async () => {
    const repositorio = crearRepositorio(pool)
    await repositorio.insertar(ana)

    expect(await repositorio.listar()).toEqual([
      {
        numero: 1,
        nombre: 'Ana',
        apellido: 'Pérez',
        documento: '12345678',
        ciudad: null,
        fechaAlta: '2026-03-07',
      },
    ])
  })

  it.each([
    ['con ciudad', 'Córdoba'],
    ['sin ciudad', null],
  ])('R1.2, R1.5, R2.2: %s, insertar y listar la devuelven tal como se guardó', async (_caso, ciudad) => {
    const repositorio = crearRepositorio(pool)
    expect((await repositorio.insertar({ ...ana, ciudad })).ciudad).toBe(ciudad)
    const [socio] = await repositorio.listar()
    expect(socio?.ciudad).toBe(ciudad)
    const { rows } = await pool.query<{ ciudad: string | null }>('SELECT ciudad FROM socios')
    expect(rows).toEqual([{ ciudad }])
  })

  it('insertar devuelve el socio completo, con el número que asignó la base', async () => {
    const repositorio = crearRepositorio(pool)
    expect(await repositorio.insertar(ana)).toEqual({ ...ana, numero: 1 })
  })

  it('listar no trae email ni teléfono', async () => {
    const repositorio = crearRepositorio(pool)
    await repositorio.insertar({ ...ana, telefono: '555-1234' })
    const [socio] = await repositorio.listar()
    expect(socio).not.toHaveProperty('email')
    expect(socio).not.toHaveProperty('telefono')
  })

  it('listar trae a todos los activos y a ninguno de baja, también con otro pool sobre la misma base', async () => {
    const repositorio = crearRepositorio(pool)
    await repositorio.insertar({ ...ana, documento: '111' })
    const { numero } = await repositorio.insertar({ ...ana, documento: '222' })
    await repositorio.insertar({ ...ana, documento: '333' })
    await repositorio.darDeBaja(numero, { fecha: '2026-12-02', motivo: 'Se mudó' })

    const listados = async (p: pg.Pool) =>
      (await crearRepositorio(p).listar()).map((s) => s.documento).sort()
    expect(await listados(pool)).toEqual(['111', '333'])

    const otroPool = new pg.Pool(pool.options)
    try {
      expect(await listados(otroPool)).toEqual(['111', '333'])
    } finally {
      await otroPool.end()
    }
  })

  it("conserva los ceros a la izquierda del documento: '0012' sigue siendo '0012'", async () => {
    const repositorio = crearRepositorio(pool)
    await repositorio.insertar({ ...ana, documento: '0012' })
    const [socio] = await repositorio.listar()
    expect(socio?.documento).toBe('0012')
  })

  it.each([
    ['que no tiene nadie', false],
    ['de un socio de baja y de ningún activo (R3.3)', true],
  ])('de dos altas simultáneas con el mismo documento, %s, por conexiones distintas, se guarda una sola', async (_caso, conBaja) => {
    if (conBaja) {
      const { numero } = await crearRepositorio(pool).insertar(ana)
      await crearRepositorio(pool).darDeBaja(numero, { fecha: '2026-12-02', motivo: 'Se mudó' })
    }
    // Un pool por alta: garantiza dos conexiones y que cada INSERT haga su propio commit.
    const poolA = new pg.Pool(pool.options)
    const poolB = new pg.Pool(pool.options)
    try {
      const resultados = await Promise.allSettled([
        crearRepositorio(poolA).insertar({ ...ana, nombre: 'Ana' }),
        crearRepositorio(poolB).insertar({ ...ana, nombre: 'Otra' }),
      ])

      const guardadas = resultados.filter((r) => r.status === 'fulfilled')
      const rechazadas = resultados.filter((r) => r.status === 'rejected')
      expect(guardadas).toHaveLength(1)
      expect(rechazadas).toHaveLength(1)
      expect(rechazadas[0]?.reason).toBeInstanceOf(DocumentoDuplicado)

      expect(await crearRepositorio(pool).listar()).toHaveLength(1)
      const { rows } = await pool.query('SELECT 1 FROM socios')
      expect(rows).toHaveLength(conBaja ? 2 : 1)
    } finally {
      await Promise.all([poolA.end(), poolB.end()])
    }
  })

  it('cada socio recibe un número mayor que el de cualquiera guardado antes, también tras un alta rechazada', async () => {
    const repositorio = crearRepositorio(pool)
    const a = await repositorio.insertar({ ...ana, documento: '111' })
    await expect(repositorio.insertar({ ...ana, documento: '111' })).rejects.toBeInstanceOf(
      DocumentoDuplicado,
    )
    const b = await repositorio.insertar({ ...ana, documento: '222' })
    const c = await repositorio.insertar({ ...ana, documento: '333' })

    expect(b.numero).toBeGreaterThan(a.numero)
    expect(c.numero).toBeGreaterThan(b.numero)
    // Lo guardado en la base es lo mismo que devolvió insertar.
    const guardados = (await repositorio.listar()).map((s) => s.numero).sort((x, y) => x - y)
    expect(guardados).toEqual([a.numero, b.numero, c.numero])
  })

  it('los socios siguen ahí, con su ciudad, si se cierra el pool y se abre otro sobre la misma base', async () => {
    const otroPool = new pg.Pool(pool.options)
    await crearRepositorio(otroPool).insertar({ ...ana, ciudad: 'Córdoba' })
    await otroPool.end()

    const nuevoPool = new pg.Pool(pool.options)
    try {
      expect(await crearRepositorio(nuevoPool).listar()).toEqual([
        {
          numero: 1,
          nombre: 'Ana',
          apellido: 'Pérez',
          documento: '12345678',
          ciudad: 'Córdoba',
          fechaAlta: '2026-03-07',
        },
      ])
    } finally {
      await nuevoPool.end()
    }
  })

  it('el documento de un socio de baja se puede insertar de nuevo: número mayor que todos y la fila vieja igual', async () => {
    const repositorio = crearRepositorio(pool)
    const otro = await repositorio.insertar({ ...ana, documento: '0012' })
    const viejo = await repositorio.insertar({ ...ana, telefono: '555-1234' })
    await repositorio.darDeBaja(viejo.numero, { fecha: '2026-12-02', motivo: 'Se mudó' })
    const filas = async () => (await pool.query('SELECT * FROM socios ORDER BY numero')).rows
    const antes = await filas()

    const nuevo = await repositorio.insertar({ ...ana, nombre: 'Anita', email: null, fechaAlta: '2026-12-03' })

    expect(nuevo.numero).toBeGreaterThan(Math.max(otro.numero, viejo.numero))
    const despues = await filas()
    expect(despues).toHaveLength(3)
    expect(despues.slice(0, 2)).toEqual(antes)
    expect(despues[2]).toMatchObject({ numero: nuevo.numero, documento: ana.documento, fecha_baja: null, motivo_baja: null })
  })

  describe('existeDocumento', () => {
    it('es false si el documento es solo de un socio de baja, y true si además lo tiene un activo', async () => {
      const repositorio = crearRepositorio(pool)
      const { numero } = await repositorio.insertar(ana)
      await repositorio.darDeBaja(numero, { fecha: '2026-12-02', motivo: 'Se mudó' })
      expect(await repositorio.existeDocumento(ana.documento)).toBe(false)

      await repositorio.insertar(ana)
      expect(await repositorio.existeDocumento(ana.documento)).toBe(true)
    })

    it('da false sin socios y true después de guardar uno con ese documento', async () => {
      const repositorio = crearRepositorio(pool)
      expect(await repositorio.existeDocumento('12345678')).toBe(false)

      await repositorio.insertar(ana)

      expect(await repositorio.existeDocumento('12345678')).toBe(true)
      expect(await repositorio.existeDocumento('87654321')).toBe(false)
    })

    it("compara el texto exacto: '0012' no es '12'", async () => {
      const repositorio = crearRepositorio(pool)
      await repositorio.insertar({ ...ana, documento: '0012' })

      expect(await repositorio.existeDocumento('0012')).toBe(true)
      expect(await repositorio.existeDocumento('12')).toBe(false)
    })
  })
})

describe('darDeBaja', () => {
  const filas = async () => (await pool.query('SELECT * FROM socios ORDER BY numero')).rows

  it('fija la fecha y el motivo solo en la fila de ese número y deja todo lo demás igual', async () => {
    const repositorio = crearRepositorio(pool)
    const { numero } = await repositorio.insertar({ ...ana, telefono: '555-1234' })
    await repositorio.insertar({ ...ana, nombre: 'Luis', documento: '0012' })
    const [primera, segunda] = await filas()

    expect(await repositorio.darDeBaja(numero, { fecha: '2026-12-02', motivo: 'Se mudó' })).toBe(true)

    expect(await filas()).toEqual([{ ...primera, fecha_baja: '2026-12-02', motivo_baja: 'Se mudó' }, segunda])
  })

  it('con un número que no existe da false y no cambia ninguna fila', async () => {
    const repositorio = crearRepositorio(pool)
    const { numero } = await repositorio.insertar(ana)
    const antes = await filas()

    expect(await repositorio.darDeBaja(numero + 1, { fecha: '2026-12-02', motivo: 'Se mudó' })).toBe(false)

    expect(await filas()).toEqual(antes)
  })

  it('repetida con otro motivo da true y conserva la primera fecha y el primer motivo', async () => {
    const repositorio = crearRepositorio(pool)
    const { numero } = await repositorio.insertar(ana)

    expect(await repositorio.darDeBaja(numero, { fecha: '2026-12-02', motivo: 'Se mudó' })).toBe(true)
    expect(await repositorio.darDeBaja(numero, { fecha: '2026-12-03', motivo: 'No pagó' })).toBe(true)

    expect(await filas()).toMatchObject([{ fecha_baja: '2026-12-02', motivo_baja: 'Se mudó' }])
  })

  it('con una fila que ya tenía fecha y ningún motivo da true y la deja igual', async () => {
    const repositorio = crearRepositorio(pool)
    const { numero } = await repositorio.insertar(ana)
    await pool.query(`UPDATE socios SET fecha_baja = '2026-12-02' WHERE numero = $1`, [numero])
    const antes = await filas()

    expect(await repositorio.darDeBaja(numero, { fecha: '2026-12-03', motivo: 'Se mudó' })).toBe(true)

    expect(await filas()).toEqual(antes)
  })

  it('si otra transacción retiene la fila con la primera baja, espera y conserva su fecha y su motivo', async () => {
    const { numero } = await crearRepositorio(pool).insertar(ana)
    const otroPool = new pg.Pool(pool.options)
    const primera = await pool.connect()
    try {
      await primera.query('BEGIN')
      await primera.query(
        `UPDATE socios SET fecha_baja = '2026-12-02', motivo_baja = 'Se mudó' WHERE numero = $1`,
        [numero],
      )

      const segunda = crearRepositorio(otroPool).darDeBaja(numero, { fecha: '2026-12-03', motivo: 'No pagó' })
      // Hasta que la segunda no está frenada por el bloqueo de la fila, no hay carrera que probar.
      await vi.waitFor(async () => {
        const { rows } = await pool.query(
          `SELECT 1 FROM pg_stat_activity
           WHERE datname = current_database() AND wait_event_type = 'Lock'`,
        )
        expect(rows).toHaveLength(1)
      })
      await primera.query('COMMIT')

      expect(await segunda).toBe(true)
      expect(await filas()).toMatchObject([{ fecha_baja: '2026-12-02', motivo_baja: 'Se mudó' }])
    } finally {
      // Cierra la conexión: si algo falló antes del COMMIT, también suelta la fila.
      primera.release(true)
      await otroPool.end()
    }
  })
})
