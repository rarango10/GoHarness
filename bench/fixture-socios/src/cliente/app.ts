import type { Campo, EntradaAlta, ErroresAlta, SocioListado } from '../dominio/alta.ts'
import { textoConfirmacion, validarMotivo } from '../dominio/baja.ts'
import { filtrarSocios } from '../dominio/busqueda.ts'
import {
  enfocarTituloSocios,
  leerBusqueda,
  limpiarAvisos,
  mostrarFalla,
  mostrarFallaBaja,
  mostrarFaltaMotivo,
  mostrarListaDesactualizada,
  ocultarFallaBaja,
  ocultarFaltaMotivo,
  ocultarListaDesactualizada,
  pintarErrores,
  pintarLista,
  vaciarBusqueda,
  vaciarFormulario,
} from './vista.ts'

let ultimoPedido = 0

/** La última lista que llegó de la API, completa y en su orden. null hasta que llega la primera. */
let ultimaLista: SocioListado[] | null = null

/**
 * La única forma de pintar la lista: la última recibida, pasada por el texto del campo Buscar.
 * Antes de la primera lista no hace nada: no se sabe qué hay, y cualquier mensaje lo afirmaría.
 */
function repintar(): void {
  if (ultimaLista === null) return
  // El tercer argumento separa «el club no tiene socios» de «la búsqueda no encontró a nadie» (R3).
  pintarLista(filtrarSocios(ultimaLista, leerBusqueda()), pedirBaja, ultimaLista.length > 0)
}

/**
 * Pide la lista de socios y la pinta, salvo que después de este `pedido` se haya hecho otro: una
 * respuesta vieja que llega tarde taparía a un socio recién guardado. Al pintarla, la lista está al
 * día y se quita el aviso de lista desactualizada. Lanza si la respuesta no es un 200.
 */
async function cargarLista(pedido: number): Promise<void> {
  const respuesta = await fetch('/api/socios')
  if (!respuesta.ok) throw new Error(`GET /api/socios respondió ${respuesta.status}`)
  const socios = (await respuesta.json()) as SocioListado[]
  if (pedido !== ultimoPedido) return
  ultimaLista = socios
  repintar()
  ocultarListaDesactualizada()
}

/**
 * Recarga la lista tras un alta o una baja. Si falla, lo pedido sí se hizo (`hecho` lo dice en la
 * consola): no es una falla al guardar ni una baja fallida. Se avisa que la lista puede estar
 * desactualizada y la tabla no se toca. Si ya se pidió otra recarga, la que dirá cómo está la lista
 * es esa: la falla de esta va solo a la consola.
 */
async function recargarLista(hecho: string): Promise<void> {
  const pedido = ++ultimoPedido
  try {
    await cargarLista(pedido)
  } catch (error) {
    console.error(`${hecho}, pero no se pudo recargar la lista:`, error)
    if (pedido === ultimoPedido) mostrarListaDesactualizada()
  }
}

const CAMPOS: readonly Campo[] = ['nombre', 'apellido', 'documento', 'email', 'telefono', 'ciudad']

/** Lo escrito en el formulario, tal cual: recortar y validar es cosa del servidor. */
function leerFormulario(): EntradaAlta {
  const valor = (campo: Campo) => document.querySelector<HTMLInputElement>(`#${campo}`)!.value
  return Object.fromEntries(CAMPOS.map((campo) => [campo, valor(campo)])) as EntradaAlta
}

/**
 * Guardar: primero se limpian los avisos del intento anterior, también el de una baja fallida y
 * el de motivo vacío; después, POST del alta.
 * Si se creó, se vacía el formulario con el foco en Nombre y la lista se vuelve a pedir y se
 * repinta sin recargar; si esa recarga falla, se avisa que la lista puede estar desactualizada.
 * Si es inválido (422), cada error va debajo de su campo y no se toca ni el formulario ni la lista.
 * Con cualquier otra respuesta, o si fetch se rechaza, se muestra la falla general, y tampoco se
 * toca ni el formulario ni la lista (R6).
 */
async function guardar(evento: Event): Promise<void> {
  evento.preventDefault()
  limpiarAvisos()
  ocultarFallaBaja()
  ocultarFaltaMotivo()
  let respuesta: Response
  try {
    respuesta = await fetch('/api/socios', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(leerFormulario()),
    })
  } catch (error) {
    console.error('No se pudo guardar el socio:', error)
    mostrarFalla()
    return
  }
  if (respuesta.status === 201) {
    vaciarFormulario()
    vaciarBusqueda()
    // Antes de recargar: la última lista, ya sin filtro. Si la recarga falla, es la que queda (R4.3).
    repintar()
    await recargarLista('El socio se guardó')
  } else if (respuesta.status === 422) {
    const { errores } = (await respuesta.json()) as { errores: ErroresAlta }
    pintarErrores(errores)
  } else {
    mostrarFalla()
  }
}

/**
 * Dar de baja: pide el motivo en un cuadro del navegador. Si se cancela no se pide nada; si se
 * acepta, se quita el aviso de una baja fallida anterior. Con el motivo vacío se avisa y no se pide
 * nada; con motivo, se quita ese aviso. Con un 204, que también llega si el socio ya estaba de baja,
 * el foco va al título y la lista se vuelve a pedir sin recargar la página; si esa recarga falla, se
 * avisa que la lista puede estar desactualizada. Con cualquier otra respuesta, o si fetch se rechaza,
 * se muestra el aviso de baja fallida y la lista no se toca.
 * Nunca toca el formulario ni sus errores.
 */
async function pedirBaja(socio: SocioListado): Promise<void> {
  const escrito = prompt(textoConfirmacion(socio), '')
  if (escrito === null) return
  ocultarFallaBaja()
  const validacion = validarMotivo(escrito)
  if (!validacion.ok) {
    mostrarFaltaMotivo()
    return
  }
  ocultarFaltaMotivo()
  try {
    const respuesta = await fetch(`/api/socios/${socio.numero}/baja`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ motivo: validacion.motivo }),
    })
    if (respuesta.status !== 204) throw new Error(`la baja respondió ${respuesta.status}`)
  } catch (error) {
    console.error('No se pudo dar de baja al socio:', error)
    mostrarFallaBaja()
    return
  }
  enfocarTituloSocios()
  await recargarLista('El socio se dio de baja')
}

/**
 * Arranque de la pantalla: carga la lista al abrir. Si falla, la tabla queda vacía y **sin** el
 * mensaje de lista vacía, que afirmaría algo que no se sabe; el error va a la consola (design.md).
 */
export async function iniciar(): Promise<void> {
  document.querySelector('#alta')!.addEventListener('submit', guardar)
  // Con cada tecla, sin botón ni pedido al servidor: se filtra la lista que ya llegó (R1.3).
  document.querySelector('#buscar')!.addEventListener('input', repintar)
  try {
    await cargarLista(++ultimoPedido)
  } catch (error) {
    console.error('No se pudo cargar la lista de socios:', error)
  }
}

/**
 * index.html carga /app.js al final del body, con el DOM ya armado: el módulo arranca al
 * cargarse. Se exporta la promesa para que los tests puedan esperar a que termine.
 */
export const arranque: Promise<void> = iniciar()
