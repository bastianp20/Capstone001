import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TEXTOS_TUTORIAL as T, TUTORIALES } from '@/constants/constants';
import { useCarruselTutorialStyles } from '@/css/TutorialPage';
import { useCarruselTutorial } from '@/hooks/useCarruselTutorial';
import type { CarruselTutorialProps } from '@/interfaces';

import { BarraSegmentada } from './BarraSegmentada';
import { BotonAvanceTutorial } from './BotonAvanceTutorial';
import { InterruptorTutorial } from './InterruptorTutorial';
import { LaminaTutorial } from './LaminaTutorial';

/** El tutorial de un rol: láminas a pantalla completa que se deslizan, avance arriba y el botón abajo. */
export function CarruselTutorial({ tipo, conCasilla, onCerrar }: CarruselTutorialProps) {
  const styles = useCarruselTutorialStyles();
  const insets = useSafeAreaInsets();
  const { width: ancho } = useWindowDimensions();
  const laminas = TUTORIALES[tipo];
  const c = useCarruselTutorial(laminas.length, ancho);

  return (
    <View style={styles.pantalla}>
      <FlatList
        ref={c.lista}
        data={laminas}
        keyExtractor={(l) => l.clave}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={c.alTerminarDeslizar}
        getItemLayout={(_, index) => ({ length: ancho, offset: ancho * index, index })}
        renderItem={({ item, index }) => <LaminaTutorial lamina={item} activa={index === c.actual} ancho={ancho} />}
      />

      <View style={[styles.arriba, { top: insets.top + 14 }]}>
        <BarraSegmentada total={laminas.length} actual={c.actual} />
        <Pressable onPress={() => onCerrar(c.noVolver)} accessibilityRole="button" hitSlop={10}>
          <Text style={styles.saltar}>{T.saltar}</Text>
        </Pressable>
      </View>

      <View style={[styles.abajo, { bottom: insets.bottom + 20 }]}>
        <View style={styles.filaBoton}>
          {c.ultima ? (
            <View style={styles.botonAncho}>
              <BotonAvanceTutorial progreso={1} ultima onPress={() => onCerrar(c.noVolver)} />
            </View>
          ) : (
            <BotonAvanceTutorial progreso={c.progreso} ultima={false} onPress={c.siguiente} />
          )}
        </View>
        {conCasilla && c.ultima && <InterruptorTutorial valor={c.noVolver} onCambiar={c.setNoVolver} />}
      </View>
    </View>
  );
}
