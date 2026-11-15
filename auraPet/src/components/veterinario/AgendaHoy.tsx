import styles from "../../css/InicioVeterinario.module.css";
import { Badge, badgeStyles, ESTADO_LABEL, Iconos, TEXTOS_CALIFICACION } from "../../constants";
import type { AgendaHoyProps } from "../../interfaces";
import { TarjetaPanel } from "../ui/TarjetaPanel";
import { EstadoVacio } from "../ui/EstadoVacio";
import { EtiquetaCalificacion } from "../calificacion/EtiquetaCalificacion";

const iconos = Iconos;

// Las citas de hoy en orden de hora. La "próxima cita" va resaltada.
// Las ya atendidas dicen si el dueño ya calificó; si no, tienen el botón del QR.
export const AgendaHoy = ({ citas, destacadaId, onMostrarQr }: AgendaHoyProps) => (
  <TarjetaPanel titulo="Agenda de hoy">
    {citas.length === 0 ? (
      <EstadoVacio icono={<iconos.calendario size={22} />} texto="No tienes citas agendadas para hoy." />
    ) : (
      <div className={styles.agenda}>
        {citas.map((c) => (
          <div key={c.id} className={`${styles.filaAgenda} ${c.id === destacadaId ? styles.filaDestacada : ""}`}>
            <span className={styles.hora}>{c.hora}</span>
            <span className={styles.textoCorto}>
              <strong>{c.mascota}</strong> · {c.motivo}
            </span>
            <span style={Badge(badgeStyles[c.estado])}>{ESTADO_LABEL[c.estado]}</span>
            {c.estado === "completada" ? (
              <span className={styles.calificacionAgenda}>
                <EtiquetaCalificacion estrellas={c.calificacion} />
                {onMostrarQr && c.calificacion === null && (
                  <button type="button" className={styles.botonQr} onClick={() => onMostrarQr(c)}
                    aria-label={`${TEXTOS_CALIFICACION.mostrarQr}: ${c.mascota}`} title={TEXTOS_CALIFICACION.mostrarQr}>
                    <iconos.qr size={16} aria-hidden="true" />
                  </button>
                )}
              </span>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
    )}
  </TarjetaPanel>
);
