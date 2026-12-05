import { createServer, type Server } from 'node:http'
import { join } from 'node:path'
import { build } from 'esbuild'
import pg from 'pg'
import { aplicarMigraciones } from '../datos/migrar.ts'
import { crearRepositorio } from '../datos/repositorio.ts'
import { crearManejador } from './app.ts'

export interface Configuracion {
  databaseUrl: string
  port: number
}

/**
 * Lleva las variables de entorno a la configuración del arranque. Lanza un Error con un mensaje
 * que nombre la variable si falta o no sirve: es mejor que el proceso no arranque a que arranque
 * contra una base o un puerto que nadie eligió.
 */
export function leerConfiguracion(env: NodeJS.ProcessEnv): Configuracion {
  const databaseUrl = env.DATABASE_URL?.trim()
  if (!databaseUrl) throw new Error('Falta DATABASE_URL: copiá .env.example a .env o definila al arrancar.')
  const textoPuerto = env.PORT?.trim() || '3000'
  const port = Number(textoPuerto)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT tiene que ser un entero entre 1 y 65535, y vale «${textoPuerto}».`)
  }
  return { databaseUrl, port }
}

/** Empaqueta el cliente en memoria: src/cliente/app.ts arranca solo al cargarse. */
export async function empaquetarCliente(): Promise<string> {
  const resultado = await build({
    entryPoints: [join(import.meta.dirname, '..', 'cliente', 'app.ts')],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
  })
  return resultado.outputFiles[0].text
}

/** Migra, empaqueta y escucha. Devuelve el servidor ya escuchando. */
export async function arrancar(config: Configuracion): Promise<{ servidor: Server; pool: pg.Pool }> {
  const pool = new pg.Pool({ connectionString: config.databaseUrl })
  await aplicarMigraciones(pool)
  const clienteJs = await empaquetarCliente()
  const servidor = createServer(
    crearManejador({ repositorio: crearRepositorio(pool), reloj: () => new Date(), clienteJs }),
  )
  await new Promise<void>((listo) => servidor.listen(config.port, listo))
  return { servidor, pool }
}

if (import.meta.main) {
  const config = leerConfiguracion(process.env)
  const { servidor, pool } = await arrancar(config)
  console.log(`Registro de socios en http://localhost:${config.port}`)
  process.on('SIGTERM', () => {
    servidor.close(() => void pool.end())
    servidor.closeAllConnections() // las keep-alive ociosas no dejarían cerrar
  })
}
