import { getHorasDisponibles } from '@/Api/getInfo';
import type { HorasDisponibles } from '@/interfaces';

import { useConsulta } from './useConsulta';

const SIN_CONSULTAR: HorasDisponibles = { conHorario: false, horas: [] };

/**
 * Horas libres para pedir hora (migración 57). Solo consulta cuando ya se eligió dónde
 * atenderse (activo); vuelve a consultar al cambiar de lugar o de profesional.
 */
export function useHorasDisponibles(centroId: number | null, veterinarioId: number | null, activo: boolean) {
  const { datos, cargando, error, recargar } = useConsulta(
    () => (activo ? getHorasDisponibles(centroId, veterinarioId) : Promise.resolve(SIN_CONSULTAR)),
    [centroId, veterinarioId, activo],
  );
  return { ...(datos ?? SIN_CONSULTAR), cargando: activo && cargando, error: !!error, recargar };
}
