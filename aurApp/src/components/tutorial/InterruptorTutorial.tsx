import { Switch, Text, View } from 'react-native';

import { TEXTOS_TUTORIAL as T } from '@/constants/constants';
import { useColores } from '@/context/TemaContext';
import { useInterruptorTutorialStyles } from '@/css/TutorialPage';
import type { InterruptorTutorialProps } from '@/interfaces';

/** "No volver a mostrar" (al final del tutorial y en la pantalla para elegir). */
export function InterruptorTutorial({ valor, onCambiar }: InterruptorTutorialProps) {
  const COLORES = useColores();
  const styles = useInterruptorTutorialStyles();
  return (
    <View style={styles.fila}>
      <Text style={styles.texto}>{T.noVolver}</Text>
      <Switch
        value={valor}
        onValueChange={onCambiar}
        trackColor={{ false: COLORES.bordeCampo, true: COLORES.primario }}
        thumbColor={COLORES.blanco}
        accessibilityLabel={T.noVolver}
      />
    </View>
  );
}
