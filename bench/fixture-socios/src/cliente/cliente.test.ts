import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MENSAJES, type ErroresAlta, type SocioListado } from '../dominio/alta.ts'

const html = readFileSync(join(import.meta.dirname, 'index.html'), 'utf8')

/** Respuesta JSON como la que da la API. */
function respuestaJson(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

/** Reemplaza fetch por un falso que devuelve, en orden, las respuestas dadas. */
function fetchQueDevuelve(...respuestas: Response[]) {
  const falso = vi.fn<typeof fetch>()
  for (const r of respuestas) falso.mockResolvedValueOnce(r)
  vi.stubGlobal('fetch', falso)
  return falso
}

function filas(): string[][] {
  return [...document.querySelectorAll('#socios tbody tr')].map((tr) =>
    [...tr.querySelectorAll('td')].map((td) => td.textContent ?? ''),
  )
}

/**
 * Abre la pantalla como el navegador: carga app.ts de cero (sin la caché de módulos del test
 * anterior) y espera el arranque que el propio módulo dispara al cargarse. Nadie llama a iniciar().
 */
async function abrirPantalla(): Promise<void> {
  vi.resetModules()
  const app = await import('./app.ts')
  await app.arranque
}

beforeEach(() => {
  document.documentElement.innerHTML = html.replace(/^<!doctype html>/i, '')
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const ana: SocioListado = {
  numero: 7,
  nombre: 'Ana',
  apellido: 'Pérez',
  documento: '12345678',
  ciudad: null,
  fechaAlta: '2026-03-07',
}
const luis: SocioListado = {
  numero: 3,
  nombre: 'Luis',
  apellido: 'Gómez',
  documento: '0012',
  ciudad: null,
  fechaAlta: '2026-11-30',
}

describe('lista al abrir la pantalla', () => {
  it('pinta una fila por socio, en el orden recibido, con exactamente seis celdas: los cinco datos y el botón de baja (R1.1 de la baja, R2.1)', async () => {
    fetchQueDevuelve(respuestaJson([ana, luis]))

    await abrirPantalla()

    expect(filas()).toEqual([
      ['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja'],
      ['3', 'Gómez, Luis', '0012', '', '30/11/2026', 'Dar de baja'],
    ])
  })

  it('R2.1, R2.2: la ciudad va en la cuarta celda, entre el documento y la fecha, tal como llegó', async () => {
    fetchQueDevuelve(respuestaJson([{ ...ana, ciudad: 'sAn MiGuEl de Tucumán' }, { ...luis, ciudad: 'Rosario' }]))

    await abrirPantalla()

    expect(filas()).toEqual([
      ['7', 'Pérez, Ana', '12345678', 'sAn MiGuEl de Tucumán', '07/03/2026', 'Dar de baja'],
      ['3', 'Gómez, Luis', '0012', 'Rosario', '30/11/2026', 'Dar de baja'],
    ])
  })

  it('R2.3, R2.4: un socio sin ciudad tiene la celda de la ciudad vacía', async () => {
    fetchQueDevuelve(respuestaJson([{ ...ana, ciudad: null }, { ...luis, ciudad: 'Rosario' }]))

    await abrirPantalla()

    const celdas = [...document.querySelectorAll('#socios tbody tr td:nth-child(4)')]
    expect(celdas.map((td) => td.textContent)).toEqual(['', 'Rosario'])
  })

  it('al cargarse app.ts, sin que nadie llame a iniciar, pide la lista a GET /api/socios', async () => {
    const falso = fetchQueDevuelve(respuestaJson([]))

    await abrirPantalla()

    expect(falso).toHaveBeenCalledTimes(1)
    const [url, opciones] = falso.mock.calls[0]!
    expect(url).toBe('/api/socios')
    expect(opciones?.method ?? 'GET').toBe('GET')
  })

  it('no muestra email ni teléfono aunque la respuesta los traiga', async () => {
    fetchQueDevuelve(
      respuestaJson([{ ...ana, email: 'ana@ejemplo.com', telefono: '099 123 456' }]),
    )

    await abrirPantalla()

    expect(filas()).toEqual([['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja']])
    const textoTabla = document.querySelector('#socios')!.textContent ?? ''
    expect(textoTabla).not.toContain('ana@ejemplo.com')
    expect(textoTabla).not.toContain('099 123 456')
  })
})

function visible(selector: string): boolean {
  const el = document.querySelector<HTMLElement>(selector)!
  return !el.closest('[hidden]')
}

describe('lista vacía', () => {
  it('con [] se ve «Todavía no hay socios anotados.» en lugar de la tabla, sin filas', async () => {
    fetchQueDevuelve(respuestaJson([]))

    await abrirPantalla()

    expect(visible('#lista-vacia')).toBe(true)
    expect(document.querySelector('#lista-vacia')!.textContent).toBe(
      'Todavía no hay socios anotados.',
    )
    expect(filas()).toEqual([])
    expect(visible('#socios')).toBe(false)
  })

  it('con socios no se ve el mensaje y sí la tabla', async () => {
    fetchQueDevuelve(respuestaJson([ana]))

    await abrirPantalla()

    expect(visible('#lista-vacia')).toBe(false)
    expect(visible('#socios')).toBe(true)
  })

  it.each([
    ['responde 500', () => Promise.resolve(respuestaJson({ error: 'falla' }, 500))],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])(
    'si GET /api/socios %s al abrir, no hay filas ni mensaje de vacía ni aviso de lista desactualizada y se registra en la consola',
    async (_caso, respuesta) => {
      vi.stubGlobal('fetch', vi.fn<typeof fetch>(() => respuesta()))
      const consola = vi.spyOn(console, 'error').mockImplementation(() => {})

      await abrirPantalla()

      expect(filas()).toEqual([])
      expect(visible('#lista-vacia')).toBe(false)
      expect(visible('#lista-desactualizada')).toBe(false)
      expect(consola).toHaveBeenCalled()
    },
  )
})

/** Escribe en los campos del formulario, como lo haría el usuario. */
function escribir(
  valores: Partial<Record<'nombre' | 'apellido' | 'documento' | 'email' | 'telefono' | 'ciudad', string>>,
) {
  for (const [id, valor] of Object.entries(valores)) {
    document.querySelector<HTMLInputElement>(`#${id}`)!.value = valor
  }
}

/** Aprieta Guardar: dispara el submit del formulario y devuelve el evento, para ver si se canceló. */
function apretarGuardar(): Event {
  const evento = new Event('submit', { bubbles: true, cancelable: true })
  document.querySelector('#alta')!.dispatchEvent(evento)
  return evento
}

describe('guardar un alta válida', () => {
  it('hace POST /api/socios con los seis campos y, con un 201, muestra al socio nuevo sin recargar', async () => {
    const falso = fetchQueDevuelve(
      respuestaJson([]),
      respuestaJson({ socio: ana }, 201),
      respuestaJson([ana]),
    )
    await abrirPantalla()

    escribir({ nombre: 'Ana', apellido: 'Pérez', documento: '12.345.678' })
    apretarGuardar()

    await vi.waitFor(() => expect(filas()).toEqual([['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja']]))
    expect(falso).toHaveBeenCalledTimes(3)
    const [url, opciones] = falso.mock.calls[1]!
    expect(url).toBe('/api/socios')
    expect(opciones?.method).toBe('POST')
    expect(new Headers(opciones?.headers).get('content-type')).toBe('application/json')
    expect(JSON.parse(String(opciones?.body))).toEqual({
      nombre: 'Ana',
      apellido: 'Pérez',
      documento: '12.345.678',
      email: '',
      telefono: '',
      ciudad: '',
    })
    expect(falso.mock.calls[2]![0]).toBe('/api/socios')
    expect(falso.mock.calls[2]![1]?.method ?? 'GET').toBe('GET')
    expect(visible('#lista-vacia')).toBe(false)
    expect(visible('#lista-desactualizada')).toBe(false)
  })

  it('R1.1: manda lo escrito tal cual, también email, teléfono y ciudad, sin recortar ni validar', async () => {
    const falso = fetchQueDevuelve(respuestaJson([]), respuestaJson({ socio: ana }, 201), respuestaJson([ana]))
    await abrirPantalla()

    escribir({
      nombre: '  Ana ',
      apellido: 'Pérez',
      documento: '12345678',
      email: 'cualquier cosa',
      telefono: 'abc',
      ciudad: '  sAn MiGuEl ',
    })
    apretarGuardar()

    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    expect(JSON.parse(String(falso.mock.calls[1]![1]?.body))).toEqual({
      nombre: '  Ana ',
      apellido: 'Pérez',
      documento: '12345678',
      email: 'cualquier cosa',
      telefono: 'abc',
      ciudad: '  sAn MiGuEl ',
    })
  })

  it('evita el envío nativo del formulario', async () => {
    fetchQueDevuelve(respuestaJson([]), respuestaJson({ socio: ana }, 201), respuestaJson([ana]))
    await abrirPantalla()

    const evento = apretarGuardar()

    expect(evento.defaultPrevented).toBe(true)
  })
})

describe('respuestas de la lista que llegan tarde o fallan', () => {
  /** Un fetch todavía sin respuesta, para decidir en el test cuándo llega. */
  function pendiente() {
    let responder: (r: Response | Promise<Response>) => void = () => {}
    const promesa = new Promise<Response>((r) => (responder = r))
    return { promesa, responder }
  }

  const FILA_ANA = ['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja']
  const FILA_LUIS = ['3', 'Gómez, Luis', '0012', '', '30/11/2026', 'Dar de baja']

  it('si la lista inicial llega después de la recarga que sigue al alta, el socio nuevo sigue en la lista', async () => {
    const inicial = pendiente()
    const falso = vi.fn<typeof fetch>()
    falso.mockReturnValueOnce(inicial.promesa)
    falso.mockResolvedValueOnce(respuestaJson({ socio: ana }, 201))
    falso.mockResolvedValueOnce(respuestaJson([ana]))
    vi.stubGlobal('fetch', falso)
    vi.resetModules()
    const app = await import('./app.ts')

    escribir({ nombre: 'Ana', apellido: 'Pérez', documento: '12345678' })
    apretarGuardar()
    await vi.waitFor(() => expect(filas()).toEqual([FILA_ANA]))

    inicial.responder(respuestaJson([]))
    await app.arranque

    expect(filas()).toEqual([FILA_ANA])
    expect(visible('#lista-vacia')).toBe(false)
  })

  it('si las recargas de dos altas seguidas llegan cruzadas, quedan los dos socios en la lista', async () => {
    const primera = pendiente()
    const segunda = pendiente()
    const falso = fetchQueDevuelve(respuestaJson([]), respuestaJson({ socio: ana }, 201))
    falso.mockReturnValueOnce(primera.promesa)
    falso.mockResolvedValueOnce(respuestaJson({ socio: luis }, 201))
    falso.mockReturnValueOnce(segunda.promesa)
    await abrirPantalla()

    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(5))

    segunda.responder(respuestaJson([luis, ana]))
    await vi.waitFor(() => expect(filas()).toEqual([FILA_LUIS, FILA_ANA]))
    const vieja = respuestaJson([ana])
    const leida = vi.spyOn(vieja, 'json')
    primera.responder(vieja)
    await vi.waitFor(() => expect(leida).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r))

    expect(filas()).toEqual([FILA_LUIS, FILA_ANA])
  })

  /** Dos altas seguidas (Luis y Ana), con las recargas de las dos pedidas y sin responder. */
  async function dosRecargasPendientes() {
    const vieja = pendiente()
    const nueva = pendiente()
    const falso = fetchQueDevuelve(respuestaJson([]), respuestaJson({ socio: luis }, 201))
    falso.mockReturnValueOnce(vieja.promesa)
    falso.mockResolvedValueOnce(respuestaJson({ socio: ana }, 201))
    falso.mockReturnValueOnce(nueva.promesa)
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {})
    await abrirPantalla()
    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(5))
    return { vieja, nueva, consola }
  }

  const FALLAS: [string, () => Response | Promise<Response>][] = [
    ['responde 500', () => respuestaJson({ error: 'falla' }, 500)],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['responde 200 con algo que no es JSON', () => new Response('<html>')],
  ]

  it.each(FALLAS)(
    'R5.5: si la recarga vieja %s después de que la nueva salió bien, va solo a la consola',
    async (_caso, falla) => {
      const { vieja, nueva, consola } = await dosRecargasPendientes()
      nueva.responder(respuestaJson([luis, ana]))
      await vi.waitFor(() => expect(filas()).toEqual([FILA_LUIS, FILA_ANA]))

      vieja.responder(falla())

      await vi.waitFor(() => expect(consola).toHaveBeenCalledTimes(1))
      await new Promise((r) => setTimeout(r))
      expect(visible('#lista-desactualizada')).toBe(false)
      expect(visible('#falla-general')).toBe(false)
      expect(filas()).toEqual([FILA_LUIS, FILA_ANA])
    },
  )

  it.each(FALLAS)(
    'R5.5: si la recarga vieja %s con la nueva todavía pendiente, va solo a la consola, y la nueva se pinta igual',
    async (_caso, falla) => {
      const { vieja, nueva, consola } = await dosRecargasPendientes()

      vieja.responder(falla())

      await vi.waitFor(() => expect(consola).toHaveBeenCalledTimes(1))
      await new Promise((r) => setTimeout(r))
      expect(visible('#lista-desactualizada')).toBe(false)

      nueva.responder(respuestaJson([luis, ana]))
      await vi.waitFor(() => expect(filas()).toEqual([FILA_LUIS, FILA_ANA]))
    },
  )

  it.each(FALLAS)('si la recarga nueva %s con la vieja todavía pendiente, sí se ve el aviso', async (_caso, falla) => {
    const { nueva } = await dosRecargasPendientes()

    nueva.responder(falla())

    await vi.waitFor(() => expect(visible('#lista-desactualizada')).toBe(true))
  })

  it('R5.5: si la recarga de una baja falla cuando un alta ya pidió otra más nueva, no se ve el aviso', async () => {
    const vieja = pendiente()
    const nueva = pendiente()
    const falso = fetchQueDevuelve(respuestaJson([luis]), new Response(null, { status: 204 }))
    falso.mockReturnValueOnce(vieja.promesa)
    falso.mockResolvedValueOnce(respuestaJson({ socio: ana }, 201))
    falso.mockReturnValueOnce(nueva.promesa)
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {})
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    botonesDeBaja()[0]!.click()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(5))

    vieja.responder(respuestaJson({ error: 'falla' }, 500))

    await vi.waitFor(() => expect(consola).toHaveBeenCalledTimes(1))
    await new Promise((r) => setTimeout(r))
    expect(visible('#lista-desactualizada')).toBe(false)
  })

  it.each([
    ['responde 500', () => Promise.resolve(respuestaJson({ error: 'falla' }, 500))],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['responde 200 con algo que no es JSON', () => Promise.resolve(new Response('<html>'))],
  ])(
    'R5.1, R5.3: si la recarga que sigue al alta %s, se ve el aviso de lista desactualizada, va a la consola y no se muestra la falla de guardado',
    async (_caso, respuesta) => {
      const falso = fetchQueDevuelve(respuestaJson([luis]), respuestaJson({ socio: ana }, 201))
      falso.mockImplementationOnce(respuesta)
      const consola = vi.spyOn(console, 'error').mockImplementation(() => {})
      await abrirPantalla()
      escribir({ nombre: 'Ana', apellido: 'Pérez', documento: '12345678' })

      apretarGuardar()

      await vi.waitFor(() => expect(visible('#lista-desactualizada')).toBe(true))
      expect(document.querySelector('#lista-desactualizada')!.textContent).toBe(
        'La lista puede estar desactualizada, recargá la página.',
      )
      expect(consola).toHaveBeenCalled()
      expect(valores()).toEqual(['', '', '', '', '', ''])
      expect(visible('#falla-general')).toBe(false)
      expect(filas()).toEqual([FILA_LUIS])
    },
  )
})

describe('después de un alta', () => {
  it('los seis campos, Ciudad incluida, quedan vacíos y el foco queda en Nombre', async () => {
    fetchQueDevuelve(respuestaJson([]), respuestaJson({ socio: ana }, 201), respuestaJson([ana]))
    await abrirPantalla()
    escribir({
      nombre: 'Ana',
      apellido: 'Pérez',
      documento: '12345678',
      email: 'ana@ejemplo.com',
      telefono: '099 123 456',
      ciudad: 'Rosario',
    })
    document.querySelector<HTMLButtonElement>('#alta button')!.focus()

    apretarGuardar()

    await vi.waitFor(() => expect(filas()).toHaveLength(1))
    const valores = ['nombre', 'apellido', 'documento', 'email', 'telefono', 'ciudad'].map(
      (id) => document.querySelector<HTMLInputElement>(`#${id}`)!.value,
    )
    expect(valores).toEqual(['', '', '', '', '', ''])
    expect(document.activeElement).toBe(document.querySelector('#nombre'))
  })
})

/** El texto del elemento de error de cada campo con error, en el orden del formulario. */
function errores(): Record<string, string> {
  const vistos: Record<string, string> = {}
  for (const campo of ['nombre', 'apellido', 'documento']) {
    const texto = document.querySelector(`#error-${campo}`)!.textContent ?? ''
    if (texto !== '') vistos[campo] = texto
  }
  return vistos
}

/** Abre la pantalla con un socio, escribe algo y guarda contra un POST que responde 422. */
async function guardarCon422(errores422: ErroresAlta) {
  const falso = fetchQueDevuelve(respuestaJson([ana]), respuestaJson({ errores: errores422 }, 422))
  await abrirPantalla()
  escribir({ nombre: 'x', apellido: 'y', documento: '12345678' })
  apretarGuardar()
  await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(2))
  await vi.waitFor(() => expect(Object.keys(errores()).length).toBeGreaterThan(0))
  return falso
}

describe('errores por campo', () => {
  it('un 422 con errores de nombre, apellido y documento muestra los tres a la vez, cada uno en el de su campo', async () => {
    await guardarCon422({
      nombre: MENSAJES.nombreObligatorio,
      apellido: MENSAJES.apellidoObligatorio,
      documento: MENSAJES.documentoDuplicado,
    })

    expect(errores()).toEqual({
      nombre: 'El nombre es obligatorio.',
      apellido: 'El apellido es obligatorio.',
      documento: 'Ya hay un socio con ese documento.',
    })
  })

  it.each([
    ['nombre', MENSAJES.nombreObligatorio],
    ['apellido', MENSAJES.apellidoObligatorio],
    ['documento', MENSAJES.documentoObligatorio],
    ['documento', MENSAJES.documentoSoloNumeros],
    ['documento', MENSAJES.documentoDuplicado],
  ] as const)('un 422 con solo %s = «%s» lo muestra debajo de ese campo y nada más', async (campo, mensaje) => {
    await guardarCon422({ [campo]: mensaje })

    expect(errores()).toEqual({ [campo]: mensaje })
  })

  it('R3.4: en un reingreso, la alta que no se guardó por otra simultánea muestra el mensaje debajo de Documento', async () => {
    // La lista está vacía: el único socio con ese documento está de baja.
    const falso = fetchQueDevuelve(
      respuestaJson([]),
      respuestaJson({ errores: { documento: 'Ya hay un socio con ese documento.' } }, 422),
    )
    await abrirPantalla()
    escribir({ nombre: 'Ana', apellido: 'Pérez', documento: '12.345.678' })
    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(2))

    const debajo = document.querySelector('#documento')!.closest('label')!.nextElementSibling!
    await vi.waitFor(() => expect(debajo.textContent).toBe('Ya hay un socio con ese documento.'))
    expect(errores()).toEqual({ documento: 'Ya hay un socio con ese documento.' })
  })

  it('un 422 no repinta la lista', async () => {
    const falso = await guardarCon422({ nombre: MENSAJES.nombreObligatorio })

    expect(falso).toHaveBeenCalledTimes(2)
    expect(filas()).toEqual([['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja']])
  })

  it.each(['nombre', 'apellido', 'documento'])(
    'el error de %s está justo debajo de su campo y el campo lo anuncia con aria-describedby',
    (campo) => {
      const input = document.querySelector<HTMLInputElement>(`#${campo}`)!
      const error = document.querySelector(`#error-${campo}`)!
      expect(input.closest('label')!.nextElementSibling).toBe(error)
      expect(input.getAttribute('aria-describedby')).toBe(`error-${campo}`)
    },
  )
})

function valores(): string[] {
  return ['nombre', 'apellido', 'documento', 'email', 'telefono', 'ciudad'].map(
    (id) => document.querySelector<HTMLInputElement>(`#${id}`)!.value,
  )
}

describe('después de un error, y al reintentar', () => {
  it('se conserva lo escrito y el segundo intento deja visible solo su propio error', async () => {
    const falso = fetchQueDevuelve(
      respuestaJson([]),
      respuestaJson({ errores: { nombre: MENSAJES.nombreObligatorio, apellido: MENSAJES.apellidoObligatorio } }, 422),
      respuestaJson({ errores: { documento: MENSAJES.documentoSoloNumeros } }, 422),
    )
    await abrirPantalla()
    escribir({
      nombre: '  ',
      apellido: '',
      documento: '12a45',
      email: 'ana@ejemplo.com',
      telefono: '099',
      ciudad: 'Rosario',
    })

    apretarGuardar()
    await vi.waitFor(() => expect(Object.keys(errores())).toHaveLength(2))
    expect(valores()).toEqual(['  ', '', '12a45', 'ana@ejemplo.com', '099', 'Rosario'])

    escribir({ nombre: 'Ana', apellido: 'Pérez' })
    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    await vi.waitFor(() => expect(errores()).toEqual({ documento: MENSAJES.documentoSoloNumeros }))
    expect(valores()).toEqual(['Ana', 'Pérez', '12a45', 'ana@ejemplo.com', '099', 'Rosario'])
  })

  it('los errores y la falla general del intento anterior se limpian antes de enviar el nuevo', async () => {
    let responder: (r: Response) => void = () => {}
    const pendiente = new Promise<Response>((r) => (responder = r))
    const falso = fetchQueDevuelve(
      respuestaJson([]),
      respuestaJson({ errores: { nombre: MENSAJES.nombreObligatorio } }, 422),
    )
    falso.mockReturnValueOnce(pendiente)
    await abrirPantalla()

    apretarGuardar()
    await vi.waitFor(() => expect(errores()).toEqual({ nombre: MENSAJES.nombreObligatorio }))
    const falla = document.querySelector<HTMLElement>('#falla-general')!
    falla.textContent = 'No se pudo guardar, probá de nuevo.'
    falla.hidden = false

    apretarGuardar()

    // El POST nuevo sigue sin respuesta: lo que se ve ya no es del intento anterior.
    expect(falso).toHaveBeenCalledTimes(3)
    expect(errores()).toEqual({})
    expect(visible('#falla-general')).toBe(false)
    responder(respuestaJson({ errores: {} }, 422))
  })
})

describe('falla general al guardar', () => {
  const FALLA = 'No se pudo guardar, probá de nuevo.'

  it('con un 500 se ve la falla arriba del formulario, los campos conservan lo escrito y la tabla sigue igual', async () => {
    const falso = fetchQueDevuelve(respuestaJson([ana]), respuestaJson({ error: 'falla' }, 500))
    await abrirPantalla()
    escribir({
      nombre: 'Luis',
      apellido: 'Gómez',
      documento: '0012',
      email: 'l@ejemplo.com',
      telefono: '099',
      ciudad: 'Rosario',
    })

    apretarGuardar()

    await vi.waitFor(() => expect(visible('#falla-general')).toBe(true))
    expect(document.querySelector('#falla-general')!.textContent).toBe(FALLA)
    expect(valores()).toEqual(['Luis', 'Gómez', '0012', 'l@ejemplo.com', '099', 'Rosario'])
    expect(filas()).toEqual([['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja']])
    expect(falso).toHaveBeenCalledTimes(2)
    expect(errores()).toEqual({})
  })

  it.each([
    ['responde 400', () => Promise.resolve(new Response(null, { status: 400 }))],
    ['responde 503', () => Promise.resolve(new Response('caído', { status: 503 }))],
    ['responde 200 en lugar de 201', () => Promise.resolve(respuestaJson({}, 200))],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('si el POST %s, se ve la falla general y no se toca ni el formulario ni la lista', async (_caso, respuesta) => {
    const falso = fetchQueDevuelve(respuestaJson([ana]))
    falso.mockImplementationOnce(respuesta)
    await abrirPantalla()
    escribir({ nombre: 'Luis', apellido: 'Gómez', documento: '0012' })

    apretarGuardar()

    await vi.waitFor(() => expect(visible('#falla-general')).toBe(true))
    expect(document.querySelector('#falla-general')!.textContent).toBe(FALLA)
    expect(valores()).toEqual(['Luis', 'Gómez', '0012', '', '', ''])
    expect(filas()).toEqual([['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja']])
    expect(falso).toHaveBeenCalledTimes(2)
  })
})

/** Reemplaza prompt por uno falso: un texto es Aceptar con ese motivo; null es Cancelar. */
function promptQueDevuelve(motivo: string | null) {
  const falso = vi.fn<typeof prompt>(() => motivo)
  vi.stubGlobal('prompt', falso)
  return falso
}

/** Los botones «Dar de baja», uno por fila, en orden. */
function botonesDeBaja(): HTMLButtonElement[] {
  return [...document.querySelectorAll<HTMLButtonElement>('#socios tbody tr')].map(
    (fila) => fila.querySelector<HTMLButtonElement>('td:nth-child(6) button')!,
  )
}

describe('dar de baja', () => {
  const FILA_ANA = ['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja']
  const FILA_LUIS = ['3', 'Gómez, Luis', '0012', '', '30/11/2026', 'Dar de baja']
  const hecha = () => new Response(null, { status: 204 })

  it('R1.1: cada fila tiene un botón «Dar de baja», que no es de envío', async () => {
    fetchQueDevuelve(respuestaJson([ana, luis]))

    await abrirPantalla()

    expect(botonesDeBaja().map((b) => [b.textContent, b.type])).toEqual([
      ['Dar de baja', 'button'],
      ['Dar de baja', 'button'],
    ])
  })

  it('R1.11, R1.12, R1.13, R1.14: pide el motivo con los datos de la fila apretada, hace su POST con lo escrito y, con un 204, su fila desaparece', async () => {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]), hecha(), respuestaJson([ana]))
    const cuadro = promptQueDevuelve('Se mudó')
    await abrirPantalla()

    botonesDeBaja()[1]!.click()

    await vi.waitFor(() => expect(filas()).toEqual([FILA_ANA]))
    expect(cuadro.mock.calls).toEqual([
      ['¿Dar de baja a Gómez, Luis (socio 3)? Escribí el motivo.', ''],
    ])
    expect(falso).toHaveBeenCalledTimes(3)
    const [url, opciones] = falso.mock.calls[1]!
    expect(url).toBe('/api/socios/3/baja')
    expect(opciones?.method).toBe('POST')
    expect(new Headers(opciones?.headers).get('content-type')).toBe('application/json')
    expect(JSON.parse(String(opciones?.body))).toEqual({ motivo: 'Se mudó' })
    expect(falso.mock.calls[2]![0]).toBe('/api/socios')
    expect(falso.mock.calls[2]![1]?.method ?? 'GET').toBe('GET')
  })

  it('R1.4: si se cancela el cuadro no se pide nada y la lista sigue igual', async () => {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]))
    const cuadro = promptQueDevuelve(null)
    await abrirPantalla()

    botonesDeBaja()[0]!.click()
    await new Promise((r) => setTimeout(r))

    expect(cuadro).toHaveBeenCalledTimes(1)
    expect(falso).toHaveBeenCalledTimes(1)
    expect(filas()).toEqual([FILA_ANA, FILA_LUIS])
  })

  it('R2.3: la baja del único activo deja «Todavía no hay socios anotados.» en lugar de la tabla', async () => {
    fetchQueDevuelve(respuestaJson([ana]), hecha(), respuestaJson([]))
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    expect(visible('#lista-vacia')).toBe(false)

    botonesDeBaja()[0]!.click()

    await vi.waitFor(() => expect(visible('#lista-vacia')).toBe(true))
    expect(document.querySelector('#lista-vacia')!.textContent).toBe('Todavía no hay socios anotados.')
    expect(visible('#socios')).toBe(false)
  })

  it.each([
    ['sale bien', () => respuestaJson([ana])],
    ['falla', () => respuestaJson({ error: 'falla' }, 500)],
  ])('R4.6: con un 204, también si el socio ya estaba de baja, no se ve el aviso si la recarga %s', async (_caso, recarga) => {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]), hecha(), recarga())
    vi.spyOn(console, 'error').mockImplementation(() => {})
    promptQueDevuelve('No pagó')
    await abrirPantalla()

    botonesDeBaja()[1]!.click()

    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    await new Promise((r) => setTimeout(r))
    expect(visible('#falla-baja')).toBe(false)
    expect(document.querySelector('#falla-baja')!.textContent).toBe('')
  })

  it('R4.10: con la lista vieja en pantalla, pedir la baja de quien ya estaba de baja (204) también lo saca', async () => {
    // Otra ventana ya lo dio de baja: la recarga trae además a un socio que acá no se veía.
    const eva: SocioListado = { ...luis, numero: 9, nombre: 'Eva', apellido: 'Ruiz', documento: '55' }
    fetchQueDevuelve(respuestaJson([ana, luis]), hecha(), respuestaJson([ana, eva]))
    promptQueDevuelve('No pagó')
    await abrirPantalla()

    botonesDeBaja()[1]!.click()

    await vi.waitFor(() =>
      expect(filas()).toEqual([FILA_ANA, ['9', 'Ruiz, Eva', '55', '', '30/11/2026', 'Dar de baja']]),
    )
  })

  it.each([
    ['sale bien', () => respuestaJson([ana])],
    ['falla', () => respuestaJson({ error: 'falla' }, 500)],
  ])('R1.10: tras un 204 el foco queda en el título «Socios», si la recarga %s', async (_caso, recarga) => {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]), hecha(), recarga())
    vi.spyOn(console, 'error').mockImplementation(() => {})
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    const boton = botonesDeBaja()[1]!
    boton.focus()
    expect(document.activeElement).toBe(boton)

    boton.click()

    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    await new Promise((r) => setTimeout(r))
    expect(document.activeElement).toBe(document.querySelector('#titulo-socios'))
    expect(document.activeElement!.textContent).toBe('Socios')
  })

  it.each([
    ['se cancela', null, 1],
    ['falla', 'Se mudó', 2],
  ])('si la baja %s, el foco no se mueve del botón', async (_caso, motivo, pedidos) => {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]), respuestaJson({ error: 'falla' }, 500))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    promptQueDevuelve(motivo)
    await abrirPantalla()
    const boton = botonesDeBaja()[1]!
    boton.focus()

    boton.click()

    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(pedidos))
    await new Promise((r) => setTimeout(r))
    expect(document.activeElement).toBe(boton)
  })

  it('R1.8, R1.9: la baja conserva lo escrito en el formulario y sus mensajes de error', async () => {
    fetchQueDevuelve(
      respuestaJson([ana, luis]),
      respuestaJson(
        { errores: { nombre: MENSAJES.nombreObligatorio, apellido: MENSAJES.apellidoObligatorio, documento: MENSAJES.documentoSoloNumeros } },
        422,
      ),
      hecha(),
      respuestaJson([ana]),
    )
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    escribir({
      nombre: ' ',
      apellido: ' ',
      documento: '12a45',
      email: 'eva@ejemplo.com',
      telefono: '099',
      ciudad: 'Rosario',
    })
    apretarGuardar()
    await vi.waitFor(() => expect(Object.keys(errores())).toHaveLength(3))
    const erroresAntes = errores()

    botonesDeBaja()[1]!.click()
    await vi.waitFor(() => expect(filas()).toEqual([FILA_ANA]))

    expect(valores()).toEqual([' ', ' ', '12a45', 'eva@ejemplo.com', '099', 'Rosario'])
    expect(errores()).toEqual(erroresAntes)
  })

  it('R1.9: la baja conserva la falla general del formulario', async () => {
    fetchQueDevuelve(
      respuestaJson([ana, luis]),
      respuestaJson({ error: 'falla' }, 500),
      hecha(),
      respuestaJson([ana]),
    )
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    apretarGuardar()
    await vi.waitFor(() => expect(visible('#falla-general')).toBe(true))

    botonesDeBaja()[1]!.click()
    await vi.waitFor(() => expect(filas()).toEqual([FILA_ANA]))

    expect(visible('#falla-general')).toBe(true)
    expect(document.querySelector('#falla-general')!.textContent).toBe('No se pudo guardar, probá de nuevo.')
  })

  /** Abre la pantalla, deja a la vista el aviso de una baja fallida y el próximo fetch sin responder. */
  async function conAvisoYPedidoPendiente() {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]), respuestaJson({ error: 'falla' }, 500))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    botonesDeBaja()[1]!.click()
    await vi.waitFor(() => expect(visible('#falla-baja')).toBe(true))
    let responder!: (r: Response) => void
    falso.mockReturnValueOnce(new Promise<Response>((r) => (responder = r)))
    return { falso, responder }
  }

  it('R4.8: al aceptar otra baja el aviso se quita antes de que responda el pedido, y vuelve si falla de nuevo', async () => {
    const { falso, responder } = await conAvisoYPedidoPendiente()

    botonesDeBaja()[0]!.click()

    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    expect(falso.mock.calls[2]![0]).toBe('/api/socios/7/baja')
    expect(visible('#falla-baja')).toBe(false)
    expect(document.querySelector('#falla-baja')!.textContent).toBe('')

    responder(respuestaJson({ error: 'falla' }, 500))
    await vi.waitFor(() => expect(visible('#falla-baja')).toBe(true))
    expect(document.querySelector('#falla-baja')!.textContent).toBe('No se pudo dar de baja, probá de nuevo.')
  })

  it('al cancelar otra baja el aviso sigue a la vista', async () => {
    const { falso } = await conAvisoYPedidoPendiente()
    promptQueDevuelve(null)

    botonesDeBaja()[0]!.click()
    await new Promise((r) => setTimeout(r))

    expect(falso).toHaveBeenCalledTimes(2)
    expect(visible('#falla-baja')).toBe(true)
  })

  it('R4.9: al apretar Guardar el aviso se quita antes de que responda el alta', async () => {
    const { falso } = await conAvisoYPedidoPendiente()

    apretarGuardar()

    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    expect(falso.mock.calls[2]![0]).toBe('/api/socios')
    expect(falso.mock.calls[2]![1]?.method).toBe('POST')
    expect(visible('#falla-baja')).toBe(false)
    expect(document.querySelector('#falla-baja')!.textContent).toBe('')
  })

  it.each(['', '   ', ' \t\n '])(
    'R4.11, R4.12, R4.13: al aceptar con el motivo %j no se pide nada, se ve el aviso arriba de la lista y la lista no cambia',
    async (motivo) => {
      const falso = fetchQueDevuelve(respuestaJson([ana, luis]))
      promptQueDevuelve(motivo)
      await abrirPantalla()
      const boton = botonesDeBaja()[1]!
      boton.focus()

      boton.click()
      await new Promise((r) => setTimeout(r))

      expect(falso).toHaveBeenCalledTimes(1)
      expect(visible('#falta-motivo')).toBe(true)
      expect(document.querySelector('#falta-motivo')!.textContent).toBe('Escribí el motivo de la baja.')
      expect(visible('#falla-baja')).toBe(false)
      expect(filas()).toEqual([FILA_ANA, FILA_LUIS])
      expect(document.activeElement).toBe(boton)
    },
  )

  it('el motivo vacío no toca lo escrito en el formulario ni sus errores', async () => {
    fetchQueDevuelve(
      respuestaJson([ana, luis]),
      respuestaJson({ errores: { documento: MENSAJES.documentoSoloNumeros } }, 422),
    )
    promptQueDevuelve('')
    await abrirPantalla()
    escribir({ nombre: 'Eva', apellido: 'Ruiz', documento: '12a45' })
    apretarGuardar()
    await vi.waitFor(() => expect(errores()).toEqual({ documento: MENSAJES.documentoSoloNumeros }))

    botonesDeBaja()[1]!.click()
    await new Promise((r) => setTimeout(r))

    expect(visible('#falta-motivo')).toBe(true)
    expect(valores()).toEqual(['Eva', 'Ruiz', '12a45', '', '', ''])
    expect(errores()).toEqual({ documento: MENSAJES.documentoSoloNumeros })
  })

  it('con motivo, el POST lo manda recortado y no se ve el aviso de motivo vacío', async () => {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]), hecha(), respuestaJson([ana]))
    promptQueDevuelve('  Se mudó  lejos ')
    await abrirPantalla()

    botonesDeBaja()[1]!.click()

    await vi.waitFor(() => expect(filas()).toEqual([FILA_ANA]))
    expect(JSON.parse(String(falso.mock.calls[1]![1]?.body))).toEqual({ motivo: 'Se mudó  lejos' })
    expect(visible('#falta-motivo')).toBe(false)
  })

  it('R4.8: aceptar con el motivo vacío también quita el aviso de baja fallida', async () => {
    const { falso } = await conAvisoYPedidoPendiente()
    promptQueDevuelve('  ')

    botonesDeBaja()[0]!.click()
    await new Promise((r) => setTimeout(r))

    expect(falso).toHaveBeenCalledTimes(2)
    expect(visible('#falla-baja')).toBe(false)
    expect(visible('#falta-motivo')).toBe(true)
  })

  it('cancelar no muestra el aviso de motivo vacío', async () => {
    fetchQueDevuelve(respuestaJson([ana, luis]))
    promptQueDevuelve(null)
    await abrirPantalla()

    botonesDeBaja()[0]!.click()
    await new Promise((r) => setTimeout(r))

    expect(visible('#falta-motivo')).toBe(false)
  })

  /** Abre la pantalla, deja a la vista el aviso de motivo vacío y el próximo fetch sin responder. */
  async function conFaltaMotivoYPedidoPendiente() {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]))
    promptQueDevuelve('')
    await abrirPantalla()
    botonesDeBaja()[1]!.click()
    await vi.waitFor(() => expect(visible('#falta-motivo')).toBe(true))
    falso.mockReturnValueOnce(new Promise<Response>(() => {}))
    return falso
  }

  it('R4.16: al aceptar una baja con motivo el aviso de motivo vacío se quita antes de que responda el pedido', async () => {
    const falso = await conFaltaMotivoYPedidoPendiente()
    promptQueDevuelve('Se mudó')

    botonesDeBaja()[0]!.click()

    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(2))
    expect(falso.mock.calls[1]![0]).toBe('/api/socios/7/baja')
    expect(visible('#falta-motivo')).toBe(false)
    expect(document.querySelector('#falta-motivo')!.textContent).toBe('')
  })

  it('R4.17: al apretar Guardar el aviso de motivo vacío se quita antes de que responda el alta', async () => {
    const falso = await conFaltaMotivoYPedidoPendiente()

    apretarGuardar()

    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(2))
    expect(falso.mock.calls[1]![0]).toBe('/api/socios')
    expect(falso.mock.calls[1]![1]?.method).toBe('POST')
    expect(visible('#falta-motivo')).toBe(false)
    expect(document.querySelector('#falta-motivo')!.textContent).toBe('')
  })

  it.each([
    ['aceptar otra vez con el motivo vacío', '  '],
    ['cancelar', null],
  ])('%s deja el aviso de motivo vacío a la vista', async (_caso, motivo) => {
    const falso = await conFaltaMotivoYPedidoPendiente()
    promptQueDevuelve(motivo)

    botonesDeBaja()[0]!.click()
    await new Promise((r) => setTimeout(r))

    expect(falso).toHaveBeenCalledTimes(1)
    expect(visible('#falta-motivo')).toBe(true)
    expect(document.querySelector('#falta-motivo')!.textContent).toBe('Escribí el motivo de la baja.')
  })

  it('después de una recarga, los botones nuevos también dan de baja', async () => {
    const falso = fetchQueDevuelve(
      respuestaJson([ana, luis]),
      hecha(),
      respuestaJson([ana]),
      hecha(),
      respuestaJson([]),
    )
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    botonesDeBaja()[1]!.click()
    await vi.waitFor(() => expect(filas()).toEqual([FILA_ANA]))

    botonesDeBaja()[0]!.click()

    await vi.waitFor(() => expect(filas()).toEqual([]))
    expect(falso.mock.calls[3]![0]).toBe('/api/socios/7/baja')
  })

  it.each([
    ['responde 500', () => Promise.resolve(respuestaJson({ error: 'falla' }, 500))],
    ['responde 404: el número no existe (R4.3)', () => Promise.resolve(new Response(null, { status: 404 }))],
    ['responde 422', () => Promise.resolve(respuestaJson({ errores: { motivo: 'x' } }, 422))],
    ['responde 200 en lugar de 204', () => Promise.resolve(respuestaJson({}))],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('R4.1, R4.2: si el POST de la baja %s, se ve el aviso arriba de la lista, va a la consola y la lista no cambia ni se vuelve a pedir', async (_caso, respuesta) => {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]))
    falso.mockImplementationOnce(respuesta)
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {})
    promptQueDevuelve('Se mudó')
    await abrirPantalla()

    botonesDeBaja()[1]!.click()

    await vi.waitFor(() => expect(visible('#falla-baja')).toBe(true))
    expect(document.querySelector('#falla-baja')!.textContent).toBe('No se pudo dar de baja, probá de nuevo.')
    expect(consola).toHaveBeenCalled()
    await new Promise((r) => setTimeout(r))
    expect(falso).toHaveBeenCalledTimes(2)
    expect(filas()).toEqual([FILA_ANA, FILA_LUIS])
    expect(visible('#falla-general')).toBe(false)
    expect(visible('#lista-desactualizada')).toBe(false)
  })

  it.each([
    ['responde 500', () => Promise.resolve(respuestaJson({ error: 'falla' }, 500))],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['responde 200 con algo que no es JSON', () => Promise.resolve(new Response('<html>'))],
  ])(
    'R5.2, R5.4, R5.9: si la recarga que sigue a la baja %s, se ve el aviso de lista desactualizada y no el de baja fallida, y la lista queda como estaba',
    async (_caso, recarga) => {
      const falso = fetchQueDevuelve(respuestaJson([ana, luis]), hecha())
      falso.mockImplementationOnce(recarga)
      const consola = vi.spyOn(console, 'error').mockImplementation(() => {})
      promptQueDevuelve('Se mudó')
      await abrirPantalla()

      botonesDeBaja()[1]!.click()

      await vi.waitFor(() => expect(visible('#lista-desactualizada')).toBe(true))
      expect(document.querySelector('#lista-desactualizada')!.textContent).toBe(
        'La lista puede estar desactualizada, recargá la página.',
      )
      expect(visible('#falla-baja')).toBe(false)
      expect(visible('#falla-general')).toBe(false)
      expect(consola).toHaveBeenCalled()
      expect(filas()).toEqual([FILA_ANA, FILA_LUIS])
      expect(visible('#lista-vacia')).toBe(false)
      expect(visible('#socios')).toBe(true)
    },
  )
})

describe('el aviso de lista desactualizada se va solo', () => {
  const FILA_ANA = ['7', 'Pérez, Ana', '12345678', '', '07/03/2026', 'Dar de baja']
  const FILA_LUIS = ['3', 'Gómez, Luis', '0012', '', '30/11/2026', 'Dar de baja']
  const hecha = () => new Response(null, { status: 204 })
  const falla = () => respuestaJson({ error: 'falla' }, 500)
  const TEXTO = 'La lista puede estar desactualizada, recargá la página.'

  /** Abre la pantalla con Luis y deja a la vista el aviso, por un alta cuya recarga falló. */
  async function conAviso() {
    const falso = fetchQueDevuelve(respuestaJson([luis]), respuestaJson({ socio: ana }, 201), falla())
    vi.spyOn(console, 'error').mockImplementation(() => {})
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    apretarGuardar()
    await vi.waitFor(() => expect(visible('#lista-desactualizada')).toBe(true))
    return falso
  }

  function esperarAvisoALaVista() {
    expect(visible('#lista-desactualizada')).toBe(true)
    expect(document.querySelector('#lista-desactualizada')!.textContent).toBe(TEXTO)
  }

  it('R5.6: un alta con recarga exitosa lo quita', async () => {
    const falso = await conAviso()
    falso.mockResolvedValueOnce(respuestaJson({ socio: ana }, 201))
    falso.mockResolvedValueOnce(respuestaJson([luis, ana]))

    apretarGuardar()

    await vi.waitFor(() => expect(filas()).toEqual([FILA_LUIS, FILA_ANA]))
    expect(visible('#lista-desactualizada')).toBe(false)
    expect(document.querySelector('#lista-desactualizada')!.textContent).toBe('')
  })

  it('R5.6: una baja con recarga exitosa lo quita', async () => {
    const falso = await conAviso()
    falso.mockResolvedValueOnce(hecha())
    falso.mockResolvedValueOnce(respuestaJson([ana]))

    botonesDeBaja()[0]!.click()

    await vi.waitFor(() => expect(filas()).toEqual([FILA_ANA]))
    expect(visible('#lista-desactualizada')).toBe(false)
  })

  it('R5.6: una recarga exitosa vieja no lo quita ni se pinta', async () => {
    const falso = await conAviso()
    let responderVieja!: (r: Response) => void
    falso.mockResolvedValueOnce(respuestaJson({ socio: ana }, 201))
    falso.mockReturnValueOnce(new Promise<Response>((r) => (responderVieja = r)))
    falso.mockResolvedValueOnce(respuestaJson({ socio: ana }, 201))
    falso.mockResolvedValueOnce(falla())
    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(5))
    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(7))

    const vieja = respuestaJson([ana])
    const leida = vi.spyOn(vieja, 'json')
    responderVieja(vieja)
    await vi.waitFor(() => expect(leida).toHaveBeenCalled())
    await new Promise((r) => setTimeout(r))

    esperarAvisoALaVista()
    expect(filas()).toEqual([FILA_LUIS])
  })

  it.each([
    ['responde 422', () => respuestaJson({ errores: { nombre: MENSAJES.nombreObligatorio } }, 422)],
    ['responde 500', falla],
  ])('R5.10: un alta que %s lo mantiene', async (_caso, respuesta) => {
    const falso = await conAviso()
    falso.mockResolvedValueOnce(respuesta())

    apretarGuardar()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(4))
    await new Promise((r) => setTimeout(r))

    esperarAvisoALaVista()
  })

  it('R5.10: una baja aceptada que falla lo mantiene, junto con el aviso de baja fallida', async () => {
    const falso = await conAviso()
    falso.mockResolvedValueOnce(falla())

    botonesDeBaja()[0]!.click()

    await vi.waitFor(() => expect(visible('#falla-baja')).toBe(true))
    esperarAvisoALaVista()
  })

  it.each([
    ['cancelada', null],
    ['con el motivo vacío', ''],
  ])('R5.10: una baja %s lo mantiene', async (_caso, motivo) => {
    await conAviso()
    promptQueDevuelve(motivo)

    botonesDeBaja()[0]!.click()
    await new Promise((r) => setTimeout(r))

    esperarAvisoALaVista()
  })

  it.each([
    ['un alta', () => apretarGuardar(), () => respuestaJson({ socio: ana }, 201)],
    ['una baja', () => botonesDeBaja()[0]!.click(), hecha],
  ])('R5.10: %s hecha lo mantiene mientras su recarga no responde, y también si falla', async (_caso, pedir, respuesta) => {
    const falso = await conAviso()
    let responder!: (r: Response) => void
    falso.mockResolvedValueOnce(respuesta())
    falso.mockReturnValueOnce(new Promise<Response>((r) => (responder = r)))

    pedir()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(5))
    esperarAvisoALaVista()

    responder(falla())
    await new Promise((r) => setTimeout(r))
    esperarAvisoALaVista()
  })
})

describe('index.html', () => {
  it.each([
    ['baja fallida', '#falla-baja'],
    ['motivo vacío', '#falta-motivo'],
    ['lista desactualizada', '#lista-desactualizada'],
  ])('el aviso de %s está entre el título y la lista, vacío, oculto y con role alert', (_caso, selector) => {
    const aviso = document.querySelector<HTMLElement>(selector)!
    const sigue = (a: Element, b: Element) =>
      (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    expect(sigue(document.querySelector('#titulo-socios')!, aviso)).toBe(true)
    expect(sigue(aviso, document.querySelector('#lista-vacia')!)).toBe(true)
    expect(sigue(aviso, document.querySelector('#socios')!)).toBe(true)
    expect(aviso.getAttribute('role')).toBe('alert')
    expect(aviso.hidden).toBe(true)
    expect(aviso.textContent).toBe('')
  })

  it('el título «Socios» se puede enfocar por código sin sumar una parada con Tab', () => {
    const titulo = document.querySelector('#titulo-socios')!
    expect(titulo.tagName).toBe('H2')
    expect(titulo.getAttribute('tabindex')).toBe('-1')
  })

  it('R2.1: la tabla tiene un encabezado por celda, con «Ciudad» entre Documento y Fecha de alta y «Acciones» al final', () => {
    const encabezados = [...document.querySelectorAll('#socios thead th')].map((th) => th.textContent)
    expect(encabezados).toEqual(['Número', 'Socio', 'Documento', 'Ciudad', 'Fecha de alta', 'Acciones'])
  })

  it('R1.1: tiene el formulario con Nombre, Apellido, Documento, Email, Teléfono y Ciudad, en ese orden', () => {
    const etiquetas = [...document.querySelectorAll('#alta label')].map((l) =>
      (l.textContent ?? '').trim(),
    )
    expect(etiquetas).toEqual(['Nombre', 'Apellido', 'Documento', 'Email', 'Teléfono', 'Ciudad'])
    const ids = [...document.querySelectorAll('#alta input')].map((i) => i.id)
    expect(ids).toEqual(['nombre', 'apellido', 'documento', 'email', 'telefono', 'ciudad'])
  })

  it('R1.1: el campo Ciudad es de texto, opcional y sin lugar para errores', () => {
    const ciudad = document.querySelector<HTMLInputElement>('#ciudad')!
    expect(ciudad.closest('label')!.textContent!.trim()).toBe('Ciudad')
    expect(ciudad.type).toBe('text')
    expect(ciudad.required).toBe(false)
    expect(ciudad.getAttribute('autocomplete')).toBe('address-level2')
    expect(document.querySelector('#error-ciudad')).toBeNull()
  })

  it('tiene la zona de falla general arriba del formulario, la tabla y el lugar del mensaje de vacía', () => {
    const falla = document.querySelector('#falla-general')!
    const formulario = document.querySelector('#alta')!
    expect(falla.compareDocumentPosition(formulario) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(document.querySelector('#socios tbody')).not.toBeNull()
    expect(document.querySelector('#lista-vacia')).not.toBeNull()
  })
})

describe('campo Buscar', () => {
  /** El campo cuya etiqueta dice «Buscar», o null si no hay ninguno. */
  function campoBuscar(): HTMLInputElement | null {
    const campos = [...document.querySelectorAll<HTMLInputElement>('input')]
    return campos.find((c) => [...(c.labels ?? [])].some((l) => l.textContent?.trim() === 'Buscar')) ?? null
  }

  /** ¿`a` aparece antes que `b` en el documento? */
  function antes(a: Node, b: Node): boolean {
    return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
  }

  it('R1.1: hay un campo de texto con la etiqueta «Buscar», entre el título «Socios» y la lista, fuera del formulario de alta', async () => {
    fetchQueDevuelve(respuestaJson([ana, luis]))

    await abrirPantalla()

    const campo = campoBuscar()
    expect(campo).not.toBeNull()
    expect(campo!.type).toBe('search')
    expect(antes(document.querySelector('#titulo-socios')!, campo!)).toBe(true)
    expect(antes(campo!, document.querySelector('#socios')!)).toBe(true)
    expect(campo!.closest('#alta')).toBeNull()
  })

  it('R1.2: al abrir la pantalla, el campo Buscar está vacío', async () => {
    fetchQueDevuelve(respuestaJson([ana, luis]))

    await abrirPantalla()

    expect(campoBuscar()!.value).toBe('')
  })
})

/** Escribe en el campo Buscar como lo haría el usuario: cambia el valor y dispara `input`. */
function escribirEnBuscar(texto: string): void {
  const campo = document.querySelector<HTMLInputElement>('#buscar')!
  campo.value = texto
  campo.dispatchEvent(new Event('input', { bubbles: true }))
}

/** Los números de socio de las filas visibles, en el orden en que se ven. */
function numerosEnLista(): string[] {
  return filas().map((fila) => fila[0]!)
}

describe('filtrar la lista al escribir en Buscar', () => {
  const socio = (numero: number, nombre: string, apellido: string): SocioListado => ({
    numero,
    nombre,
    apellido,
    documento: String(1000 + numero),
    ciudad: null,
    fechaAlta: '2026-01-01',
  })
  // El orden en que la API los manda, que no es el numérico: el filtro no tiene que cambiarlo.
  const club = [
    socio(7, 'Ana', 'Pérez'),
    socio(3, 'Luis', 'Gómez'),
    socio(12, 'Laura', 'Peña'),
    socio(5, 'Mariana', 'Ferreyra'),
    socio(9, 'Jorge', 'Pena'),
    socio(2, 'Martín', 'Güemes'),
  ]

  it('R1.3: al escribir, la lista muestra solo a los que coinciden, sin pedir nada al servidor', async () => {
    const falso = fetchQueDevuelve(respuestaJson(club))
    await abrirPantalla()

    escribirEnBuscar('Pérez')

    expect(numerosEnLista()).toEqual(['7'])
    expect(falso).toHaveBeenCalledTimes(1) // solo la carga al abrir
  })

  it.each([
    ['vacío', ''],
    ['solo espacios', '   '],
  ])('R1.4: con el campo %s se ven todos los socios, en el orden de la API', async (_caso, texto) => {
    fetchQueDevuelve(respuestaJson(club))
    await abrirPantalla()
    escribirEnBuscar('Pérez')

    escribirEnBuscar(texto)

    expect(numerosEnLista()).toEqual(['7', '3', '12', '5', '9', '2'])
  })

  it('R1.5: los que coinciden se ven en el mismo orden que en la lista completa', async () => {
    fetchQueDevuelve(respuestaJson(club))
    await abrirPantalla()

    // «ar» está en Mariana (5) y en Martín (2): en la API, 5 va antes que 2, al revés que los números.
    escribirEnBuscar('ar')

    expect(numerosEnLista()).toEqual(['5', '2'])
  })

  it.each([
    ['R2.1', 'los espacios de los bordes y repetidos no cuentan', '  ana   pé ', ['7']],
    ['R2.2', 'una palabra contenida en el apellido, en cualquier parte', 'rey', ['5']],
    ['R2.2', 'una palabra contenida en el nombre', 'tín', ['2']],
    ['R2.3', 'si una palabra no está ni en el nombre ni en el apellido, no coincide', 'ana gómez', []],
    ['R2.4', 'las mismas palabras en otro orden dan lo mismo', 'pé ana', ['7']],
    ['R2.5', 'no distingue mayúsculas', 'PÉREZ', ['7']],
    ['R2.6', 'una letra sin tilde o diéresis encuentra a la que la tiene', 'guemes', ['2']],
    ['R2.6', 'una letra con tilde encuentra a la que no la tiene', 'Péna', ['9']],
    ['R2.7', 'la ñ no es una n: «pena» no encuentra a Peña', 'pena', ['9']],
    ['R2.7', 'la ñ no es una n: «peña» no encuentra a Pena', 'peña', ['12']],
  ])('%s: %s («%s»)', async (_criterio, _descripcion, texto, esperados) => {
    fetchQueDevuelve(respuestaJson(club))
    await abrirPantalla()

    escribirEnBuscar(texto)

    expect(numerosEnLista()).toEqual(esperados)
  })

  it.each([
    ['responde 500', () => Promise.resolve(respuestaJson({ error: 'falla' }, 500))],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('si la carga al abrir %s, escribir no pinta filas ni mensajes', async (_caso, respuesta) => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>(() => respuesta()))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await abrirPantalla()

    escribirEnBuscar('ana')

    expect(filas()).toEqual([])
    expect(visible('#lista-vacia')).toBe(false)
  })
})

describe('ningún socio coincide con la búsqueda', () => {
  const SIN_COINCIDENCIAS = 'Ningún socio coincide con la búsqueda.'

  it('R3.1: con socios y ninguno que coincida, se ve el mensaje exacto en lugar de la lista', async () => {
    fetchQueDevuelve(respuestaJson([ana, luis]))
    await abrirPantalla()

    escribirEnBuscar('zzz')

    expect(visible('#sin-coincidencias')).toBe(true)
    expect(document.querySelector('#sin-coincidencias')!.textContent).toBe(SIN_COINCIDENCIAS)
    expect(visible('#socios')).toBe(false)
    expect(visible('#lista-vacia')).toBe(false)
  })

  it('R3.2: sin socios activos y con texto en el campo, se ve «Todavía no hay socios anotados.» en lugar de la lista', async () => {
    fetchQueDevuelve(respuestaJson([]))
    await abrirPantalla()

    escribirEnBuscar('ana')

    expect(visible('#lista-vacia')).toBe(true)
    expect(document.querySelector('#lista-vacia')!.textContent).toBe(
      'Todavía no hay socios anotados.',
    )
    expect(visible('#socios')).toBe(false)
  })

  it.each([
    ['con el campo vacío', ''],
    ['con texto en el campo', 'ana'],
  ])('R3.3: sin socios activos, %s, no se ve el mensaje de sin coincidencias', async (_caso, texto) => {
    fetchQueDevuelve(respuestaJson([]))
    await abrirPantalla()

    escribirEnBuscar(texto)

    expect(visible('#sin-coincidencias')).toBe(false)
  })

  it('R3.1 de ciudad-de-socios: buscar la ciudad de un socio deja el mensaje de sin coincidencias', async () => {
    fetchQueDevuelve(respuestaJson([{ ...ana, ciudad: 'Rosario' }, { ...luis, ciudad: 'Córdoba' }]))
    await abrirPantalla()

    escribirEnBuscar('rosario')

    expect(visible('#sin-coincidencias')).toBe(true)
    expect(visible('#socios')).toBe(false)
  })

  it('R3.4: si después vuelve a coincidir alguno, el mensaje se va y vuelve la lista', async () => {
    fetchQueDevuelve(respuestaJson([ana, luis]))
    await abrirPantalla()
    escribirEnBuscar('zzz')

    escribirEnBuscar('ana')

    expect(visible('#sin-coincidencias')).toBe(false)
    expect(visible('#socios')).toBe(true)
    expect(numerosEnLista()).toEqual(['7'])
  })

  it('R3.4: con socios que coinciden desde el principio, el mensaje no se ve', async () => {
    fetchQueDevuelve(respuestaJson([ana, luis]))
    await abrirPantalla()

    expect(visible('#sin-coincidencias')).toBe(false)
  })
})

/** Una respuesta que no llega hasta que el test la suelta. */
function respuestaPendiente() {
  let soltar!: (respuesta: Response) => void
  const promesa = new Promise<Response>((resolver) => (soltar = resolver))
  return { promesa, soltar }
}

describe('la búsqueda cuando la lista se recarga tras una baja', () => {
  const socio = (numero: number, nombre: string, apellido: string): SocioListado => ({
    numero,
    nombre,
    apellido,
    documento: String(1000 + numero),
    ciudad: null,
    fechaAlta: '2026-01-01',
  })
  const anaPerez = socio(7, 'Ana', 'Pérez')
  const mariana = socio(5, 'Mariana', 'Ferreyra')
  const pedro = socio(4, 'Pedro', 'Ruiz')
  const lucia = socio(8, 'Lucía', 'Santana')
  const sofia = socio(11, 'Sofía', 'Ruiz')
  const hecha = () => new Response(null, { status: 204 })

  it('R4.5: tras una baja hecha, el campo Buscar conserva su texto', async () => {
    fetchQueDevuelve(respuestaJson([anaPerez, mariana, pedro]), hecha(), respuestaJson([mariana, pedro]))
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    escribirEnBuscar('ana')

    botonesDeBaja()[0]!.click()

    await vi.waitFor(() => expect(numerosEnLista()).toEqual(['5']))
    expect(document.querySelector<HTMLInputElement>('#buscar')!.value).toBe('ana')
  })

  it('R4.6: tras una baja hecha y una recarga exitosa, la lista nueva sale filtrada con la búsqueda', async () => {
    // La recarga trae a alguien que no estaba (Lucía Santana, que coincide) y a Pedro, que no coincide.
    fetchQueDevuelve(
      respuestaJson([anaPerez, mariana, pedro]),
      hecha(),
      respuestaJson([mariana, pedro, lucia]),
    )
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    escribirEnBuscar('ana')
    expect(numerosEnLista()).toEqual(['7', '5'])

    botonesDeBaja()[0]!.click()

    await vi.waitFor(() => expect(numerosEnLista()).toEqual(['5', '8']))
  })

  it('si se escribe con la recarga de la baja todavía pendiente, la lista nueva sale filtrada con el texto de ese momento', async () => {
    const recarga = respuestaPendiente()
    const falso = vi.fn<typeof fetch>()
    falso
      .mockResolvedValueOnce(respuestaJson([anaPerez, mariana, pedro]))
      .mockResolvedValueOnce(hecha())
      .mockReturnValueOnce(recarga.promesa)
    vi.stubGlobal('fetch', falso)
    promptQueDevuelve('Se mudó')
    await abrirPantalla()
    escribirEnBuscar('ana')

    botonesDeBaja()[0]!.click()
    await vi.waitFor(() => expect(falso).toHaveBeenCalledTimes(3))
    escribirEnBuscar('ruiz')
    // Con la lista vieja, «ruiz» ya da ['4']: Sofía, que solo está en la nueva, prueba que llegó y se filtró.
    recarga.soltar(respuestaJson([mariana, pedro, sofia]))

    await vi.waitFor(() => expect(numerosEnLista()).toEqual(['4', '11']))
  })

  it('si se escribe con la carga al abrir todavía pendiente, no se pinta nada y, al llegar, la lista sale filtrada', async () => {
    const carga = respuestaPendiente()
    vi.stubGlobal('fetch', vi.fn<typeof fetch>(() => carga.promesa))
    vi.resetModules()
    const app = await import('./app.ts')

    escribirEnBuscar('ana')

    expect(filas()).toEqual([])
    expect(visible('#lista-vacia')).toBe(false)
    expect(visible('#sin-coincidencias')).toBe(false)

    carga.soltar(respuestaJson([anaPerez, mariana, pedro]))
    await app.arranque

    expect(numerosEnLista()).toEqual(['7', '5'])
  })
})

describe('la búsqueda tras un alta', () => {
  const rosa: SocioListado = {
    numero: 20,
    nombre: 'Rosa',
    apellido: 'Díaz',
    documento: '5555',
    ciudad: null,
    fechaAlta: '2026-12-04',
  }
  const campoBuscar = () => document.querySelector<HTMLInputElement>('#buscar')!

  /** Abre con Ana y Luis, escribe `texto` en Buscar, llena el formulario y aprieta Guardar. */
  async function guardarBuscando(texto: string, ...respuestasDelAlta: Response[]) {
    const falso = fetchQueDevuelve(respuestaJson([ana, luis]), ...respuestasDelAlta)
    await abrirPantalla()
    escribirEnBuscar(texto)
    escribir({ nombre: 'Rosa', apellido: 'Díaz', documento: '5555' })
    apretarGuardar()
    return falso
  }

  it('R4.1: un alta guardada vacía el campo Buscar', async () => {
    await guardarBuscando(
      'zzz',
      respuestaJson({ socio: rosa }, 201),
      respuestaJson([ana, luis, rosa]),
    )

    await vi.waitFor(() => expect(filas()).toHaveLength(3))
    expect(campoBuscar().value).toBe('')
  })

  it('R4.2: un alta guardada con recarga exitosa muestra a todos los socios activos, aunque la búsqueda dejara a Rosa afuera', async () => {
    await guardarBuscando(
      'zzz',
      respuestaJson({ socio: rosa }, 201),
      respuestaJson([ana, luis, rosa]),
    )

    await vi.waitFor(() => expect(numerosEnLista()).toEqual(['7', '3', '20']))
    expect(visible('#sin-coincidencias')).toBe(false)
  })

  it('tras un alta guardada el foco sigue yendo a Nombre, no al campo Buscar', async () => {
    await guardarBuscando(
      'zzz',
      respuestaJson({ socio: rosa }, 201),
      respuestaJson([ana, luis, rosa]),
    )

    await vi.waitFor(() => expect(filas()).toHaveLength(3))
    expect(document.activeElement).toBe(document.querySelector('#nombre'))
  })

  it('R4.4: un alta rechazada (422) conserva el texto de Buscar y la tabla filtrada', async () => {
    await guardarBuscando(
      'ana',
      respuestaJson({ errores: { documento: MENSAJES.documentoDuplicado } }, 422),
    )

    await vi.waitFor(() =>
      expect(document.querySelector('#error-documento')!.textContent).not.toBe(''),
    )
    expect(campoBuscar().value).toBe('ana')
    expect(numerosEnLista()).toEqual(['7'])
  })

  it.each([
    ['responde 500', () => Promise.resolve(respuestaJson({ error: 'falla' }, 500))],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('R4.4: un alta que %s conserva el texto de Buscar y la tabla filtrada', async (_caso, respuesta) => {
    const falso = vi.fn<typeof fetch>()
    falso.mockResolvedValueOnce(respuestaJson([ana, luis])).mockImplementationOnce(() => respuesta())
    vi.stubGlobal('fetch', falso)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await abrirPantalla()
    escribirEnBuscar('ana')
    escribir({ nombre: 'Rosa', apellido: 'Díaz', documento: '5555' })

    apretarGuardar()

    await vi.waitFor(() => expect(visible('#falla-general')).toBe(true))
    expect(campoBuscar().value).toBe('ana')
    expect(numerosEnLista()).toEqual(['7'])
  })
})

describe('alta guardada con la recarga de la lista fallida', () => {
  const marta: SocioListado = {
    numero: 11,
    nombre: 'Marta',
    apellido: 'Ruiz',
    documento: '4444',
    ciudad: null,
    fechaAlta: '2026-02-01',
  }
  const rosa: SocioListado = {
    numero: 20,
    nombre: 'Rosa',
    apellido: 'Díaz',
    documento: '5555',
    ciudad: null,
    fechaAlta: '2026-12-04',
  }

  it.each([
    ['responde 500', () => Promise.resolve(respuestaJson({ error: 'falla' }, 500))],
    ['se rechaza (red caída)', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])(
    'R4.3: si la recarga %s, se ven sin filtrar los socios que se mostraban antes del alta, con el campo vacío y el aviso',
    async (_caso, recarga) => {
      const falso = vi.fn<typeof fetch>()
      falso
        .mockResolvedValueOnce(respuestaJson([ana, luis, marta]))
        .mockResolvedValueOnce(respuestaJson({ socio: rosa }, 201))
        .mockImplementationOnce(() => recarga())
      vi.stubGlobal('fetch', falso)
      vi.spyOn(console, 'error').mockImplementation(() => {})
      await abrirPantalla()
      escribirEnBuscar('ana')
      expect(numerosEnLista()).toEqual(['7'])
      escribir({ nombre: 'Rosa', apellido: 'Díaz', documento: '5555' })

      apretarGuardar()

      await vi.waitFor(() => expect(visible('#lista-desactualizada')).toBe(true))
      expect(document.querySelector<HTMLInputElement>('#buscar')!.value).toBe('')
      expect(numerosEnLista()).toEqual(['7', '3', '11'])
      expect(visible('#socios')).toBe(true)
      expect(visible('#sin-coincidencias')).toBe(false)
    },
  )

  it('R4.3: con una búsqueda sin coincidencias, la lista anterior vuelve completa y el mensaje de sin coincidencias se va', async () => {
    const falso = vi.fn<typeof fetch>()
    falso
      .mockResolvedValueOnce(respuestaJson([ana, luis]))
      .mockResolvedValueOnce(respuestaJson({ socio: rosa }, 201))
      .mockResolvedValueOnce(respuestaJson({ error: 'falla' }, 500))
    vi.stubGlobal('fetch', falso)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await abrirPantalla()
    escribirEnBuscar('zzz')
    expect(visible('#sin-coincidencias')).toBe(true)
    escribir({ nombre: 'Rosa', apellido: 'Díaz', documento: '5555' })

    apretarGuardar()

    await vi.waitFor(() => expect(visible('#lista-desactualizada')).toBe(true))
    expect(numerosEnLista()).toEqual(['7', '3'])
    expect(visible('#sin-coincidencias')).toBe(false)
  })
})

describe('descargar la lista', () => {
  it('R1.1: muestra el enlace «Descargar CSV» junto al título «Socios»', () => {
    const enlace = document.querySelector<HTMLAnchorElement>('#descargar-csv')
    expect(enlace).not.toBeNull()
    expect(enlace?.textContent).toBe('Descargar CSV')
    expect(document.querySelector('#titulo-socios')?.nextElementSibling).toBe(enlace)
  })

  it('R1.1: el enlace apunta a la descarga y le pide al navegador guardarla', () => {
    const enlace = document.querySelector<HTMLAnchorElement>('#descargar-csv')
    expect(enlace?.getAttribute('href')).toBe('/api/socios.csv')
    expect(enlace?.hasAttribute('download')).toBe(true)
  })
})
