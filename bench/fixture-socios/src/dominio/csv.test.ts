import { describe, expect, it } from 'vitest'
import type { SocioListado } from './alta.ts'
import { sociosACsv } from './csv.ts'

const BOM = '﻿'
const TITULOS = 'Número;Apellido;Nombre;Documento;Ciudad;Fecha de alta\r\n'

function socio(datos: Partial<SocioListado> = {}): SocioListado {
  return {
    numero: 7,
    nombre: 'Ana',
    apellido: 'Álvarez',
    documento: '30111222',
    ciudad: 'Rosario',
    fechaAlta: '2026-03-07',
    ...datos,
  }
}

/** Las filas de socios, sin el BOM ni los títulos. */
function filasDeSocios(csv: string): string {
  return csv.slice(BOM.length + TITULOS.length)
}

describe('sociosACsv', () => {
  it('R1.9, R2.1, R3.1, R3.3: sin socios devuelve solo el BOM y la fila de títulos', () => {
    expect(sociosACsv([])).toBe(`${BOM}${TITULOS}`)
  })

  it('R3.3: el primer carácter es el BOM UTF-8', () => {
    expect(sociosACsv([]).codePointAt(0)).toBe(0xfeff)
  })

  it('R2.2, R2.4: una fila por socio, con los seis datos en el orden de los títulos y la fecha dd/mm/aaaa', () => {
    const csv = sociosACsv([
      socio(),
      socio({ numero: 9, nombre: 'Luis', apellido: 'Peña', documento: '28999000', ciudad: 'Salta', fechaAlta: '2026-12-31' }),
    ])
    expect(filasDeSocios(csv)).toBe(
      '7;Álvarez;Ana;30111222;Rosario;07/03/2026\r\n' + '9;Peña;Luis;28999000;Salta;31/12/2026\r\n',
    )
  })

  it('R2.2: cada fila termina en \\r\\n, también la última', () => {
    expect(sociosACsv([socio()]).endsWith('07/03/2026\r\n')).toBe(true)
  })
  it('R2.6: un socio sin ciudad deja vacía la celda de su ciudad', () => {
    expect(filasDeSocios(sociosACsv([socio({ ciudad: null })]))).toBe('7;Álvarez;Ana;30111222;;07/03/2026\r\n')
  })

  it('R2.5: la ciudad sale tal como quedó guardada, con sus mayúsculas y sus tildes', () => {
    const csv = sociosACsv([socio({ ciudad: 'São Paulo' }), socio({ numero: 8, ciudad: 'rosario' })])
    expect(filasDeSocios(csv)).toBe(
      '7;Álvarez;Ana;30111222;São Paulo;07/03/2026\r\n' + '8;Álvarez;Ana;30111222;rosario;07/03/2026\r\n',
    )
  })
  it('R2.3: no reordena; escribe en el orden recibido', () => {
    const csv = sociosACsv([socio({ numero: 1, apellido: 'Zapata' }), socio({ numero: 2, apellido: 'Acosta' })])
    const apellidos = filasDeSocios(csv).split('\r\n').slice(0, -1).map((f) => f.split(';')[1])
    expect(apellidos).toEqual(['Zapata', 'Acosta'])
  })

  it('R2.7, R2.8: no vuelca email ni teléfono aunque el objeto los traiga', () => {
    const conContacto = { ...socio(), email: 'ana@ejemplo.test', telefono: '555-0000' }
    const csv = sociosACsv([conContacto])
    expect(csv).not.toContain('ana@ejemplo.test')
    expect(csv).not.toContain('555-0000')
  })

  it('R3.4: un dato con punto y coma va entre comillas dobles', () => {
    expect(filasDeSocios(sociosACsv([socio({ apellido: 'Pérez; López' })]))).toBe(
      '7;"Pérez; López";Ana;30111222;Rosario;07/03/2026\r\n',
    )
  })

  it('R3.4: un dato con salto de línea va entre comillas dobles', () => {
    const csv = sociosACsv([socio({ ciudad: 'Villa\nGesell' }), socio({ ciudad: 'Mar\r\ndel Plata' })])
    expect(filasDeSocios(csv)).toBe(
      '7;Álvarez;Ana;30111222;"Villa\nGesell";07/03/2026\r\n' +
        '7;Álvarez;Ana;30111222;"Mar\r\ndel Plata";07/03/2026\r\n',
    )
  })

  it('R3.4, R3.5: un dato con comillas va entre comillas, con cada comilla duplicada', () => {
    expect(filasDeSocios(sociosACsv([socio({ nombre: 'Ana "la Rubia"' })]))).toBe(
      '7;Álvarez;"Ana ""la Rubia""";30111222;Rosario;07/03/2026\r\n',
    )
  })

  it('R3.6: un dato que empieza con = lleva un apóstrofo adelante', () => {
    expect(filasDeSocios(sociosACsv([socio({ nombre: '=SUMA(A1)' })]))).toBe(
      "7;Álvarez;'=SUMA(A1);30111222;Rosario;07/03/2026\r\n",
    )
  })

  it.each(['+', '-', '@'])('R3.6: un dato que empieza con %s lleva un apóstrofo adelante', (signo) => {
    expect(filasDeSocios(sociosACsv([socio({ ciudad: `${signo}Rosario` })]))).toBe(
      `7;Álvarez;Ana;30111222;'${signo}Rosario;07/03/2026\r\n`,
    )
  })

  it('R3.6: un apellido que empieza con - conserva su texto, con el apóstrofo adelante', () => {
    expect(filasDeSocios(sociosACsv([socio({ apellido: '-Gómez' })]))).toBe(
      "7;'-Gómez;Ana;30111222;Rosario;07/03/2026\r\n",
    )
  })

  it('R3.4, R3.6: con punto y coma además, el apóstrofo queda adentro de las comillas', () => {
    expect(filasDeSocios(sociosACsv([socio({ ciudad: '=1;2' })]))).toBe(
      `7;Álvarez;Ana;30111222;"'=1;2";07/03/2026\r\n`,
    )
  })

  it('R3.6: un signo que no está al principio no lleva apóstrofo', () => {
    expect(filasDeSocios(sociosACsv([socio({ ciudad: 'San Martín - Mendoza' })]))).toBe(
      '7;Álvarez;Ana;30111222;San Martín - Mendoza;07/03/2026\r\n',
    )
  })

  it('un dato sin caracteres especiales no lleva comillas, y el número y el documento nunca', () => {
    expect(filasDeSocios(sociosACsv([socio()]))).toBe('7;Álvarez;Ana;30111222;Rosario;07/03/2026\r\n')
  })
})
