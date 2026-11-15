import { useState, type FormEvent } from "react";
import styles from "../css/modal/CrearProfesionalModal.module.css"; // mismo diseño que los otros modales
import {
  EMOJI_ESPECIE, ESPECIALIDAD_POR_DEFECTO, SINTOMAS_FRECUENTES, TEXTOS_SOLICITAR_CITA as T,
  VALOR_ATENCION_INDEPENDIENTE,
} from "../constants";
import { useConsulta } from "../hooks/useConsulta";
import { getCentrosParaCita } from "../Api/getInfo";
import { useFiltroEspecialidadesCita } from "../hooks/useFiltroEspecialidadesCita";
import { FiltroEspecialidades } from "../components/ui/FiltroEspecialidades";
import { solicitarCita } from "../Api/postInfo";
import { InfoLugarCita } from "../components/cita/InfoLugarCita";
import { SelectorHoraCita } from "../components/cita/SelectorHoraCita";
import { textoPromedio } from "../lib/calificaciones";
import type { SolicitarCitaModalProps } from "../interfaces";
import { useAuth } from "../Auth/AuthContext";

// Modal "Solicitar cita" del dueño: mascota, dónde (un centro o un veterinario
// independiente), veterinario (opcional en un centro, obligatorio si es
// independiente; con su especialidad), día y hora, motivo y síntomas. La cita queda "pendiente" hasta que el
// veterinario la confirme. La base revisa horario, hora libre, etc.
// Arriba, un filtro opcional por especialidades (migración 45). El día y la hora se
// eligen entre las horas libres (o a mano si nadie publicó horario, migración 57),
// y se ven los sellos de urgencias 24/7 y la UCI del lugar elegido.
export const ModalSolicitarCita = ({ mascotas, mascotaInicialId, onClose, onCreada }: SolicitarCitaModalProps) => {
  const { usuarioActual } = useAuth();
  const { datos: todosLosCentros = [], cargando: cargandoCentros } = useConsulta(() => getCentrosParaCita(), []);
  // Cuenta de prueba -> solo centros de prueba; cuenta real -> solo centros reales
  // (la base igual lo vuelve a revisar al guardar)
  const centrosDelMundo = todosLosCentros.filter((c) => c.esPrueba === (usuarioActual?.esPrueba ?? false));
  // Filtro "¿Qué necesita tu mascota?": solo centros y profesionales con todas esas especialidades
  const filtro = useFiltroEspecialidadesCita(centrosDelMundo);
  const centros = filtro.centrosVisibles;

  // ---------- Campos ----------
  const [mascotaId, setMascotaId] = useState<number | null>(mascotaInicialId ?? (mascotas.length === 1 ? mascotas[0].id : null));
  // Dónde atenderse: "" (sin elegir), VALOR_ATENCION_INDEPENDIENTE o el id del centro
  const [destino, setDestino] = useState("");
  const esIndependiente = destino === VALOR_ATENCION_INDEPENDIENTE;
  const centroId = destino && !esIndependiente ? Number(destino) : null;
  const [veterinarioId, setVeterinarioId] = useState<number | null>(null); // null = sin preferencia
  const [fechaHora, setFechaHora] = useState<string | null>(null); // ISO de la hora elegida
  const [motivo, setMotivo] = useState("");
  const [sintomas, setSintomas] = useState<string[]>([]);

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listo, setListo] = useState(false);

  // Veterinarios del centro elegido, o los independientes (ya filtrados por especialidades)
  const veterinarios = esIndependiente ? filtro.veterinariosDe(null) : centroId ? filtro.veterinariosDe(centroId) : [];
  const cargandoVeterinarios = filtro.cargando;
  const veterinarioElegido = veterinarios.find((v) => v.id === veterinarioId);

  const centro = centros.find((c) => c.id === centroId);
  const exigeVeterinario = esIndependiente || filtro.seleccion.length > 0;

  // Qué falta elegir antes de mostrar las horas (null = ya se pueden ver)
  const pendienteHoras = !destino ? T.elegirLugarPrimero : exigeVeterinario && veterinarioId === null ? T.elegirVeterinarioPrimero : null;

  const alternarSintoma = (s: string) =>
    setSintomas((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const elegirDestino = (valor: string) => {
    setDestino(valor);
    setVeterinarioId(null); // el veterinario elegido podría no atender en el nuevo lugar
    setFechaHora(null);     // ni la hora estar libre ahí
  };

  const elegirVeterinario = (id: number | null) => {
    setVeterinarioId(id);
    setFechaHora(null);
  };

  // Al cambiar el filtro se reinicia lo elegido (podría ya no cumplirlo)
  const cambiarFiltro = (seleccion: number[]) => {
    filtro.setSeleccion(seleccion);
    setDestino("");
    setVeterinarioId(null);
    setFechaHora(null);
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!mascotaId || !destino || !fechaHora || !motivo.trim()) {
      setError(T.faltanDatos);
      return;
    }
    if (esIndependiente && veterinarioId === null) {
      setError(T.faltaVeterinario);
      return;
    }
    // Con filtro hay que elegir al profesional (así seguro tiene esas especialidades)
    if (filtro.seleccion.length > 0 && veterinarioId === null) {
      setError(T.faltaVeterinarioFiltro);
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      await solicitarCita({
        mascotaId,
        centroId,
        veterinarioId,
        fechaHora,
        motivo,
        sintomas,
      });
      setListo(true);
      onCreada();
    } catch (err) {
      // El mensaje viene de la base: "El centro no atiende ese día", etc.
      setError(err instanceof Error ? err.message : "No se pudo solicitar la cita.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className={styles.fondo} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Solicitar cita</h2>
          <button className={styles.cerrar} onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        {listo ? (
          // ---------- Éxito ----------
          <div className={styles.exito}>
            <p>✅ {T.enviadaA(esIndependiente ? veterinarioElegido?.nombre ?? "" : centro?.nombre ?? "")}</p>
            <p>Queda como <strong>pendiente</strong> hasta que el veterinario la confirme. La verás en "Próximas citas".</p>
            <div className={styles.acciones}>
              <button type="button" className={styles.enviar} onClick={onClose}>Listo</button>
            </div>
          </div>
        ) : mascotas.length === 0 ? (
          // ---------- Sin mascotas ----------
          <div className={styles.exito}>
            <p>Primero registra a tu mascota para poder pedir una hora.</p>
            <div className={styles.acciones}>
              <button type="button" className={styles.enviar} onClick={onClose}>Entendido</button>
            </div>
          </div>
        ) : (
          // ---------- Formulario ----------
          <form className={styles.grid} onSubmit={enviar}>
            <div className={`${styles.campo} ${styles.completo}`}>
              Mascota
              <div className={styles.chips}>
                {mascotas.map((m) => (
                  <button key={m.id} type="button" className={mascotaId === m.id ? styles.chipActivo : styles.chip}
                    onClick={() => setMascotaId(m.id)}>
                    {EMOJI_ESPECIE[m.especie]} {m.nombre}
                  </button>
                ))}
              </div>
            </div>

            <FiltroEspecialidades especialidades={filtro.especialidades} seleccion={filtro.seleccion} onCambiar={cambiarFiltro}
              etiqueta={T.filtroEspecialidades} ayuda={T.filtroAyuda} />
            {filtro.seleccion.length > 0 && (
              <small className={`${styles.ayuda} ${styles.completo} ${filtro.sinCoincidencias ? styles.error : styles.coincidencias}`}>
                {filtro.sinCoincidencias ? T.sinCoincidencias : T.coincidencias(filtro.cantidad)}
              </small>
            )}

            <label className={styles.campo}>
              Centro
              <select value={destino} onChange={(e) => elegirDestino(e.target.value)}>
                <option value="">{cargandoCentros ? "Cargando…" : T.elegirCentro}</option>
                <optgroup label={T.grupoCentros}>
                  {centros.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre} · {c.comuna}{c.urgencias247 ? ` · ${T.urgencias247}` : ""}</option>
                  ))}
                </optgroup>
                {(filtro.seleccion.length === 0 || filtro.hayIndependientes) && (
                  <optgroup label={T.grupoIndependiente}>
                    <option value={VALOR_ATENCION_INDEPENDIENTE}>{T.opcionIndependiente}</option>
                  </optgroup>
                )}
              </select>
            </label>

            <label className={styles.campo}>
              Veterinario
              <select value={veterinarioId ?? ""} disabled={!destino}
                onChange={(e) => elegirVeterinario(e.target.value ? Number(e.target.value) : null)}>
                <option value="">
                  {esIndependiente || filtro.seleccion.length > 0
                    ? (!cargandoVeterinarios && veterinarios.length === 0 ? T.sinIndependientes : T.elegirVeterinario)
                    : T.sinPreferencia}
                </option>
                {veterinarios.map((v) => {
                  // "★ 4,8 (23)" si ya tiene calificaciones (migración 58)
                  const estrellas = textoPromedio(v.calificacionPromedio, v.calificaciones);
                  return (
                    <option key={v.id} value={v.id}>
                      {v.nombre} · {v.especialidad ?? ESPECIALIDAD_POR_DEFECTO}{estrellas ? ` · ${estrellas}` : ""}
                    </option>
                  );
                })}
              </select>
            </label>

            {/* La especialidad del profesional elegido, bien a la vista */}
            {veterinarioElegido && (
              <small className={`${styles.ayuda} ${styles.completo} ${styles.especialidadElegida}`}>
                {T.especialidad(veterinarioElegido.especialidad ?? ESPECIALIDAD_POR_DEFECTO)}
              </small>
            )}
            {esIndependiente && <small className={`${styles.ayuda} ${styles.completo}`}>{T.ayudaIndependiente}</small>}

            {/* Sellos del lugar elegido: urgencias 24/7 y estado de la UCI */}
            <InfoLugarCita centro={centro ?? null} veterinario={veterinarioElegido ?? null} ahora={new Date()} />

            <div className={`${styles.campo} ${styles.completo}`}>
              {T.diaYHora}
              {/* key: al cambiar de lugar o profesional parte de cero */}
              <SelectorHoraCita key={`${destino}-${veterinarioId ?? "todos"}`} centroId={centroId}
                veterinarioId={veterinarioId} pendiente={pendienteHoras} horariosCentro={centro?.horarios ?? []}
                valor={fechaHora} onCambiar={setFechaHora} />
            </div>

            <label className={`${styles.campo} ${styles.completo}`}>
              Motivo de la consulta
              <input type="text" placeholder="Ej: vómitos desde ayer, control anual…" value={motivo}
                onChange={(e) => setMotivo(e.target.value)} />
            </label>

            <div className={`${styles.campo} ${styles.completo}`}>
              Síntomas (opcional)
              <div className={styles.chips}>
                {SINTOMAS_FRECUENTES.map((s) => (
                  <button key={s} type="button" className={sintomas.includes(s) ? styles.chipActivo : styles.chip}
                    onClick={() => alternarSintoma(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className={`${styles.error} ${styles.completo}`}>{error}</p>}

            <div className={`${styles.acciones} ${styles.completo}`}>
              <button type="button" className={styles.cancelar} onClick={onClose}>Cancelar</button>
              <button type="submit" className={styles.enviar} disabled={enviando}>
                {enviando ? "Enviando…" : "Solicitar cita"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
