import type { InfoLugarCitaProps } from "../../interfaces";
import { EtiquetaEstadoUci } from "../urgencias/EtiquetaEstadoUci";
import { SelloUrgencias247 } from "./SelloUrgencias247";
import styles from "../../css/cita/InfoLugarCita.module.css";

// Bajo "dónde atenderte": si el centro o el profesional atiende urgencias 24/7
// y el estado de la UCI del centro (en vivo, o "sin información reciente").
export const InfoLugarCita = ({ centro, veterinario, ahora }: InfoLugarCitaProps) => {
  const sello247 = Boolean(centro?.urgencias247 || veterinario?.urgencias247);
  const uci = centro?.tieneUci && centro.estadoUci ? centro.estadoUci : null;
  if (!sello247 && !uci) return null;
  return (
    <div className={styles.fila}>
      {sello247 && <SelloUrgencias247 />}
      {uci && <EtiquetaEstadoUci estado={uci} ahora={ahora} />}
    </div>
  );
};
