import { expect, test, type Page } from '@playwright/test'

const YRIGOYEN = 'Yrigoyen, Ulises'
const CAMPOS = ['Nombre', 'Apellido', 'Documento', 'Email', 'Teléfono', 'Ciudad']
const CON_ERROR_PROPIO = ['Nombre', 'Apellido', 'Documento']

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const filasDe = (page: Page, socio: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: socio, exact: true }) })

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

/** La celda de ciudad de la fila del socio, tal cual: se ubica por su encabezado. */
async function ciudadDe(page: Page, socio: string): Promise<string> {
  const columna = (await page.getByRole('columnheader').allTextContents()).indexOf('Ciudad')
  expect(columna).toBeGreaterThanOrEqual(0)
  return (await filasDe(page, socio).getByRole('cell').allTextContents())[columna]
}

test('E2 (R1.4, R1.5, R2.3): un socio anotado sin ciudad queda con la celda vacía', async ({ page }) => {
  // Paso 1.
  await abrir(page)

  // Paso 2.
  await campo(page, 'Nombre').fill('Ulises')
  await campo(page, 'Apellido').fill('Yrigoyen')
  await campo(page, 'Documento').fill('81000002')
  await campo(page, 'Ciudad').fill('     ')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(filasDe(page, YRIGOYEN)).toHaveCount(1)
  // Ni la falla general ni ningún otro aviso, ni un error debajo de un campo.
  await expect(page.getByRole('alert')).toHaveCount(0)
  for (const nombre of CON_ERROR_PROPIO) await expect(campo(page, nombre)).toHaveAccessibleDescription('')
  for (const nombre of CAMPOS) await expect(campo(page, nombre)).toHaveValue('')

  // Paso 3. textContent exacto: vacía, sin espacios.
  expect(await ciudadDe(page, YRIGOYEN)).toBe('')

  // Paso 4.
  await abrir(page)
  await expect(filasDe(page, YRIGOYEN)).toHaveCount(1)
  expect(await ciudadDe(page, YRIGOYEN)).toBe('')
})
