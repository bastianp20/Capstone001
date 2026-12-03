import { useCallback, useState } from "react";
import { errorArchivoFoto } from "../lib/fotos";
import type { FotoElegida } from "../interfaces";
import { useVistasLocales } from "./useVistasLocales";

// Foto de un formulario: elegir → recortar → queda lista (archivo + vista previa) hasta enviarlo.
// No guarda nada: quien la usa la manda junto con el resto de los datos.
//   const foto = useFotoElegida();
//   await crearMascota(duenoId, datos, foto.archivo);
export const useFotoElegida = (): FotoElegida => {
  const crearVista = useVistasLocales();
  const [porRecortar, setPorRecortar] = useState<string | null>(null);
  const [foto, setFoto] = useState<{ archivo: File; vista: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const elegir = useCallback(
    (archivo: File) => {
      const problema = errorArchivoFoto(archivo);
      setError(problema);
      if (!problema) setPorRecortar(crearVista(archivo));
    },
    [crearVista],
  );

  const recortada = useCallback(
    (archivo: File) => {
      setPorRecortar(null);
      setFoto({ archivo, vista: crearVista(archivo) });
    },
    [crearVista],
  );

  return {
    archivo: foto?.archivo ?? null,
    vista: foto?.vista ?? null,
    porRecortar,
    error,
    elegir,
    recortada,
    cancelarRecorte: () => setPorRecortar(null),
    quitar: () => setFoto(null),
  };
};
