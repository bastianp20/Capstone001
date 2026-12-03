import { guardarFotoPerfil, quitarFotoPerfil } from '@/Api/postInfo';
import { useAuth } from '@/Auth/AuthContext';
import { TEXTOS_FOTO_PERFIL as T } from '@/constants/constants';

import { useHojaFoto } from './useHojaFoto';

// Foto de perfil (opcional, todos los roles): tomarla con la cámara o elegirla de la galería
// (el teléfono la deja cuadrada con su propio recorte), subirla y quitarla.
export function useFotoPerfil() {
  const { usuarioActual, recargarPerfil } = useAuth();
  const hoja = useHojaFoto({
    guardar: async (foto) => {
      if (!usuarioActual) return;
      await guardarFotoPerfil(usuarioActual.id, foto, usuarioActual.avatarRuta);
      recargarPerfil();
    },
    quitar: async () => {
      if (!usuarioActual) return;
      await quitarFotoPerfil(usuarioActual.id, usuarioActual.avatarRuta);
      recargarPerfil();
    },
    mensajeError: T.error,
  });
  return { fotoUrl: usuarioActual?.avatarUrl ?? null, ...hoja };
}
