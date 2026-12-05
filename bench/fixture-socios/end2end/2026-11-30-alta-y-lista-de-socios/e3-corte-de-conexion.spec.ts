import { expect, test, type Page } from '@playwright/test'

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const guardar = (page: Page) => page.getByRole('button', { name: 'Guardar' }).click()
const filasDe = (page: Page, socio: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: socio, exact: true }) })

const GINA = {
  Nombre: 'Gina',
  Apellido: 'Gallo',
  Documento: '30000002',
  Email: 'gina@club.test',
  Teléfono: '555-0002',
}

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

test('E3 (R6.1, R6.2, R6.3): se corta la conexión al guardar y reintentar funciona sin reescribir', async ({ page, context }) => {
  // Precondición: Fabio Ferrari, anotado desde la pantalla, para que la lista no esté vacía.
  await abrir(page)
  await campo(page, 'Nombre').fill('Fabio')
  await campo(page, 'Apellido').fill('Ferrari')
  await campo(page, 'Documento').fill('30000001')
  await guardar(page)
  await expect(filasDe(page, 'Ferrari, Fabio')).toHaveCount(1)

  // Paso 1.
  for (const [nombre, valor] of Object.entries(GINA)) await campo(page, nombre).fill(valor)

  // La lista de esta pantalla solo cambia con sus propias altas: los otros casos no la mueven.
  const filasAntes = await page.getByRole('row').allTextContents()

  // Paso 2.
  await context.setOffline(true)

  // Paso 3.
  await guardar(page)

  // Paso 4.
  const falla = page.getByText('No se pudo guardar, probá de nuevo.', { exact: true })
  await expect(falla).toBeVisible()
  const [cajaFalla, cajaNombre] = await Promise.all([falla.boundingBox(), campo(page, 'Nombre').boundingBox()])
  expect(cajaFalla!.y + cajaFalla!.height).toBeLessThanOrEqual(cajaNombre!.y)
  for (const [nombre, valor] of Object.entries(GINA)) await expect(campo(page, nombre)).toHaveValue(valor)
  expect(await page.getByRole('row').allTextContents()).toEqual(filasAntes)

  // Paso 5.
  await context.setOffline(false)
  await guardar(page)
  await expect(filasDe(page, 'Gallo, Gina')).toHaveCount(1)
  await expect(falla).toBeHidden()
})
