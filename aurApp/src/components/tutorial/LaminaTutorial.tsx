import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FondoDegradado } from '@/components/ui/FondoDegradado';
import { DEGRADADOS_TUTORIAL } from '@/constants/constants';
import { useTema } from '@/context/TemaContext';
import { useLaminaTutorialStyles } from '@/css/TutorialPage';
import type { LaminaTutorialProps } from '@/interfaces';

import { EscenaTutorial } from './EscenaTutorial';
import { TituloDestacado } from './TituloDestacado';

const ALTO_ARRIBA = 56; // barra de avance y "Saltar"
const ALTO_ABAJO = 150; // botón y "No volver a mostrar"

/** Una lámina a pantalla completa: degradado, escena arriba y el título con su frase abajo. */
export function LaminaTutorial({ lamina, activa, ancho }: LaminaTutorialProps) {
  const styles = useLaminaTutorialStyles();
  const { esOscuro } = useTema();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.lamina, { width: ancho, paddingTop: insets.top + ALTO_ARRIBA, paddingBottom: insets.bottom + ALTO_ABAJO }]}>
      <FondoDegradado colores={DEGRADADOS_TUTORIAL[esOscuro ? 'oscuro' : 'claro'][lamina.tono]} conBrillo />
      <View style={styles.escena}>
        <EscenaTutorial escena={lamina.escena} tono={lamina.tono} activa={activa} />
      </View>
      <View style={styles.textos}>
        <TituloDestacado texto={lamina.titulo} />
        <Text style={styles.texto}>{lamina.texto}</Text>
      </View>
    </View>
  );
}
