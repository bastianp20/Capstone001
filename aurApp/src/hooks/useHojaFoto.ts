import { useState } from 'react';

import type { OpcionesHojaFoto, OrigenFoto } from '@/interfaces';
import { tomarFotoCuadrada } from '@/lib/fotos';

import { useAccion } from './useAccion';

/**
 * La hoja para la foto (perfil o mascota): abrirla, tomar o elegir una foto, quitarla.
 * Qué se hace con la foto lo decide quien la usa (guardarla al tiro o dejarla lista para un formulario).
 *   const hoja = useHojaFoto({ guardar: (foto) => subir(foto), quitar: () => borrar(), mensajeError: T.error });
 */
export function useHojaFoto({ guardar, quitar, mensajeError }: OpcionesHojaFoto) {
  const [abierta, setAbierta] = useState(false);
  const { ejecutar, ocupado, error, setError, limpiarError } = useAccion();

  const desde = async (origen: OrigenFoto) => {
    let foto;
    try {
      foto = await tomarFotoCuadrada(origen);
    } catch (e) {
      setError(e instanceof Error ? e.message : mensajeError);
      return;
    }
    if (!foto) return; // canceló
    const elegida = foto;
    if (await ejecutar(() => guardar(elegida), mensajeError)) setAbierta(false);
  };

  return {
    abierta,
    abrir: () => {
      limpiarError();
      setAbierta(true);
    },
    cerrar: () => !ocupado && setAbierta(false),
    tomar: () => desde('camara'),
    elegir: () => desde('galeria'),
    quitar: async () => {
      if (await ejecutar(quitar, mensajeError)) setAbierta(false);
    },
    ocupado,
    error,
  };
}
