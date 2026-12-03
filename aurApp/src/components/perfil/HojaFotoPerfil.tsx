import { AvatarPersona } from '@/components/ui/AvatarPersona';
import { HojaFoto } from '@/components/ui/HojaFoto';
import { TEXTOS_FOTO_PERFIL as T } from '@/constants/constants';
import type { HojaFotoPerfilProps } from '@/interfaces';

/** Hoja "Foto de perfil": vista previa con las iniciales o la foto, tomar, elegir o quitar. */
export function HojaFotoPerfil({ nombre, fotoUrl, ...hoja }: HojaFotoPerfilProps) {
  return (
    <HojaFoto
      {...hoja}
      titulo={T.titulo}
      ayuda={T.ayuda}
      conFoto={!!fotoUrl}
      vista={<AvatarPersona nombre={nombre} fotoUrl={fotoUrl} tamano={88} />}
    />
  );
}
