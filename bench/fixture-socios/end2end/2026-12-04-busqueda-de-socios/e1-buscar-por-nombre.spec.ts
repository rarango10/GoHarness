import { expect, test, type Page } from '@playwright/test'

const SIN_COINCIDENCIAS = 'Ningún socio coincide con la búsqueda.'
const ZABALETA = 'Zabaleta, Ofelia'
const ZABALZA = 'Zabalza, Óscar'
const PENALOZA_CON_ENIE = 'Peñaloza, Pía'
const PENALOZA = 'Penaloza, Néstor'
const ZUBIRIA = 'Zubiría, Ximena'
const DEL_CASO = [ZABALETA, ZABALZA, PENALOZA_CON_ENIE, PENALOZA]

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const buscar = (page: Page) => page.getByRole('searchbox', { name: 'Buscar', exact: true })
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

/** De los socios del caso, se ven exactamente estos; los demás del caso no están en la lista. */
async function seVenSolo(page: Page, visibles: readonly string[]): Promise<void> {
  for (const socio of DEL_CASO) await expect(filasDe(page, socio)).toHaveCount(visibles.includes(socio) ? 1 : 0)
}

/** El orden en que aparecen estos socios en la lista que se ve. */
async function ordenDe(page: Page, socios: readonly string[]): Promise<string[]> {
  const filas = await page.getByRole('row').allTextContents()
  return filas.flatMap((fila) => socios.filter((socio) => fila.includes(socio)))
}

test('E1 (R1.1, R1.2, R1.3, R1.4, R1.5, R2.1, R2.2, R2.3, R2.4, R2.5, R2.6, R2.7, R3.1, R3.4, R4.1, R4.2, R4.5, R4.6): busca por partes del nombre, sin tildes, con la ñ, sin coincidencias, y tras una baja y un alta', async ({ page }) => {
  let cargas = 0
  page.on('load', () => { cargas += 1 })

  // Precondición: los cuatro socios del caso, anotados desde la pantalla.
  await abrir(page)
  await anotar(page, 'Ofelia', 'Zabaleta', '70000001')
  await anotar(page, 'Óscar', 'Zabalza', '70000002')
  await anotar(page, 'Pía', 'Peñaloza', '70000003')
  await anotar(page, 'Néstor', 'Penaloza', '70000004')

  // Paso 1.
  await abrir(page)
  await page.waitForLoadState('load')
  const cargasAlAbrir = cargas
  await expect(buscar(page)).toBeVisible()
  await expect(buscar(page)).toHaveValue('')
  const [cajaTitulo, cajaBuscar, cajaLista] = await Promise.all([
    tituloSocios(page).boundingBox(),
    buscar(page).boundingBox(),
    page.getByRole('table').boundingBox(),
  ])
  expect(cajaBuscar!.y).toBeGreaterThanOrEqual(cajaTitulo!.y + cajaTitulo!.height)
  expect(cajaBuscar!.y + cajaBuscar!.height).toBeLessThanOrEqual(cajaLista!.y)
  await seVenSolo(page, DEL_CASO)
  const ordenCompleto = await ordenDe(page, [ZABALETA, ZABALZA])

  // Paso 2.
  await buscar(page).fill('zabal')
  await seVenSolo(page, [ZABALETA, ZABALZA])
  expect(await ordenDe(page, [ZABALETA, ZABALZA])).toEqual(ordenCompleto)
  expect(cargas).toBe(cargasAlAbrir)

  // Paso 3.
  await buscar(page).fill('ZABALZA')
  await seVenSolo(page, [ZABALZA])

  // Paso 4.
  await buscar(page).fill('  óscar   zabalza ')
  await seVenSolo(page, [ZABALZA])

  // Paso 5.
  await buscar(page).fill('zabalza oscar')
  await seVenSolo(page, [ZABALZA])

  // Paso 6.
  await buscar(page).fill('zabal ofelia zabalza')
  await seVenSolo(page, [])

  // Paso 7.
  await buscar(page).fill('penaloza')
  await seVenSolo(page, [PENALOZA])

  // Paso 8.
  await buscar(page).fill('peñaloza')
  await seVenSolo(page, [PENALOZA_CON_ENIE])

  // Paso 9.
  const sinCoincidencias = page.getByText(SIN_COINCIDENCIAS, { exact: true })
  await buscar(page).fill('xqzw')
  await expect(sinCoincidencias).toBeVisible()
  await expect(page.getByRole('table', { includeHidden: true })).toBeHidden()

  // Paso 10.
  await buscar(page).fill('zabal')
  await expect(sinCoincidencias).toBeHidden()
  await seVenSolo(page, [ZABALETA, ZABALZA])

  // Paso 11.
  await darDeBaja(page, ZABALZA, 'Se mudó')
  await seVenSolo(page, [ZABALETA])
  await expect(buscar(page)).toHaveValue('zabal')

  // Paso 12.
  await anotar(page, 'Ximena', 'Zubiría', '70000005')
  await expect(buscar(page)).toHaveValue('')
  await seVenSolo(page, [ZABALETA, PENALOZA_CON_ENIE, PENALOZA])
  await expect(filasDe(page, ZUBIRIA)).toHaveCount(1)
})
