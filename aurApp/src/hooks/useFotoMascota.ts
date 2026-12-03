import { cambiarFotoMascota, quitarFotoMascota } from '@/Api/postInfo';
import { useAuth } from '@/Auth/AuthContext';
import { TEXTOS_FOTO_MASCOTA as T } from '@/constants/constants';
import { useDatosDueno } from '@/context/DatosDuenoContext';
import type { Mascota } from '@/interfaces';

import { useHojaFoto } from './useHojaFoto';

// Foto de una mascota ya registrada (desde el inicio): se guarda al tiro y se recargan los datos del dueño.
export function useFotoMascota(mascota: Mascota | null) {
  const { usuarioActual } = useAuth();
  const { recargar } = useDatosDueno();
  return useHojaFoto({
    guardar: async (foto) => {
      if (!usuarioActual || !mascota) return;
      await cambiarFotoMascota(usuarioActual.id, mascota.id, foto, mascota.fotoRuta);
      await recargar();
    },
    quitar: async () => {
      if (!mascota) return;
      await quitarFotoMascota(mascota.id, mascota.fotoRuta);
      await recargar();
    },
    mensajeError: T.errorGuardar,
  });
}
