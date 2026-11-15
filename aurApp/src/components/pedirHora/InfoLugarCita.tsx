import { View } from 'react-native';

import { Etiqueta } from '@/components/ui/Etiqueta';
import { EtiquetaEstadoUci } from '@/components/urgencias/EtiquetaEstadoUci';
import { TEXTOS_URGENCIAS } from '@/constants/constants';
import { useColores } from '@/context/TemaContext';
import { useInfoLugarCitaStyles } from '@/css/PedirHoraPage';
import type { InfoLugarCitaProps } from '@/interfaces';

/** Sellos del lugar elegido al pedir hora: urgencias 24/7 y el estado de la UCI (en vivo o "sin información reciente"). */
export function InfoLugarCita({ urgencias247, estadoUci }: InfoLugarCitaProps) {
  const COLORES = useColores();
  const styles = useInfoLugarCitaStyles();
  if (!urgencias247 && !estadoUci) return null;
  return (
    <View style={styles.fila}>
      {urgencias247 && <Etiqueta texto={TEXTOS_URGENCIAS.urgencias247} colorFondo={COLORES.peligroSuave} colorTexto={COLORES.peligro} />}
      {estadoUci && <EtiquetaEstadoUci estado={estadoUci} ahora={new Date()} />}
    </View>
  );
}
