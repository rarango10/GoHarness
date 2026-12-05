import { expect, test, type Page } from '@playwright/test'

const LISTA_DESACTUALIZADA = 'La lista puede estar desactualizada, recargá la página.'
const SORIA = 'Soria, Sara'
const TOLEDO = 'Toledo, Tomás'
const UGARTE = 'Ugarte, Úrsula'

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const buscar = (page: Page) => page.getByRole('searchbox', { name: 'Buscar', exact: true })
const guardar = (page: Page) => page.getByRole('button', { name: 'Guardar' }).click()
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

test('E3 (R4.3, R4.1): un alta guardada cuya lista no se puede recargar muestra la lista anterior sin filtrar', async ({ page, context }) => {
  // Precondición: Sara Soria y Tomás Toledo, anotados desde la pantalla.
  await abrir(page)
  await anotar(page, 'Sara', 'Soria', '90000001')
  await anotar(page, 'Tomás', 'Toledo', '90000002')

  // Paso 1.
  await buscar(page).fill('soria')
  await expect(filasDe(page, SORIA)).toHaveCount(1)
  await expect(filasDe(page, TOLEDO)).toHaveCount(0)

  // Paso 2. La ruta se corta solo en esta pestaña, y solo para pedir la lista: guardar pasa.
  await page.route('**/api/socios', (ruta) =>
    ruta.request().method() === 'GET' ? ruta.abort('internetdisconnected') : ruta.continue(),
  )

  // Paso 3. Sin el helper `anotar`: Ugarte no tiene que aparecer en esta lista.
  await campo(page, 'Nombre').fill('Úrsula')
  await campo(page, 'Apellido').fill('Ugarte')
  await campo(page, 'Documento').fill('90000003')
  await guardar(page)
  await expect(page.getByText(LISTA_DESACTUALIZADA, { exact: true })).toBeVisible()
  await expect(buscar(page)).toHaveValue('')
  await expect(filasDe(page, SORIA)).toHaveCount(1)
  await expect(filasDe(page, TOLEDO)).toHaveCount(1)
  await expect(filasDe(page, UGARTE)).toHaveCount(0)

  // Paso 4.
  const otraPestana = await context.newPage()
  await abrir(otraPestana)
  await expect(filasDe(otraPestana, UGARTE)).toHaveCount(1)
})
