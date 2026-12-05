import { expect, test, type Page } from '@playwright/test'

const BAJA_FALLIDA = 'No se pudo dar de baja, probá de nuevo.'
const LISTA_DESACTUALIZADA = 'La lista puede estar desactualizada, recargá la página.'
const LUNA = 'Luna, Lucas'
const MOLINA = 'Molina, Marta'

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

test('E3 (R4.1, R4.2, R4.6, R4.8, R4.10, R5.2, R5.4, R5.6, R5.9): se corta la conexión al dar de baja y, al reintentar, falla solo la recarga de la lista', async ({ page, context }) => {
  // Precondición: Lucas Luna y Marta Molina, anotados desde la pantalla.
  await abrir(page)
  await anotar(page, 'Lucas', 'Luna', '60000001')
  await anotar(page, 'Marta', 'Molina', '60000002')
  const bajaFallida = page.getByText(BAJA_FALLIDA, { exact: true })
  const desactualizada = page.getByText(LISTA_DESACTUALIZADA, { exact: true })

  // La lista de esta pantalla solo cambia con sus propias altas y bajas: los otros casos no la mueven.
  const filasAntes = await page.getByRole('row').allTextContents()

  // Paso 1.
  await context.setOffline(true)

  // Paso 2.
  await darDeBaja(page, LUNA, 'Renunció')
  await esperarArribaDeLaLista(page, BAJA_FALLIDA)
  expect(await page.getByRole('row').allTextContents()).toEqual(filasAntes)

  // Paso 3. La ruta se corta solo en esta pestaña, y solo para pedir la lista.
  await page.route('**/api/socios', (ruta) =>
    ruta.request().method() === 'GET' ? ruta.abort('internetdisconnected') : ruta.continue(),
  )
  await context.setOffline(false)
  await darDeBaja(page, LUNA, 'Renunció')
  await esperarArribaDeLaLista(page, LISTA_DESACTUALIZADA)
  await expect(bajaFallida).toBeHidden()
  expect(await page.getByRole('row').allTextContents()).toEqual(filasAntes)
  await expect(filasDe(page, LUNA)).toHaveCount(1)

  // Paso 4.
  const otraPestana = await context.newPage()
  await abrir(otraPestana)
  await expect(filasDe(otraPestana, MOLINA)).toHaveCount(1)
  await expect(filasDe(otraPestana, LUNA)).toHaveCount(0)

  // Paso 5.
  await page.bringToFront()
  await page.unroute('**/api/socios')
  await darDeBaja(page, LUNA, 'Otro')
  await expect(filasDe(page, LUNA)).toHaveCount(0)
  await expect(filasDe(page, MOLINA)).toHaveCount(1)
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(bajaFallida).toBeHidden()
  await expect(desactualizada).toBeHidden()
})
