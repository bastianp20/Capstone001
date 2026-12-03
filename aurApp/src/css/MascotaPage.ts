import { FUENTES } from '@/constants/constants';

import { crearEstilos } from './crearEstilos';
// ─── FormularioMascota ───
export const useFormularioMascotaStyles = crearEstilos(() => ({
  formulario: {
    gap: 16,
  },
}));

// ─── CampoFotoMascota ───
export const useCampoFotoMascotaStyles = crearEstilos((COLORES) => ({
  contenedor: {
    alignSelf: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  camara: {
    position: 'absolute',
    right: -2,
    bottom: 2,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 3,
    borderColor: COLORES.superficie,
    backgroundColor: COLORES.coral,
  },
  texto: {
    fontFamily: FUENTES.bold,
    fontSize: 14,
    color: COLORES.primario,
  },
}));
