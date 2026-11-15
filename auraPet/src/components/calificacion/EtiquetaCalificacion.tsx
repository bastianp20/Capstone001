import { TEXTOS_CALIFICACION as T } from "../../constants";
import type { EtiquetaCalificacionProps } from "../../interfaces";
import styles from "../../css/calificacion/Estrellas.module.css";

// Junto a "Atendida": si el dueño ya calificó la atención ("Calificada ★5") o todavía no.
export const EtiquetaCalificacion = ({ estrellas }: EtiquetaCalificacionProps) =>
  estrellas === null ? (
    <span className={styles.etiquetaSin}>{T.sinCalificar}</span>
  ) : (
    <span className={styles.etiquetaCalificada} aria-label={T.estrella(estrellas)}>{T.calificada(estrellas)}</span>
  );
