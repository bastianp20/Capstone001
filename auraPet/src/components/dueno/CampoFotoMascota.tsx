import { Camera, Trash2 } from "lucide-react";
import { useRef } from "react";
import { FORMATO_RECORTE_MASCOTA, TEXTOS_FOTO_MASCOTA as T, TIPOS_FOTO_ADOPCION } from "../../constants";
import type { CampoFotoMascotaProps } from "../../interfaces";
import { ModalRecorteImagen } from "../ui/ModalRecorteImagen";
import { AvatarMascota } from "./AvatarMascota";
import "../../css/FotoPerfil.css";

/** "Registrar mascota": elegir, cambiar o quitar la foto (opcional). Se ve igual que la foto de perfil. */
export const CampoFotoMascota = ({ foto, especie, nombre }: CampoFotoMascotaProps) => {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="campo-foto-perfil">
      <AvatarMascota url={foto.vista} especie={especie ?? "otro"} className="campo-foto-perfil-circulo" />
      <div className="campo-foto-perfil-texto">
        <strong>{T.titulo}</strong>
        <small>{T.opcional}</small>
        <div className="campo-foto-perfil-botones">
          <button type="button" className="campo-foto-perfil-btn" onClick={() => input.current?.click()}>
            <Camera size={15} aria-hidden /> {foto.vista ? T.cambiar : T.subir}
          </button>
          {foto.vista && (
            <button type="button" className="campo-foto-perfil-btn campo-foto-perfil-quitar" onClick={foto.quitar}>
              <Trash2 size={15} aria-hidden /> {T.quitar}
            </button>
          )}
        </div>
        {foto.error && <p className="campo-foto-perfil-error" role="alert">{foto.error}</p>}
      </div>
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
          titulo={T.ajustar(nombre.trim())}
          onListo={foto.recortada}
          onCancelar={foto.cancelarRecorte}
        />
      )}
    </div>
  );
};
