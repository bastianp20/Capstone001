import { Camera, Trash2 } from "lucide-react";
import { useRef } from "react";
import styles from "../../css/DuenoSecciones.module.css";
import { FORMATO_RECORTE_MASCOTA, Iconos, TEXTOS_FOTO_MASCOTA as TF, TIPOS_FOTO_ADOPCION } from "../../constants";
import { useFotoMascota } from "../../hooks/useFotoMascota";
import { calcularEdad } from "../../lib/fechas";
import type { MascotaCardProps } from "../../interfaces";
import { ModalRecorteImagen } from "../ui/ModalRecorteImagen";
import { AvatarMascota } from "./AvatarMascota";

const iconos = Iconos;

// Tarjeta de una mascota: foto (con botón para agregarla o cambiarla), especie, raza, edad, peso,
// etiquetas y alergias. Si se pasa onSolicitarCita, muestra el botón "Pedir hora".
export const MascotaCard = ({ mascota, onSolicitarCita, onFotoCambiada }: MascotaCardProps) => {
  const foto = useFotoMascota(mascota, onFotoCambiada);
  const input = useRef<HTMLInputElement>(null);
  const edad = calcularEdad(mascota.fechaNacimiento);
  // "Labrador · 4 años · 28 kg" con solo los datos que existen
  const detalle = [
    mascota.raza ?? "Sin raza",
    edad !== null ? `${edad} ${edad === 1 ? "año" : "años"}` : null,
    mascota.pesoKg !== null ? `${mascota.pesoKg} kg` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const textoBoton = mascota.fotoUrl ? TF.cambiar : TF.agregar;

  return (
    <div className="dueno-mascota-card">
      <div className="dueno-mascota-top">
        <button
          type="button"
          className="dueno-mascota-foto"
          onClick={() => input.current?.click()}
          disabled={foto.ocupado}
          aria-label={`${textoBoton}: ${mascota.nombre}`}
          title={textoBoton}
        >
          <AvatarMascota url={mascota.fotoUrl} especie={mascota.especie} className="dueno-mascota-avatar" />
          <span className="dueno-mascota-camara" aria-hidden>
            <Camera size={12} />
          </span>
        </button>
        <div>
          <p className="dueno-mascota-nombre">{mascota.nombre}</p>
          <p className="dueno-mascota-detalle">{foto.ocupado ? TF.guardando : detalle}</p>
        </div>
        {mascota.fotoUrl && (
          <button
            type="button"
            className="dueno-mascota-quitar-foto"
            onClick={foto.quitar}
            disabled={foto.ocupado}
            aria-label={`${TF.quitar} foto: ${mascota.nombre}`}
            title={`${TF.quitar} foto`}
          >
            <Trash2 size={14} aria-hidden />
          </button>
        )}
      </div>
      {foto.error && <p className="dueno-mascota-error" role="alert">{foto.error}</p>}

      <div className="dueno-mascota-tags">
        <span className={`dueno-tag ${mascota.esterilizado ? "dueno-tag--ok" : ""}`}>
          {mascota.esterilizado ? "Esterilizado" : "Sin esterilizar"}
        </span>
        <span className="dueno-tag">{mascota.sexo === "macho" ? "Macho" : "Hembra"}</span>
        {mascota.alergias && (
          <span className={styles.alergia} title={mascota.alergias}>
            <iconos.urgenciaAlta size={12} /> {mascota.alergias}
          </span>
        )}
      </div>

      {onSolicitarCita && (
        <button type="button" className={styles.botonCita} onClick={() => onSolicitarCita(mascota.id)}>
          <iconos.solicitarCita size={14} /> Pedir hora
        </button>
      )}

      <input
        ref={input}
        type="file"
        accept={TIPOS_FOTO_ADOPCION.join(",")}
        hidden
        onChange={(e) => {
          const archivo = e.target.files?.[0];
          if (archivo) foto.elegir(archivo);
          e.target.value = "";
        }}
      />
      {foto.porRecortar && (
        <ModalRecorteImagen
          url={foto.porRecortar}
          formato={FORMATO_RECORTE_MASCOTA}
          titulo={TF.ajustar(mascota.nombre)}
          onListo={foto.recortada}
          onCancelar={foto.cancelarRecorte}
        />
      )}
    </div>
  );
};
