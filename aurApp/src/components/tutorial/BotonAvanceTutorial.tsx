import { Pressable, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { Icono } from '@/components/ui/Icono';
import { TEXTOS_TUTORIAL as T } from '@/constants/constants';
import { useColores } from '@/context/TemaContext';
import { useBotonAvanceStyles } from '@/css/TutorialPage';
import type { BotonAvanceTutorialProps } from '@/interfaces';

const TAMANO = 76;
const GROSOR = 3;
const RADIO = (TAMANO - GROSOR) / 2;
const VUELTA = 2 * Math.PI * RADIO;

/** Botón redondo con flecha y un anillo de avance; en la última lámina se estira y dice "Empezar". */
export function BotonAvanceTutorial({ progreso, ultima, onPress }: BotonAvanceTutorialProps) {
  const COLORES = useColores();
  const styles = useBotonAvanceStyles();

  if (ultima) {
    return (
      <Animated.View entering={FadeIn.duration(250)}>
        <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.ancho, pressed && styles.presionado]}>
          <Text style={styles.textoAncho}>{T.empezar}</Text>
          <View style={styles.flechaAncho}>
            <Icono nombre="flechaDerecha" tamano={22} color={COLORES.blanco} grosor={2.5} />
          </View>
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={T.siguiente}
      style={({ pressed }) => [styles.redondo, pressed && styles.presionado]}>
      <Svg width={TAMANO} height={TAMANO} style={styles.anillo}>
        <Circle cx={TAMANO / 2} cy={TAMANO / 2} r={RADIO} stroke={COLORES.coral} strokeOpacity={0.25} strokeWidth={GROSOR} fill="none" />
        <Circle
          cx={TAMANO / 2}
          cy={TAMANO / 2}
          r={RADIO}
          stroke={COLORES.coral}
          strokeWidth={GROSOR}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${VUELTA} ${VUELTA}`}
          strokeDashoffset={VUELTA * (1 - progreso)}
          transform={`rotate(-90 ${TAMANO / 2} ${TAMANO / 2})`}
        />
      </Svg>
      <View style={styles.circulo}>
        <Icono nombre="flechaDerecha" tamano={24} color={COLORES.blanco} grosor={2.5} />
      </View>
    </Pressable>
  );
}
