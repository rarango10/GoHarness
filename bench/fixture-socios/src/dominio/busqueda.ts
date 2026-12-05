type Buscable = { nombre: string; apellido: string }

/**
 * Lleva un texto a la forma en que se compara: minúsculas, sin tildes ni diéresis, y con la ñ
 * intacta. `NFD` separa cada letra de sus marcas; la ñ se vuelve a juntar *antes* de quitar las
 * marcas, porque si no quedaría como n. Una ñ que ya llegó descompuesta (n + virgulilla) sale igual.
 */
function normalizar(texto: string): string {
  return texto
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/n\u0303/g, 'ñ')
    .replace(/\p{M}/gu, '')
}

/**
 * Devuelve, en el mismo orden, los socios cuyo nombre o apellido contiene cada palabra del texto,
 * sin distinguir mayúsculas ni tildes y con la ñ como letra propia. Sin palabras (texto vacío o
 * solo espacios) devuelve una copia de la lista entera. No muta la entrada.
 */
export function filtrarSocios<T extends Buscable>(socios: readonly T[], texto: string): T[] {
  // `\s` incluye el espacio duro; los tramos vacíos son los espacios de los bordes y los repetidos.
  const palabras = normalizar(texto)
    .split(/\s+/)
    .filter((palabra) => palabra !== '')
  return socios.filter((socio) => coincide(socio, palabras))
}

/**
 * ¿Este socio coincide con estas palabras? Ya vienen normalizadas, partidas y sin tramos vacíos, y
 * pueden ser ninguna (texto vacío): en ese caso todo socio coincide (T1).
 */
function coincide(socio: Buscable, palabras: readonly string[]): boolean {
  const nombre = normalizar(socio.nombre)
  const apellido = normalizar(socio.apellido)
  // Cada palabra se busca entera en un campo o en el otro, nunca en los dos pegados: así una
  // palabra partida entre nombre y apellido no coincide.
  return palabras.every((palabra) => nombre.includes(palabra) || apellido.includes(palabra))
}
