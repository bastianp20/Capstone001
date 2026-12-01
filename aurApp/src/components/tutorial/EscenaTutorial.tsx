import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { Icono } from '@/components/ui/Icono';
import { COLOR_ICONO_TUTORIAL } from '@/constants/constants';
import { useEscenaTutorialStyles } from '@/css/TutorialPage';
import type { EscenaTutorialProps } from '@/interfaces';

import { IlustracionTutorial } from './IlustracionTutorial';
import { TarjetaFlotante } from './TarjetaFlotante';

/**
 * La parte de arriba de una lámina: la ilustración 3D (o, si aún no tiene una, un ícono grande) y encima
 * las tarjetas flotantes con trocitos de la app (salvo que la ilustración ya las traiga dibujadas). Se vuelve a montar cada vez que la lámina queda a la vista, para repetir la animación.
 */
export function EscenaTutorial({ escena, tono, activa }: EscenaTutorialProps) {
  const styles = useEscenaTutorialStyles();
  if (!activa) return <View style={styles.escena} />;
  const { ilustracion } = escena;
  const conTarjetas = !ilustracion?.traeTarjetas;
  return (
    <View style={styles.escena}>
      {ilustracion ? (
        <IlustracionTutorial ilustracion={ilustracion} />
      ) : (
        <Animated.View style={styles.heroe} entering={ZoomIn.springify().damping(14)}>
          <Icono nombre={escena.icono} tamano={92} color={COLOR_ICONO_TUTORIAL[tono]} grosor={1.6} />
        </Animated.View>
      )}
      {conTarjetas && escena.tarjetas.map((t, i) => <TarjetaFlotante key={i} tarjeta={t} orden={i} />)}
    </View>
  );
}
