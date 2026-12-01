import { useState } from 'react';

import type { TipoTutorial } from '@/interfaces';

/** Elegir qué tutorial ver (si no viene uno ya elegido) y volver a la pantalla para elegir con "atrás". */
export function useFlujoTutorial(inicial: TipoTutorial | null) {
  const [tipo, setTipo] = useState<TipoTutorial | null>(inicial);
  return {
    tipo,
    elegir: setTipo,
    /** true si volvió a la pantalla para elegir; false si no había a dónde volver (hay que cerrar). */
    atras: (): boolean => {
      if (tipo && inicial === null) {
        setTipo(null);
        return true;
      }
      return false;
    },
  };
}
