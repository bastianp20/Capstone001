import { useId, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { FondoDegradadoProps } from '@/interfaces';

/** Fondo con degradado vertical (y, si se pide, dos manchas de luz suaves). Ocupa todo su contenedor. */
export function FondoDegradado({ colores: [arriba, abajo], conBrillo = false }: FondoDegradadoProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''); // los id de SVG no aceptan ":"
  // Se mide el contenedor: con width/height "100%" el SVG se quedaba con su primer tamaño
  // en Android y no cubría la tarjeta cuando esta crecía.
  const [tamano, setTamano] = useState<{ ancho: number; alto: number } | null>(null);
  const alMedir = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setTamano({ ancho: width, alto: height });
  };
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={alMedir}>
      {tamano && <Degradado id={id} arriba={arriba} abajo={abajo} conBrillo={conBrillo} ancho={tamano.ancho} alto={tamano.alto} />}
    </View>
  );
}

function Degradado({ id, arriba, abajo, conBrillo, ancho, alto }: { id: string; arriba: string; abajo: string; conBrillo: boolean; ancho: number; alto: number }) {
  return (
    <Svg width={ancho} height={alto}>
      <Defs>
        <LinearGradient id={`g${id}`} x1="0" y1="0" x2="0.3" y2="1">
          <Stop offset="0" stopColor={arriba} />
          <Stop offset="1" stopColor={abajo} />
        </LinearGradient>
        <RadialGradient id={`b${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#g${id})`} />
      {conBrillo && (
        <>
          <Circle cx="85%" cy="18%" r="38%" fill={`url(#b${id})`} />
          <Circle cx="5%" cy="62%" r="30%" fill={`url(#b${id})`} opacity={0.6} />
        </>
      )}
    </Svg>
  );
}
