import { QRCodeSVG } from "qrcode.react";
import { Iconos, TEXTOS_CALIFICACION as T } from "../../constants";
import { useQrCalificacion } from "../../hooks/useQrCalificacion";
import { useTeclaEscape } from "../../hooks/useTeclaEscape";
import { contenidoQrCalificacion, formatoMinutos } from "../../lib/calificaciones";
import type { ModalQrCalificacionProps } from "../../interfaces";
import { Boton } from "../ui/Boton";
import modal from "../../css/modal/CrearProfesionalModal.module.css";
import styles from "../../css/calificacion/ModalQrCalificacion.module.css";

// Al terminar una atención: el QR que el dueño escanea para calificar.
// Vence a los 30 minutos (cuenta regresiva); si venció se puede generar otro.
export const ModalQrCalificacion = ({ citaId, mascota, onCerrar }: ModalQrCalificacionProps) => {
  const { qr, error, cargando, restante, vencido, generar } = useQrCalificacion(citaId);
  useTeclaEscape(onCerrar);

  return (
    <div className={modal.fondo} onClick={onCerrar}>
      <div className={`${modal.modal} ${styles.modal}`} role="dialog" aria-modal="true" aria-labelledby="titulo-qr"
        onClick={(e) => e.stopPropagation()}>
        <div className={modal.header}>
          <h2 id="titulo-qr">{T.tituloQr}</h2>
          <button className={modal.cerrar} onClick={onCerrar} aria-label={T.cerrar}>✕</button>
        </div>

        <div className={styles.cuerpo}>
          {cargando ? (
            <p className={styles.texto}>{T.generandoQr}</p>
          ) : error ? (
            <p className={styles.error}>{error}</p>
          ) : qr && (
            <>
              <p className={styles.texto}>{T.instruccionesQr(mascota)}</p>
              <div className={`${styles.codigo} ${vencido ? styles.codigoVencido : ""}`}>
                <QRCodeSVG value={contenidoQrCalificacion(qr.token)} size={232} marginSize={2} title={T.tituloQr} />
              </div>
              {vencido ? (
                <>
                  <p className={styles.error}>{T.vencido}</p>
                  <Boton icono={<Iconos.qr size={16} aria-hidden="true" />} onClick={generar}>{T.generarOtro}</Boton>
                </>
              ) : (
                <p className={styles.cuenta} aria-live="off">{T.venceEn(formatoMinutos(restante))}</p>
              )}
            </>
          )}
        </div>

        <div className={modal.acciones}>
          <button type="button" className={modal.cancelar} onClick={onCerrar}>{T.cerrar}</button>
        </div>
      </div>
    </div>
  );
};
