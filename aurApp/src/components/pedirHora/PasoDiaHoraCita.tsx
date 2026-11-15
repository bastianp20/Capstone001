import { Text, View } from 'react-native';

import { EstadoCarga } from '@/components/ui/EstadoCarga';
import { EstadoVacio } from '@/components/ui/EstadoVacio';
import { GrupoCampo } from '@/components/ui/GrupoCampo';
import { SelectorPildoras } from '@/components/ui/SelectorPildoras';
import { TEXTOS_CARGA, TEXTOS_PEDIR_HORA as T } from '@/constants/constants';
import { usePasosPedirHoraStyles } from '@/css/PedirHoraPage';
import type { PasoDiaHoraCitaProps } from '@/interfaces';

import { GrillaDias } from './GrillaDias';
import { GrillaHoras } from './GrillaHoras';
import { InfoLugarCita } from './InfoLugarCita';

/**
 * Paso 3: con quién (si es un centro), el día y la hora. Los días y horas son las horas
 * libres reales del profesional (migración 57); si nadie publicó horario, los del centro.
 */
export function PasoDiaHoraCita(p: PasoDiaHoraCitaProps) {
  const styles = usePasosPedirHoraStyles();
  return (
    <View style={styles.paso}>
      <Text style={styles.lugar}>{T.dondeAtender(p.lugar)}</Text>
      <InfoLugarCita {...p.infoLugar} />
      {p.opcionesVeterinario.length > 0 && (
        <GrupoCampo titulo={T.veterinario} ayuda={p.ayudaVeterinario}>
          <SelectorPildoras opciones={p.opcionesVeterinario} seleccionado={p.veterinario} onSeleccionar={p.onVeterinario} />
        </GrupoCampo>
      )}
      {p.cargandoHoras ? (
        <EstadoCarga texto={T.cargandoHoras} />
      ) : p.errorHoras ? (
        <EstadoVacio icono="cancelar" titulo={T.errorHoras} textoAccion={TEXTOS_CARGA.reintentar} onAccion={p.onReintentarHoras} />
      ) : (
        <GrupoCampo titulo={T.dia} ayuda={p.ayudaDia}>
          <GrillaDias dias={p.dias} seleccionado={p.fecha} onElegir={p.onFecha} />
        </GrupoCampo>
      )}
      {!p.cargandoHoras && !p.errorHoras && p.fecha && (
        <GrupoCampo titulo={T.hora} ayuda={p.horas.length === 0 ? T.sinHoras : undefined}>
          <GrillaHoras horas={p.horas} seleccionada={p.hora} onElegir={p.onHora} />
        </GrupoCampo>
      )}
    </View>
  );
}
