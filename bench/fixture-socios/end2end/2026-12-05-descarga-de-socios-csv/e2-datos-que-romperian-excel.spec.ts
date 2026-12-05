import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const descargarCsv = (page: Page) => page.getByRole('link', { name: 'Descargar CSV', exact: true })
const filasDe = (page: Page, socio: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: socio, exact: true }) })

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

/** Anota al socio desde el formulario y devuelve el número con que aparece en la lista. */
async function anotar(page: Page, nombre: string, apellido: string, documento: string, ciudad?: string): Promise<string> {
  await campo(page, 'Nombre').fill(nombre)
  await campo(page, 'Apellido').fill(apellido)
  await campo(page, 'Documento').fill(documento)
  if (ciudad !== undefined) await campo(page, 'Ciudad').fill(ciudad)
  await page.getByRole('button', { name: 'Guardar' }).click()
  const fila = filasDe(page, `${apellido}, ${nombre}`)
  await expect(fila).toHaveCount(1)
  const numero = (await fila.getByRole('cell').first().textContent()) ?? ''
  expect(numero).toMatch(/^\d+$/)
  return numero
}

/** El día de hoy en la zona horaria local, como 'dd/mm/aaaa'. */
function hoyEnArchivo(): string {
  const ahora = new Date()
  const mes = String(ahora.getMonth() + 1).padStart(2, '0')
  const dia = String(ahora.getDate()).padStart(2, '0')
  return `${dia}/${mes}/${ahora.getFullYear()}`
}

test('E2 (R2.6, R3.4, R3.5, R3.6): ciudad vacía, punto y coma, comillas y fórmula salen escapados para Excel', async ({ page }) => {
  const hoy = hoyEnArchivo()

  // Paso 1.
  await abrir(page)

  // Paso 2.
  const numeroQuiroga = await anotar(page, 'Teo', 'Quiroga', '82000011')
  const numeroBenegas = await anotar(page, 'Lía', 'Benegas', '82000012', 'Paraná; Entre Ríos')
  const numeroOcampo = await anotar(page, 'Marta "Tita"', 'Ocampo', '82000013', 'Salta')
  const numeroPacheco = await anotar(page, 'Ugo', 'Pacheco', '82000014', '=HIPERVINCULO("x")')

  // Paso 3.
  const esperada = page.waitForEvent('download')
  await descargarCsv(page).click()
  const descarga = await esperada
  expect(await descarga.failure()).toBeNull()

  // Los bytes, decodificados como UTF-8 sin el BOM.
  const bytes = await readFile(await descarga.path())
  const texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  const filas = texto.split('\r\n')
  const filaDe = (documento: string) => {
    const encontradas = filas.filter((fila) => fila.includes(`;${documento};`))
    expect(encontradas).toHaveLength(1)
    return encontradas[0]
  }

  // Quiroga: ciudad vacía, `;;` entre el documento y la fecha, nunca `null`.
  const quiroga = filaDe('82000011')
  expect(quiroga).toBe(`${numeroQuiroga};Quiroga;Teo;82000011;;${hoy}`)
  expect(quiroga).not.toContain('null')

  // Benegas: la ciudad entre comillas, y la fila con seis celdas.
  expect(filaDe('82000012')).toBe(`${numeroBenegas};Benegas;Lía;82000012;"Paraná; Entre Ríos";${hoy}`)

  // Ocampo: cada comilla del nombre duplicada, todo entre comillas.
  expect(filaDe('82000013')).toBe(`${numeroOcampo};Ocampo;"Marta ""Tita""";82000013;Salta;${hoy}`)

  // Pacheco: el apóstrofo adentro de las comillas.
  expect(filaDe('82000014')).toBe(`${numeroPacheco};Pacheco;Ugo;82000014;"'=HIPERVINCULO(""x"")";${hoy}`)
})
