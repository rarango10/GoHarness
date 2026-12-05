import { expect, test, type Page } from '@playwright/test'

const NOMBRE_OBLIGATORIO = 'El nombre es obligatorio.'
const DOCUMENTO_DUPLICADO = 'Ya hay un socio con ese documento.'

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const guardar = (page: Page) => page.getByRole('button', { name: 'Guardar' }).click()
const filasDe = (page: Page, apellido: string) => page.getByRole('row').filter({ hasText: apellido })

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

/** El mensaje se ve, está asociado a su campo y queda entre ese campo y el siguiente. */
async function esperarDebajo(page: Page, mensaje: string, nombre: string, siguiente: string): Promise<void> {
  const aviso = page.getByText(mensaje, { exact: true })
  await expect(aviso).toBeVisible()
  await expect(campo(page, nombre)).toHaveAccessibleDescription(mensaje)
  const [cajaAviso, cajaCampo, cajaSiguiente] = await Promise.all([
    aviso.boundingBox(),
    campo(page, nombre).boundingBox(),
    campo(page, siguiente).boundingBox(),
  ])
  expect(cajaAviso!.y).toBeGreaterThanOrEqual(cajaCampo!.y + cajaCampo!.height)
  expect(cajaAviso!.y + cajaAviso!.height).toBeLessThanOrEqual(cajaSiguiente!.y)
}

async function esperarSinEscobar(page: Page): Promise<void> {
  await expect(filasDe(page, 'Duarte')).toHaveCount(1)
  await expect(filasDe(page, 'Escobar')).toHaveCount(0)
}

test('E2 (R2.1, R2.4, R2.5, R2.6, R2.7, R3.4): rechaza nombre vacío con documento repetido y permite corregir', async ({ page, context }) => {
  // Precondición: Diego Duarte, anotado desde la pantalla.
  await abrir(page)
  await campo(page, 'Nombre').fill('Diego')
  await campo(page, 'Apellido').fill('Duarte')
  await campo(page, 'Documento').fill('20000001')
  await guardar(page)
  await expect(filasDe(page, 'Duarte')).toHaveCount(1)

  // Paso 1.
  await campo(page, 'Apellido').fill('Escobar')
  await campo(page, 'Documento').fill('20.000.001')
  await campo(page, 'Email').fill('e@club.test')
  await campo(page, 'Teléfono').fill('555')
  await guardar(page)

  // Paso 2.
  await esperarDebajo(page, NOMBRE_OBLIGATORIO, 'Nombre', 'Apellido')
  await esperarDebajo(page, DOCUMENTO_DUPLICADO, 'Documento', 'Email')
  await expect(campo(page, 'Apellido')).toHaveAccessibleDescription('')
  await expect(campo(page, 'Nombre')).toHaveValue('')
  await expect(campo(page, 'Apellido')).toHaveValue('Escobar')
  await expect(campo(page, 'Documento')).toHaveValue('20.000.001')
  await expect(campo(page, 'Email')).toHaveValue('e@club.test')
  await expect(campo(page, 'Teléfono')).toHaveValue('555')
  await esperarSinEscobar(page)

  // Paso 3. Se espera la respuesta de este intento para no leer los avisos del anterior.
  await campo(page, 'Nombre').fill('Elena')
  const respuesta = page.waitForResponse(
    (r) => r.request().method() === 'POST' && new URL(r.url()).pathname === '/api/socios',
  )
  await guardar(page)
  await respuesta
  await esperarDebajo(page, DOCUMENTO_DUPLICADO, 'Documento', 'Email')
  await expect(page.getByText(NOMBRE_OBLIGATORIO)).toBeHidden()
  await expect(campo(page, 'Nombre')).toHaveAccessibleDescription('')
  await expect(campo(page, 'Apellido')).toHaveAccessibleDescription('')

  // Hasta acá no se guardó nada: ni en esta lista ni en otra pestaña.
  await esperarSinEscobar(page)
  const otraPestana = await context.newPage()
  await abrir(otraPestana)
  await esperarSinEscobar(otraPestana)
  await otraPestana.close()

  // Paso 4.
  await campo(page, 'Documento').fill('20000002')
  await guardar(page)
  const escobar = page.getByRole('row').filter({
    has: page.getByRole('cell', { name: 'Escobar, Elena', exact: true }),
  })
  await expect(escobar).toHaveCount(1)
  await expect(escobar.getByRole('cell', { name: '20000002', exact: true })).toBeVisible()
  await expect(filasDe(page, 'Escobar')).toHaveCount(1)
  for (const nombre of ['Nombre', 'Apellido', 'Documento']) {
    await expect(campo(page, nombre)).toHaveAccessibleDescription('')
  }
  await expect(page.getByRole('alert')).toBeHidden()
})
