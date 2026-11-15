import { FUENTES, RADIOS } from '@/constants/constants';

import { crearEstilos } from './crearEstilos';

// ─── SelectorEstrellas y EstrellasFijas ───
export const useEstrellasStyles = crearEstilos(() => ({
  selector: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  boton: {
    padding: 2,
  },
  fijas: {
    flexDirection: 'row',
    gap: 1,
  },
}));

// ─── CodigoQrCalificacion (veterinario) ───
export const useCodigoQrStyles = crearEstilos((COLORES) => ({
  contenedor: {
    alignItems: 'center',
    gap: 16,
    paddingTop: 8,
  },
  texto: {
    fontFamily: FUENTES.medium,
    fontSize: 15,
    lineHeight: 21,
    color: COLORES.texto,
    textAlign: 'center',
  },
  // El QR va siempre sobre blanco (también en modo oscuro) para que la cámara lo lea bien
  codigo: {
    padding: 12,
    borderRadius: RADIOS.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORES.borde,
  },
  codigoVencido: {
    opacity: 0.25,
  },
  cuenta: {
    fontFamily: FUENTES.bold,
    fontSize: 16,
    color: COLORES.primarioOscuro,
  },
  error: {
    fontFamily: FUENTES.semibold,
    fontSize: 14,
    color: COLORES.error,
    textAlign: 'center',
  },
}));

// ─── EscanerQr (dueño) ───
export const useEscanerQrStyles = crearEstilos((COLORES) => ({
  marco: {
    height: 340,
    borderRadius: RADIOS.lg,
    overflow: 'hidden',
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  camara: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  mira: {
    width: 220,
    height: 220,
    borderRadius: RADIOS.md,
    borderWidth: 3,
    borderColor: COLORES.blanco,
    pointerEvents: 'none',
  },
}));

// ─── EscanearCalificacionScreen / CalificarScreen / QrCalificacionScreen ───
export const useCalificacionStyles = crearEstilos((COLORES) => ({
  cuerpo: {
    gap: 16,
  },
  cabecera: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 4,
  },
  pregunta: {
    fontFamily: FUENTES.extrabold,
    fontSize: 20,
    color: COLORES.texto,
    textAlign: 'center',
  },
  detalle: {
    fontFamily: FUENTES.medium,
    fontSize: 13.5,
    color: COLORES.textoSecundario,
    textAlign: 'center',
  },
  pie: {
    gap: 8,
  },
}));

// ─── MisCalificacionesScreen ───
export const useMisCalificacionesStyles = crearEstilos((COLORES) => ({
  cuerpo: {
    gap: 16,
  },
  resumen: {
    alignItems: 'center',
    gap: 6,
    padding: 18,
    borderRadius: RADIOS.lg,
    backgroundColor: COLORES.superficie,
  },
  promedio: {
    fontFamily: FUENTES.extrabold,
    fontSize: 40,
    color: COLORES.texto,
  },
  cantidad: {
    fontFamily: FUENTES.medium,
    fontSize: 13.5,
    color: COLORES.textoSecundario,
  },
  lista: {
    gap: 10,
  },
}));

// ─── FilaCalificacionRecibida ───
export const useFilaCalificacionStyles = crearEstilos((COLORES) => ({
  fila: {
    gap: 6,
    padding: 14,
    borderRadius: RADIOS.md,
    backgroundColor: COLORES.superficie,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mascota: {
    flexShrink: 1,
    fontFamily: FUENTES.bold,
    fontSize: 14,
    color: COLORES.texto,
  },
  fecha: {
    fontFamily: FUENTES.medium,
    fontSize: 12,
    color: COLORES.textoSecundario,
  },
  comentario: {
    fontFamily: FUENTES.medium,
    fontSize: 14,
    lineHeight: 20,
    color: COLORES.texto,
  },
  sinComentario: {
    fontFamily: FUENTES.medium,
    fontSize: 13.5,
    fontStyle: 'italic',
    color: COLORES.textoSecundario,
  },
}));
