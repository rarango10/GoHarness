import { expect, test, type Page } from '@playwright/test'

const MOTIVO_OBLIGATORIO = 'Escribí el motivo de la baja.'
const JUAREZ = 'Juárez, Julio'
const KELLER = 'Keller, Karina'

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

/** Aprieta «Dar de baja» en la fila del socio, escribe el motivo y acepta. */
async function darDeBaja(page: Page, socio: string, motivo: string): Promise<void> {
  const esperado = page.waitForEvent('dialog')
  // El click no termina hasta que se cierra el cuadro.
  const click = filasDe(page, socio).getByRole('button', { name: 'Dar de baja' }).click()
  await (await esperado).accept(motivo)
  await click
}

/** El aviso se ve entre el título «Socios» y la lista. */
async function esperarArribaDeLaLista(page: Page, mensaje: string): Promise<void> {
  const aviso = page.getByText(mensaje, { exact: true })
  await expect(aviso).toBeVisible()
  const [cajaTitulo, cajaAviso, cajaLista] = await Promise.all([
    tituloSocios(page).boundingBox(),
    aviso.boundingBox(),
    page.getByRole('table').boundingBox(),
  ])
  expect(cajaAviso!.y).toBeGreaterThanOrEqual(cajaTitulo!.y + cajaTitulo!.height)
  expect(cajaAviso!.y + cajaAviso!.height).toBeLessThanOrEqual(cajaLista!.y)
}

test('E2 (R4.11, R4.12, R4.13, R4.16, R4.17): una baja con el motivo vacío no se hace, y se puede completar con motivo', async ({ page, context }) => {
  // Precondición: Julio Juárez, anotado desde la pantalla.
  await abrir(page)
  await anotar(page, 'Julio', 'Juárez', '50000001')
  const aviso = page.getByText(MOTIVO_OBLIGATORIO, { exact: true })

  // La lista de esta pantalla solo cambia con sus propias altas y bajas: los otros casos no la mueven.
  const filasAntes = await page.getByRole('row').allTextContents()

  // Paso 1.
  await darDeBaja(page, JUAREZ, '')

  // Paso 2.
  await esperarArribaDeLaLista(page, MOTIVO_OBLIGATORIO)
  expect(await page.getByRole('row').allTextContents()).toEqual(filasAntes)
  const otraPestana = await context.newPage()
  await abrir(otraPestana)
  await expect(filasDe(otraPestana, JUAREZ)).toHaveCount(1)

  // Paso 3.
  await page.bringToFront()
  await anotar(page, 'Karina', 'Keller', '50000002')
  await expect(aviso).toBeHidden()

  // Paso 4.
  await darDeBaja(page, JUAREZ, '   ')
  await esperarArribaDeLaLista(page, MOTIVO_OBLIGATORIO)
  await expect(filasDe(page, JUAREZ)).toHaveCount(1)

  // Paso 5.
  await darDeBaja(page, JUAREZ, 'No paga la cuota')
  await expect(filasDe(page, JUAREZ)).toHaveCount(0)
  await expect(aviso).toBeHidden()
  await expect(filasDe(page, KELLER)).toHaveCount(1)
})
