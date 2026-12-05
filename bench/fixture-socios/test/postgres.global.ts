import { PostgreSqlContainer } from '@testcontainers/postgresql'
import pg from 'pg'
import type { TestProject } from 'vitest/node'
import { aplicarMigraciones } from '../src/datos/migrar.ts'
import { uriDeBase } from './base-de-test.ts'

/**
 * globalSetup de Vitest: levanta un Postgres 16 descartable por corrida, crea la base `plantilla`
 * con todas las migraciones aplicadas desde cero y le pasa la URI a los tests. Al terminar la
 * corrida baja el contenedor.
 */
export default async function arrancarPostgres(project: TestProject) {
  const contenedor = await new PostgreSqlContainer('postgres:16-alpine').start()
  const uri = contenedor.getConnectionUri()

  const admin = new pg.Client({ connectionString: uri })
  await admin.connect()
  try {
    await admin.query('CREATE DATABASE plantilla')
  } finally {
    await admin.end()
  }

  // El pool se cierra antes de que los tests copien la plantilla: CREATE DATABASE … TEMPLATE
  // falla si queda alguien conectado a ella.
  const pool = new pg.Pool({ connectionString: uriDeBase(uri, 'plantilla') })
  try {
    await aplicarMigraciones(pool)
  } finally {
    await pool.end()
  }

  project.provide('postgresUri', uri)

  return async () => {
    await contenedor.stop()
  }
}
