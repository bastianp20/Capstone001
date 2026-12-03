import { MAX_MB_FOTO_ORIGINAL, TEXTOS_FOTOS as T, TIPOS_FOTO_ADOPCION } from "../constants";

// Reglas comunes al elegir una foto (perfil y mascotas). Sin estado.

/** Fotos HEIC/HEIF de iPhone: Chrome no las puede abrir, así que el recortador tampoco. */
const esHeic = (archivo: File) => /image\/hei[cf]/i.test(archivo.type) || /\.(heic|heif)$/i.test(archivo.name);

/** ¿Sirve este archivo como foto? Devuelve el problema o null. */
export const errorArchivoFoto = (archivo: File): string | null => {
  if (esHeic(archivo)) return T.errorHeic;
  if (!TIPOS_FOTO_ADOPCION.includes(archivo.type)) return T.errorTipo;
  if (archivo.size > MAX_MB_FOTO_ORIGINAL * 1024 * 1024) return T.errorPeso;
  return null;
};
