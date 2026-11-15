import { Iconos, TEXTOS_SOLICITAR_CITA as T } from "../../constants";
import type { SelloUrgencias247Props } from "../../interfaces";
import "../../css/UrgenciasPage.css";

// Sello "Urgencias 24/7" (centro o profesional). Mismo estilo que en /urgencias.
export const SelloUrgencias247 = ({ texto = T.urgencias247 }: SelloUrgencias247Props) => (
  <span className="urg-etiqueta urg-24">
    <Iconos.urgenciaAlta size={13} aria-hidden="true" /> {texto}
  </span>
);
