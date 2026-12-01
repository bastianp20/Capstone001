import { Image } from 'expo-image';
import { Pressable, Text, View } from 'react-native';

import { FondoDegradado } from '@/components/ui/FondoDegradado';
import { Icono } from '@/components/ui/Icono';
import { COLOR_ICONO_TUTORIAL, DEGRADADOS_TUTORIAL } from '@/constants/constants';
import { useColores, useTema } from '@/context/TemaContext';
import { useTarjetaSelectorStyles } from '@/css/TutorialPage';
import type { TarjetaSelectorTutorialProps } from '@/interfaces';

/**
 * Una tarjeta de "¿Cómo usarás AuraPet?" tipo bento: degradado, la ilustración 3D grande ocupando su cuadro,
 * título con una frase corta y el botón de flecha. La grande pone la ilustración a la derecha; las chicas, abajo.
 */
export function TarjetaSelectorTutorial({ opcion: o, grande = false, onPress }: TarjetaSelectorTutorialProps) {
  const COLORES = useColores();
  const { esOscuro } = useTema();
  const styles = useTarjetaSelectorStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${o.titulo}. ${o.texto}`}
      style={({ pressed }) => [styles.tarjeta, grande ? styles.grande : styles.chica, pressed && styles.presionada]}>
      <FondoDegradado colores={DEGRADADOS_TUTORIAL[esOscuro ? 'oscuro' : 'claro'][o.tono]} conBrillo />
      {o.imagen ? (
        <Image source={o.imagen} style={grande ? styles.imagenGrande : styles.imagenChica} contentFit="contain" accessible={false} />
      ) : (
        <View style={grande ? styles.iconoGrande : styles.iconoChico}>
          <Icono nombre={o.icono} tamano={grande ? 130 : 90} color={COLOR_ICONO_TUTORIAL[o.tono]} grosor={1.4} />
        </View>
      )}
      <View style={[styles.textos, grande && styles.textosGrande]}>
        <Text style={[styles.titulo, grande && styles.tituloGrande]} numberOfLines={2}>
          {o.titulo}
        </Text>
        <Text style={styles.texto} numberOfLines={grande ? 3 : 2}>
          {o.texto}
        </Text>
      </View>
      <View style={[styles.flecha, grande ? styles.flechaGrande : styles.flechaChica]}>
        <Icono nombre="flechaDerecha" tamano={20} color={COLORES.texto} />
      </View>
    </Pressable>
  );
}
