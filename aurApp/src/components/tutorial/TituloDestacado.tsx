import { Text } from 'react-native';

import { useTituloDestacadoStyles } from '@/css/TutorialPage';
import type { TituloDestacadoProps } from '@/interfaces';
import { partesTitulo } from '@/lib/tutorial';

/** Título grande con la palabra entre *asteriscos* en verde. */
export function TituloDestacado({ texto }: TituloDestacadoProps) {
  const styles = useTituloDestacadoStyles();
  return (
    <Text style={styles.titulo} accessibilityRole="header">
      {partesTitulo(texto).map((p, i) => (
        <Text key={i} style={p.destacado ? styles.destacado : undefined}>
          {p.texto}
        </Text>
      ))}
    </Text>
  );
}
