import { Iconos, MAX_ESTRELLAS, TEXTOS_CALIFICACION as T } from "../../constants";
import type { EstrellasFijasProps } from "../../interfaces";
import styles from "../../css/calificacion/Estrellas.module.css";

const NUMEROS = Array.from({ length: MAX_ESTRELLAS }, (_, i) => i + 1);

// Estrellas de solo lectura (una calificación recibida).
export const EstrellasFijas = ({ estrellas }: EstrellasFijasProps) => (
  <span className={styles.fijas} role="img" aria-label={T.estrella(estrellas)}>
    {NUMEROS.map((n) => (
      <Iconos.estrella key={n} size={14} fill={n <= estrellas ? "currentColor" : "none"} aria-hidden="true" />
    ))}
  </span>
);
