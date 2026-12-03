import { describe, test, expect } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { TEXTOS_FOTOS } from '../constants'
import { useFotoElegida } from './useFotoElegida'

const foto = (nombre = 'perro.jpg', tipo = 'image/jpeg') => new File(['x'], nombre, { type: tipo })

describe('useFotoElegida', () => {
  test('parte sin foto', () => {
    const { result } = renderHook(() => useFotoElegida())
    expect(result.current.archivo).toBeNull()
    expect(result.current.vista).toBeNull()
  })

  test('elegir abre el recortador y, al recortar, la foto queda lista para enviar', () => {
    const { result } = renderHook(() => useFotoElegida())
    act(() => result.current.elegir(foto()))
    expect(result.current.porRecortar).not.toBeNull()

    const recortada = foto('recortada.jpg')
    act(() => result.current.recortada(recortada))
    expect(result.current.porRecortar).toBeNull()
    expect(result.current.archivo).toBe(recortada)
    expect(result.current.vista).not.toBeNull()
  })

  test('un archivo que no sirve muestra el error y no abre el recortador', () => {
    const { result } = renderHook(() => useFotoElegida())
    act(() => result.current.elegir(foto('IMG_0001.HEIC', 'image/heic')))
    expect(result.current.error).toBe(TEXTOS_FOTOS.errorHeic)
    expect(result.current.porRecortar).toBeNull()
  })

  test('cancelar el recorte no cambia la foto, y quitar la borra', () => {
    const { result } = renderHook(() => useFotoElegida())
    act(() => result.current.elegir(foto()))
    act(() => result.current.cancelarRecorte())
    expect(result.current.porRecortar).toBeNull()
    expect(result.current.archivo).toBeNull()

    act(() => result.current.elegir(foto()))
    act(() => result.current.recortada(foto('recortada.jpg')))
    act(() => result.current.quitar())
    expect(result.current.archivo).toBeNull()
  })
})
