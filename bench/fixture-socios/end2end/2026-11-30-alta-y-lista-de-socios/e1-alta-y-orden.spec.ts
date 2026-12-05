import { expect, test, type Page } from '@playwright/test'

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const CAMPOS = ['Nombre', 'Apellido', 'Documento', 'Email', 'Teléfono']

/** Solo las filas de este caso: la base se comparte con los otros, que corren en paralelo. */
const misFilas = (page: Page) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: /^1000000[123]$/ }) })

/** El día de hoy en la máquina donde corre la app, que es la misma que corre este test. */
const hoy = () =>
  new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

/** Anota y comprueba lo que se ve después de cada alta. Devuelve los días en que pudo guardarse. */
async function anotar(page: Page, datos: Record<string, string>, documento: string): Promise<string[]> {
  for (const [nombre, valor] of Object.entries(datos)) await campo(page, nombre).fill(valor)
  const antes = hoy()
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(misFilas(page).filter({ hasText: documento })).toBeVisible()
  const despues = hoy()
  for (const nombre of CAMPOS) await expect(campo(page, nombre)).toHaveValue('')
  await expect(campo(page, 'Nombre')).toBeFocused()
  // Dos días solo si el alta cruza la medianoche.
  return [antes, despues]
}

test('E1 (R1.1, R1.2, R1.3, R1.4, R1.5, R1.6, R1.7, R1.8, R1.9, R3.1, R4.1, R4.2, R4.3, R4.4, R4.5, R4.6, R4.7, R4.10): da de alta tres socios y los muestra ordenados, también al volver a abrir', async ({ page }) => {
  let cargas = 0
  page.on('load', () => { cargas += 1 })

  // Paso 1.
  await abrir(page)
  await page.waitForLoadState('load')
  const cargasAlAbrir = cargas

  // Pasos 2 y 3.
  const diasCarla = await anotar(
    page,
    { Nombre: 'Carla', Apellido: 'Benítez', Documento: '10.000.001', Email: 'sin formato', Teléfono: 'abc' },
    '10000001',
  )

  // Paso 4.
  const diasBruno = await anotar(
    page,
    { Nombre: '  Bruno  ', Apellido: '  Álvarez  ', Documento: '10 000 002' },
    '10000002',
  )

  // Paso 5.
  const diasAna = await anotar(page, { Nombre: 'Ana', Apellido: 'alvarez', Documento: '10-000-003' }, '10000003')

  // Paso 6. textContent exacto: toHaveText colapsaría los espacios de más.
  await expect(misFilas(page)).toHaveCount(3)
  const leerFilas = async () =>
    Promise.all([0, 1, 2].map((i) => misFilas(page).nth(i).getByRole('cell').allTextContents()))
  const filas = await leerFilas()
  const numero = expect.stringMatching(/^\d+$/)
  const fecha = expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/)
  expect(filas).toEqual([
    // La cuarta celda es la ciudad (2026-12-05-ciudad-de-socios R2.1, que reemplaza a R4.2): vacía,
    // porque este caso no la escribe.
    [numero, 'alvarez, Ana', '10000003', '', fecha, 'Dar de baja'],
    [numero, 'Álvarez, Bruno', '10000002', '', fecha, 'Dar de baja'],
    [numero, 'Benítez, Carla', '10000001', '', fecha, 'Dar de baja'],
  ])
  const [ana, bruno, carla] = filas
  expect(diasAna).toContain(ana[4])
  expect(diasBruno).toContain(bruno[4])
  expect(diasCarla).toContain(carla[4])
  expect(Number(bruno[0])).toBeGreaterThan(Number(carla[0]))
  expect(Number(ana[0])).toBeGreaterThan(Number(bruno[0]))
  await expect(page.getByRole('table')).not.toContainText('sin formato')
  await expect(page.getByRole('table')).not.toContainText('abc')
  // Todo lo anterior pasó sin recargar la página.
  expect(cargas).toBe(cargasAlAbrir)

  // Paso 7.
  await page.goto('/')
  await expect(misFilas(page)).toHaveCount(3)
  expect(await leerFilas()).toEqual(filas)
  await expect(page.getByRole('table')).not.toContainText('sin formato')
  await expect(page.getByRole('table')).not.toContainText('abc')
})
