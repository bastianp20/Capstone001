import { BUCKET_MASCOTAS } from '@/constants/constants';

import { supabase } from './supabase';

// Fotos de las mascotas (bucket "mascotas", migración 60). Sin estado. Igual que en la web.

/** Ruta guardada en mascotas.foto_url → URL pública (o null). Si ya es una URL, queda igual. */
export const urlFotoMascota = (ruta: string | null): string | null => {
  if (!ruta) return null;
  if (/^https?:\/\//.test(ruta)) return ruta;
  return supabase.storage.from(BUCKET_MASCOTAS).getPublicUrl(ruta).data.publicUrl;
};

/** Extensión según el tipo de la foto (la cámara del teléfono entrega jpg casi siempre). */
const extension = (tipo: string) => (tipo === 'image/png' ? 'png' : tipo === 'image/webp' ? 'webp' : 'jpg');

/** Carpeta del dueño + nombre único: "<uuid>/mascota-1764712345678.jpg" (la base exige la carpeta del dueño). */
export const rutaFotoMascota = (duenoId: string, tipo: string, ahora = Date.now()) => `${duenoId}/mascota-${ahora}.${extension(tipo)}`;

/** ¿La ruta es un archivo nuestro (y no una URL externa)? Solo esos se borran del bucket. */
export const esRutaDelBucket = (ruta: string | null): ruta is string => !!ruta && !/^https?:\/\//.test(ruta);
