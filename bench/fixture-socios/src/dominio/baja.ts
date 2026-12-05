import type { Socio } from './alta.ts'

/** El texto con que se confirma la baja de un socio. */
export function textoConfirmacion({
  numero,
  nombre,
  apellido,
}: Pick<Socio, 'numero' | 'nombre' | 'apellido'>): string {
  return `¿Dar de baja a ${apellido}, ${nombre} (socio ${numero})? Escribí el motivo.`
}

/** Texto acordado de R4.12. */
export const MOTIVO_OBLIGATORIO = 'Escribí el motivo de la baja.'

/** Recorta los bordes. Error si queda vacío. */
export function validarMotivo(texto: string): { ok: true; motivo: string } | { ok: false } {
  const motivo = texto.trim()
  return motivo === '' ? { ok: false } : { ok: true, motivo }
}
