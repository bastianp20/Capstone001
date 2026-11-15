import { router } from 'expo-router';
import { View } from 'react-native';

import { BotonPequeno } from '@/components/ui/BotonPequeno';
import { TEXTOS_CALIFICACION, TEXTOS_CITAS } from '@/constants/constants';
import { useAccionesCitaStyles } from '@/css/CitasPage';
import type { AccionesCitaProps } from '@/interfaces';
import { abrirEnMapa } from '@/lib/mapas';

/** "Cómo llegar" (si el centro tiene dirección), "Cancelar cita" (si todavía se puede) y "Calificar" (atendida y sin calificar). */
export function AccionesCita({ cita, cancelando, onCancelar }: AccionesCitaProps) {
  const styles = useAccionesCitaStyles();
  const { direccion } = cita;
  if (!direccion && !cita.puedeCancelar && !cita.porCalificar) return null;

  return (
    <View style={styles.fila}>
      {cita.porCalificar && (
        <BotonPequeno texto={TEXTOS_CALIFICACION.calificar} icono="estrella" variante="primario" onPress={() => router.push('/calificar')} />
      )}
      {direccion && <BotonPequeno texto={TEXTOS_CITAS.comoLlegar} icono="ubicacion" onPress={() => abrirEnMapa(direccion)} />}
      {cita.puedeCancelar && (
        <BotonPequeno texto={TEXTOS_CITAS.cancelar} variante="peligro" cargando={cancelando} onPress={() => onCancelar(cita)} />
      )}
    </View>
  );
}
