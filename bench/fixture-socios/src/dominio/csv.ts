import type { SocioListado } from './alta.ts'
import { formatearFecha } from './fecha.ts'

/**
 * Lo fija Excel en español, que es quien abre el archivo (requirements R3): usa la coma como
 * separador decimal y por eso espera `;` entre columnas, y sin BOM lee el UTF-8 como otra
 * codificación y rompe las tildes y la ñ.
 */
const BOM = '﻿'
const SEPARADOR = ';'
const FIN_DE_FILA = '\r\n'

const TITULOS = ['Número', 'Apellido', 'Nombre', 'Documento', 'Ciudad', 'Fecha de alta']

/**
 * Primero el apóstrofo ante `= + - @`, para que Excel no ejecute el dato como fórmula; después las
 * comillas, si el dato partiría la celda o la fila. En ese orden el apóstrofo queda adentro de las
 * comillas (`"'=1;2"`) y Excel lo toma como parte del texto.
 */
function celda(dato: string): string {
  const seguro = /^[=+\-@]/.test(dato) ? `'${dato}` : dato
  return /[;"\r\n]/.test(seguro) ? `"${seguro.replaceAll('"', '""')}"` : seguro
}

function fila(celdas: readonly string[]): string {
  return celdas.map(celda).join(SEPARADOR) + FIN_DE_FILA
}

function celdas(socio: SocioListado): string[] {
  return [
    String(socio.numero),
    socio.apellido,
    socio.nombre,
    socio.documento,
    socio.ciudad ?? '',
    formatearFecha(socio.fechaAlta),
  ]
}

/** Texto CSV para Excel en español: BOM, fila de títulos y una fila por socio, en el orden recibido. */
export function sociosACsv(socios: readonly SocioListado[]): string {
  return BOM + fila(TITULOS) + socios.map((socio) => fila(celdas(socio))).join('')
}
