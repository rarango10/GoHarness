import { readFile } from 'node:fs/promises'
import { expect, test, type Download, type Page } from '@playwright/test'

const TITULOS = 'Número;Apellido;Nombre;Documento;Ciudad;Fecha de alta'
const BOM = [0xef, 0xbb, 0xbf]

const ZARATE = 'Zárate, Rosa'
const NANEZ = 'Ñáñez, Íñigo'
const ABALOS = 'Ábalos, Amalia'

const campo = (page: Page, nombre: string) => page.getByRole('textbox', { name: nombre, exact: true })
const buscar = (page: Page) => page.getByRole('searchbox', { name: 'Buscar', exact: true })
const descargarCsv = (page: Page) => page.getByRole('link', { name: 'Descargar CSV', exact: true })
const filasDe = (page: Page, socio: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name: socio, exact: true }) })

/** Espera a que termine la carga inicial, para que no repinte la lista en medio de un alta. */
async function abrir(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByText('Todavía no hay socios anotados.').or(page.getByRole('cell')).filter({ visible: true }).first().waitFor()
}

type Socio = { nombre: string; apellido: string; documento: string; ciudad: string; email: string; telefono: string }

/** Anota al socio desde el formulario y devuelve el número con que aparece en la lista. */
async function anotar(page: Page, socio: Socio): Promise<string> {
  await campo(page, 'Nombre').fill(socio.nombre)
  await campo(page, 'Apellido').fill(socio.apellido)
  await campo(page, 'Documento').fill(socio.documento)
  await campo(page, 'Email').fill(socio.email)
  await campo(page, 'Teléfono').fill(socio.telefono)
  await campo(page, 'Ciudad').fill(socio.ciudad)
  await page.getByRole('button', { name: 'Guardar' }).click()
  const fila = filasDe(page, `${socio.apellido}, ${socio.nombre}`)
  await expect(fila).toHaveCount(1)
  const numero = (await fila.getByRole('cell').first().textContent()) ?? ''
  expect(numero).toMatch(/^\d+$/)
  return numero
}

/** El día de hoy en la zona horaria local, como 'AAAA-MM-DD'. */
function hoyIso(): string {
  const ahora = new Date()
  const mes = String(ahora.getMonth() + 1).padStart(2, '0')
  const dia = String(ahora.getDate()).padStart(2, '0')
  return `${ahora.getFullYear()}-${mes}-${dia}`
}

/** Los bytes del archivo descargado, tal cual: sin decodificar, para no perder el BOM. */
async function bytesDe(descarga: Download): Promise<Buffer> {
  expect(await descarga.failure()).toBeNull()
  const ruta = await descarga.path()
  return readFile(ruta)
}

const ROSA: Socio = {
  nombre: 'Rosa', apellido: 'Zárate', documento: '82000001', ciudad: 'Córdoba',
  email: 'rosa.zarate.82000001@ejemplo.test', telefono: '+54 351 820-0001',
}
const INIGO: Socio = {
  nombre: 'Íñigo', apellido: 'Ñáñez', documento: '82000002', ciudad: 'Río Cuarto',
  email: 'inigo.nanez.82000002@ejemplo.test', telefono: '+54 358 820-0002',
}
const AMALIA: Socio = {
  nombre: 'Amalia', apellido: 'Ábalos', documento: '82000003', ciudad: 'Tandil',
  email: 'amalia.abalos.82000003@ejemplo.test', telefono: '+54 249 820-0003',
}

test('E1 (R1.1, R1.2, R1.3, R1.4, R1.6, R1.7, R1.8, R2.1, R2.2, R2.3, R2.4, R2.7, R2.8, R3.1, R3.2, R3.3): descarga la lista entera mientras se busca y con un alta a medio escribir, sin tocar la pantalla', async ({ page }) => {
  const hoy = hoyIso()
  const [anio, mes, dia] = hoy.split('-')
  const hoyEnArchivo = `${dia}/${mes}/${anio}`

  // Paso 1.
  await abrir(page)

  // Paso 2.
  const numeroRosa = await anotar(page, ROSA)
  const numeroInigo = await anotar(page, INIGO)
  const numeroAmalia = await anotar(page, AMALIA)

  // Paso 3.
  await buscar(page).fill('Rosa')
  await expect(filasDe(page, ZARATE)).toHaveCount(1)
  await expect(filasDe(page, NANEZ)).toHaveCount(0)
  await expect(filasDe(page, ABALOS)).toHaveCount(0)

  // Paso 4.
  await campo(page, 'Nombre').fill('Pendiente')
  await campo(page, 'Apellido').fill('Singuardar')

  // Paso 5.
  const urlAntes = page.url()
  const esperada = page.waitForEvent('download')
  await descargarCsv(page).click()
  const descarga = await esperada

  // El navegador entrega un archivo con el nombre del día.
  expect(descarga.suggestedFilename()).toBe(`socios-${hoy}.csv`)

  // La pantalla no cambió.
  await expect(page).toHaveURL(urlAntes)
  await expect(campo(page, 'Nombre')).toHaveValue('Pendiente')
  await expect(campo(page, 'Apellido')).toHaveValue('Singuardar')
  await expect(buscar(page)).toHaveValue('Rosa')
  await expect(filasDe(page, ZARATE)).toHaveCount(1)
  await expect(filasDe(page, NANEZ)).toHaveCount(0)
  await expect(filasDe(page, ABALOS)).toHaveCount(0)

  // El archivo: BOM en los bytes, y UTF-8 válido después (fatal: un byte mal codificado lanza).
  const bytes = await bytesDe(descarga)
  expect([...bytes.subarray(0, 3)]).toEqual(BOM)
  const texto = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes.subarray(3))
  const filas = texto.split('\r\n')
  expect(filas[0]).toBe(TITULOS)

  // Los tres socios del caso, aunque Buscar diga «Rosa», con sus seis datos.
  const filaDe = (documento: string) => filas.findIndex((fila) => fila.includes(`;${documento};`))
  const posAmalia = filaDe(AMALIA.documento)
  const posInigo = filaDe(INIGO.documento)
  const posRosa = filaDe(ROSA.documento)
  expect(filas[posAmalia]).toBe(`${numeroAmalia};Ábalos;Amalia;82000003;Tandil;${hoyEnArchivo}`)
  expect(filas[posInigo]).toBe(`${numeroInigo};Ñáñez;Íñigo;82000002;Río Cuarto;${hoyEnArchivo}`)
  expect(filas[posRosa]).toBe(`${numeroRosa};Zárate;Rosa;82000001;Córdoba;${hoyEnArchivo}`)

  // En el orden de la lista de la pantalla: Ábalos, Ñáñez, Zárate.
  expect(posAmalia).toBeLessThan(posInigo)
  expect(posInigo).toBeLessThan(posRosa)

  // Ni emails ni teléfonos.
  for (const socio of [ROSA, INIGO, AMALIA]) {
    expect(texto).not.toContain(socio.email)
    expect(texto).not.toContain(socio.telefono)
  }
})
