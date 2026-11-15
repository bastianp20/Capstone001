import { router, useLocalSearchParams } from 'expo-router';

import { CodigoQrCalificacion } from '@/components/calificacion/CodigoQrCalificacion';
import { BotonPrincipal } from '@/components/formulario/BotonPrincipal';
import { PantallaFormulario } from '@/components/ui/PantallaFormulario';
import { TEXTOS_CALIFICACION as T } from '@/constants/constants';

/** Veterinario: al terminar la atención (o desde la agenda), el QR para que el dueño lo califique. */
export default function QrCalificacionScreen() {
  const { id, mascota } = useLocalSearchParams<{ id: string; mascota?: string }>();
  return (
    <PantallaFormulario titulo={T.tituloQr} pie={<BotonPrincipal texto={T.listo} onPress={() => router.back()} />}>
      <CodigoQrCalificacion citaId={Number(id)} mascota={mascota ?? ''} />
    </PantallaFormulario>
  );
}
