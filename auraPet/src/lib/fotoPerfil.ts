import { BUCKET_AVATARES } from "../constants";
import { supabase } from "./supabase";

/** Ruta guardada en perfiles.avatar_url → URL pública (o null). */
export const urlFotoPerfil = (ruta: string | null): string | null => {
  if (!ruta) return null;
  if (/^https?:\/\//.test(ruta)) return ruta;
  return supabase.storage.from(BUCKET_AVATARES).getPublicUrl(ruta).data.publicUrl;
};
