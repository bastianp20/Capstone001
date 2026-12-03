import { Pressable, Text, View } from 'react-native';

import { AvatarMascota } from '@/components/ui/AvatarMascota';
import { Icono } from '@/components/ui/Icono';
import { TEXTOS_FOTO_MASCOTA as T } from '@/constants/constants';
import { useColores } from '@/context/TemaContext';
import { useCampoFotoMascotaStyles } from '@/css/MascotaPage';
import type { CampoFotoMascotaProps } from '@/interfaces';

/** Arriba del formulario: la foto (o la huellita) con el botón de cámara para agregarla o cambiarla. */
export function CampoFotoMascota({ nombre, fotoUrl, onCambiar }: CampoFotoMascotaProps) {
  const COLORES = useColores();
  const styles = useCampoFotoMascotaStyles();
  const texto = fotoUrl ? T.cambiar : T.agregar;
  return (
    <Pressable onPress={onCambiar} accessibilityRole="button" accessibilityLabel={texto} style={styles.contenedor}>
      <View>
        <AvatarMascota nombre={nombre || T.titulo('')} fotoUrl={fotoUrl} tamano={96} />
        <View style={styles.camara}>
          <Icono nombre="camara" tamano={15} color={COLORES.blanco} grosor={2.2} />
        </View>
      </View>
      <Text style={styles.texto}>{texto}</Text>
    </Pressable>
  );
}
