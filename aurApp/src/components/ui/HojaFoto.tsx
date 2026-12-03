import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { MensajeFormulario } from '@/components/formulario/MensajeFormulario';
import { TEXTOS_HOJA_FOTO as T } from '@/constants/constants';
import { useColores } from '@/context/TemaContext';
import { useHojaFotoStyles } from '@/css/Compartido';
import type { HojaFotoProps } from '@/interfaces';

import { HojaInferior } from './HojaInferior';
import { OpcionHoja } from './OpcionHoja';

/** Hoja para una foto (perfil o mascota): vista previa, tomar, elegir de la galería o quitar. */
export function HojaFoto({ visible, titulo, ayuda, vista, conFoto, ocupado, error, onTomar, onElegir, onQuitar, onCerrar }: HojaFotoProps) {
  const COLORES = useColores();
  const styles = useHojaFotoStyles();
  return (
    <HojaInferior visible={visible} titulo={titulo} onCerrar={onCerrar}>
      <View style={styles.vista}>
        {vista}
        {ocupado && (
          <View style={styles.cargando}>
            <ActivityIndicator color={COLORES.blanco} />
          </View>
        )}
      </View>
      <View style={styles.fila}>
        <OpcionHoja icono="camara" texto={T.tomar} tono="menta" onPress={onTomar} deshabilitada={ocupado} />
        <OpcionHoja icono="imagen" texto={T.elegir} tono="lavanda" onPress={onElegir} deshabilitada={ocupado} />
      </View>
      {conFoto && <OpcionHoja icono="papelera" texto={T.quitar} tono="peligro" onPress={onQuitar} deshabilitada={ocupado} />}
      <MensajeFormulario tipo="error" texto={error} />
      <Text style={styles.ayuda}>{ocupado ? T.guardando : ayuda}</Text>
      <Pressable onPress={onCerrar} disabled={ocupado} accessibilityRole="button" style={styles.cancelar}>
        <Text style={styles.cancelarTexto}>{T.cancelar}</Text>
      </Pressable>
    </HojaInferior>
  );
}
