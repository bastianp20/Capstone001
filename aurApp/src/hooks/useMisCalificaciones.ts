import { getMisCalificaciones } from '@/Api/getInfo';

import { useConsulta } from './useConsulta';

/** "Mis calificaciones" del veterinario: promedio, cantidad y los últimos comentarios. */
export const useMisCalificaciones = () => useConsulta(getMisCalificaciones, []);
