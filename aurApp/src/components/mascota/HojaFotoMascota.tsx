import { AvatarMascota } from '@/components/ui/AvatarMascota';
import { HojaFoto } from '@/components/ui/HojaFoto';
import { TEXTOS_FOTO_MASCOTA as T } from '@/constants/constants';
import type { HojaFotoPerfilProps } from '@/interfaces';

/** Hoja "Foto de {mascota}": vista previa (foto o huellita), tomar, elegir o quitar. */
export function HojaFotoMascota({ nombre, fotoUrl, ...hoja }: HojaFotoPerfilProps) {
  return (
    <HojaFoto
      {...hoja}
      titulo={T.titulo(nombre.trim())}
      ayuda={T.ayuda}
      conFoto={!!fotoUrl}
      vista={<AvatarMascota nombre={nombre} fotoUrl={fotoUrl} tamano={88} />}
    />
  );
}
