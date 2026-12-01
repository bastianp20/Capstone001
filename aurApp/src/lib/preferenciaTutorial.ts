import AsyncStorage from '@react-native-async-storage/async-storage';

import { CLAVE_TUTORIAL_OCULTO } from '@/constants/constants';
import type { ClaveTutorial, EstadoTutorial } from '@/interfaces';

// "No volver a mostrar" del tutorial: vive en este teléfono (por ahora una sola marca, la del tutorial al abrir la app).
// Es un pequeño almacén compartido: el tutorial y el interruptor de Perfil ven lo mismo al instante.
// También recuerda si el tutorial ya se mostró en esta apertura de la app (eso no se guarda).
// Cada cambio crea un objeto de estado NUEVO: useSyncExternalStore (y el React Compiler) solo
// vuelven a pintar cuando cambia la referencia, así que nunca se modifica el estado en su lugar.

const CLAVES: readonly ClaveTutorial[] = ['inicio', 'dueno', 'veterinario', 'centro'];

let estado: EstadoTutorial = {
  cargado: false,
  mostradoEnEstaApertura: false,
  abiertoAMano: false,
  ocultos: { inicio: false, dueno: false, veterinario: false, centro: false },
};
const oyentes = new Set<() => void>();

const actualizar = (cambios: Partial<EstadoTutorial>) => {
  estado = { ...estado, ...cambios };
  oyentes.forEach((o) => o());
};
const claveGuardada = (clave: ClaveTutorial) => `${CLAVE_TUTORIAL_OCULTO}:${clave}`;

let cargando: Promise<void> | null = null;
const cargar = () => {
  cargando ??= AsyncStorage.multiGet(CLAVES.map(claveGuardada))
    .then((pares) => {
      const ocultos = { ...estado.ocultos };
      pares.forEach(([, valor], i) => (ocultos[CLAVES[i]] = valor === '1'));
      actualizar({ ocultos, cargado: true });
    })
    .catch(() => actualizar({ cargado: true }));
  return cargando;
};

export const suscribirTutorial = (oyente: () => void) => {
  oyentes.add(oyente);
  cargar();
  return () => {
    oyentes.delete(oyente);
  };
};

/** El estado actual (para useSyncExternalStore). */
export const leerEstadoTutorial = () => estado;

export const cambiarTutorialOculto = (clave: ClaveTutorial, oculto: boolean) => {
  actualizar({ ocultos: { ...estado.ocultos, [clave]: oculto } });
  const guardar = oculto ? AsyncStorage.setItem(claveGuardada(clave), '1') : AsyncStorage.removeItem(claveGuardada(clave));
  guardar.catch(() => undefined);
};

/** Al cerrar el tutorial (solo o abierto a mano): no se vuelve a abrir solo en esta apertura. */
export const cerrarTutorial = () => actualizar({ mostradoEnEstaApertura: true, abiertoAMano: false });

/** "¿Cómo funciona AuraPet?" (login) y "Ver tutorial ahora" (Perfil): lo abre aunque esté apagado. */
export const abrirTutorialAhora = () => actualizar({ abiertoAMano: true });
