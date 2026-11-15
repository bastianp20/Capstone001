import { Text, View } from 'react-native';

import { TEXTOS_CALIFICACION as T } from '@/constants/constants';
import { useFilaCalificacionStyles } from '@/css/CalificacionPage';
import type { FilaCalificacionRecibidaProps } from '@/interfaces';
import { cuandoFue } from '@/lib/fechas';

import { EstrellasFijas } from './EstrellasFijas';

/** Una calificación recibida: estrellas, mascota, cuándo y el comentario. */
export function FilaCalificacionRecibida({ calificacion: c }: FilaCalificacionRecibidaProps) {
  const styles = useFilaCalificacionStyles();
  return (
    <View style={styles.fila}>
      <View style={styles.cabecera}>
        <EstrellasFijas estrellas={c.estrellas} />
        <Text style={styles.fecha}>{cuandoFue(c.creadaEn)}</Text>
      </View>
      <Text style={styles.mascota} numberOfLines={1}>
        {c.mascota}
      </Text>
      {c.comentario ? <Text style={styles.comentario}>{c.comentario}</Text> : <Text style={styles.sinComentario}>{T.sinComentario}</Text>}
    </View>
  );
}
