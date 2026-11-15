import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { EscanerQr } from '@/components/calificacion/EscanerQr';
import { MensajeFormulario } from '@/components/formulario/MensajeFormulario';
import { PantallaFormulario } from '@/components/ui/PantallaFormulario';
import { TEXTOS_CALIFICACION as T } from '@/constants/constants';
import { useCalificacionStyles } from '@/css/CalificacionPage';
import { tokenDesdeQr } from '@/lib/calificaciones';

/** Dueño: escanea el QR que le muestra el veterinario y pasa a calificar. */
export default function EscanearCalificacionScreen() {
  const styles = useCalificacionStyles();
  const [error, setError] = useState('');
  const leido = useRef(false); // la cámara avisa varias veces por segundo: se navega una sola vez

  const alLeer = (texto: string) => {
    if (leido.current) return;
    const token = tokenDesdeQr(texto);
    if (!token) return setError(T.qrNoValido);
    leido.current = true;
    router.replace({ pathname: '/calificar/[token]', params: { token } });
  };

  return (
    <PantallaFormulario titulo={T.tituloEscanear} subtitulo={T.subtituloEscanear}>
      <View style={styles.cuerpo}>
        <EscanerQr onLeido={alLeer} />
        <MensajeFormulario tipo="error" texto={error} />
      </View>
    </PantallaFormulario>
  );
}
