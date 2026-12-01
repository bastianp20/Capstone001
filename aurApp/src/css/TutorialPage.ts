import { FUENTES, PALETA_CLARA, type Paleta, RADIOS } from '@/constants/constants';

import { crearEstilos } from './crearEstilos';

/** Fondo "vidrio" de las tarjetas flotantes: blanco translúcido (claro) o gris translúcido (oscuro). */
const vidrio = (COLORES: Paleta) => (COLORES === PALETA_CLARA ? 'rgba(255,255,255,0.78)' : 'rgba(26,31,38,0.82)');

// ─── CarruselTutorial ───
export const useCarruselTutorialStyles = crearEstilos((COLORES) => ({
  pantalla: {
    flex: 1,
    backgroundColor: COLORES.fondo,
  },
  arriba: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  saltar: {
    fontFamily: FUENTES.bold,
    fontSize: 14.5,
    color: COLORES.texto,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  abajo: {
    position: 'absolute',
    left: 24,
    right: 24,
    gap: 14,
  },
  filaBoton: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  botonAncho: {
    flex: 1,
  },
}));

// ─── LaminaTutorial ───
export const useLaminaTutorialStyles = crearEstilos((COLORES) => ({
  lamina: {
    flex: 1,
    overflow: 'hidden',
  },
  escena: {
    flex: 1,
  },
  textos: {
    gap: 10,
    paddingHorizontal: 24,
  },
  texto: {
    fontFamily: FUENTES.medium,
    fontSize: 16,
    lineHeight: 23,
    color: COLORES.textoSecundario,
    maxWidth: 320,
  },
}));

// ─── TituloDestacado ───
export const useTituloDestacadoStyles = crearEstilos((COLORES) => ({
  titulo: {
    fontFamily: FUENTES.extrabold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    color: COLORES.texto,
  },
  destacado: {
    color: COLORES.primarioOscuro,
  },
}));

// ─── BarraSegmentada ───
export const useBarraSegmentadaStyles = crearEstilos((COLORES) => ({
  barra: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  segmento: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORES.texto,
    opacity: 0.15,
  },
  segmentoLleno: {
    opacity: 0.9,
  },
}));

// ─── BotonAvanceTutorial ───
export const useBotonAvanceStyles = crearEstilos((COLORES) => ({
  redondo: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
  },
  anillo: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  circulo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.coral,
    boxShadow: '0 10px 24px rgba(255, 122, 89, 0.45)',
  },
  ancho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    paddingLeft: 26,
    paddingRight: 8,
    borderRadius: 32,
    backgroundColor: COLORES.coral,
    boxShadow: '0 10px 24px rgba(255, 122, 89, 0.45)',
  },
  textoAncho: {
    fontFamily: FUENTES.extrabold,
    fontSize: 17,
    color: COLORES.blanco,
  },
  flechaAncho: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  presionado: {
    transform: [{ scale: 0.96 }],
  },
}));

// ─── InterruptorTutorial ───
export const useInterruptorTutorialStyles = crearEstilos((COLORES) => ({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  texto: {
    fontFamily: FUENTES.semibold,
    fontSize: 14.5,
    color: COLORES.texto,
  },
}));

// ─── EscenaTutorial ───
export const useEscenaTutorialStyles = crearEstilos((COLORES) => ({
  escena: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroe: {
    width: 190,
    height: 190,
    borderRadius: 95,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES === PALETA_CLARA ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.07)',
    boxShadow: '0 24px 48px rgba(11, 59, 53, 0.16)',
  },
  arribaIzquierda: { position: 'absolute', top: '10%', left: 20 },
  arribaDerecha: { position: 'absolute', top: '8%', right: 20 },
  centroIzquierda: { position: 'absolute', top: '48%', left: 20 },
  centroDerecha: { position: 'absolute', top: '46%', right: 20 },
  abajo: { position: 'absolute', bottom: 18, left: 24, right: 24, alignItems: 'center' },
}));

// ─── IlustracionTutorial ───
export const useIlustracionTutorialStyles = crearEstilos((COLORES) => ({
  contenedor: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  // Marco "vidrio" con esquinas redondeadas: deja ver solo la franja de la ilustración
  marco: {
    overflow: 'hidden',
    borderRadius: RADIOS.xl,
    borderWidth: 1,
    borderColor: COLORES === PALETA_CLARA ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.12)',
    boxShadow: '0 24px 48px rgba(11, 59, 53, 0.18)',
  },
}));

// ─── TarjetaFlotante ───
export const useTarjetaFlotanteStyles = crearEstilos((COLORES) => ({
  // Efecto "vidrio": blanco translúcido con borde claro y sombra suave
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: vidrio(COLORES),
    boxShadow: '0 12px 28px rgba(11, 59, 53, 0.14)',
    maxWidth: 260,
  },
  columna: {
    flexShrink: 1,
    gap: 2,
  },
  titulo: {
    fontFamily: FUENTES.bold,
    fontSize: 14.5,
    color: COLORES.texto,
  },
  detalle: {
    fontFamily: FUENTES.medium,
    fontSize: 12.5,
    color: COLORES.textoSecundario,
  },
  icono: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.primarioSuave,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: vidrio(COLORES),
    fontFamily: FUENTES.bold,
    fontSize: 15,
    color: COLORES.texto,
    overflow: 'hidden',
  },
  chipElegido: {
    borderColor: COLORES.primario,
    borderWidth: 2,
    color: COLORES.primarioOscuro,
  },
  // Tarjeta con botón (urgencia, adopción, citas): textos a la izquierda y el botón tipo píldora a la derecha
  accion: {
    gap: 12,
    minWidth: 260,
    maxWidth: 340,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 10,
  },
  columnaAccion: {
    flex: 1,
  },
  botonAccion: {
    flexShrink: 0,
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19, // la mitad del alto (999 no siempre funciona en Android)
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.primario,
  },
  textoBotonAccion: {
    fontFamily: FUENTES.bold,
    fontSize: 14,
    color: COLORES.blanco,
  },
  progreso: {
    gap: 8,
    minWidth: 240,
  },
  qr: {
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 12px 28px rgba(11, 59, 53, 0.14)',
  },
  qrDetalle: {
    fontFamily: FUENTES.bold,
    fontSize: 12,
    color: '#0B7266',
  },
}));

// ─── SelectorTutorial ───
export const useSelectorTutorialStyles = crearEstilos((COLORES) => ({
  pantalla: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 18,
    backgroundColor: COLORES.fondo,
  },
  titulo: {
    fontFamily: FUENTES.extrabold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    color: COLORES.texto,
  },
  subtitulo: {
    fontFamily: FUENTES.medium,
    fontSize: 15.5,
    color: COLORES.textoSecundario,
    marginTop: -10,
  },
  fila: {
    flexDirection: 'row',
    gap: 12,
  },
  ahoraNo: {
    alignSelf: 'center',
    paddingVertical: 8,
    fontFamily: FUENTES.bold,
    fontSize: 15,
    color: COLORES.textoSecundario,
  },
  pie: {
    marginTop: 'auto',
    gap: 6,
  },
}));

// ─── TarjetaSelectorTutorial ───
// Bento de alto fijo: la grande arriba (ilustración a la derecha) y dos chicas abajo (ilustración abajo).
const ALTO_TARJETA_GRANDE = 216;
const ALTO_TARJETA_CHICA = 236;

export const useTarjetaSelectorStyles = crearEstilos((COLORES) => ({
  tarjeta: {
    padding: 18,
    borderRadius: RADIOS.xl,
    overflow: 'hidden',
  },
  grande: {
    height: ALTO_TARJETA_GRANDE,
  },
  chica: {
    flex: 1,
    height: ALTO_TARJETA_CHICA,
  },
  presionada: {
    transform: [{ scale: 0.98 }],
  },
  // La ilustración ocupa su cuadro y se sale un poco del borde, como asomándose
  imagenGrande: {
    position: 'absolute',
    right: -16,
    bottom: -6,
    width: ALTO_TARJETA_GRANDE - 20,
    height: ALTO_TARJETA_GRANDE - 20,
  },
  imagenChica: {
    position: 'absolute',
    left: 4,
    right: 4,
    bottom: 4,
    height: ALTO_TARJETA_CHICA * 0.56,
  },
  iconoGrande: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    opacity: 0.9,
  },
  iconoChico: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 26,
    alignItems: 'center',
    opacity: 0.9,
  },
  textos: {
    gap: 4,
  },
  textosGrande: {
    maxWidth: '48%',
    gap: 8,
  },
  titulo: {
    fontFamily: FUENTES.extrabold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: -0.3,
    color: COLORES.texto,
  },
  tituloGrande: {
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.6,
  },
  texto: {
    fontFamily: FUENTES.medium,
    fontSize: 12.5,
    lineHeight: 17,
    color: COLORES.textoSecundario,
  },
  flecha: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORES.superficie,
    boxShadow: '0 6px 16px rgba(11, 59, 53, 0.18)',
  },
  flechaGrande: {
    left: 18,
    bottom: 18,
  },
  flechaChica: {
    right: 12,
    bottom: 12,
  },
}));
