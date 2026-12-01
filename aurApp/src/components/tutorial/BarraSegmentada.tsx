import { View } from 'react-native';

import { TEXTOS_TUTORIAL as T } from '@/constants/constants';
import { useBarraSegmentadaStyles } from '@/css/TutorialPage';
import type { BarraSegmentadaProps } from '@/interfaces';

/** Avance tipo "historias": un segmento por lámina, llenos hasta la actual. */
export function BarraSegmentada({ total, actual }: BarraSegmentadaProps) {
  const styles = useBarraSegmentadaStyles();
  return (
    <View
      style={styles.barra}
      accessibilityRole="progressbar"
      accessibilityLabel={T.lamina(actual + 1, total)}
      accessibilityValue={{ min: 1, max: total, now: actual + 1 }}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.segmento, i <= actual && styles.segmentoLleno]} />
      ))}
    </View>
  );
}
