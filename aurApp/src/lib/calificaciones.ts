// Cálculos de "Calificar al veterinario con QR" (migración 58). Sin estado.
import { DIAS_PARA_CALIFICAR, PREFIJO_QR_CALIFICACION, TEXTOS_CALIFICACION as T } from '@/constants/constants';
import type { EstadoCita } from '@/interfaces';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Lo que va dentro del QR: aurapp://calificar/<código>. */
export const contenidoQrCalificacion = (token: string): string => `${PREFIJO_QR_CALIFICACION}${token}`;

/** El código que trae un QR leído con la cámara, o null si no es un QR para calificar de AuraPet. */
export const tokenDesdeQr = (texto: string): string | null => {
  const limpio = texto.trim();
  if (!limpio.toLowerCase().startsWith(PREFIJO_QR_CALIFICACION)) return null;
  const token = limpio.slice(PREFIJO_QR_CALIFICACION.length).replace(/\/$/, '');
  return UUID.test(token) ? token.toLowerCase() : null;
};

/** "★ 4,8 (23)", o null si todavía no tiene calificaciones. */
export const textoPromedio = (promedio: number | null | undefined, cantidad: number | undefined): string | null =>
  promedio !== null && promedio !== undefined && cantidad ? T.promedio(promedio, cantidad) : null;

/** "Dra. Pérez · ★ 4,8 (23)" (o solo el texto si no tiene calificaciones). */
export const conPromedio = (texto: string, promedio: number | null | undefined, cantidad: number | undefined): string => {
  const p = textoPromedio(promedio, cantidad);
  return p ? `${texto} · ${p}` : texto;
};

/** ¿Mostrar "Por calificar"? Atendida, sin calificar y de hace 7 días o menos (después la base ya no deja). */
export const estaPorCalificar = (estado: EstadoCita, fechaHora: string, calificacion: number | null, ahora: Date = new Date()): boolean =>
  estado === 'completada' &&
  calificacion === null &&
  ahora.getTime() - new Date(fechaHora).getTime() <= DIAS_PARA_CALIFICAR * 24 * 60 * 60 * 1000;

/** Segundos que faltan hasta un momento (0 si ya pasó). */
export const segundosHasta = (iso: string, ahora: Date = new Date()): number =>
  Math.max(0, Math.round((new Date(iso).getTime() - ahora.getTime()) / 1000));

/** 125 → "2:05". */
export const formatoMinutos = (segundos: number): string => `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
