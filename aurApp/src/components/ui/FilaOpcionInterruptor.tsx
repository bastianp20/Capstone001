import { Switch, Text, View } from 'react-native';

import { useColores, useTonosTarjeta } from '@/context/TemaContext';
import { useFilaOpcionStyles } from '@/css/Compartido';
import type { FilaOpcionInterruptorProps } from '@/interfaces';

import { CirculoIcono } from './CirculoIcono';

/** Como FilaOpcion, pero con un interruptor a la derecha (ajustes de sí/no dentro de una lista). */
export function FilaOpcionInterruptor({ icono, tono, texto, valor, onCambiar }: FilaOpcionInterruptorProps) {
  const COLORES = useColores();
  const TONOS_TARJETA = useTonosTarjeta();
  const styles = useFilaOpcionStyles();
  const colores = TONOS_TARJETA[tono];
  return (
    <View style={[styles.fila, styles.separador]}>
      <CirculoIcono icono={icono} tamano={40} tamanoIcono={20} colorIcono={colores.icono} colorFondo={colores.fondo} />
      <Text style={styles.texto} numberOfLines={1}>
        {texto}
      </Text>
      <Switch
        value={valor}
        onValueChange={onCambiar}
        trackColor={{ false: COLORES.bordeCampo, true: COLORES.primario }}
        thumbColor={COLORES.blanco}
        accessibilityLabel={texto}
      />
    </View>
  );
}
