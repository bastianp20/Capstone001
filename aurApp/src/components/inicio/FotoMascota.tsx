import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';

import { Icono } from '@/components/ui/Icono';
import { TEXTOS_FOTO_MASCOTA } from '@/constants/constants';
import { useFotoMascotaStyles } from '@/css/InicioPage';
import type { FotoMascotaProps } from '@/interfaces';
import { useColores } from '@/context/TemaContext';

/** Foto grande y redonda de la mascota en el encabezado; sin foto, una huellita. Al tocarla se agrega o cambia la foto. */
export function FotoMascota({ mascota, diametro, onCambiarFoto }: FotoMascotaProps) {
  const COLORES = useColores();
  const styles = useFotoMascotaStyles();
  const forma = { width: diametro, height: diametro, borderRadius: diametro / 2 };
  const texto = mascota.fotoUrl ? TEXTOS_FOTO_MASCOTA.cambiar : TEXTOS_FOTO_MASCOTA.agregar;

  return (
    <Pressable onPress={onCambiarFoto} accessibilityRole="button" accessibilityLabel={`${texto}: ${mascota.nombre}`}>
      <View style={[styles.marco, forma]}>
        {mascota.fotoUrl ? (
          <Image
            source={{ uri: mascota.fotoUrl }}
            style={styles.imagen}
            contentFit="cover"
            transition={250}
            accessibilityLabel={`Foto de ${mascota.nombre}`}
          />
        ) : (
          <Icono nombre="huella" tamano={diametro * 0.42} color={COLORES.primario} grosor={1.6} />
        )}
      </View>
      <View style={styles.camara}>
        <Icono nombre="camara" tamano={16} color={COLORES.blanco} grosor={2.2} />
      </View>
    </Pressable>
  );
}
