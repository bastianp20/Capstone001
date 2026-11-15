import { useEffect, useState } from 'react';

import { generarQrCalificacion } from '@/Api/postInfo';
import type { QrCalificacion } from '@/interfaces';
import { segundosHasta } from '@/lib/calificaciones';

/**
 * El QR para que el dueño califique una cita ya terminada (migración 58), igual que en la web.
 * Lo pide al abrirse y cada vez que se llama a generar(); lleva la cuenta regresiva hasta que vence (30 minutos).
 */
export function useQrCalificacion(citaId: number) {
  const [pedido, setPedido] = useState(0);
  const [resultado, setResultado] = useState<{ pedido: number; qr?: QrCalificacion; error?: string }>({ pedido: -1 });
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    let activo = true; // si la pantalla se cierra antes de que responda, no se actualiza nada
    generarQrCalificacion(citaId)
      .then((qr) => activo && setResultado({ pedido, qr }))
      .catch((e: unknown) => activo && setResultado({ pedido, error: e instanceof Error ? e.message : String(e) }));
    return () => {
      activo = false;
    };
  }, [citaId, pedido]);

  // Reloj para la cuenta regresiva
  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(reloj);
  }, []);

  const cargando = resultado.pedido !== pedido;
  const restante = resultado.qr ? segundosHasta(resultado.qr.venceEn, new Date(ahora)) : 0;
  return {
    qr: cargando ? null : (resultado.qr ?? null),
    error: cargando ? null : (resultado.error ?? null),
    cargando,
    restante,
    vencido: !cargando && !!resultado.qr && restante === 0,
    generar: () => setPedido((p) => p + 1),
  };
}
