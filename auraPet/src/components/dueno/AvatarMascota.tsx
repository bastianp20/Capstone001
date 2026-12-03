import { ICONO_ESPECIE } from "../../constants";
import type { AvatarMascotaProps } from "../../interfaces";

/** Círculo con la foto de la mascota o, si no tiene, el ícono de su especie centrado. El tamaño lo pone className. */
export const AvatarMascota = ({ url, especie, className = "" }: AvatarMascotaProps) => {
  const Icono = ICONO_ESPECIE[especie];
  return (
    <span className={`avatar-mascota ${className}`} aria-hidden>
      {url ? <img src={url} alt="" /> : <Icono className="avatar-mascota-icono" strokeWidth={1.8} />}
    </span>
  );
};
