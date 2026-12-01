import { Image } from 'expo-image';
import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { useIlustracionTutorialStyles } from '@/css/TutorialPage';
import type { IlustracionTutorialProps } from '@/interfaces';

/**
 * La ilustración 3D de una lámina. Muestra solo la franja de la ilustración (la imagen original trae
 * dibujados la barra, el título y el botón) y la ajusta al espacio libre sin deformarla.
 */
export function IlustracionTutorial({ ilustracion: il }: IlustracionTutorialProps) {
  const styles = useIlustracionTutorialStyles();
  const [espacio, setEspacio] = useState<{ ancho: number; alto: number } | null>(null);

  const alMedir = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setEspacio({ ancho: width - 40, alto: height - 16 }); // menos el padding del contenedor
  };

  // Lo más grande que quepa a lo ancho y a lo alto, con la proporción de la franja
  const ORIGINAL = il.tamano;
  const ancho = espacio ? Math.max(0, Math.min(espacio.ancho, (espacio.alto * ORIGINAL.ancho) / il.alto)) : 0;
  const escala = ancho / ORIGINAL.ancho;

  return (
    <View style={styles.contenedor} onLayout={alMedir}>
      {ancho > 0 && (
        <Animated.View style={[styles.marco, { width: ancho, height: il.alto * escala }]} entering={ZoomIn.springify().damping(14)}>
          <Image
            source={il.fuente}
            style={{ width: ancho, height: ORIGINAL.alto * escala, marginTop: -il.arriba * escala }}
            contentFit="cover"
            accessible={false}
          />
        </Animated.View>
      )}
    </View>
  );
}
