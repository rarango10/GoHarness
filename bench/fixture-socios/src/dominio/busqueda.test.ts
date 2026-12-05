import { describe, expect, it } from 'vitest'
import { filtrarSocios } from './busqueda.ts'

const numeros = (socios: readonly { numero: number }[]) => socios.map((s) => s.numero)

// Un orden que no es el alfabético ni el de los números: si el filtro reordenara, se notaría.
const socios = [
  { numero: 5, nombre: 'Luis', apellido: 'Gómez' },
  { numero: 2, nombre: 'Ana', apellido: 'Pérez' },
  { numero: 9, nombre: 'Marta', apellido: 'Álvarez' },
]

describe('filtrarSocios sin palabras', () => {
  it.each([
    ['vacío', ''],
    ['solo espacios', '   '],
    ['un tabulador', '\t'],
  ])('con el texto %s devuelve a todos, en el mismo orden y en un arreglo nuevo', (_caso, texto) => {
    const resultado = filtrarSocios(socios, texto)
    expect(numeros(resultado)).toEqual([5, 2, 9])
    expect(resultado).not.toBe(socios)
  })

  it('no muta la lista que recibe', () => {
    const entrada = [...socios]
    filtrarSocios(entrada, '')
    expect(entrada).toEqual(socios)
  })
})

// Mayúsculas y tildes iguales a las de los datos: plegarlas es de T3.
const club = [
  { numero: 5, nombre: 'Luis', apellido: 'Gómez' },
  { numero: 2, nombre: 'Ana', apellido: 'Pérez' },
  { numero: 9, nombre: 'Marta', apellido: 'Álvarez' },
  { numero: 4, nombre: 'Juan', apellido: 'Ferreyra' },
  { numero: 7, nombre: 'Mariana', apellido: 'Ruiz' },
]

describe('filtrarSocios por palabras', () => {
  it('ignora los espacios del principio, del final y repetidos', () => {
    expect(numeros(filtrarSocios(club, '  Ana   Pé '))).toEqual([2])
  })

  it('un espacio duro también separa palabras', () => {
    expect(numeros(filtrarSocios(club, 'Ana Pé'))).toEqual([2])
  })

  it('encuentra a quien contiene la palabra en el apellido, en cualquier parte, y conserva el orden de entrada', () => {
    // «re» está en Pérez, Álvarez y Ferreyra; el orden de entrada es 2, 9, 4, que no es el numérico.
    expect(numeros(filtrarSocios(club, 're'))).toEqual([2, 9, 4])
  })

  it('encuentra a quien contiene la palabra en el nombre', () => {
    expect(numeros(filtrarSocios(club, 'ria'))).toEqual([7])
  })

  it('exige todas las palabras: «Ana Gómez» no encuentra a Ana Pérez ni a Luis Gómez', () => {
    expect(filtrarSocios(club, 'Ana Gómez')).toEqual([])
  })

  it('una palabra partida entre nombre y apellido no coincide', () => {
    // «AnaPérez» contiene «aPé», pero no está entera ni en «Ana» ni en «Pérez».
    expect(filtrarSocios(club, 'aPé')).toEqual([])
  })

  it('el orden de las palabras no cambia el resultado', () => {
    expect(filtrarSocios(club, 'Pé Ana')).toEqual(filtrarSocios(club, 'Ana Pé'))
    expect(numeros(filtrarSocios(club, 'Pé Ana'))).toEqual([2])
  })
})

describe('filtrarSocios sin distinguir mayúsculas ni tildes, salvo la ñ', () => {
  const socios = [
    { numero: 1, nombre: 'Ana', apellido: 'Pérez' },
    { numero: 2, nombre: 'Luis', apellido: 'Gómez' },
    { numero: 3, nombre: 'Rosa', apellido: 'Gomez' },
    { numero: 4, nombre: 'Martín', apellido: 'Güemes' },
    { numero: 5, nombre: 'Laura', apellido: 'Peña' },
    { numero: 6, nombre: 'Jorge', apellido: 'Pena' },
    { numero: 7, nombre: 'Mariana', apellido: 'Ruiz' },
  ]

  it('no distingue mayúsculas: «PÉREZ» y «pérez» dan lo mismo', () => {
    expect(numeros(filtrarSocios(socios, 'PÉREZ'))).toEqual([1])
    expect(numeros(filtrarSocios(socios, 'pérez'))).toEqual([1])
  })

  it('no distingue mayúsculas en los datos: «ana» encuentra a Ana y a Mariana', () => {
    expect(numeros(filtrarSocios(socios, 'ana'))).toEqual([1, 7])
  })

  it('una letra sin tilde encuentra a la que la tiene: «gomez» encuentra a Gómez y a Gomez', () => {
    expect(numeros(filtrarSocios(socios, 'gomez'))).toEqual([2, 3])
  })

  it('una letra con tilde encuentra a la que no la tiene: «Gómez» encuentra a Gomez', () => {
    expect(numeros(filtrarSocios(socios, 'Gómez'))).toEqual([2, 3])
  })

  it('la diéresis también se ignora: «guemes» encuentra a Güemes', () => {
    expect(numeros(filtrarSocios(socios, 'guemes'))).toEqual([4])
  })

  it('la ñ no es una n: «pena» no encuentra a Peña', () => {
    expect(numeros(filtrarSocios(socios, 'pena'))).toEqual([6])
  })

  it('la ñ no es una n: «peña» no encuentra a Pena', () => {
    expect(numeros(filtrarSocios(socios, 'peña'))).toEqual([5])
  })

  it('la Ñ mayúscula es la misma letra que la ñ: «PEÑA» encuentra a Peña', () => {
    expect(numeros(filtrarSocios(socios, 'PEÑA'))).toEqual([5])
  })

  it('una ñ escrita descompuesta (n + virgulilla) sigue siendo ñ', () => {
    expect(numeros(filtrarSocios(socios, 'pen\u0303a'))).toEqual([5])
  })
})

describe('filtrarSocios no mira la ciudad', () => {
  const conCiudad = [
    { numero: 5, nombre: 'Luis', apellido: 'Gómez', ciudad: 'Rosario' },
    { numero: 2, nombre: 'Ana', apellido: 'Pérez', ciudad: 'Córdoba' },
    { numero: 8, nombre: 'Rosario', apellido: 'Vera', ciudad: null },
  ]

  it('R3.1: una palabra que está solo en la ciudad no da coincidencia', () => {
    expect(numeros(filtrarSocios(conCiudad, 'cordoba'))).toEqual([])
  })

  it('R3.1: «rosario» encuentra a quien se llama Rosario, no a quien vive en Rosario', () => {
    expect(numeros(filtrarSocios(conCiudad, 'rosario'))).toEqual([8])
  })

  it('R3.1: una palabra del nombre y otra de la ciudad no coinciden juntas', () => {
    expect(numeros(filtrarSocios(conCiudad, 'ana córdoba'))).toEqual([])
  })
})
