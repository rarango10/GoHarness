import { expect, test, type Page } from '@playwright/test'

const DOCUMENTO_DUPLICADO = 'Ya hay un socio con ese documento.'
const RIOS = 'Ríos, Rita'
const ROCHA = 'Rocha, Raúl'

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

test('E2 (R4.4, R4.1): un alta rechazada no borra la búsqueda', async ({ page }) => {
  // Precondición: Rita Ríos y Raúl Rocha, anotados desde la pantalla.
  await abrir(page)
  await anotar(page, 'Rita', 'Ríos', '80000001')
  await anotar(page, 'Raúl', 'Rocha', '80000002')

  // Paso 1.
  await buscar(page).fill('rios')
  await expect(filasDe(page, RIOS)).toHaveCount(1)
  await expect(filasDe(page, ROCHA)).toHaveCount(0)

  // Paso 2.
  await campo(page, 'Nombre').fill('Rita')
  await campo(page, 'Apellido').fill('Ríos')
  await campo(page, 'Documento').fill('80.000.001')
  await guardar(page)
  await esperarDocumentoDuplicado(page)
  await expect(buscar(page)).toHaveValue('rios')
  await expect(filasDe(page, RIOS)).toHaveCount(1)
  await expect(filasDe(page, ROCHA)).toHaveCount(0)

  // Paso 3.
  await campo(page, 'Documento').fill('80000003')
  await guardar(page)
  await expect(filasDe(page, RIOS)).toHaveCount(2)
  await expect(buscar(page)).toHaveValue('')
  await expect(filasDe(page, ROCHA)).toHaveCount(1)
})
