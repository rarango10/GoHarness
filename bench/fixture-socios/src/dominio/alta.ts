export const MENSAJES = {
  nombreObligatorio: 'El nombre es obligatorio.',
  apellidoObligatorio: 'El apellido es obligatorio.',
  documentoObligatorio: 'El documento es obligatorio.',
  documentoSoloNumeros: 'El documento solo admite números.',
  documentoDuplicado: 'Ya hay un socio con ese documento.',
} as const

export type Campo = 'nombre' | 'apellido' | 'documento' | 'email' | 'telefono' | 'ciudad'
/** Lo escrito en el formulario, tal cual. */
export type EntradaAlta = Record<Campo, string>

export type AltaValida = {
  nombre: string
  apellido: string
  documento: string
  email: string | null
  telefono: string | null
  ciudad: string | null
}

export type Socio = AltaValida & { numero: number; fechaAlta: string /* AAAA-MM-DD */ }
export type SocioListado = Pick<
  Socio,
  'numero' | 'nombre' | 'apellido' | 'documento' | 'ciudad' | 'fechaAlta'
>

export type ErroresAlta = Partial<Record<'nombre' | 'apellido' | 'documento', string>>

export type ResultadoValidacion =
  | { ok: true; alta: AltaValida }
  | { ok: false; errores: ErroresAlta }

/**
 * Recorta los seis campos y valida los obligatorios y el documento, juntando todos los errores.
 * Email, teléfono y ciudad no se validan: quedan recortados, o null si quedaron vacíos.
 */
export function validarAlta(entrada: EntradaAlta): ResultadoValidacion {
  const nombre = entrada.nombre.trim()
  const apellido = entrada.apellido.trim()
  const documento = entrada.documento.trim()
  const errores: ErroresAlta = {}

  if (nombre === '') errores.nombre = MENSAJES.nombreObligatorio
  if (apellido === '') errores.apellido = MENSAJES.apellidoObligatorio

  let documentoNormalizado = ''
  if (documento === '') {
    errores.documento = MENSAJES.documentoObligatorio
  } else {
    const resultado = normalizarDocumento(documento)
    if (resultado.ok) documentoNormalizado = resultado.documento
    else errores.documento = resultado.error
  }

  if (Object.keys(errores).length > 0) return { ok: false, errores }

  return {
    ok: true,
    alta: {
      nombre,
      apellido,
      documento: documentoNormalizado,
      email: recortadoONull(entrada.email),
      telefono: recortadoONull(entrada.telefono),
      ciudad: recortadoONull(entrada.ciudad),
    },
  }
}

function recortadoONull(texto: string): string | null {
  const recortado = texto.trim()
  return recortado === '' ? null : recortado
}

/** Quita puntos, espacios y guiones. Error si queda vacío o aparece otro carácter. */
export function normalizarDocumento(
  texto: string,
): { ok: true; documento: string } | { ok: false; error: string } {
  const documento = texto.replace(/[. -]/g, '')
  if (!/^\d+$/.test(documento)) {
    return { ok: false, error: MENSAJES.documentoSoloNumeros }
  }
  return { ok: true, documento }
}
