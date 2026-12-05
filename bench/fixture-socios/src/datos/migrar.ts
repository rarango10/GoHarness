import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Pool } from 'pg'

const CARPETA_MIGRACIONES = fileURLToPath(new URL('../../migraciones/', import.meta.url))

/**
 * Aplica en orden (por nombre de archivo) las migraciones `.sql` de la carpeta que todavía no
 * figuran en la tabla `migraciones`, cada una en su transacción junto con su registro.
 */
export async function aplicarMigraciones(
  pool: Pool,
  carpeta: string = CARPETA_MIGRACIONES,
): Promise<void> {
  await pool.query(
    'CREATE TABLE IF NOT EXISTS migraciones (nombre text PRIMARY KEY, aplicada timestamptz)',
  )
  const { rows } = await pool.query<{ nombre: string }>('SELECT nombre FROM migraciones')
  const aplicadas = new Set(rows.map((r) => r.nombre))

  const archivos = (await readdir(carpeta)).filter((nombre) => nombre.endsWith('.sql')).sort()

  for (const nombre of archivos) {
    if (aplicadas.has(nombre)) continue
    const sql = await readFile(join(carpeta, nombre), 'utf8')
    const cliente = await pool.connect()
    try {
      await cliente.query('BEGIN')
      await cliente.query(sql)
      await cliente.query('INSERT INTO migraciones (nombre, aplicada) VALUES ($1, now())', [
        nombre,
      ])
      await cliente.query('COMMIT')
    } catch (error) {
      await cliente.query('ROLLBACK')
      throw error
    } finally {
      cliente.release()
    }
  }
}
