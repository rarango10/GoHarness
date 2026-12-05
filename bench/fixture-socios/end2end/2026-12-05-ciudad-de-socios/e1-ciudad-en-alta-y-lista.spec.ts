import { expect, test, type Page } from '@playwright/test'

const URQUIZA = 'Urquiza, Tomasa'
const ENCABEZADOS = ['Número', 'Socio', 'Documento', 'Ciudad', 'Fecha de alta', 'Acciones']
const CAMPOS = ['Nombre', 'Apellido', 'Documento', 'Email', 'Teléfono', 'Ciudad']

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const filasDe = (page: Page, socio: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: socio, exact: true }) })

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

/** Las etiquetas de los campos de texto de la pantalla, en el orden en que aparecen. */
async function etiquetasEnOrden(page: Page): Promise<string[]> {
  const campos = page.getByRole('textbox')
  const cantidad = await campos.count()
  const etiquetas: string[] = []
  for (let i = 0; i < cantidad; i += 1) {
    etiquetas.push(await campos.nth(i).evaluate((el) => (el as HTMLInputElement).labels?.[0]?.textContent?.trim() ?? ''))
  }
  return etiquetas
}

test('E1 (R1.1, R1.2, R1.3, R2.1, R2.2): anota un socio con ciudad y la ve en la lista, también al volver a abrir', async ({ page }) => {
  // Paso 1.
  await abrir(page)
  await expect(campo(page, 'Ciudad')).toBeVisible()
  const etiquetas = await etiquetasEnOrden(page)
  const posTelefono = etiquetas.indexOf('Teléfono')
  expect(posTelefono).toBeGreaterThanOrEqual(0)
  expect(etiquetas[posTelefono + 1]).toBe('Ciudad')

  // Paso 2.
  await campo(page, 'Nombre').fill('Tomasa')
  await campo(page, 'Apellido').fill('Urquiza')
  await campo(page, 'Documento').fill('81000001')
  await campo(page, 'Ciudad').fill('  sAn FeRnAnDo del Valle  ')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(filasDe(page, URQUIZA)).toHaveCount(1)
  for (const nombre of CAMPOS) await expect(campo(page, nombre)).toHaveValue('')

  // Paso 3. textContent exacto: toHaveText colapsaría y recortaría los espacios.
  expect(await page.getByRole('columnheader').allTextContents()).toEqual(ENCABEZADOS)
  const fila = await filasDe(page, URQUIZA).getByRole('cell').allTextContents()
  expect(fila).toEqual([
    expect.stringMatching(/^\d+$/),
    URQUIZA,
    '81000001',
    'sAn FeRnAnDo del Valle',
    expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/),
    'Dar de baja',
  ])

  // Paso 4.
  await abrir(page)
  await expect(filasDe(page, URQUIZA)).toHaveCount(1)
  const filaAlVolver = await filasDe(page, URQUIZA).getByRole('cell').allTextContents()
  expect(filaAlVolver[2]).toBe('81000001')
  expect(filaAlVolver[3]).toBe('sAn FeRnAnDo del Valle')
})
