import type { ErroresAlta, SocioListado } from '../dominio/alta.ts'
import { MOTIVO_OBLIGATORIO } from '../dominio/baja.ts'
import { formatearFecha } from '../dominio/fecha.ts'

/**
 * Pinta una fila por socio, en el orden recibido (la API ya los manda ordenados).
 * Cinco celdas de datos —el email y el teléfono no se muestran aunque vinieran; la ciudad va tal
 * cual, o vacía si no tiene— y una con el botón de baja, que llama a `alPedirBaja` con el socio de
 * su fila.
 * Sin filas, en lugar de la tabla va un mensaje, y `hayActivos` decide cuál: sin socios activos, el
 * de lista vacía (R2.3 de la baja, R3.2); con socios que la búsqueda dejó afuera, el de sin
 * coincidencias (R3.1). Por defecto, `hayActivos` es si llegó algún socio: así, quien pinta la lista
 * sin filtrar no tiene que pasarlo.
 */
export function pintarLista(
  socios: readonly SocioListado[],
  alPedirBaja: (socio: SocioListado) => void,
  hayActivos: boolean = socios.length > 0,
): void {
  const vacia = socios.length === 0
  document.querySelector<HTMLElement>('#lista-vacia')!.hidden = !(vacia && !hayActivos)
  const sinCoincidencias = document.querySelector<HTMLElement>('#sin-coincidencias')!
  sinCoincidencias.textContent = SIN_COINCIDENCIAS
  sinCoincidencias.hidden = !(vacia && hayActivos)
  document.querySelector<HTMLElement>('#socios')!.hidden = vacia
  const cuerpo = document.querySelector<HTMLTableSectionElement>('#socios tbody')!
  cuerpo.replaceChildren(
    ...socios.map((socio) => {
      const fila = document.createElement('tr')
      for (const texto of [
        String(socio.numero),
        `${socio.apellido}, ${socio.nombre}`,
        socio.documento,
        socio.ciudad ?? '',
        formatearFecha(socio.fechaAlta),
      ]) {
        const celda = document.createElement('td')
        celda.textContent = texto
        fila.append(celda)
      }
      const boton = document.createElement('button')
      boton.type = 'button'
      boton.textContent = 'Dar de baja'
      boton.addEventListener('click', () => alPedirBaja(socio))
      const acciones = document.createElement('td')
      acciones.append(boton)
      fila.append(acciones)
      return fila
    }),
  )
}

/** Texto acordado de R3.1 de la búsqueda: es del cliente, no lo manda el servidor. */
export const SIN_COINCIDENCIAS = 'Ningún socio coincide con la búsqueda.'

/** Lo escrito en el campo Buscar, tal cual: partirlo y normalizarlo es de `filtrarSocios`. */
export function leerBusqueda(): string {
  return document.querySelector<HTMLInputElement>('#buscar')!.value
}

/**
 * Tras un alta guardada: borra la búsqueda, para que el socio nuevo no quede escondido detrás de un
 * filtro que no lo incluye (R4.1). No mueve el foco: eso lo decide `vaciarFormulario`.
 */
export function vaciarBusqueda(): void {
  document.querySelector<HTMLInputElement>('#buscar')!.value = ''
}

/**
 * Tras un alta: todos los campos vacíos (R1.3) y el foco en Nombre, el primero (R1.4), para
 * anotar al siguiente sin tocar el mouse. `reset()` vuelve a los valores de index.html, que no trae
 * ninguno, así que vacía también un campo que se agregue mañana.
 */
export function vaciarFormulario(): void {
  document.querySelector<HTMLFormElement>('#alta')!.reset()
  document.querySelector<HTMLInputElement>('#nombre')!.focus()
}

/**
 * Tras una baja: el foco va al título de la lista, porque el botón apretado desaparece con su fila.
 */
export function enfocarTituloSocios(): void {
  document.querySelector<HTMLElement>('#titulo-socios')!.focus()
}

/**
 * Pinta cada mensaje de un 422 en el elemento de error de su campo, debajo del campo, todos a la
 * vez. Los textos vienen del servidor (MENSAJES): el cliente no los decide.
 */
export function pintarErrores(errores: ErroresAlta): void {
  for (const [campo, mensaje] of Object.entries(errores)) {
    document.querySelector(`#error-${campo}`)!.textContent = mensaje
  }
}

/**
 * Antes de cada intento: borra los errores por campo y oculta la falla general del intento
 * anterior, así lo que se ve después es solo del intento nuevo (R2.7).
 */
export function limpiarAvisos(): void {
  for (const error of document.querySelectorAll('#alta .error')) error.textContent = ''
  const falla = document.querySelector<HTMLElement>('#falla-general')!
  falla.hidden = true
  falla.textContent = ''
}

/** Texto acordado de R6.1: es del cliente, no lo manda el servidor. */
export const FALLA_AL_GUARDAR = 'No se pudo guardar, probá de nuevo.'

/** Muestra la falla general arriba del formulario, sin tocar el formulario ni la lista (R6). */
export function mostrarFalla(): void {
  const falla = document.querySelector<HTMLElement>('#falla-general')!
  falla.textContent = FALLA_AL_GUARDAR
  falla.hidden = false
}

/** Texto acordado de R4.1 de la baja: es del cliente, no lo manda el servidor. */
export const FALLA_AL_DAR_DE_BAJA = 'No se pudo dar de baja, probá de nuevo.'

/** Muestra el aviso de baja fallida arriba de la lista, sin tocar la lista. */
export function mostrarFallaBaja(): void {
  const falla = document.querySelector<HTMLElement>('#falla-baja')!
  falla.textContent = FALLA_AL_DAR_DE_BAJA
  falla.hidden = false
}

/** Oculta el aviso de una baja fallida anterior, al aceptar otra baja o al guardar. */
export function ocultarFallaBaja(): void {
  const falla = document.querySelector<HTMLElement>('#falla-baja')!
  falla.hidden = true
  falla.textContent = ''
}

/** Muestra el aviso de motivo vacío arriba de la lista, sin tocar la lista. */
export function mostrarFaltaMotivo(): void {
  const falta = document.querySelector<HTMLElement>('#falta-motivo')!
  falta.textContent = MOTIVO_OBLIGATORIO
  falta.hidden = false
}

/** Oculta el aviso de motivo vacío anterior, al aceptar una baja con motivo o al guardar. */
export function ocultarFaltaMotivo(): void {
  const falta = document.querySelector<HTMLElement>('#falta-motivo')!
  falta.hidden = true
  falta.textContent = ''
}

/** Texto acordado de R5.1. */
export const LISTA_DESACTUALIZADA = 'La lista puede estar desactualizada, recargá la página.'

/** Muestra el aviso de lista desactualizada arriba de la lista, sin tocar la lista. */
export function mostrarListaDesactualizada(): void {
  const aviso = document.querySelector<HTMLElement>('#lista-desactualizada')!
  aviso.textContent = LISTA_DESACTUALIZADA
  aviso.hidden = false
}

/** Oculta el aviso de lista desactualizada, cuando una recarga salió bien. */
export function ocultarListaDesactualizada(): void {
  const aviso = document.querySelector<HTMLElement>('#lista-desactualizada')!
  aviso.hidden = true
  aviso.textContent = ''
}
