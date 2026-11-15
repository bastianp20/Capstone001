// Cálculos de "Calificar al veterinario con QR" (migración 58). Sin estado.
import { PREFIJO_QR_CALIFICACION, TEXTOS_CALIFICACION as T } from "../constants";

/** Lo que va dentro del QR: la app del dueño lo lee y saca el código. */
export const contenidoQrCalificacion = (token: string) => `${PREFIJO_QR_CALIFICACION}${token}`;

/** "★ 4,8 (23)", o null si todavía no tiene calificaciones. */
export const textoPromedio = (promedio: number | null | undefined, cantidad: number | undefined): string | null =>
  promedio !== null && promedio !== undefined && cantidad ? T.promedio(promedio, cantidad) : null;

/** Segundos que faltan hasta un momento (0 si ya pasó). */
export const segundosHasta = (iso: string, ahora: Date = new Date()): number =>
  Math.max(0, Math.round((new Date(iso).getTime() - ahora.getTime()) / 1000));

/** 125 → "2:05". */
export const formatoMinutos = (segundos: number): string =>
  `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
