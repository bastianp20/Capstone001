import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OPCIONES_SELECTOR_TUTORIAL, TEXTOS_TUTORIAL as T } from '@/constants/constants';
import { useSelectorTutorialStyles } from '@/css/TutorialPage';
import type { SelectorTutorialProps } from '@/interfaces';

import { InterruptorTutorial } from './InterruptorTutorial';
import { TarjetaSelectorTutorial } from './TarjetaSelectorTutorial';

/** "¿Cómo usarás AuraPet?": una tarjeta grande (dueño) y dos chicas (veterinario y centro), tipo bento. */
export function SelectorTutorial({ conCasilla, onElegir, onCerrar }: SelectorTutorialProps) {
  const styles = useSelectorTutorialStyles();
  const insets = useSafeAreaInsets();
  const [noVolver, setNoVolver] = useState(false);
  const [principal, ...otras] = OPCIONES_SELECTOR_TUTORIAL;

  return (
    <View style={[styles.pantalla, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 16 }]}>
      <Text style={styles.titulo} accessibilityRole="header">
        {T.elegirTitulo}
      </Text>
      <Text style={styles.subtitulo}>{T.elegirSubtitulo}</Text>
      <TarjetaSelectorTutorial opcion={principal} grande onPress={() => onElegir(principal.tipo)} />
      <View style={styles.fila}>
        {otras.map((o) => (
          <TarjetaSelectorTutorial key={o.tipo} opcion={o} onPress={() => onElegir(o.tipo)} />
        ))}
      </View>
      <View style={styles.pie}>
        <Pressable onPress={() => onCerrar(noVolver)} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.ahoraNo}>{T.ahoraNo}</Text>
        </Pressable>
        {conCasilla && <InterruptorTutorial valor={noVolver} onCambiar={setNoVolver} />}
      </View>
    </View>
  );
}
