import type { Repositorio } from '../datos/repositorio.ts'
import { validarMotivo } from '../dominio/baja.ts'
import { fechaLocal } from '../dominio/fecha.ts'

export type ResultadoBaja = 'hecha' | 'inexistente' | 'sin-motivo'

/**
 * Caso de uso de la baja: exige el motivo, tal como llegó, y registra como fecha el día local del
 * reloj. Sin motivo no toca el repositorio. Un socio que ya estaba de
 * baja también es «hecha». Las fallas del repositorio se propagan.
 */
export async function darDeBaja(
  numero: number,
  motivo: string,
  deps: { repositorio: Repositorio; reloj: () => Date },
): Promise<ResultadoBaja> {
  const validacion = validarMotivo(motivo)
  if (!validacion.ok) return 'sin-motivo'
  const existe = await deps.repositorio.darDeBaja(numero, {
    fecha: fechaLocal(deps.reloj()),
    motivo: validacion.motivo,
  })
  return existe ? 'hecha' : 'inexistente'
}
