import { Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { EstrellasFijas } from '@/components/calificacion/EstrellasFijas';
import { BarraProgreso } from '@/components/ui/BarraProgreso';
import { Icono } from '@/components/ui/Icono';
import { useColores } from '@/context/TemaContext';
import { useEscenaTutorialStyles, useTarjetaFlotanteStyles } from '@/css/TutorialPage';
import type { TarjetaEscena, TarjetaFlotanteProps } from '@/interfaces';

const RETRASO_BASE = 180;
const RETRASO_POR_TARJETA = 140;

/** Un trocito de la app real flotando sobre la escena; aparece de abajo hacia arriba, una tras otra. */
export function TarjetaFlotante({ tarjeta, orden }: TarjetaFlotanteProps) {
  const posiciones = useEscenaTutorialStyles();
  return (
    <Animated.View
      style={posiciones[tarjeta.posicion]}
      entering={FadeInDown.delay(RETRASO_BASE + orden * RETRASO_POR_TARJETA).springify().damping(16)}>
      <Contenido tarjeta={tarjeta} />
    </Animated.View>
  );
}

function Contenido({ tarjeta: t }: { tarjeta: TarjetaEscena }) {
  const COLORES = useColores();
  const styles = useTarjetaFlotanteStyles();
  switch (t.tipo) {
    case 'texto':
      return (
        <View style={styles.tarjeta}>
          {t.icono && (
            <View style={styles.icono}>
              <Icono nombre={t.icono} tamano={17} color={COLORES.primario} />
            </View>
          )}
          <View style={styles.columna}>
            <Text style={styles.titulo} numberOfLines={1}>
              {t.titulo}
            </Text>
            {t.detalle && <Text style={styles.detalle}>{t.detalle}</Text>}
          </View>
        </View>
      );
    case 'chips':
      return (
        <View style={styles.chips}>
          {t.chips.map((c, i) => (
            <Text key={c} style={[styles.chip, i === t.elegido && styles.chipElegido]}>
              {c}
            </Text>
          ))}
        </View>
      );
    case 'estrellas':
      return (
        <View style={styles.tarjeta}>
          <EstrellasFijas estrellas={t.valor} tamano={26} />
          {t.detalle && <Text style={styles.titulo}>{t.detalle}</Text>}
        </View>
      );
    case 'accion':
      return (
        <View style={[styles.tarjeta, styles.accion]}>
          <View style={[styles.columna, styles.columnaAccion]}>
            <Text style={styles.titulo} numberOfLines={1}>
              {t.titulo}
            </Text>
            <Text style={styles.detalle}>{t.detalle}</Text>
          </View>
          <View style={styles.botonAccion}>
            <Text style={styles.textoBotonAccion} numberOfLines={1}>
              {t.boton}
            </Text>
          </View>
        </View>
      );
    case 'progreso':
      return (
        <View style={[styles.tarjeta, styles.progreso]}>
          <Text style={styles.titulo}>
            {t.titulo} · {Math.round(t.valor * 100)}%
          </Text>
          <BarraProgreso progreso={t.valor} />
        </View>
      );
    case 'qr':
      return (
        <View style={styles.qr}>
          <QRCode value="aurapet" size={92} color="#000000" backgroundColor="#FFFFFF" />
          <Text style={styles.qrDetalle}>{t.detalle}</Text>
        </View>
      );
  }
}
