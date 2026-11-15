import { useEffect, useState } from 'react';

import { getDatosCalificacion } from '@/Api/getInfo';
import { calificarAtencion } from '@/Api/postInfo';
import { TEXTOS_CALIFICACION as T } from '@/constants/constants';
import { useDatosDueno } from '@/context/DatosDuenoContext';
import type { DatosCalificacion } from '@/interfaces';

import { useAccion } from './useAccion';

/** El dueño califica una atención con el código del QR: carga la atención, elige estrellas, comenta y envía. */
export function useCalificarAtencion(token: string) {
  // Los mensajes de la base ("Esta atención es de otra cuenta…") se muestran tal cual, por eso no se usa useConsulta.
  const [carga, setCarga] = useState<{ datos?: DatosCalificacion; error?: string } | null>(null);
  const [estrellas, setEstrellas] = useState(0);
  const [comentario, setComentario] = useState('');
  const [enviada, setEnviada] = useState(false);
  const { ejecutar, ocupado, error, setError } = useAccion();
  const { recargar } = useDatosDueno();

  useEffect(() => {
    let activo = true;
    getDatosCalificacion(token)
      .then((datos) => activo && setCarga({ datos }))
      .catch((e: unknown) => activo && setCarga({ error: e instanceof Error && e.message ? e.message : T.errorAbrir }));
    return () => {
      activo = false;
    };
  }, [token]);

  const enviar = async () => {
    if (!estrellas) return setError(T.faltanEstrellas);
    const ok = await ejecutar(() => calificarAtencion(token, estrellas, comentario), T.errorEnviar);
    if (!ok) return;
    setEnviada(true);
    recargar(); // se quita "Por calificar" de Mis citas
  };

  return {
    cargando: !carga,
    errorCarga: carga?.error ?? '',
    datos: carga?.datos ?? null,
    estrellas,
    elegirEstrellas: (n: number) => {
      setEstrellas(n);
      setError('');
    },
    comentario,
    setComentario,
    enviar,
    enviando: ocupado,
    error,
    enviada,
  };
}
