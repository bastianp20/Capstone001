import { View } from 'react-native';

import { Icono } from '@/components/ui/Icono';
import { COLOR_ESTRELLA, MAX_ESTRELLAS, TEXTOS_CALIFICACION as T } from '@/constants/constants';
import { useEstrellasStyles } from '@/css/CalificacionPage';
import type { EstrellasFijasProps } from '@/interfaces';

const NUMEROS = Array.from({ length: MAX_ESTRELLAS }, (_, i) => i + 1);

/** Estrellas de solo lectura (una calificación recibida o un promedio redondeado). */
export function EstrellasFijas({ estrellas, tamano = 14 }: EstrellasFijasProps) {
  const styles = useEstrellasStyles();
  return (
    <View style={styles.fijas} accessible accessibilityRole="image" accessibilityLabel={T.estrella(estrellas)}>
      {NUMEROS.map((n) => (
        <Icono key={n} nombre="estrella" tamano={tamano} color={COLOR_ESTRELLA} relleno={n <= estrellas} />
      ))}
    </View>
  );
}
