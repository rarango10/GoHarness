import pg from 'pg'
import type { Pool } from 'pg'
import type { AltaValida, Socio, SocioListado } from '../dominio/alta.ts'

/**
 * Sin esto, pg convierte una columna `date` en un Date a medianoche local, y al pasarlo a texto
 * el día puede correrse. Con el parser identidad, fecha_alta viaja como 'AAAA-MM-DD' tal cual.
 * El registro es global en pg (afecta a todo pool del proceso) y es idempotente.
 */
function fechasComoTexto(): void {
  pg.types.setTypeParser(pg.types.builtins.DATE, (texto: string) => texto)
}

/** El documento ya está guardado en otro socio. */
export class DocumentoDuplicado extends Error {}

/** Violación de la restricción UNIQUE de socios.documento (código 23505 de Postgres). */
function esDocumentoRepetido(error: unknown): boolean {
  return (
    error instanceof pg.DatabaseError &&
    error.code === '23505' &&
    error.constraint === 'socios_documento_key'
  )
}

export interface Repositorio {
  existeDocumento(documento: string): Promise<boolean> // entre los activos
  insertar(alta: AltaValida & { fechaAlta: string }): Promise<Socio> // lanza DocumentoDuplicado
  listar(): Promise<SocioListado[]> // solo los activos, sin orden garantizado
  /** false si no hay socio con ese número. Si ya estaba de baja, true y conserva su fecha y su motivo. */
  darDeBaja(numero: number, baja: { fecha: string; motivo: string }): Promise<boolean>
}

type FilaSocio = {
  numero: number
  nombre: string
  apellido: string
  documento: string
  email: string | null
  telefono: string | null
  ciudad: string | null
  fecha_alta: string
}

export function crearRepositorio(pool: Pool): Repositorio {
  fechasComoTexto()
  return {
    async existeDocumento(documento) {
      const { rows } = await pool.query<{ existe: boolean }>(
        'SELECT EXISTS (SELECT 1 FROM socios WHERE documento = $1 AND fecha_baja IS NULL) AS existe',
        [documento],
      )
      return rows[0]!.existe
    },

    async insertar(alta) {
      let fila: FilaSocio
      try {
        const { rows } = await pool.query<FilaSocio>(
          `INSERT INTO socios (nombre, apellido, documento, email, telefono, ciudad, fecha_alta)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING numero, nombre, apellido, documento, email, telefono, ciudad, fecha_alta`,
          [
            alta.nombre,
            alta.apellido,
            alta.documento,
            alta.email,
            alta.telefono,
            alta.ciudad,
            alta.fechaAlta,
          ],
        )
        fila = rows[0]!
      } catch (error) {
        if (esDocumentoRepetido(error)) throw new DocumentoDuplicado(alta.documento, { cause: error })
        throw error
      }
      return {
        numero: fila.numero,
        nombre: fila.nombre,
        apellido: fila.apellido,
        documento: fila.documento,
        email: fila.email,
        telefono: fila.telefono,
        ciudad: fila.ciudad,
        fechaAlta: fila.fecha_alta,
      }
    },

    async listar() {
      const { rows } = await pool.query<FilaSocio>(
        'SELECT numero, nombre, apellido, documento, ciudad, fecha_alta FROM socios WHERE fecha_baja IS NULL',
      )
      return rows.map((fila) => ({
        numero: fila.numero,
        nombre: fila.nombre,
        apellido: fila.apellido,
        documento: fila.documento,
        ciudad: fila.ciudad,
        fechaAlta: fila.fecha_alta,
      }))
    },

    async darDeBaja(numero, { fecha, motivo }) {
      // Una sola sentencia: si otra baja retiene la fila, espera y relee la fila que quedó.
      const { rowCount } = await pool.query(
        `UPDATE socios
         SET fecha_baja = COALESCE(fecha_baja, $2),
             motivo_baja = CASE WHEN fecha_baja IS NULL THEN $3 ELSE motivo_baja END
         WHERE numero = $1`,
        [numero, fecha, motivo],
      )
      return rowCount === 1
    },
  }
}
