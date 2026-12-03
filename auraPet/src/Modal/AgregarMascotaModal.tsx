import styles from "../css/modal/CrearProfesionalModal.module.css";
import type { CrearMascotaModalProps } from "../interfaces";
import { EMOJI_ESPECIE, ESPECIES_MASCOTA, TEXTOS_REGISTRAR_MASCOTA as T } from "../constants";
import { useFormularioMascota } from "../hooks/useFormularioMascota";
import { CampoFotoMascota } from "../components/dueno/CampoFotoMascota";

const hoy = new Date().toLocaleDateString("en-CA"); // "2026-10-08" (para no elegir fechas futuras)

// "Registrar mascota": foto (opcional) y datos básicos. La lógica vive en useFormularioMascota.
export const ModalCrearMascota = ({ duenoId, onClose, onCreada }: CrearMascotaModalProps) => {
  const f = useFormularioMascota(duenoId, onCreada);
  const { nombre, especie, sexo, raza, fechaNacimiento, pesoKg, esterilizado } = f.campos;

  return (
    <div className={styles.fondo} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{T.titulo}</h2>
          <button className={styles.cerrar} onClick={onClose} aria-label={T.cerrar}>✕</button>
        </div>

        <form className={styles.grid} onSubmit={f.enviar}>
          <div className={styles.completo}>
            <CampoFotoMascota foto={f.foto} especie={especie} nombre={nombre} />
          </div>

          <label className={`${styles.campo} ${styles.completo}`}>
            {T.nombre}
            <input type="text" value={nombre} onChange={(e) => f.setNombre(e.target.value)} />
          </label>

          <div className={`${styles.campo} ${styles.completo}`}>
            {T.especie}
            <div className={styles.chips}>
              {ESPECIES_MASCOTA.map((esp) => (
                <button
                  key={esp.valor}
                  type="button"
                  className={especie === esp.valor ? styles.chipActivo : styles.chip}
                  onClick={() => f.setEspecie(esp.valor)}
                >
                  {EMOJI_ESPECIE[esp.valor]} {esp.texto}
                </button>
              ))}
            </div>
          </div>

          <div className={`${styles.campo} ${styles.completo}`}>
            {T.sexo}
            <div className={styles.chips}>
              <button type="button" className={sexo === "macho" ? styles.chipActivo : styles.chip} onClick={() => f.setSexo("macho")}>
                {T.macho}
              </button>
              <button type="button" className={sexo === "hembra" ? styles.chipActivo : styles.chip} onClick={() => f.setSexo("hembra")}>
                {T.hembra}
              </button>
            </div>
          </div>

          <label className={styles.campo}>
            {T.raza}
            <input type="text" placeholder={T.razaPlaceholder} value={raza} onChange={(e) => f.setRaza(e.target.value)} />
          </label>

          <label className={styles.campo}>
            {T.nacimiento}
            <input type="date" max={hoy} value={fechaNacimiento} onChange={(e) => f.setFechaNacimiento(e.target.value)} />
          </label>

          <label className={styles.campo}>
            {T.peso}
            <input type="number" min="0.01" step="0.01" placeholder={T.pesoPlaceholder} value={pesoKg} onChange={(e) => f.setPesoKg(e.target.value)} />
          </label>

          <label className={styles.check}>
            <input type="checkbox" checked={esterilizado} onChange={(e) => f.setEsterilizado(e.target.checked)} />
            {T.esterilizado}
          </label>

          {f.error && <p className={`${styles.error} ${styles.completo}`} role="alert">{f.error}</p>}

          <div className={`${styles.acciones} ${styles.completo}`}>
            <button type="button" className={styles.cancelar} onClick={onClose}>{T.cancelar}</button>
            <button type="submit" className={styles.enviar} disabled={f.guardando}>
              {f.guardando ? T.guardando : T.registrar}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
