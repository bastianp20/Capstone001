import { Text, View } from 'react-native';

import { EstrellasFijas } from '@/components/calificacion/EstrellasFijas';
import { FilaCalificacionRecibida } from '@/components/calificacion/FilaCalificacionRecibida';
import { EstadoCarga } from '@/components/ui/EstadoCarga';
import { EstadoVacio } from '@/components/ui/EstadoVacio';
import { PantallaFormulario } from '@/components/ui/PantallaFormulario';
import { TituloSeccion } from '@/components/ui/TituloSeccion';
import { TEXTOS_CALIFICACION as T, TEXTOS_CARGA } from '@/constants/constants';
import { useMisCalificacionesStyles } from '@/css/CalificacionPage';
import { useMisCalificaciones } from '@/hooks/useMisCalificaciones';

/** Veterinario: su promedio, cuántas calificaciones tiene y los últimos comentarios (solo él los ve). */
export default function MisCalificacionesScreen() {
  const styles = useMisCalificacionesStyles();
  const { datos, cargando, error, recargar } = useMisCalificaciones();

  const contenido = () => {
    if (cargando) return <EstadoCarga />;
    if (error || !datos) return <EstadoVacio icono="cancelar" titulo={T.error} textoAccion={TEXTOS_CARGA.reintentar} onAccion={recargar} />;
    if (!datos.cantidad || datos.promedio === null) {
      return <EstadoVacio icono="estrella" titulo={T.sinCalificaciones} detalle={T.sinCalificacionesDetalle} />;
    }
    return (
      <View style={styles.cuerpo}>
        <View style={styles.resumen}>
          <Text style={styles.promedio}>{datos.promedio.toFixed(1).replace('.', ',')}</Text>
          <EstrellasFijas estrellas={Math.round(datos.promedio)} tamano={20} />
          <Text style={styles.cantidad}>{T.resumen(datos.cantidad)}</Text>
        </View>
        {datos.ultimas.length > 0 && (
          <>
            <TituloSeccion texto={T.ultimas} />
            <View style={styles.lista}>
              {datos.ultimas.map((c, i) => (
                <FilaCalificacionRecibida key={`${c.creadaEn}-${i}`} calificacion={c} />
              ))}
            </View>
          </>
        )}
      </View>
    );
  };

  return <PantallaFormulario titulo={T.misCalificaciones}>{contenido()}</PantallaFormulario>;
}
