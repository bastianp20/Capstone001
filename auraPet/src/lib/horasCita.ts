// Cálculos de "Solicitar cita" con horas libres (migración 57). Sin estado.
import { formatHora24, fechaEnChile, diaSemanaDeFecha } from "./fechas";
import { textoHorario } from "./centroAdmin";
import { TEXTOS_SOLICITAR_CITA as T } from "../constants";
import type { HoraLibre, HorarioCentro } from "../interfaces";

/** Un momento de la base ("2026-11-16T12:00:00+00:00") → hora libre en hora de Chile. */
export const horaLibreDesdeIso = (iso: string): HoraLibre => ({ fecha: fechaEnChile(iso), hora: formatHora24(iso), inicio: iso });

/** Ayuda para la hora a mano: qué horario tiene el centro el día elegido (null si no hay día). */
export const textoHorarioDelDia = (horarios: HorarioCentro[], fecha: string): string | null => {
  if (!fecha) return null;
  if (horarios.length === 0) return T.centroSinHorario;
  const h = horarios.find((x) => x.diaSemana === diaSemanaDeFecha(fecha));
  return h ? T.horarioDelDia(textoHorario(h)) : T.centroNoAtiende;
};
