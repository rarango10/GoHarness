// @vitest-environment node
import pg from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { crearBaseDeTest } from '../../test/base-de-test.ts'
import { MENSAJES, type EntradaAlta } from '../dominio/alta.ts'
import { crearRepositorio, DocumentoDuplicado, type Repositorio } from '../datos/repositorio.ts'
import { darDeAlta } from './alta-socio.ts'

const relojFijo = () => new Date(2026, 2, 7, 12, 0, 0)

const entradaValida: EntradaAlta = {
  nombre: 'Ana',
  apellido: 'Pérez',
  documento: '12345678',
  email: '',
  telefono: '',
  ciudad: '',
}

let pool: pg.Pool
let repositorio: Repositorio
beforeAll(async () => {
  pool = await crearBaseDeTest()
  repositorio = crearRepositorio(pool)
})
afterAll(async () => {
  await pool.end()
})
beforeEach(async () => {
  await pool.query('TRUNCATE socios RESTART IDENTITY')
})

/** La fila tal como quedó en la base, con email y teléfono (listar no los trae). */
async function filaGuardada(documento: string) {
  const { rows } = await pool.query(
    'SELECT nombre, apellido, documento, email, telefono FROM socios WHERE documento = $1',
    [documento],
  )
  return rows
}

describe('darDeAlta — reingreso', () => {
  beforeEach(async () => {
    const { numero } = await repositorio.insertar({
      nombre: 'Ana',
      apellido: 'Pérez',
      documento: '12345678',
      email: null,
      telefono: null,
      ciudad: null,
      fechaAlta: '2025-01-15',
    })
    await repositorio.darDeBaja(numero, { fecha: '2026-03-01', motivo: 'Se mudó' })
  })

  it('R3.1, R3.5, R3.6: con el documento de un socio de baja da creado, con número mayor y la fila vieja igual', async () => {
    const filas = async () => (await pool.query('SELECT * FROM socios ORDER BY numero')).rows
    const [vieja] = await filas()

    const resultado = await darDeAlta(entradaValida, { repositorio, reloj: relojFijo })

    expect(resultado).toMatchObject({ tipo: 'creado', socio: { numero: 2, documento: '12345678' } })
    expect(await filas()).toEqual([
      vieja,
      expect.objectContaining({ numero: 2, documento: '12345678', fecha_baja: null }),
    ])
  })

  it.each([
    ['los demás campos bien', {}, {}],
    ['otro campo con error', { nombre: '' }, { nombre: MENSAJES.nombreObligatorio }],
  ])('R3.2: con un activo además del de baja, el documento con puntos y %s da documentoDuplicado', async (_caso, cambios, otros) => {
    await darDeAlta(entradaValida, { repositorio, reloj: relojFijo })

    const resultado = await darDeAlta(
      { ...entradaValida, documento: '12.345.678', ...cambios },
      { repositorio, reloj: relojFijo },
    )

    expect(resultado).toEqual({
      tipo: 'invalido',
      errores: { documento: MENSAJES.documentoDuplicado, ...otros },
    })
    expect(await filaGuardada('12345678')).toHaveLength(2)
  })
})

describe('darDeAlta — alta válida', () => {
  it('guarda el alta recortada, con el documento normalizado y el contacto sin validar', async () => {
    const resultado = await darDeAlta(
      {
        nombre: ' Ana ',
        apellido: 'Pérez',
        documento: '12.345.678',
        email: 'cualquier cosa',
        telefono: '',
        ciudad: '',
      },
      { repositorio, reloj: relojFijo },
    )

    expect(resultado.tipo).toBe('creado')
    const lista = await repositorio.listar()
    expect(lista).toHaveLength(1)
    expect(lista[0]).toMatchObject({ nombre: 'Ana', apellido: 'Pérez', documento: '12345678' })
    expect(await filaGuardada('12345678')).toEqual([
      {
        nombre: 'Ana',
        apellido: 'Pérez',
        documento: '12345678',
        email: 'cualquier cosa',
        telefono: null,
      },
    ])
  })

  it('devuelve el socio creado, con el número que asignó la base', async () => {
    const resultado = await darDeAlta(entradaValida, { repositorio, reloj: relojFijo })

    expect(resultado).toEqual({
      tipo: 'creado',
      socio: expect.objectContaining({
        numero: 1,
        nombre: 'Ana',
        apellido: 'Pérez',
        documento: '12345678',
        email: null,
        telefono: null,
      }),
    })
  })

  it('quita los espacios de los bordes de los cinco campos', async () => {
    await darDeAlta(
      {
        nombre: '  Ana  ',
        apellido: '  Pérez  ',
        documento: '  12-345-678  ',
        email: '  ana@club.ar  ',
        telefono: '  abc  ',
        ciudad: '',
      },
      { repositorio, reloj: relojFijo },
    )

    expect(await filaGuardada('12345678')).toEqual([
      {
        nombre: 'Ana',
        apellido: 'Pérez',
        documento: '12345678',
        email: 'ana@club.ar',
        telefono: 'abc',
      },
    ])
  })

  it('con email y teléfono vacíos o con solo espacios, guarda el socio igual, con los dos en null', async () => {
    const resultado = await darDeAlta(
      { ...entradaValida, email: '   ', telefono: '' },
      { repositorio, reloj: relojFijo },
    )

    expect(resultado.tipo).toBe('creado')
    expect(await filaGuardada('12345678')).toEqual([
      expect.objectContaining({ email: null, telefono: null }),
    ])
  })

  describe('fecha de alta', () => {
    // Zona negativa y sin horario de verano: UTC-3 todo el año.
    const tzOriginal = process.env.TZ
    beforeAll(() => {
      process.env.TZ = 'America/Argentina/Buenos_Aires'
    })
    afterAll(() => {
      if (tzOriginal === undefined) delete process.env.TZ
      else process.env.TZ = tzOriginal
    })

    it('es el día local del reloj inyectado, aunque en UTC ya sea el día siguiente', async () => {
      const instante = new Date('2026-03-08T02:30:00Z') // 23:30 del 2026-03-07 en Buenos Aires
      // Guarda: si la TZ no se aplicara, el test podría pasar o fallar por otra razón.
      expect(instante.getHours()).toBe(23)
      expect(instante.toISOString().slice(0, 10)).toBe('2026-03-08')

      const resultado = await darDeAlta(entradaValida, { repositorio, reloj: () => instante })

      expect(resultado).toMatchObject({ tipo: 'creado', socio: { fechaAlta: '2026-03-07' } })
      expect(await repositorio.listar()).toEqual([
        expect.objectContaining({ documento: '12345678', fechaAlta: '2026-03-07' }),
      ])
    })

    it('usa el reloj inyectado y no la hora real', async () => {
      const resultado = await darDeAlta(entradaValida, {
        repositorio,
        reloj: () => new Date(2001, 0, 2, 10, 0, 0),
      })

      expect(resultado).toMatchObject({ tipo: 'creado', socio: { fechaAlta: '2001-01-02' } })
    })
  })

  it('una falla del repositorio que no es DocumentoDuplicado se propaga', async () => {
    const falla = new Error('la base no responde')
    const roto: Repositorio = {
      insertar: async () => {
        throw falla
      },
      existeDocumento: async () => false,
      listar: async () => [],
      darDeBaja: async () => false,
    }

    await expect(darDeAlta(entradaValida, { repositorio: roto, reloj: relojFijo })).rejects.toBe(
      falla,
    )
  })
})

describe('darDeAlta — alta con errores', () => {
  it('con el nombre vacío devuelve invalido con el error de nombre y no guarda nada', async () => {
    const resultado = await darDeAlta(
      { ...entradaValida, nombre: '' },
      { repositorio, reloj: relojFijo },
    )

    expect(resultado).toEqual({
      tipo: 'invalido',
      errores: { nombre: MENSAJES.nombreObligatorio },
    })
    expect(await repositorio.listar()).toEqual([])
  })

  it.each([
    ['nombre vacío', { nombre: '   ' }],
    ['apellido vacío', { apellido: '' }],
    ['documento vacío', { documento: '' }],
    ['documento con letras', { documento: '12a45' }],
    ['documento sin dígitos', { documento: '.-' }],
  ])('con %s no llama a insertar', async (_caso, cambio) => {
    let llamadasAInsertar = 0
    const espia: Repositorio = {
      insertar: async (alta) => {
        llamadasAInsertar++
        return repositorio.insertar(alta)
      },
      existeDocumento: (documento) => repositorio.existeDocumento(documento),
      listar: () => repositorio.listar(),
      darDeBaja: (numero, baja) => repositorio.darDeBaja(numero, baja),
    }

    const resultado = await darDeAlta({ ...entradaValida, ...cambio }, { repositorio: espia, reloj: relojFijo })

    expect(resultado.tipo).toBe('invalido')
    expect(llamadasAInsertar).toBe(0)
    expect(await repositorio.listar()).toEqual([])
  })
})

describe('darDeAlta — documento ya registrado', () => {
  /** Guarda directo por el repositorio un socio con ese documento. */
  async function yaGuardado(documento: string) {
    await repositorio.insertar({
      nombre: 'Luis',
      apellido: 'Gómez',
      documento,
      email: null,
      telefono: null,
      ciudad: null,
      fechaAlta: '2026-03-01',
    })
  }

  it('lo informa junto con los demás errores', async () => {
    await yaGuardado('12345678')

    const resultado = await darDeAlta(
      { ...entradaValida, nombre: '', documento: '12.345.678' },
      { repositorio, reloj: relojFijo },
    )

    expect(resultado).toEqual({
      tipo: 'invalido',
      errores: {
        nombre: MENSAJES.nombreObligatorio,
        documento: MENSAJES.documentoDuplicado,
      },
    })
  })

  it('con el resto válido, lo informa como único error y no guarda nada nuevo', async () => {
    await yaGuardado('12345678')

    const resultado = await darDeAlta(
      { ...entradaValida, documento: ' 12-345-678 ' },
      { repositorio, reloj: relojFijo },
    )

    expect(resultado).toEqual({
      tipo: 'invalido',
      errores: { documento: MENSAJES.documentoDuplicado },
    })
    expect(await repositorio.listar()).toHaveLength(1)
  })

  it.each([
    ['vacío', '', MENSAJES.documentoObligatorio],
    ['con letras', '12a45', MENSAJES.documentoSoloNumeros],
  ])('con el documento %s no consulta el repositorio y deja su mensaje', async (_caso, documento, mensaje) => {
    const consultados: string[] = []
    const espia: Repositorio = {
      insertar: (alta) => repositorio.insertar(alta),
      existeDocumento: async (doc) => {
        consultados.push(doc)
        return true
      },
      listar: () => repositorio.listar(),
      darDeBaja: (numero, baja) => repositorio.darDeBaja(numero, baja),
    }

    const resultado = await darDeAlta(
      { ...entradaValida, documento },
      { repositorio: espia, reloj: relojFijo },
    )

    expect(resultado).toEqual({ tipo: 'invalido', errores: { documento: mensaje } })
    expect(consultados).toEqual([])
  })

  it('consulta con el documento normalizado', async () => {
    const consultados: string[] = []
    const espia: Repositorio = {
      insertar: (alta) => repositorio.insertar(alta),
      existeDocumento: async (doc) => {
        consultados.push(doc)
        return false
      },
      listar: () => repositorio.listar(),
      darDeBaja: (numero, baja) => repositorio.darDeBaja(numero, baja),
    }

    await darDeAlta(
      { ...entradaValida, apellido: '', documento: ' 12.345.678 ' },
      { repositorio: espia, reloj: relojFijo },
    )

    expect(consultados).toEqual(['12345678'])
  })
})

describe('darDeAlta — duplicado por altas simultáneas', () => {
  it.each([
    ['que no tiene nadie', false],
    ['de un socio de baja y de ningún activo (R3.3, R3.4)', true],
  ])('de dos altas simultáneas con el mismo documento, %s, una se crea y la otra recibe el error de documento', async (_caso, conBaja) => {
    if (conBaja) {
      const { numero } = await repositorio.insertar({
        nombre: 'Ana',
        apellido: 'Pérez',
        documento: '12345678',
        email: null,
        telefono: null,
        ciudad: null,
        fechaAlta: '2025-01-15',
      })
      await repositorio.darDeBaja(numero, { fecha: '2026-03-01', motivo: 'Se mudó' })
    }
    // Barrera: ninguna alta inserta hasta que las dos consultaron existeDocumento. Así las dos
    // pasan la consulta previa y la que pierde la frena el UNIQUE de la base, no la consulta.
    let consultas = 0
    let soltar!: () => void
    const ambasConsultaron = new Promise<void>((resolve) => (soltar = resolve))
    const pools = [new pg.Pool(pool.options), new pg.Pool(pool.options)]
    const conBarrera = (real: Repositorio): Repositorio => ({
      ...real,
      existeDocumento: async (documento) => {
        const existe = await real.existeDocumento(documento)
        if (++consultas === 2) soltar()
        await ambasConsultaron
        return existe
      },
    })

    try {
      const resultados = await Promise.all(
        pools.map((p) =>
          darDeAlta(
            { ...entradaValida, documento: '12.345.678' },
            { repositorio: conBarrera(crearRepositorio(p)), reloj: relojFijo },
          ),
        ),
      )

      expect(resultados.map((r) => r.tipo).sort()).toEqual(['creado', 'invalido'])
      expect(resultados.find((r) => r.tipo === 'invalido')).toEqual({
        tipo: 'invalido',
        errores: { documento: MENSAJES.documentoDuplicado },
      })
      expect(await repositorio.listar()).toHaveLength(1)
      expect(await filaGuardada('12345678')).toHaveLength(conBaja ? 2 : 1)
    } finally {
      await Promise.all(pools.map((p) => p.end()))
    }
  })

  it('si insertar lanza DocumentoDuplicado, devuelve el error de documento en lugar de propagarlo', async () => {
    const perdedor: Repositorio = {
      existeDocumento: async () => false,
      insertar: async (alta) => {
        throw new DocumentoDuplicado(alta.documento)
      },
      listar: async () => [],
      darDeBaja: async () => false,
    }

    expect(await darDeAlta(entradaValida, { repositorio: perdedor, reloj: relojFijo })).toEqual({
      tipo: 'invalido',
      errores: { documento: MENSAJES.documentoDuplicado },
    })
  })
})
