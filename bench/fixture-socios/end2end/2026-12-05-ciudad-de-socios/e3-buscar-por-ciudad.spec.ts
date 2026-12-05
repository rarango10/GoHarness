import { expect, test, type Page } from '@playwright/test'

const SIN_COINCIDENCIAS = 'Ningún socio coincide con la búsqueda.'
const QUIROGA = 'Quiroga, Valentina'

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const buscar = (page: Page) => page.getByRole('searchbox', { name: 'Buscar', exact: true })
const filasDe = (page: Page, socio: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: socio, exact: true }) })

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

test('E3 (R3.1): buscar la ciudad de un socio no lo encuentra', async ({ page }) => {
  // Paso 1.
  await abrir(page)

  // Paso 2.
  await campo(page, 'Nombre').fill('Valentina')
  await campo(page, 'Apellido').fill('Quiroga')
  await campo(page, 'Documento').fill('81000003')
  await campo(page, 'Ciudad').fill('Quetzaltenango')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(filasDe(page, QUIROGA)).toHaveCount(1)

  // Paso 3.
  const sinCoincidencias = page.getByText(SIN_COINCIDENCIAS, { exact: true })
  await buscar(page).fill('quetzaltenango')
  await expect(sinCoincidencias).toBeVisible()
  await expect(page.getByRole('table', { includeHidden: true })).toBeHidden()

  // Paso 4.
  await buscar(page).fill('quiroga')
  await expect(sinCoincidencias).toBeHidden()
  await expect(filasDe(page, QUIROGA)).toHaveCount(1)
  const columna = (await page.getByRole('columnheader').allTextContents()).indexOf('Ciudad')
  expect(columna).toBeGreaterThanOrEqual(0)
  await expect(filasDe(page, QUIROGA).getByRole('cell').nth(columna)).toHaveText('Quetzaltenango')
})
