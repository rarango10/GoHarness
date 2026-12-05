// @vitest-environment node
import { copyFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Pool } from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { crearBaseDeTest } from '../../test/base-de-test.ts'
import { aplicarMigraciones } from './migrar.ts'
import { crearRepositorio, DocumentoDuplicado } from './repositorio.ts'

const TODAS = [
  '0001_crear_socios.sql',
  '0002_baja_de_socios.sql',
  '0003_motivo_de_baja.sql',
  '0004_ciudad_de_socios.sql',
]

/** Una carpeta temporal con solo las primeras migraciones, para cargar datos antes de las demás. */
async function carpetaConPrimeras(cuantas: number): Promise<string> {
  const carpeta = await mkdtemp(join(tmpdir(), 'migraciones-'))
  for (const nombre of TODAS.slice(0, cuantas)) {
    await copyFile(
      fileURLToPath(new URL(`../../migraciones/${nombre}`, import.meta.url)),
      join(carpeta, nombre),
    )
  }
  return carpeta
}

async function existeTabla(pool: Pool, tabla: string): Promise<boolean> {
  const { rows } = await pool.query<{ existe: string | null }>(
    'SELECT to_regclass($1) AS existe',
    [tabla],
  )
  return rows[0]?.existe != null
}

async function migracionesRegistradas(pool: Pool): Promise<string[]> {
  const { rows } = await pool.query<{ nombre: string }>(
    'SELECT nombre FROM migraciones ORDER BY nombre',
  )
  return rows.map((r) => r.nombre)
}

describe('aplicarMigraciones sobre una base vacía', () => {
  let pool: Pool
  beforeAll(async () => {
    pool = await crearBaseDeTest('template0')
  })
  afterAll(async () => {
    await pool.end()
  })

  it('crea la tabla socios y registra la migración; una segunda llamada no la vuelve a aplicar', async () => {
    expect(await existeTabla(pool, 'socios')).toBe(false)

    await aplicarMigraciones(pool)
    expect(await existeTabla(pool, 'socios')).toBe(true)
    expect(await migracionesRegistradas(pool)).toEqual(TODAS)

    // Si la reaplicara, el CREATE TABLE socios fallaría.
    await expect(aplicarMigraciones(pool)).resolves.toBeUndefined()
    expect(await migracionesRegistradas(pool)).toEqual(TODAS)
  })
})

describe('base de test copiada de la plantilla', () => {
  let pool: Pool
  beforeAll(async () => {
    pool = await crearBaseDeTest()
  })
  afterAll(async () => {
    await pool.end()
  })
  beforeEach(async () => {
    await pool.query('TRUNCATE socios RESTART IDENTITY')
  })

  it('ya tiene todas las migraciones aplicadas por el globalSetup', async () => {
    expect(await existeTabla(pool, 'socios')).toBe(true)
    expect(await migracionesRegistradas(pool)).toEqual(TODAS)
  })

  it('la unicidad del documento abarca solo a los activos', async () => {
    const insertar = () =>
      pool.query(
        `INSERT INTO socios (nombre, apellido, documento, fecha_alta) VALUES ('Eva', 'Sosa', '99', '2026-12-02')`,
      )
    await insertar()
    await pool.query(`UPDATE socios SET fecha_baja = '2026-12-02' WHERE documento = '99'`)
    await insertar()
    await expect(insertar()).rejects.toMatchObject({
      code: '23505',
      constraint: 'socios_documento_key',
    })
  })

  it.each([
    ['vacío', "fecha_baja = '2026-12-02', motivo_baja = ''"],
    ['sin fecha de baja', "motivo_baja = 'Se mudó'"],
  ])('no admite un motivo %s', async (_caso, cambio) => {
    await pool.query(
      `INSERT INTO socios (nombre, apellido, documento, fecha_alta) VALUES ('Leo', 'Ruiz', '99', '2026-12-02')`,
    )
    await expect(pool.query(`UPDATE socios SET ${cambio}`)).rejects.toMatchObject({ code: '23514' })
  })

  it('no admite una ciudad vacía', async () => {
    await expect(
      pool.query(
        `INSERT INTO socios (nombre, apellido, documento, fecha_alta, ciudad) VALUES ('Leo', 'Ruiz', '99', '2026-12-05', '')`,
      ),
    ).rejects.toMatchObject({ code: '23514' })
  })
})

describe('0002_baja_de_socios sobre una base que ya tenía socios', () => {
  let pool: Pool
  let carpeta: string
  beforeAll(async () => {
    pool = await crearBaseDeTest('template0')
    carpeta = await carpetaConPrimeras(1)
  })
  afterAll(async () => {
    await pool.end()
    await rm(carpeta, { recursive: true })
  })

  it('R2.5: los socios previos quedan activos, se listan y su documento sigue sin poder repetirse', async () => {
    await aplicarMigraciones(pool, carpeta)
    await pool.query(
      `INSERT INTO socios (nombre, apellido, documento, email, telefono, fecha_alta) VALUES
         ('Ana', 'Pérez', '12345678', 'ana@club.test', NULL, '2026-03-07'),
         ('Luis', 'Gómez', '0012', NULL, '555-1234', '2026-11-30')`,
    )
    const previos = (await pool.query('SELECT * FROM socios ORDER BY numero')).rows

    await aplicarMigraciones(pool)

    const { rows } = await pool.query('SELECT * FROM socios ORDER BY numero')
    expect(rows).toEqual(
      previos.map((socio) => ({ ...socio, fecha_baja: null, motivo_baja: null, ciudad: null })),
    )
    const repositorio = crearRepositorio(pool)
    expect((await repositorio.listar()).map((s) => s.documento).sort()).toEqual(['0012', '12345678'])
    await expect(
      repositorio.insertar({
        nombre: 'Otra',
        apellido: 'Persona',
        documento: '12345678',
        email: null,
        telefono: null,
        ciudad: null,
        fechaAlta: '2026-12-02',
      }),
    ).rejects.toBeInstanceOf(DocumentoDuplicado)
  })
})

describe('0003_motivo_de_baja sobre una base que ya tenía bajas', () => {
  let pool: Pool
  let carpeta: string
  beforeAll(async () => {
    pool = await crearBaseDeTest('template0')
    carpeta = await carpetaConPrimeras(2)
  })
  afterAll(async () => {
    await pool.end()
    await rm(carpeta, { recursive: true })
  })

  it('la baja previa queda igual, con su fecha y sin motivo', async () => {
    await aplicarMigraciones(pool, carpeta)
    await pool.query(
      `INSERT INTO socios (nombre, apellido, documento, email, fecha_alta, fecha_baja) VALUES
         ('Ana', 'Pérez', '12345678', 'ana@club.test', '2026-03-07', '2026-12-02'),
         ('Luis', 'Gómez', '0012', NULL, '2026-11-30', NULL)`,
    )
    const previos = (await pool.query('SELECT * FROM socios ORDER BY numero')).rows

    await aplicarMigraciones(pool)

    const { rows } = await pool.query('SELECT * FROM socios ORDER BY numero')
    expect(rows).toEqual(previos.map((socio) => ({ ...socio, motivo_baja: null, ciudad: null })))
  })
})

describe('0004_ciudad_de_socios sobre una base que ya tenía socios', () => {
  let pool: Pool
  let carpeta: string
  beforeAll(async () => {
    pool = await crearBaseDeTest('template0')
    carpeta = await carpetaConPrimeras(3)
  })
  afterAll(async () => {
    await pool.end()
    await rm(carpeta, { recursive: true })
  })

  it('R2.4: los socios previos quedan sin ciudad y siguen listándose', async () => {
    await aplicarMigraciones(pool, carpeta)
    await pool.query(
      `INSERT INTO socios (nombre, apellido, documento, email, fecha_alta) VALUES
         ('Ana', 'Pérez', '12345678', 'ana@club.test', '2026-03-07')`,
    )
    const previos = (await pool.query('SELECT * FROM socios ORDER BY numero')).rows

    await aplicarMigraciones(pool)

    const { rows } = await pool.query('SELECT * FROM socios ORDER BY numero')
    expect(rows).toEqual(previos.map((socio) => ({ ...socio, ciudad: null })))
    const listados = await crearRepositorio(pool).listar()
    expect(listados.map((s) => s.documento)).toEqual(['12345678'])
  })
})
