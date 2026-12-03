import { describe, test, expect } from 'vitest'
import { TEXTOS_FOTOS } from '../constants'
import { errorArchivoFoto } from './fotos'

const archivo = (nombre: string, tipo: string, megas = 1) =>
  new File([new Uint8Array(megas * 1024 * 1024)], nombre, { type: tipo })

describe('errorArchivoFoto', () => {
  test('acepta JPG, PNG y WebP', () => {
    expect(errorArchivoFoto(archivo('perro.jpg', 'image/jpeg'))).toBeNull()
    expect(errorArchivoFoto(archivo('gato.png', 'image/png'))).toBeNull()
    expect(errorArchivoFoto(archivo('luna.webp', 'image/webp'))).toBeNull()
  })

  test('explica por qué no sirve una foto HEIC de iPhone (por tipo o por extensión)', () => {
    expect(errorArchivoFoto(archivo('IMG_0001.HEIC', 'image/heic'))).toBe(TEXTOS_FOTOS.errorHeic)
    expect(errorArchivoFoto(archivo('IMG_0002.heif', ''))).toBe(TEXTOS_FOTOS.errorHeic)
  })

  test('rechaza otros formatos', () => {
    expect(errorArchivoFoto(archivo('documento.pdf', 'application/pdf'))).toBe(TEXTOS_FOTOS.errorTipo)
  })

  test('rechaza imágenes demasiado pesadas', () => {
    expect(errorArchivoFoto(archivo('enorme.jpg', 'image/jpeg', 11))).toBe(TEXTOS_FOTOS.errorPeso)
  })
})
