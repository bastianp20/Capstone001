import { getMisCalificaciones } from "../../Api/getInfo";
import { TEXTOS_CALIFICACION as T } from "../../constants";
import { useConsulta } from "../../hooks/useConsulta";
import { formatFechaCorta } from "../../lib/fechas";
import type { TarjetaMisCalificacionesProps } from "../../interfaces";
import { TarjetaPanel } from "../ui/TarjetaPanel";
import { EstrellasFijas } from "./EstrellasFijas";
import styles from "../../css/calificacion/TarjetaMisCalificaciones.module.css";

// Inicio del veterinario: su promedio, cuántas calificaciones tiene y los
// últimos comentarios (solo él los ve).
export const TarjetaMisCalificaciones = ({ recarga = 0 }: TarjetaMisCalificacionesProps) => {
  const { datos } = useConsulta(getMisCalificaciones, [recarga]);
  if (!datos) return null;

  return (
    <TarjetaPanel titulo={T.misCalificaciones}>
      {datos.cantidad === 0 || datos.promedio === null ? (
        <p className={styles.vacio}>{T.sinCalificaciones}</p>
      ) : (
        <>
          <div className={styles.resumen}>
            <span className={styles.promedio}>{datos.promedio.toLocaleString("es-CL", { minimumFractionDigits: 1 })}</span>
            <div>
              <EstrellasFijas estrellas={Math.round(datos.promedio)} />
              <p className={styles.cantidad}>{T.resumen(datos.cantidad)}</p>
            </div>
          </div>
          <ul className={styles.lista}>
            {datos.ultimas.map((c) => (
              <li key={c.creadaEn} className={styles.item}>
                <div className={styles.itemArriba}>
                  <EstrellasFijas estrellas={c.estrellas} />
                  <span className={styles.meta}>{c.mascota} · {formatFechaCorta(c.creadaEn)}</span>
                </div>
                <p className={c.comentario ? styles.comentario : styles.sinComentario}>{c.comentario ?? T.sinComentario}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </TarjetaPanel>
  );
};
