import { describe, test, expect } from 'vitest'
import { esRutaDelBucket, rutaFotoMascota, urlFotoMascota } from './fotoMascota'

describe('fotoMascota', () => {
  test('sin foto no hay URL (las mascotas que ya existían siguen con su ícono)', () => {
    expect(urlFotoMascota(null)).toBeNull()
  })

  test('una ruta del bucket se convierte en URL pública', () => {
    expect(urlFotoMascota('dueno-1/mascota-1.jpg')).toBe('https://fotos.aurapet.cl/dueno-1/mascota-1.jpg')
  })

  test('una URL completa queda igual', () => {
    expect(urlFotoMascota('https://otro.cl/foto.jpg')).toBe('https://otro.cl/foto.jpg')
  })

  test('la ruta nueva va en la carpeta del dueño', () => {
    expect(rutaFotoMascota('dueno-1', 1764712345678)).toBe('dueno-1/mascota-1764712345678.jpg')
  })

  test('solo se borran del bucket las rutas propias', () => {
    expect(esRutaDelBucket('dueno-1/mascota-1.jpg')).toBe(true)
    expect(esRutaDelBucket('https://otro.cl/foto.jpg')).toBe(false)
    expect(esRutaDelBucket(null)).toBe(false)
  })
})
