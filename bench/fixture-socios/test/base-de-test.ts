import { randomUUID } from 'node:crypto'
import pg from 'pg'
import { inject } from 'vitest'

declare module 'vitest' {
  export interface ProvidedContext {
    /** URI del Postgres de la corrida, sobre la base de administración del contenedor. */
    postgresUri: string
  }
}

/** La misma URI, apuntando a otra base del mismo servidor. */
export function uriDeBase(uri: string, base: string): string {
  const url = new URL(uri)
  url.pathname = `/${base}`
  return url.toString()
}

/**
 * Crea una base nueva para un archivo de test, copiada de `plantilla` (todas las migraciones
 * aplicadas por el globalSetup), y devuelve un pool sobre ella. Con `'template0'` la base sale vacía.
 * Una base por archivo deja correr los archivos en paralelo sin pisarse.
 */
export async function crearBaseDeTest(plantilla = 'plantilla'): Promise<pg.Pool> {
  const uriAdmin = inject('postgresUri')
  const nombre = `test_${randomUUID().replaceAll('-', '')}`
  const admin = new pg.Client({ connectionString: uriAdmin })
  await admin.connect()
  try {
    await admin.query(`CREATE DATABASE "${nombre}" TEMPLATE "${plantilla}"`)
  } finally {
    await admin.end()
  }
  return new pg.Pool({ connectionString: uriDeBase(uriAdmin, nombre) })
}
