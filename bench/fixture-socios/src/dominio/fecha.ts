/** Día del instante en la zona horaria del proceso, como 'AAAA-MM-DD'. */
export function fechaLocal(instante: Date): string {
  const anio = String(instante.getFullYear()).padStart(4, '0')
  const mes = String(instante.getMonth() + 1).padStart(2, '0')
  const dia = String(instante.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

/** 'AAAA-MM-DD' → 'dd/mm/aaaa'. */
export function formatearFecha(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}/${mes}/${anio}`
}
