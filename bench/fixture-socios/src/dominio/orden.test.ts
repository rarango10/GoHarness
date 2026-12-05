import { describe, expect, it } from 'vitest'
import { ordenarSocios } from './orden.ts'

const numeros = (socios: readonly { numero: number }[]) => socios.map((s) => s.numero)

describe('ordenarSocios', () => {
  it('ordena por apellido y, a igual apellido, por nombre', () => {
    const socios = [
      { numero: 1, apellido: 'Pérez', nombre: 'Ana' },
      { numero: 2, apellido: 'Gómez', nombre: 'Luis' },
      { numero: 3, apellido: 'Gómez', nombre: 'Ana' },
    ]
    expect(numeros(ordenarSocios(socios))).toEqual([3, 2, 1])
  })

  it('no distingue mayúsculas: «gómez» y «Gómez» cuentan como el mismo apellido', () => {
    const socios = [
      { numero: 1, apellido: 'Gómez', nombre: 'Luis' },
      { numero: 2, apellido: 'gómez', nombre: 'Ana' },
    ]
    // Si «gómez» y «Gómez» fueran distintos, decidiría la G mayúscula y no el nombre.
    expect(numeros(ordenarSocios(socios))).toEqual([2, 1])
  })

  it('no distingue tildes: «Álvarez» queda junto a «Alvarez» y antes de «Benítez»', () => {
    const socios = [
      { numero: 1, apellido: 'Benítez', nombre: 'Ana' },
      { numero: 2, apellido: 'Alvarez', nombre: 'Luis' },
      { numero: 3, apellido: 'Álvarez', nombre: 'Ana' },
    ]
    expect(numeros(ordenarSocios(socios))).toEqual([3, 2, 1])
  })

  it('con el mismo apellido y nombre, va primero el número menor', () => {
    const socios = [
      { numero: 9, apellido: 'Pérez', nombre: 'Ana' },
      { numero: 4, apellido: 'pérez', nombre: 'ana' },
      { numero: 6, apellido: 'Perez', nombre: 'Ana' },
    ]
    expect(numeros(ordenarSocios(socios))).toEqual([4, 6, 9])
  })

  it('devuelve una copia y no muta la entrada', () => {
    const socios = [
      { numero: 1, apellido: 'Pérez', nombre: 'Ana' },
      { numero: 2, apellido: 'Gómez', nombre: 'Ana' },
    ]
    const ordenados = ordenarSocios(socios)
    expect(ordenados).not.toBe(socios)
    expect(numeros(socios)).toEqual([1, 2])
  })
})
