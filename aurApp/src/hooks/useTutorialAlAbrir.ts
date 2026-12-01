import { cerrarTutorial } from '@/lib/preferenciaTutorial';

import { usePreferenciaTutorial } from './usePreferenciaTutorial';

/**
 * El tutorial: se abre solo apenas se abre la app (antes del login), una vez por apertura, hasta que se marque
 * "No volver a mostrar". También se abre a mano desde el login ("¿Cómo funciona AuraPet?") o desde Perfil.
 */
export function useTutorialAlAbrir() {
  const { cargado, oculto, yaMostrado, abiertoAMano, cambiarOculto } = usePreferenciaTutorial('inicio');
  const solo = cargado && !oculto && !yaMostrado;

  return {
    visible: solo || abiertoAMano,
    /** La casilla "No volver a mostrar" solo tiene sentido cuando se abrió solo. */
    conCasilla: solo && !abiertoAMano,
    cerrar: (noVolver: boolean) => {
      if (noVolver) cambiarOculto(true);
      cerrarTutorial();
    },
  };
}
