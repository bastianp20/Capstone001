import { Pressable, Text, View } from 'react-native';

import { TEXTOS_LOGIN } from '@/constants/constants';
import { usePieLoginStyles } from '@/css/LoginPage';
import type { PieLoginProps } from '@/interfaces';

export function PieLogin({ modo, onCambiarModo, onSolicitarCentro, onVerTutorial }: PieLoginProps) {
  const styles = usePieLoginStyles();
  const enIngresar = modo === 'ingresar';
  const { pie } = TEXTOS_LOGIN;

  return (
    <View style={styles.contenedor}>
      {modo !== 'recuperar' && (
        <Pressable
          onPress={() => onCambiarModo(enIngresar ? 'crear' : 'ingresar')}
          hitSlop={8}
          accessibilityRole="link"
          style={({ pressed }) => pressed && styles.presionado}>
          <Text style={styles.textoCuenta}>
            {enIngresar ? pie.sinCuenta : pie.conCuenta}{' '}
            <Text style={styles.enlaceCuenta}>{enIngresar ? pie.registrate : pie.ingresa}</Text>
          </Text>
        </Pressable>
      )}

      <Pressable
        onPress={onSolicitarCentro}
        hitSlop={8}
        accessibilityRole="link"
        style={({ pressed }) => pressed && styles.presionado}>
        <Text style={styles.textoCentro}>
          {pie.centro} <Text style={styles.enlaceCentro}>{pie.solicita}</Text>
        </Text>
      </Pressable>

      {/* Para quien saltó o apagó el tutorial: lo vuelve a abrir sin iniciar sesión */}
      <Pressable onPress={onVerTutorial} hitSlop={8} accessibilityRole="link" style={({ pressed }) => pressed && styles.presionado}>
        <Text style={styles.textoCentro}>
          {pie.tutorial} <Text style={styles.enlaceCentro}>{pie.verTutorial}</Text>
        </Text>
      </Pressable>
    </View>
  );
}
