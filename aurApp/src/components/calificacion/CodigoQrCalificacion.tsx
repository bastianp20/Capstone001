import { Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { BotonPequeno } from '@/components/ui/BotonPequeno';
import { EstadoCarga } from '@/components/ui/EstadoCarga';
import { EstadoVacio } from '@/components/ui/EstadoVacio';
import { TEXTOS_CALIFICACION as T } from '@/constants/constants';
import { useCodigoQrStyles } from '@/css/CalificacionPage';
import { useQrCalificacion } from '@/hooks/useQrCalificacion';
import type { CodigoQrCalificacionProps } from '@/interfaces';
import { contenidoQrCalificacion, formatoMinutos } from '@/lib/calificaciones';

/** El QR que el dueño escanea para calificar: cuenta regresiva de 30 minutos y, si venció, generar otro. */
export function CodigoQrCalificacion({ citaId, mascota }: CodigoQrCalificacionProps) {
  const styles = useCodigoQrStyles();
  const { qr, error, cargando, restante, vencido, generar } = useQrCalificacion(citaId);

  if (cargando) return <EstadoCarga texto={T.generandoQr} />;
  if (error) return <EstadoVacio icono="cancelar" titulo={error} textoAccion={T.generarOtro} onAccion={generar} />;
  if (!qr) return null;

  return (
    <View style={styles.contenedor}>
      <Text style={styles.texto}>{T.instruccionesQr(mascota)}</Text>
      <View style={[styles.codigo, vencido && styles.codigoVencido]} accessible accessibilityLabel={T.tituloQr}>
        <QRCode value={contenidoQrCalificacion(qr.token)} size={230} color="#000000" backgroundColor="#FFFFFF" />
      </View>
      {vencido ? (
        <>
          <Text style={styles.error}>{T.vencido}</Text>
          <BotonPequeno texto={T.generarOtro} icono="qr" variante="primario" onPress={generar} />
        </>
      ) : (
        <Text style={styles.cuenta}>{T.venceEn(formatoMinutos(restante))}</Text>
      )}
    </View>
  );
}
