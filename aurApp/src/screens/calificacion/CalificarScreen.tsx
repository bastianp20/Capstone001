import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { SelectorEstrellas } from '@/components/calificacion/SelectorEstrellas';
import { BotonPrincipal } from '@/components/formulario/BotonPrincipal';
import { CampoTexto } from '@/components/formulario/CampoTexto';
import { MensajeFormulario } from '@/components/formulario/MensajeFormulario';
import { AvatarPersona } from '@/components/ui/AvatarPersona';
import { EstadoCarga } from '@/components/ui/EstadoCarga';
import { EstadoVacio } from '@/components/ui/EstadoVacio';
import { PantallaFormulario } from '@/components/ui/PantallaFormulario';
import { MAX_CARACTERES_COMENTARIO_CALIFICACION, TEXTOS_CALIFICACION as T } from '@/constants/constants';
import { useCalificacionStyles } from '@/css/CalificacionPage';
import { useCalificarAtencion } from '@/hooks/useCalificarAtencion';
import { formatFechaHoraCita } from '@/lib/fechas';

const volverAlInicio = () => router.navigate('/');
const escanearOtro = () => router.replace('/calificar');

/** Dueño: califica la atención del código escaneado (también se abre con el enlace aurapp://calificar/<código>). */
export default function CalificarScreen() {
  const styles = useCalificacionStyles();
  const { token } = useLocalSearchParams<{ token: string }>();
  const c = useCalificarAtencion(token);
  const conFormulario = !!c.datos && c.datos.estado === 'pendiente' && !c.enviada;

  const contenido = () => {
    if (c.cargando) return <EstadoCarga />;
    if (c.errorCarga) return <EstadoVacio icono="cancelar" titulo={c.errorCarga} textoAccion={T.escanearOtro} onAccion={escanearOtro} />;
    if (!c.datos) return null;
    if (c.enviada) return <EstadoVacio icono="check" titulo={T.gracias} detalle={T.graciasDetalle} textoAccion={T.volverInicio} onAccion={volverAlInicio} />;
    if (c.datos.estado === 'calificada') return <EstadoVacio icono="check" titulo={T.yaCalificada} textoAccion={T.volverInicio} onAccion={volverAlInicio} />;
    if (c.datos.estado === 'vencido') return <EstadoVacio icono="relojArena" titulo={T.qrVencido} textoAccion={T.escanearOtro} onAccion={escanearOtro} />;

    const d = c.datos;
    return (
      <View style={styles.cuerpo}>
        <View style={styles.cabecera}>
          <AvatarPersona nombre={d.veterinario} fotoUrl={d.fotoUrl} tamano={72} />
          <Text style={styles.pregunta}>{T.pregunta(d.veterinario)}</Text>
          <Text style={styles.detalle}>{T.detalle(d.mascota, formatFechaHoraCita(d.fechaHora), d.centro)}</Text>
        </View>
        <SelectorEstrellas valor={c.estrellas} onCambiar={c.elegirEstrellas} deshabilitado={c.enviando} />
        <CampoTexto
          etiqueta={T.comentario}
          icono="editar"
          placeholder={T.comentarioPlaceholder}
          value={c.comentario}
          onChangeText={c.setComentario}
          maxLength={MAX_CARACTERES_COMENTARIO_CALIFICACION}
          multiline
          ayuda={`${c.comentario.length}/${MAX_CARACTERES_COMENTARIO_CALIFICACION}`}
        />
      </View>
    );
  };

  return (
    <PantallaFormulario
      titulo={T.titulo}
      pie={
        conFormulario ? (
          <View style={styles.pie}>
            <MensajeFormulario tipo="error" texto={c.error} />
            <BotonPrincipal texto={T.enviar} textoCargando={T.enviando} cargando={c.enviando} onPress={c.enviar} />
          </View>
        ) : undefined
      }>
      {contenido()}
    </PantallaFormulario>
  );
}
