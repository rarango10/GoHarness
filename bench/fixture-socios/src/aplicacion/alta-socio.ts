import {
  MENSAJES,
  normalizarDocumento,
  validarAlta,
  type EntradaAlta,
  type ErroresAlta,
  type Socio,
} from '../dominio/alta.ts'
import { fechaLocal } from '../dominio/fecha.ts'
import { DocumentoDuplicado, type Repositorio } from '../datos/repositorio.ts'

export type ResultadoAlta =
  | { tipo: 'creado'; socio: Socio }
  | { tipo: 'invalido'; errores: ErroresAlta }

/**
 * Caso de uso del alta: valida con las reglas del dominio, consulta si el documento ya está
 * registrado —aunque otros campos tengan error, así se informan todos juntos— y guarda el alta
 * válida. Las fallas del repositorio se propagan.
 */
export async function darDeAlta(
  entrada: EntradaAlta,
  deps: { repositorio: Repositorio; reloj: () => Date },
): Promise<ResultadoAlta> {
  const validacion = validarAlta(entrada)
  const errores: ErroresAlta = validacion.ok ? {} : { ...validacion.errores }

  // Sin error de formato en documento, el documento normalizado existe y vale consultarlo.
  const documento = validacion.ok
    ? validacion.alta.documento
    : errores.documento === undefined
      ? documentoNormalizado(entrada)
      : null
  if (documento !== null && (await deps.repositorio.existeDocumento(documento))) {
    errores.documento = MENSAJES.documentoDuplicado
  }

  if (!validacion.ok || errores.documento !== undefined) return { tipo: 'invalido', errores }

  try {
    const socio = await deps.repositorio.insertar({
      ...validacion.alta,
      fechaAlta: fechaLocal(deps.reloj()),
    })
    return { tipo: 'creado', socio }
  } catch (error) {
    // Otra alta con el mismo documento pasó la consulta a la vez y guardó primero: el UNIQUE de
    // la base frenó a esta. Para quien la pidió es el mismo caso que un documento ya registrado.
    if (error instanceof DocumentoDuplicado) {
      return { tipo: 'invalido', errores: { documento: MENSAJES.documentoDuplicado } }
    }
    throw error
  }
}

/** El documento como lo deja validarAlta: recortado y normalizado. Null si no es válido. */
function documentoNormalizado(entrada: EntradaAlta): string | null {
  const resultado = normalizarDocumento(entrada.documento.trim())
  return resultado.ok ? resultado.documento : null
}
