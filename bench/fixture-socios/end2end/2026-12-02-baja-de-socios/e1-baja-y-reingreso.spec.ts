import { expect, test, type Page } from '@playwright/test'

const DOCUMENTO_DUPLICADO = 'Ya hay un socio con ese documento.'
const HERRERA = 'Herrera, Hilda'
const IBARRA = 'Ibarra, Irene'
const REINGRESO = {
  Nombre: 'Hilda',
  Apellido: 'Herrera',
  Documento: '40.000.001',
  Email: 'h@club.test',
  Teléfono: '444',
}

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const guardar = (page: Page) => page.getByRole('button', { name: 'Guardar' }).click()
const tituloSocios = (page: Page) => page.getByRole('heading', { name: 'Socios', exact: true })
const filasDe = (page: Page, socio: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: socio, exact: true }) })

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

async function anotar(page: Page, nombre: string, apellido: string, documento: string): Promise<void> {
  await campo(page, 'Nombre').fill(nombre)
  await campo(page, 'Apellido').fill(apellido)
  await campo(page, 'Documento').fill(documento)
  await guardar(page)
  await expect(filasDe(page, `${apellido}, ${nombre}`)).toHaveCount(1)
}

/**
 * Aprieta «Dar de baja» en la fila del socio, acepta con el motivo o cancela si es null, y comprueba
 * el cuadro: las comprobaciones van después de cerrarlo, porque mientras está abierto bloquea la página.
 */
async function responderBaja(page: Page, socio: string, numero: string, motivo: string | null): Promise<void> {
  const esperado = page.waitForEvent('dialog')
  // El click no termina hasta que se cierra el cuadro.
  const click = filasDe(page, socio).getByRole('button', { name: 'Dar de baja' }).click()
  const cuadro = await esperado
  if (motivo === null) await cuadro.dismiss()
  else await cuadro.accept(motivo)
  await click
  expect(cuadro.type()).toBe('prompt')
  expect(cuadro.defaultValue()).toBe('')
  expect(cuadro.message()).toBe(`¿Dar de baja a ${socio} (socio ${numero})? Escribí el motivo.`)
}

/** El mensaje de documento repetido se ve y queda entre Documento y Email. */
async function esperarDocumentoDuplicado(page: Page): Promise<void> {
  const aviso = page.getByText(DOCUMENTO_DUPLICADO, { exact: true })
  await expect(aviso).toBeVisible()
  const [cajaAviso, cajaDocumento, cajaEmail] = await Promise.all([
    aviso.boundingBox(),
    campo(page, 'Documento').boundingBox(),
    campo(page, 'Email').boundingBox(),
  ])
  expect(cajaAviso!.y).toBeGreaterThanOrEqual(cajaDocumento!.y + cajaDocumento!.height)
  expect(cajaAviso!.y + cajaAviso!.height).toBeLessThanOrEqual(cajaEmail!.y)
}

const celdas = (page: Page, socio: string) => filasDe(page, socio).getByRole('cell').allTextContents()

test('E1 (R1.1, R1.4, R1.8, R1.9, R1.10, R1.11, R1.12, R1.13, R2.1, R2.2, R3.1, R3.2, R3.5): da de baja a un socio y lo anota de nuevo con el mismo documento', async ({ page, context }) => {
  let cargas = 0
  page.on('load', () => { cargas += 1 })

  // Precondición: Hilda Herrera e Irene Ibarra, anotadas desde la pantalla.
  await abrir(page)
  await page.waitForLoadState('load')
  const cargasAlAbrir = cargas
  await anotar(page, 'Hilda', 'Herrera', '40000001')
  await anotar(page, 'Irene', 'Ibarra', '40000002')

  // Paso 1.
  for (const socio of [HERRERA, IBARRA]) {
    await expect(filasDe(page, socio).getByRole('button', { name: 'Dar de baja' })).toBeVisible()
  }
  const [numeroHerrera] = await celdas(page, HERRERA)
  const ibarra = await celdas(page, IBARRA)

  // Paso 2.
  await responderBaja(page, HERRERA, numeroHerrera, null)
  await expect(filasDe(page, HERRERA)).toHaveCount(1)

  // Paso 3.
  for (const [nombre, valor] of Object.entries(REINGRESO)) await campo(page, nombre).fill(valor)
  await guardar(page)
  await esperarDocumentoDuplicado(page)

  // Paso 4.
  await responderBaja(page, HERRERA, numeroHerrera, 'Se mudó')

  // Paso 5.
  await expect(filasDe(page, HERRERA)).toHaveCount(0)
  expect(await celdas(page, IBARRA)).toEqual(ibarra)
  await expect(tituloSocios(page)).toBeFocused()
  for (const [nombre, valor] of Object.entries(REINGRESO)) await expect(campo(page, nombre)).toHaveValue(valor)
  await esperarDocumentoDuplicado(page)
  await expect(page.getByRole('alert')).toHaveCount(0)
  expect(cargas).toBe(cargasAlAbrir)

  // Paso 6.
  const otraPestana = await context.newPage()
  await abrir(otraPestana)
  await expect(filasDe(otraPestana, IBARRA)).toHaveCount(1)
  await expect(filasDe(otraPestana, HERRERA)).toHaveCount(0)

  // Paso 7.
  await page.bringToFront()
  await guardar(page)
  await expect(filasDe(page, HERRERA)).toHaveCount(1)
  await expect(page.getByText(DOCUMENTO_DUPLICADO)).toBeHidden()
  const [numeroNuevo, , documento] = await celdas(page, HERRERA)
  expect(documento).toBe('40000001')
  expect(Number(numeroNuevo)).toBeGreaterThan(Number(numeroHerrera))
  expect(Number(numeroNuevo)).toBeGreaterThan(Number(ibarra[0]))

  // Paso 8.
  await abrir(page)
  await expect(filasDe(page, HERRERA)).toHaveCount(1)
  await expect(filasDe(page, IBARRA)).toHaveCount(1)
  expect((await celdas(page, HERRERA))[0]).toBe(numeroNuevo)
})
