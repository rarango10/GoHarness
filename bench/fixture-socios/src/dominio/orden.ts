type Ordenable = { numero: number; nombre: string; apellido: string }

// sensitivity 'base': 'gómez' = 'Gómez' y 'Álvarez' = 'Alvarez'.
const comparador = new Intl.Collator('es', { sensitivity: 'base' })

/**
 * Devuelve una copia ordenada por apellido y, a igual apellido, por nombre, sin distinguir
 * mayúsculas ni tildes. Con el mismo apellido y nombre va primero el número menor. No muta la entrada.
 */
export function ordenarSocios<T extends Ordenable>(socios: readonly T[]): T[] {
  return [...socios].sort(
    (a, b) =>
      comparador.compare(a.apellido, b.apellido) ||
      comparador.compare(a.nombre, b.nombre) ||
      a.numero - b.numero,
  )
}
