import { CameraView, useCameraPermissions } from 'expo-camera';
import { Linking, View } from 'react-native';

import { EstadoCarga } from '@/components/ui/EstadoCarga';
import { EstadoVacio } from '@/components/ui/EstadoVacio';
import { TEXTOS_CALIFICACION as T } from '@/constants/constants';
import { useEscanerQrStyles } from '@/css/CalificacionPage';
import type { EscanerQrProps } from '@/interfaces';

/** Cámara que lee códigos QR (pide el permiso; si se negó para siempre, lleva a los ajustes del teléfono). */
export function EscanerQr({ onLeido }: EscanerQrProps) {
  const styles = useEscanerQrStyles();
  const [permiso, pedirPermiso] = useCameraPermissions();

  if (!permiso) return <EstadoCarga texto={T.pidiendoPermiso} />;
  if (!permiso.granted) {
    return (
      <EstadoVacio
        icono="camara"
        titulo={T.sinPermiso}
        textoAccion={permiso.canAskAgain ? T.darPermiso : T.abrirAjustes}
        onAccion={permiso.canAskAgain ? pedirPermiso : () => Linking.openSettings()}
      />
    );
  }

  return (
    <View style={styles.marco}>
      <CameraView
        style={styles.camara}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => onLeido(data)}
      />
      <View style={styles.mira} />
    </View>
  );
}
