import { useFlujoTutorial } from '@/hooks/useFlujoTutorial';
import type { FlujoTutorialProps } from '@/interfaces';

import { CarruselTutorial } from './CarruselTutorial';
import { SelectorTutorial } from './SelectorTutorial';

/** Elegir qué tutorial ver (si no viene elegido) y mostrarlo. Lo usan el tutorial al abrir la app y Perfil. */
export function FlujoTutorial({ inicial, conCasilla, onCerrar }: FlujoTutorialProps) {
  const flujo = useFlujoTutorial(inicial);
  if (!flujo.tipo) return <SelectorTutorial conCasilla={conCasilla} onElegir={flujo.elegir} onCerrar={onCerrar} />;
  return <CarruselTutorial key={flujo.tipo} tipo={flujo.tipo} conCasilla={conCasilla} onCerrar={onCerrar} />;
}
