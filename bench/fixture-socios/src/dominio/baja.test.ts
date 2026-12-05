// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MOTIVO_OBLIGATORIO, textoConfirmacion, validarMotivo } from './baja.ts'

describe('textoConfirmacion', () => {
  it('nombra al socio como «Apellido, Nombre» con su número', () => {
    expect(textoConfirmacion({ numero: 12, nombre: 'Ana', apellido: 'Pérez' })).toBe(
      '¿Dar de baja a Pérez, Ana (socio 12)? Escribí el motivo.',
    )
  })
})

describe('validarMotivo', () => {
  it('recorta los bordes y conserva los espacios de adentro', () => {
    expect(validarMotivo('  Se mudó  a otra ciudad ')).toEqual({
      ok: true,
      motivo: 'Se mudó  a otra ciudad',
    })
  })

  it.each(['', '   ', '\t\n'])('con %j da error', (texto) => {
    expect(validarMotivo(texto)).toEqual({ ok: false })
  })
})

it('MOTIVO_OBLIGATORIO es el texto acordado en R4.12', () => {
  expect(MOTIVO_OBLIGATORIO).toBe('Escribí el motivo de la baja.')
})
