import { useCallback, useState } from "react";
import { cambiarFotoMascota, quitarFotoMascota } from "../Api/postInfo";
import { useAuth } from "../Auth/AuthContext";
import { TEXTOS_FOTO_MASCOTA as T } from "../constants";
import type { Mascota } from "../interfaces";
import { errorArchivoFoto } from "../lib/fotos";
import { useAccion } from "./useAccion";
import { useVistasLocales } from "./useVistasLocales";

// Foto de una mascota ya registrada (tarjeta de "Mis mascotas"): elegir → recortar → guardar, o quitarla.
// Igual que useFotoPerfil, pero al terminar avisa con onCambiada para recargar la lista.
export const useFotoMascota = (mascota: Mascota, onCambiada: () => void) => {
  const { usuarioActual } = useAuth();
  const crearVista = useVistasLocales();
  const { ejecutar, ocupado, error } = useAccion();
  const [porRecortar, setPorRecortar] = useState<string | null>(null);
  const [errorArchivo, setErrorArchivo] = useState<string | null>(null);

  const elegir = useCallback(
    (archivo: File) => {
      const problema = errorArchivoFoto(archivo);
      setErrorArchivo(problema);
      if (!problema) setPorRecortar(crearVista(archivo));
    },
    [crearVista],
  );

  const recortada = useCallback(
    async (archivo: File) => {
      setPorRecortar(null);
      if (!usuarioActual) return;
      const ok = await ejecutar(() => cambiarFotoMascota(usuarioActual.id, mascota.id, archivo, mascota.fotoRuta), T.errorGuardar);
      if (ok) onCambiada();
    },
    [usuarioActual, mascota.id, mascota.fotoRuta, ejecutar, onCambiada],
  );

  const quitar = useCallback(async () => {
    const ok = await ejecutar(() => quitarFotoMascota(mascota.id, mascota.fotoRuta), T.errorGuardar);
    if (ok) onCambiada();
  }, [mascota.id, mascota.fotoRuta, ejecutar, onCambiada]);

  return {
    porRecortar,
    elegir,
    recortada,
    cancelarRecorte: () => setPorRecortar(null),
    quitar,
    ocupado,
    error: errorArchivo ?? error,
  };
};
