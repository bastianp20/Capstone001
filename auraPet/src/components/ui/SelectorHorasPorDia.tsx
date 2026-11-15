import { agruparPorDia } from "../../lib/agendaSemana";
import type { SelectorHorasPorDiaProps } from "../../interfaces";
import styles from "../../css/ui/SelectorHorasPorDia.module.css";

// Horas agrupadas por día, como chips para elegir una. Genérico: sirve para
// pedir hora o para cualquier lista de horas libres (sigue el tema claro/oscuro).
export const SelectorHorasPorDia = ({ horas, elegida, onElegir, etiqueta, deshabilitado = false }: SelectorHorasPorDiaProps) => (
  <fieldset className={styles.grupo} disabled={deshabilitado}>
    <legend className={styles.etiqueta}>{etiqueta}</legend>
    <div className={styles.lista}>
      {agruparPorDia(horas).map((dia) => (
        <div key={dia.fecha} className={styles.dia}>
          <span className={styles.tituloDia}>{dia.titulo}</span>
          <div className={styles.chips}>
            {dia.horas.map((h) => (
              <button key={h.inicio} type="button" aria-pressed={elegida === h.inicio}
                className={elegida === h.inicio ? styles.chipActivo : styles.chip} onClick={() => onElegir(h)}>
                {h.hora}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  </fieldset>
);
