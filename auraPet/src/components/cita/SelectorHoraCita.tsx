import { useState } from "react";
import { DIAS_HORAS_LIBRES_CITA, PASO_HORA_CITA_SEGUNDOS, TEXTOS_SOLICITAR_CITA as T } from "../../constants";
import { useHorasDisponibles } from "../../hooks/useHorasDisponibles";
import { fechaDentroDe, formatDiaHora, isoDesdeFechaHora } from "../../lib/fechas";
import { textoHorarioDelDia } from "../../lib/horasCita";
import type { SelectorHoraCitaProps } from "../../interfaces";
import { SelectorHorasPorDia } from "../ui/SelectorHorasPorDia";
import styles from "../../css/cita/SelectorHoraCita.module.css";

// "Día y hora" al pedir cita. Si el profesional (o alguno del centro) publicó su
// horario, se elige entre sus horas libres; si nadie lo publicó, se escribe el
// día y la hora a mano, como antes. Avisa la hora elegida en ISO (o null).
export const SelectorHoraCita = ({ centroId, veterinarioId, pendiente, horariosCentro, valor, onCambiar }: SelectorHoraCitaProps) => {
  const { conHorario, horas, cargando, error } = useHorasDisponibles(centroId, veterinarioId, pendiente === null);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");

  const cambiarAMano = (nuevaFecha: string, nuevaHora: string) => {
    setFecha(nuevaFecha);
    setHora(nuevaHora);
    onCambiar(nuevaFecha && nuevaHora ? isoDesdeFechaHora(nuevaFecha, nuevaHora) : null);
  };

  if (pendiente) return <p className={styles.ayuda}>{pendiente}</p>;
  if (cargando) return <p className={styles.ayuda}>{T.cargandoHoras}</p>;
  if (error) return <p className={styles.error}>{T.errorHoras}</p>;

  if (conHorario) {
    if (horas.length === 0) return <p className={styles.ayuda}>{T.sinHorasLibres(DIAS_HORAS_LIBRES_CITA)}</p>;
    return (
      <div className={styles.bloque}>
        <SelectorHorasPorDia horas={horas} elegida={valor} onElegir={(h) => onCambiar(h.inicio)} etiqueta={T.horasLibres} />
        {valor && <p className={styles.elegida}>{T.horaElegida(formatDiaHora(valor))}</p>}
      </div>
    );
  }

  // Nadie publicó su horario: día y hora a mano
  const ayudaCentro = centroId !== null ? textoHorarioDelDia(horariosCentro, fecha) : null;
  return (
    <div className={styles.bloque}>
      <p className={styles.ayuda}>{T.sinHorarioPublicado}</p>
      <div className={styles.aMano}>
        <label className={styles.campo}>
          {T.fecha}
          <input type="date" min={fechaDentroDe(0)} value={fecha} onChange={(e) => cambiarAMano(e.target.value, hora)} />
        </label>
        <label className={styles.campo}>
          {T.hora}
          <input type="time" step={PASO_HORA_CITA_SEGUNDOS} value={hora} onChange={(e) => cambiarAMano(fecha, e.target.value)} />
        </label>
      </div>
      {ayudaCentro && <p className={styles.ayuda}>{ayudaCentro}</p>}
    </div>
  );
};
