import { useRef, useState } from 'react';
import type { FlatList, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import type { LaminaTutorial } from '@/interfaces';

/** El carrusel del tutorial: qué lámina se ve, avanzar con el botón o deslizando, y "No volver a mostrar". */
export function useCarruselTutorial(total: number, ancho: number) {
  const lista = useRef<FlatList<LaminaTutorial>>(null);
  const [actual, setActual] = useState(0);
  const [noVolver, setNoVolver] = useState(false);

  const alTerminarDeslizar = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const indice = Math.round(e.nativeEvent.contentOffset.x / ancho);
    setActual(Math.max(0, Math.min(total - 1, indice)));
  };

  const irA = (indice: number) => {
    lista.current?.scrollToIndex({ index: indice, animated: true });
    setActual(indice);
  };

  return {
    lista,
    actual,
    ultima: actual === total - 1,
    progreso: total ? (actual + 1) / total : 0,
    alTerminarDeslizar,
    siguiente: () => actual < total - 1 && irA(actual + 1),
    noVolver,
    setNoVolver,
  };
}
