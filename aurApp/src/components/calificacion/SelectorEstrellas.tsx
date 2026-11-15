import { Pressable, View } from 'react-native';

import { Icono } from '@/components/ui/Icono';
import { COLOR_ESTRELLA, MAX_ESTRELLAS, TEXTOS_CALIFICACION as T } from '@/constants/constants';
import { useColores } from '@/context/TemaContext';
import { useEstrellasStyles } from '@/css/CalificacionPage';
import type { SelectorEstrellasProps } from '@/interfaces';

const NUMEROS = Array.from({ length: MAX_ESTRELLAS }, (_, i) => i + 1);

/** De 1 a 5 estrellas grandes para tocar. */
export function SelectorEstrellas({ valor, onCambiar, deshabilitado = false }: SelectorEstrellasProps) {
  const COLORES = useColores();
  const styles = useEstrellasStyles();
  return (
    <View style={styles.selector} accessibilityRole="radiogroup" accessibilityLabel={T.estrellasEtiqueta}>
      {NUMEROS.map((n) => {
        const llena = n <= valor;
        return (
          <Pressable
            key={n}
            onPress={() => onCambiar(n)}
            disabled={deshabilitado}
            hitSlop={4}
            style={styles.boton}
            accessibilityRole="radio"
            accessibilityState={{ selected: n === valor, disabled: deshabilitado }}
            accessibilityLabel={T.estrella(n)}>
            <Icono nombre="estrella" tamano={42} color={llena ? COLOR_ESTRELLA : COLORES.bordeCampo} relleno={llena} />
          </Pressable>
        );
      })}
    </View>
  );
}
