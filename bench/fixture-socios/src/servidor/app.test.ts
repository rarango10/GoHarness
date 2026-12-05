// @vitest-environment node
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import pg from 'pg'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearBaseDeTest } from '../../test/base-de-test.ts'
import { crearRepositorio, type Repositorio } from '../datos/repositorio.ts'
import { MENSAJES } from '../dominio/alta.ts'
import { MOTIVO_OBLIGATORIO } from '../dominio/baja.ts'
import { ordenarSocios } from '../dominio/orden.ts'
import { crearManejador } from './app.ts'

const DIA_DEL_ALTA = new Date(2026, 2, 7, 12, 0, 0)
let ahora = DIA_DEL_ALTA
const reloj = () => ahora
const clienteJs = 'console.log("bundle de test")\n'

let pool: pg.Pool
let repositorio: Repositorio
let servidor: Server
let base: string

beforeAll(async () => {
  pool = await crearBaseDeTest()
  repositorio = crearRepositorio(pool)
  servidor = createServer(crearManejador({ repositorio, reloj, clienteJs }))
  await new Promise<void>((listo) => servidor.listen(0, '127.0.0.1', listo))
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`
})
afterAll(async () => {
  await new Promise((listo) => servidor.close(listo))
  await pool.end()
})
beforeEach(async () => {
  ahora = DIA_DEL_ALTA
  await pool.query('TRUNCATE socios RESTART IDENTITY')
})

function guardar(nombre: string, apellido: string, documento: string) {
  return repositorio.insertar({
    nombre,
    apellido,
    documento,
    email: `${documento}@ejemplo.test`,
    telefono: '555-0000',
    ciudad: null,
    fechaAlta: '2026-03-07',
  })
}

/** Levanta un servidor efímero con otro repositorio, hace una petición y lo cierra. */
async function pedirCon(otro: Repositorio, ruta: string, cuerpoPost?: string): Promise<Response> {
  const efimero = createServer(crearManejador({ repositorio: otro, reloj, clienteJs: '' }))
  await new Promise<void>((listo) => efimero.listen(0, '127.0.0.1', listo))
  try {
    const { port } = efimero.address() as AddressInfo
    const respuesta = await fetch(
      `http://127.0.0.1:${port}${ruta}`,
      cuerpoPost === undefined ? {} : { method: 'POST', body: cuerpoPost },
    )
    await respuesta.clone().arrayBuffer()
    return respuesta
  } finally {
    efimero.closeAllConnections()
    await new Promise((listo) => efimero.close(listo))
  }
}

describe('GET /api/socios', () => {
  it('responde 200 con todos los socios ordenados según ordenarSocios y sin email ni telefono', async () => {
    await guardar('Luis', 'gómez', '111')
    await guardar('Ana', 'Álvarez', '222')
    await guardar('Ana', 'Alvarez', '333')

    const respuesta = await fetch(`${base}/api/socios`)

    expect(respuesta.status).toBe(200)
    expect(respuesta.headers.get('content-type')).toMatch(/^application\/json/)
    const cuerpo = (await respuesta.json()) as Record<string, unknown>[]
    const esperado = ordenarSocios(await repositorio.listar())
    expect(cuerpo).toEqual(esperado)
    expect(cuerpo.map((s) => s.documento)).toEqual(['222', '333', '111'])
    for (const socio of cuerpo) {
      expect(socio).not.toHaveProperty('email')
      expect(socio).not.toHaveProperty('telefono')
    }
  })

  it('no deja salir email ni telefono aunque el repositorio los traiga', async () => {
    const conContacto = {
      ...repositorio,
      listar: async () => [
        {
          numero: 1,
          nombre: 'Ana',
          apellido: 'Pérez',
          documento: '12345678',
          ciudad: null,
          fechaAlta: '2026-03-07',
          email: 'ana@ejemplo.test',
          telefono: '555-0000',
        },
      ],
    } satisfies Repositorio
    const respuesta = await pedirCon(conContacto, '/api/socios')
    expect(respuesta.status).toBe(200)
    expect(await respuesta.json()).toEqual([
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

  it('si el repositorio falla responde 500 { error: "falla" } y no deja la petición colgada', async () => {
    const roto = {
      ...repositorio,
      listar: async () => {
        throw new Error('la base no responde')
      },
    } satisfies Repositorio
    const respuesta = await pedirCon(roto, '/api/socios')
    expect(respuesta.status).toBe(500)
    expect(await respuesta.json()).toEqual({ error: 'falla' })
  })

  it('R2.1, R2.2, R2.4: tras la baja trae a todos los demás y no al socio de baja, también con otro servidor y otro pool', async () => {
    await guardar('Ana', 'Álvarez', '111')
    const { numero } = await guardar('Luis', 'Gómez', '222')
    await guardar('Eva', 'Pérez', '333')
    const documentos = async (respuesta: Response) =>
      ((await respuesta.json()) as { documento: string }[]).map((s) => s.documento)
    expect(await documentos(await fetch(`${base}/api/socios`))).toEqual(['111', '222', '333'])

    const baja = await fetch(`${base}/api/socios/${numero}/baja`, {
      method: 'POST',
      body: JSON.stringify({ motivo: 'Se mudó' }),
    })
    expect(baja.status).toBe(204)

    expect(await documentos(await fetch(`${base}/api/socios`))).toEqual(['111', '333'])
    const otroPool = new pg.Pool(pool.options)
    try {
      const respuesta = await pedirCon(crearRepositorio(otroPool), '/api/socios')
      expect(await documentos(respuesta)).toEqual(['111', '333'])
    } finally {
      await otroPool.end()
    }
  })

  it('con la base vacía responde 200 con []', async () => {
    const respuesta = await fetch(`${base}/api/socios`)
    expect(respuesta.status).toBe(200)
    expect(await respuesta.json()).toEqual([])
  })
})

/**
 * El cuerpo tal como llega, BOM incluido. `Response.text()` decodifica con la regla de la WHATWG,
 * que se come el BOM: con eso, un servidor sin BOM pasaría los tests de R3.3.
 */
async function textoCrudo(respuesta: Response): Promise<string> {
  return new TextDecoder('utf-8', { ignoreBOM: true }).decode(await respuesta.arrayBuffer())
}

const CSV_VACIO = '﻿Número;Apellido;Nombre;Documento;Ciudad;Fecha de alta\r\n'

describe('GET /api/socios.csv', () => {
  it('R1.9, R2.1, R3.1, R3.3: con la base vacía responde 200 text/csv con el BOM y la fila de títulos', async () => {
    const respuesta = await fetch(`${base}/api/socios.csv`)
    expect(respuesta.status).toBe(200)
    expect(respuesta.headers.get('content-type')).toBe('text/csv; charset=utf-8')
    expect(await textoCrudo(respuesta)).toBe(CSV_VACIO)
  })

  it('R1.4: trae a los socios activos guardados en ese momento', async () => {
    await guardar('Ana', 'Álvarez', '111')
    await guardar('Luis', 'Gómez', '222')
    await guardar('Eva', 'Pérez', '333')
    const filas = (await textoCrudo(await fetch(`${base}/api/socios.csv`))).split('\r\n').slice(1, -1)
    expect(filas.map((f) => f.split(';')[3]).sort()).toEqual(['111', '222', '333'])
  })

  it('R1.5: no trae a los socios dados de baja', async () => {
    await guardar('Ana', 'Álvarez', '111')
    const { numero } = await guardar('Luis', 'Gómez', '222')
    await repositorio.darDeBaja(numero, { fecha: '2026-03-08', motivo: 'Se mudó' })
    const csv = await textoCrudo(await fetch(`${base}/api/socios.csv`))
    const filas = csv.split('\r\n').slice(1, -1)
    expect(filas.map((f) => f.split(';')[3])).toEqual(['111'])
  })

  it('R3.2: el cuerpo va en UTF-8', async () => {
    await guardar('Luis', 'Peña', '222')
    const bytes = new Uint8Array(await (await fetch(`${base}/api/socios.csv`)).arrayBuffer())
    const pena = new TextEncoder().encode(';Peña;')
    const contiene = bytes.some((_, i) => pena.every((b, j) => bytes[i + j] === b))
    expect(contiene).toBe(true)
  })

  it('R2.3: las filas salen en el orden de la lista de la pantalla', async () => {
    await guardar('Luis', 'gómez', '111')
    await guardar('Ana', 'Álvarez', '222')
    await guardar('Ana', 'Alvarez', '333')
    await guardar('Eva', 'BENÍTEZ', '444')
    const filas = (await textoCrudo(await fetch(`${base}/api/socios.csv`))).split('\r\n').slice(1, -1)
    const esperado = ordenarSocios(await repositorio.listar()).map((s) => s.documento)
    expect(esperado).toEqual(['222', '333', '444', '111'])
    expect(filas.map((f) => f.split(';')[3])).toEqual(esperado)
  })

  it('R2.7, R2.8: no incluye email ni teléfono aunque el repositorio los traiga', async () => {
    const conContacto = {
      ...repositorio,
      listar: async () => [
        {
          numero: 1,
          nombre: 'Ana',
          apellido: 'Pérez',
          documento: '12345678',
          ciudad: null,
          fechaAlta: '2026-03-07',
          email: 'ana@ejemplo.test',
          telefono: '555-0000',
        },
      ],
    } satisfies Repositorio
    const csv = await textoCrudo(await pedirCon(conContacto, '/api/socios.csv'))
    expect(csv).not.toContain('ana@ejemplo.test')
    expect(csv).not.toContain('555-0000')
    expect(csv.split('\r\n')[1]).toBe('1;Pérez;Ana;12345678;;07/03/2026')
  })

  it('R2.9: no incluye la fecha ni el motivo de baja aunque el repositorio los traiga', async () => {
    const conBaja = {
      ...repositorio,
      listar: async () => [
        {
          numero: 1,
          nombre: 'Ana',
          apellido: 'Pérez',
          documento: '12345678',
          ciudad: null,
          fechaAlta: '2026-03-07',
          fechaBaja: '2026-04-01',
          motivoBaja: 'Motivo-que-no-sale',
        },
      ],
    } satisfies Repositorio
    const csv = await textoCrudo(await pedirCon(conBaja, '/api/socios.csv'))
    expect(csv).not.toContain('Motivo-que-no-sale')
    expect(csv).not.toContain('2026-04-01')
    expect(csv).not.toContain('01/04/2026')
  })

  it('R2.9: un socio dado de baja con motivo no deja rastro en el archivo', async () => {
    await guardar('Ana', 'Álvarez', '111')
    const { numero } = await guardar('Luis', 'Gómez', '222')
    await repositorio.darDeBaja(numero, { fecha: '2026-04-01', motivo: 'Motivo-que-no-sale' })
    const csv = await textoCrudo(await fetch(`${base}/api/socios.csv`))
    expect(csv).not.toContain('Motivo-que-no-sale')
    expect(csv).not.toContain('01/04/2026')
  })

  it('R1.6: con parámetros de búsqueda en la URL trae igual a todos los activos', async () => {
    await guardar('Ana', 'Álvarez', '111')
    await guardar('Luis', 'Gómez', '222')
    await guardar('Eva', 'Pérez', '333')
    const sinQuery = await textoCrudo(await fetch(`${base}/api/socios.csv`))
    const conBuscar = await fetch(`${base}/api/socios.csv?buscar=ana&q=ana`)
    expect(conBuscar.status).toBe(200)
    const csv = await textoCrudo(conBuscar)
    expect(csv.split('\r\n').slice(1, -1)).toHaveLength(3)
    expect(csv).toBe(sinQuery)
  })

  it('R1.3: se descarga como socios-AAAA-MM-DD.csv con la fecha del día', async () => {
    const respuesta = await fetch(`${base}/api/socios.csv`)
    await respuesta.arrayBuffer()
    expect(respuesta.headers.get('content-disposition')).toBe('attachment; filename="socios-2026-03-07.csv"')
  })

  it('R1.3: otro día, otro nombre', async () => {
    ahora = new Date(2027, 0, 2, 23, 30, 0)
    const respuesta = await fetch(`${base}/api/socios.csv`)
    await respuesta.arrayBuffer()
    expect(respuesta.headers.get('content-disposition')).toBe('attachment; filename="socios-2027-01-02.csv"')
  })

  it('R1.10: si el repositorio falla responde 500 { error: "falla" } y no entrega un archivo', async () => {
    const roto = {
      ...repositorio,
      listar: async () => {
        throw new Error('la base no responde')
      },
    } satisfies Repositorio
    const respuesta = await pedirCon(roto, '/api/socios.csv')
    expect(respuesta.status).toBe(500)
    expect(respuesta.headers.get('content-disposition')).toBeNull()
    expect(await respuesta.json()).toEqual({ error: 'falla' })
  })

  it('no rompe GET /api/socios, que sigue respondiendo JSON', async () => {
    const respuesta = await fetch(`${base}/api/socios`)
    expect(respuesta.headers.get('content-type')).toMatch(/^application\/json/)
    expect(await respuesta.json()).toEqual([])
  })
})

describe('página y JavaScript del cliente', () => {
  it('GET / responde 200 text/html con index.html, que tiene el input de Nombre', async () => {
    const respuesta = await fetch(`${base}/`)

    expect(respuesta.status).toBe(200)
    expect(respuesta.headers.get('content-type')).toMatch(/^text\/html/)
    expect(await respuesta.text()).toContain('<input id="nombre"')
  })

  it('GET /app.js responde 200 text/javascript con exactamente el clienteJs recibido', async () => {
    const respuesta = await fetch(`${base}/app.js`)

    expect(respuesta.status).toBe(200)
    expect(respuesta.headers.get('content-type')).toMatch(/^text\/javascript/)
    expect(await respuesta.text()).toBe(clienteJs)
  })
})

describe('rutas desconocidas', () => {
  it.each([
    ['GET', '/no-existe'],
    ['GET', '/api/socios/1'],
    ['DELETE', '/api/socios'],
  ])('%s %s responde 404', async (metodo, ruta) => {
    const respuesta = await fetch(`${base}${ruta}`, { method: metodo })
    expect(respuesta.status).toBe(404)
  })
})

function postear(cuerpo: string, ruta = '/api/socios') {
  return fetch(`${base}${ruta}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: cuerpo,
  })
}

const altaValida = { nombre: 'Ana', apellido: 'Pérez', documento: '12.345.678', email: '', telefono: '' }

describe('POST /api/socios', () => {
  it('un alta válida responde 201 con el socio y número asignado; con nombre vacío, 422 con errores.nombre', async () => {
    const creada = await postear(JSON.stringify(altaValida))
    expect(creada.status).toBe(201)
    const { socio } = (await creada.json()) as { socio: Record<string, unknown> }
    expect(socio).toEqual({
      numero: 1,
      nombre: 'Ana',
      apellido: 'Pérez',
      documento: '12345678',
      ciudad: null,
      fechaAlta: '2026-03-07',
    })

    const invalida = await postear(JSON.stringify({ ...altaValida, nombre: '', documento: '99' }))
    expect(invalida.status).toBe(422)
    expect(await invalida.json()).toEqual({ errores: { nombre: MENSAJES.nombreObligatorio } })
    expect(await repositorio.listar()).toHaveLength(1)
  })

  describe('ciudad', () => {
    const ciudadGuardada = async () =>
      (await pool.query<{ ciudad: string | null }>('SELECT ciudad FROM socios')).rows.map((f) => f.ciudad)

    it('R1.2, R1.3: la ciudad llega recortada a la base y vuelve en el socio del 201', async () => {
      const respuesta = await postear(JSON.stringify({ ...altaValida, ciudad: '  Rosario  ' }))
      expect(respuesta.status).toBe(201)
      const { socio } = (await respuesta.json()) as { socio: Record<string, unknown> }
      expect(socio.ciudad).toBe('Rosario')
      expect(await ciudadGuardada()).toEqual(['Rosario'])
    })

    it('R1.2: la ciudad se guarda sin validar ni cambiar mayúsculas ni tildes', async () => {
      const respuesta = await postear(JSON.stringify({ ...altaValida, ciudad: 'sAn MiGuEl de Tucumán 2º' }))
      expect(respuesta.status).toBe(201)
      expect(await ciudadGuardada()).toEqual(['sAn MiGuEl de Tucumán 2º'])
    })

    it.each([
      ['vacía', { ciudad: '' }],
      ['con solo espacios', { ciudad: '   ' }],
      ['ausente', {}],
      ['que no es texto', { ciudad: 42 }],
    ])('R1.4, R1.5: con la ciudad %s y el resto válido responde 201 y la guarda sin ciudad', async (_caso, extra) => {
      const respuesta = await postear(JSON.stringify({ ...altaValida, ...extra }))
      expect(respuesta.status).toBe(201)
      const { socio } = (await respuesta.json()) as { socio: Record<string, unknown> }
      expect(socio.ciudad).toBeNull()
      expect(await ciudadGuardada()).toEqual([null])
    })

    it('GET /api/socios devuelve la ciudad de cada socio, o null, sin email ni teléfono', async () => {
      await postear(JSON.stringify({ ...altaValida, ciudad: 'Rosario' }))
      await postear(JSON.stringify({ ...altaValida, nombre: 'Luis', documento: '0012' }))
      const respuesta = await fetch(`${base}/api/socios`)
      const socios = (await respuesta.json()) as Record<string, unknown>[]
      expect(socios.map((s) => [s.nombre, s.ciudad])).toEqual([
        ['Ana', 'Rosario'],
        ['Luis', null],
      ])
      for (const socio of socios) {
        expect(socio).not.toHaveProperty('email')
        expect(socio).not.toHaveProperty('telefono')
      }
    })
  })

  it('el socio del 201 no trae email ni telefono aunque se hayan escrito', async () => {
    const respuesta = await postear(
      JSON.stringify({ ...altaValida, email: 'ana@ejemplo.test', telefono: '555-0000' }),
    )
    expect(respuesta.status).toBe(201)
    const { socio } = (await respuesta.json()) as { socio: Record<string, unknown> }
    expect(socio).not.toHaveProperty('email')
    expect(socio).not.toHaveProperty('telefono')
  })

  it('un documento ya registrado responde 422 con documentoDuplicado junto con los demás errores', async () => {
    await postear(JSON.stringify(altaValida))
    const respuesta = await postear(JSON.stringify({ ...altaValida, apellido: ' ', documento: '12-345-678' }))
    expect(respuesta.status).toBe(422)
    expect(await respuesta.json()).toEqual({
      errores: { apellido: MENSAJES.apellidoObligatorio, documento: MENSAJES.documentoDuplicado },
    })
  })

  it('R3.3, R3.4: de dos altas a la vez con el documento de un socio de baja, una responde 201 y la otra 422 con documentoDuplicado', async () => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')
    await repositorio.darDeBaja(numero, { fecha: '2026-03-01', motivo: 'Se mudó' })
    // Barrera: las dos pasan la consulta previa antes de que alguna inserte.
    let consultas = 0
    let soltar!: () => void
    const ambasConsultaron = new Promise<void>((resolve) => (soltar = resolve))
    const conBarrera: Repositorio = {
      ...repositorio,
      existeDocumento: async (documento) => {
        const existe = await repositorio.existeDocumento(documento)
        if (++consultas === 2) soltar()
        await ambasConsultaron
        return existe
      },
    }

    const respuestas = await Promise.all(
      [1, 2].map(() => pedirCon(conBarrera, '/api/socios', JSON.stringify(altaValida))),
    )

    expect(respuestas.map((r) => r.status).sort()).toEqual([201, 422])
    expect(await respuestas.find((r) => r.status === 422)!.json()).toEqual({
      errores: { documento: 'Ya hay un socio con ese documento.' },
    })
    expect(await repositorio.listar()).toHaveLength(1)
  })

  it.each(['{', 'no es json', ''])('un cuerpo que no es JSON (%j) responde 400 y no guarda', async (cuerpo) => {
    const respuesta = await postear(cuerpo)
    expect(respuesta.status).toBe(400)
    expect(await repositorio.listar()).toEqual([])
  })

  it('un campo ausente o que no es texto se trata como vacío', async () => {
    const respuesta = await postear(
      JSON.stringify({ nombre: 42, documento: '12345678', email: null, telefono: ['x'] }),
    )
    expect(respuesta.status).toBe(422)
    expect(await respuesta.json()).toEqual({
      errores: { nombre: MENSAJES.nombreObligatorio, apellido: MENSAJES.apellidoObligatorio },
    })
  })

  it.each(['null', '[]', '"Ana"', '7'])(
    'un JSON que no es un objeto (%s) se trata como todos los campos vacíos: 422',
    async (cuerpo) => {
      const respuesta = await postear(cuerpo)
      expect(respuesta.status).toBe(422)
      expect(await respuesta.json()).toEqual({
        errores: {
          nombre: MENSAJES.nombreObligatorio,
          apellido: MENSAJES.apellidoObligatorio,
          documento: MENSAJES.documentoObligatorio,
        },
      })
    },
  )

  it('si el repositorio falla responde 500 { error: "falla" }', async () => {
    const roto = {
      ...repositorio,
      insertar: async () => {
        throw new Error('la base no responde')
      },
    } satisfies Repositorio
    const respuesta = await pedirCon(roto, '/api/socios', JSON.stringify(altaValida))
    expect(respuesta.status).toBe(500)
    expect(await respuesta.json()).toEqual({ error: 'falla' })
  })
})

describe('POST /api/socios/<número>/baja', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })
  const CON_MOTIVO = JSON.stringify({ motivo: 'Se mudó' })
  const pedirBaja = (numero: number | string, method = 'POST', body = CON_MOTIVO) =>
    fetch(`${base}/api/socios/${numero}/baja`, method === 'GET' ? { method } : { method, body })
  const filas = async () => (await pool.query('SELECT * FROM socios ORDER BY numero')).rows

  it('R1.5, R1.6, R4.4: responde 204 y deja el día y los demás datos iguales; repetida un día después, 204 y la misma fecha', async () => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')
    await guardar('Luis', 'Gómez', '0012')
    const [primera, segunda] = await filas()

    ahora = new Date(2026, 11, 2, 12, 0, 0)
    const respuesta = await pedirBaja(numero)
    expect(respuesta.status).toBe(204)
    expect(await respuesta.text()).toBe('')
    const despues = [{ ...primera, fecha_baja: '2026-12-02', motivo_baja: 'Se mudó' }, segunda]
    expect(await filas()).toEqual(despues)

    ahora = new Date(2026, 11, 3, 12, 0, 0)
    expect((await pedirBaja(numero)).status).toBe(204)
    expect(await filas()).toEqual(despues)
  })

  it('R1.5: registra el día local, aunque en UTC ya sea el siguiente', async () => {
    vi.stubEnv('TZ', 'America/Argentina/Buenos_Aires')
    ahora = new Date('2026-12-03T02:30:00Z') // 23:30 del 2 en Buenos Aires
    expect(ahora.getHours()).toBe(23)
    const { numero } = await guardar('Ana', 'Pérez', '12345678')

    expect((await pedirBaja(numero)).status).toBe(204)

    expect(await filas()).toMatchObject([{ fecha_baja: '2026-12-02' }])
  })

  it('R4.14: repetida con otro motivo responde 204 y conserva el primero', async () => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')
    expect((await pedirBaja(numero)).status).toBe(204)
    const antes = await filas()

    const respuesta = await pedirBaja(numero, 'POST', JSON.stringify({ motivo: 'No pagó' }))

    expect(respuesta.status).toBe(204)
    expect(await filas()).toEqual(antes)
  })

  it('R4.14: de un socio con fecha de baja y sin motivo responde 204 y sigue sin motivo', async () => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')
    await pool.query(`UPDATE socios SET fecha_baja = '2026-12-02' WHERE numero = $1`, [numero])
    const antes = await filas()

    expect((await pedirBaja(numero)).status).toBe(204)

    expect(await filas()).toEqual(antes)
  })

  it('R4.7, R4.15: si otra baja retiene la fila, espera, responde 204 y conserva la primera fecha y el primer motivo', async () => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')
    ahora = new Date(2026, 11, 3, 12, 0, 0)
    const primera = await pool.connect()
    try {
      await primera.query('BEGIN')
      await primera.query(
        `UPDATE socios SET fecha_baja = '2026-12-02', motivo_baja = 'Se mudó' WHERE numero = $1`,
        [numero],
      )

      const segunda = pedirBaja(numero, 'POST', JSON.stringify({ motivo: 'No pagó' }))
      // Hasta que la segunda no está frenada por el bloqueo de la fila, no hay carrera que probar.
      await vi.waitFor(async () => {
        const { rows } = await pool.query(
          `SELECT 1 FROM pg_stat_activity
           WHERE datname = current_database() AND wait_event_type = 'Lock'`,
        )
        expect(rows).toHaveLength(1)
      })
      await primera.query('COMMIT')

      expect((await segunda).status).toBe(204)
      expect(await filas()).toMatchObject([{ fecha_baja: '2026-12-02', motivo_baja: 'Se mudó' }])
    } finally {
      primera.release(true)
    }
  })

  it('R1.15: guarda el motivo sin los espacios del principio y del final', async () => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')

    const respuesta = await pedirBaja(numero, 'POST', JSON.stringify({ motivo: '  Se mudó  lejos ' }))

    expect(respuesta.status).toBe(204)
    expect(await filas()).toMatchObject([{ motivo_baja: 'Se mudó  lejos' }])
  })

  it.each([
    ['de solo espacios', { motivo: '   ' }],
    ['vacío', { motivo: '' }],
    ['ausente', {}],
    ['que no es texto', { motivo: 7 }],
    ['en un cuerpo que no es un objeto', null],
    ['en un cuerpo que es una lista', ['motivo']],
  ])('con un motivo %s responde 422 con el mensaje y el socio sigue activo', async (_caso, cuerpo) => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')
    const antes = await filas()

    const respuesta = await pedirBaja(numero, 'POST', JSON.stringify(cuerpo))

    expect(respuesta.status).toBe(422)
    expect(await respuesta.json()).toEqual({ errores: { motivo: MOTIVO_OBLIGATORIO } })
    expect(await filas()).toEqual(antes)
  })

  it.each(['', 'no es JSON'])('con el cuerpo «%s», que no es JSON, responde 400 y el socio sigue activo', async (cuerpo) => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')
    const antes = await filas()

    expect((await pedirBaja(numero, 'POST', cuerpo)).status).toBe(400)

    expect(await filas()).toEqual(antes)
  })

  it('con un número que no existe responde 404 y no cambia ninguna fila', async () => {
    const { numero } = await guardar('Ana', 'Pérez', '12345678')
    const antes = await filas()

    expect((await pedirBaja(numero + 1)).status).toBe(404)

    expect(await filas()).toEqual(antes)
  })

  it.each([
    ['POST', 'abc'],
    ['POST', '1a'],
    ['POST', '-1'],
    ['POST', '1.0'],
    ['POST', ''],
    ['POST', '1/baja/x'],
    ['GET', '1'],
    ['DELETE', '1'],
  ])('%s con el número «%s» responde 404 y no da de baja a nadie', async (metodo, numero) => {
    await guardar('Ana', 'Pérez', '12345678')

    expect((await pedirBaja(numero, metodo)).status).toBe(404)

    expect(await filas()).toMatchObject([{ numero: 1, fecha_baja: null }])
  })

  it('con un número que no entra en integer responde 500 { error: "falla" }', async () => {
    const respuesta = await pedirBaja('99999999999')
    expect(respuesta.status).toBe(500)
    expect(await respuesta.json()).toEqual({ error: 'falla' })
  })

  it('si el repositorio falla responde 500 { error: "falla" }', async () => {
    const roto = {
      ...repositorio,
      darDeBaja: async () => {
        throw new Error('la base no responde')
      },
    } satisfies Repositorio
    const respuesta = await pedirCon(roto, '/api/socios/1/baja', CON_MOTIVO)
    expect(respuesta.status).toBe(500)
    expect(await respuesta.json()).toEqual({ error: 'falla' })
  })
})
