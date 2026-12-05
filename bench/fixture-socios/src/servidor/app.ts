import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import { darDeAlta } from '../aplicacion/alta-socio.ts'
import { darDeBaja } from '../aplicacion/baja-socio.ts'
import type { Repositorio } from '../datos/repositorio.ts'
import type { Campo, EntradaAlta, SocioListado } from '../dominio/alta.ts'
import { MOTIVO_OBLIGATORIO } from '../dominio/baja.ts'
import { sociosACsv } from '../dominio/csv.ts'
import { fechaLocal } from '../dominio/fecha.ts'
import { ordenarSocios } from '../dominio/orden.ts'

function responderJson(res: ServerResponse, estado: number, cuerpo: unknown): void {
  res.writeHead(estado, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(cuerpo))
}

/**
 * Solo los campos de SocioListado. TypeScript es estructural: un repositorio que trajera email o
 * teléfono seguiría tipando, y JSON.stringify los mandaría. La frontera HTTP decide qué sale.
 */
function aListado({ numero, nombre, apellido, documento, ciudad, fechaAlta }: SocioListado): SocioListado {
  return { numero, nombre, apellido, documento, ciudad, fechaAlta }
}

async function listarSocios(repositorio: Repositorio, res: ServerResponse): Promise<void> {
  const socios = await repositorio.listar()
  responderJson(res, 200, ordenarSocios(socios).map(aListado))
}

async function descargarSocios(
  res: ServerResponse,
  { repositorio, reloj }: { repositorio: Repositorio; reloj: () => Date },
): Promise<void> {
  const socios = ordenarSocios(await repositorio.listar()).map(aListado)
  res
    .writeHead(200, {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="socios-${fechaLocal(reloj())}.csv"`,
    })
    .end(sociosACsv(socios))
}

/**
 * El texto de un campo del cuerpo ya parseado. Un campo ausente o que no sea texto se trata como
 * vacío (design.md, «API HTTP»): quien decide si eso es un error es el dominio, no el servidor.
 */
function textoDelCuerpo(cuerpo: unknown, campo: string): string {
  const objeto = typeof cuerpo === 'object' && cuerpo !== null && !Array.isArray(cuerpo) ? cuerpo : {}
  const valor = Object.hasOwn(objeto, campo) ? (objeto as Record<string, unknown>)[campo] : undefined
  return typeof valor === 'string' ? valor : ''
}

function entradaDesdeCuerpo(cuerpo: unknown): EntradaAlta {
  const texto = (campo: Campo): string => textoDelCuerpo(cuerpo, campo)
  return {
    nombre: texto('nombre'),
    apellido: texto('apellido'),
    documento: texto('documento'),
    email: texto('email'),
    telefono: texto('telefono'),
    ciudad: texto('ciudad'),
  }
}

async function leerCuerpo(req: IncomingMessage): Promise<string> {
  let texto = ''
  req.setEncoding('utf8')
  for await (const trozo of req) texto += trozo
  return texto
}

async function crearSocio(
  req: IncomingMessage,
  res: ServerResponse,
  deps: { repositorio: Repositorio; reloj: () => Date },
): Promise<void> {
  let cuerpo: unknown
  try {
    cuerpo = JSON.parse(await leerCuerpo(req))
  } catch {
    res.writeHead(400).end()
    return
  }
  const resultado = await darDeAlta(entradaDesdeCuerpo(cuerpo), deps)
  if (resultado.tipo === 'creado') responderJson(res, 201, { socio: aListado(resultado.socio) })
  else responderJson(res, 422, { errores: resultado.errores })
}

async function darDeBajaSocio(
  numero: number,
  req: IncomingMessage,
  res: ServerResponse,
  deps: { repositorio: Repositorio; reloj: () => Date },
): Promise<void> {
  let cuerpo: unknown
  try {
    cuerpo = JSON.parse(await leerCuerpo(req))
  } catch {
    res.writeHead(400).end()
    return
  }
  const resultado = await darDeBaja(numero, textoDelCuerpo(cuerpo, 'motivo'), deps)
  if (resultado === 'sin-motivo') {
    responderJson(res, 422, { errores: { motivo: MOTIVO_OBLIGATORIO } })
    return
  }
  res.writeHead(resultado === 'hecha' ? 204 : 404).end()
}

export function crearManejador(deps: {
  repositorio: Repositorio
  reloj: () => Date
  clienteJs: string // el bundle ya generado
}): (req: IncomingMessage, res: ServerResponse) => void {
  // Se lee una vez, al armar el manejador: la página no cambia mientras el proceso vive.
  const paginaHtml = readFileSync(join(import.meta.dirname, '..', 'cliente', 'index.html'), 'utf8')
  const falla = (res: ServerResponse) => () => responderJson(res, 500, { error: 'falla' })
  return (req, res) => {
    const ruta = new URL(req.url ?? '/', 'http://localhost').pathname
    if (req.method === 'GET' && ruta === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(paginaHtml)
      return
    }
    if (req.method === 'GET' && ruta === '/app.js') {
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }).end(deps.clienteJs)
      return
    }
    if (req.method === 'GET' && ruta === '/api/socios') {
      listarSocios(deps.repositorio, res).catch(falla(res))
      return
    }
    if (req.method === 'GET' && ruta === '/api/socios.csv') {
      descargarSocios(res, deps).catch(falla(res))
      return
    }
    if (req.method === 'POST' && ruta === '/api/socios') {
      crearSocio(req, res, deps).catch(falla(res))
      return
    }
    const baja = /^\/api\/socios\/(\d+)\/baja$/.exec(ruta)
    if (req.method === 'POST' && baja !== null) {
      darDeBajaSocio(Number(baja[1]), req, res, deps).catch(falla(res))
      return
    }
    res.writeHead(404).end()
  }
}
