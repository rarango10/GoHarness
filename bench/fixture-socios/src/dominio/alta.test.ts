import { describe, expect, it } from 'vitest'
import { MENSAJES, normalizarDocumento, validarAlta } from './alta.ts'

describe('validarAlta', () => {
  it('recorta los seis campos, normaliza el documento y no valida el contacto', () => {
    expect(
      validarAlta({
        nombre: '  Ana  ',
        apellido: ' Pérez ',
        documento: ' 12.345.678 ',
        email: '  cualquier cosa ',
        telefono: 'abc',
        ciudad: '  Rosario  ',
      }),
    ).toEqual({
      ok: true,
      alta: {
        nombre: 'Ana',
        apellido: 'Pérez',
        documento: '12345678',
        email: 'cualquier cosa',
        telefono: 'abc',
        ciudad: 'Rosario',
      },
    })
  })

  it.each([
    ['nombre', MENSAJES.nombreObligatorio],
    ['apellido', MENSAJES.apellidoObligatorio],
    ['documento', MENSAJES.documentoObligatorio],
  ] as const)('da obligatorio en %s cuando está vacío o con solo espacios', (campo, mensaje) => {
    for (const valor of ['', '   ']) {
      expect(validarAlta({ ...valida, [campo]: valor })).toEqual({
        ok: false,
        errores: { [campo]: mensaje },
      })
    }
  })

  it('junta todos los errores de una vez', () => {
    expect(validarAlta({ ...valida, nombre: '', apellido: ' ', documento: '12a45' })).toEqual({
      ok: false,
      errores: {
        nombre: MENSAJES.nombreObligatorio,
        apellido: MENSAJES.apellidoObligatorio,
        documento: MENSAJES.documentoSoloNumeros,
      },
    })
  })

  it.each(['12a45', '.-', ' . '])(
    'en documento %j delega en normalizarDocumento y da «solo admite números»',
    (documento) => {
      expect(validarAlta({ ...valida, documento })).toEqual({
        ok: false,
        errores: { documento: MENSAJES.documentoSoloNumeros },
      })
    },
  )

  it('deja email y teléfono en null si quedan vacíos, y el alta es válida', () => {
    expect(validarAlta({ ...valida, email: '   ', telefono: '' })).toEqual({
      ok: true,
      alta: {
        nombre: 'Ana',
        apellido: 'Pérez',
        documento: '12345678',
        email: null,
        telefono: null,
        ciudad: 'San Miguel',
      },
    })
  })

  it('R1.2: guarda la ciudad sin validarla ni cambiar sus mayúsculas', () => {
    const resultado = validarAlta({ ...valida, ciudad: 'sAn MiGuEl 2º #' })
    expect(resultado).toEqual({ ok: true, alta: expect.objectContaining({ ciudad: 'sAn MiGuEl 2º #' }) })
  })

  it('R1.3: quita los espacios del principio y del final de la ciudad', () => {
    const resultado = validarAlta({ ...valida, ciudad: ' \t Villa  María \n' })
    expect(resultado).toEqual({ ok: true, alta: expect.objectContaining({ ciudad: 'Villa  María' }) })
  })

  it.each(['', '   '])('R1.4, R1.5: con la ciudad %j el alta es válida y queda sin ciudad', (ciudad) => {
    expect(validarAlta({ ...valida, ciudad })).toEqual({
      ok: true,
      alta: {
        nombre: 'Ana',
        apellido: 'Pérez',
        documento: '12345678',
        email: 'ana@club.ar',
        telefono: '555-1234',
        ciudad: null,
      },
    })
  })

  it('la ciudad vacía no se suma a los errores de los obligatorios', () => {
    expect(validarAlta({ ...valida, nombre: '', ciudad: '' })).toEqual({
      ok: false,
      errores: { nombre: MENSAJES.nombreObligatorio },
    })
  })
})

const valida = {
  nombre: 'Ana',
  apellido: 'Pérez',
  documento: '12345678',
  email: 'ana@club.ar',
  telefono: '555-1234',
  ciudad: 'San Miguel',
}

describe('normalizarDocumento', () => {
  it.each(['12.345.678', '12 345 678', '12-345-678'])(
    'quita puntos, espacios y guiones de %j',
    (texto) => {
      expect(normalizarDocumento(texto)).toEqual({ ok: true, documento: '12345678' })
    },
  )

  it('conserva los ceros a la izquierda como texto', () => {
    expect(normalizarDocumento('0012')).toEqual({ ok: true, documento: '0012' })
  })

  it.each(['12a45', '12/345', '12_345'])('rechaza %j porque tiene otro carácter', (texto) => {
    expect(normalizarDocumento(texto)).toEqual({
      ok: false,
      error: MENSAJES.documentoSoloNumeros,
    })
  })

  it.each(['.-', ' . '])('rechaza %j porque no queda ningún dígito', (texto) => {
    expect(normalizarDocumento(texto)).toEqual({
      ok: false,
      error: MENSAJES.documentoSoloNumeros,
    })
  })
})

describe('MENSAJES', () => {
  it('tiene los cinco textos de design.md', () => {
    expect(MENSAJES).toEqual({
      nombreObligatorio: 'El nombre es obligatorio.',
      apellidoObligatorio: 'El apellido es obligatorio.',
      documentoObligatorio: 'El documento es obligatorio.',
      documentoSoloNumeros: 'El documento solo admite números.',
      documentoDuplicado: 'Ya hay un socio con ese documento.',
    })
  })
})
