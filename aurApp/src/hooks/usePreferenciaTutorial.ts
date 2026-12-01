import { useSyncExternalStore } from 'react';

import type { ClaveTutorial } from '@/interfaces';
import { cambiarTutorialOculto, leerEstadoTutorial, suscribirTutorial } from '@/lib/preferenciaTutorial';

/** "No volver a mostrar" de un tutorial (lo comparten el tutorial y el interruptor de Perfil). */
export function usePreferenciaTutorial(clave: ClaveTutorial) {
  const estado = useSyncExternalStore(suscribirTutorial, leerEstadoTutorial);
  return {
    cargado: estado.cargado,
    oculto: estado.ocultos[clave],
    yaMostrado: estado.mostradoEnEstaApertura,
    abiertoAMano: estado.abiertoAMano,
    cambiarOculto: (oculto: boolean) => cambiarTutorialOculto(clave, oculto),
  };
}
