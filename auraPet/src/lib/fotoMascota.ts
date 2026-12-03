import { BUCKET_MASCOTAS } from "../constants";
import { supabase } from "./supabase";

// Fotos de las mascotas (bucket "mascotas", migración 60). Sin estado.

/** Ruta guardada en mascotas.foto_url → URL pública (o null). Si ya es una URL, queda igual. */
export const urlFotoMascota = (ruta: string | null): string | null => {
  if (!ruta) return null;
  if (/^https?:\/\//.test(ruta)) return ruta;
  return supabase.storage.from(BUCKET_MASCOTAS).getPublicUrl(ruta).data.publicUrl;
};

/** Carpeta del dueño + nombre único: "<uuid>/mascota-1764712345678.jpg" (la base exige la carpeta del dueño). */
export const rutaFotoMascota = (duenoId: string, ahora = Date.now()) => `${duenoId}/mascota-${ahora}.jpg`;

/** ¿La ruta es un archivo nuestro (y no una URL externa)? Solo esos se borran del bucket. */
export const esRutaDelBucket = (ruta: string | null): ruta is string => !!ruta && !/^https?:\/\//.test(ruta);
