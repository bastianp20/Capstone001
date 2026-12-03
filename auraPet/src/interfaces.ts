import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type TipoSolicitud = "veterinario" | "centro" | "solicitud_centro";  // solicitud_centro = pidió unirse desde /solicitar-centro
export type UrgenciaCita = "baja" | "media" | "alta" | "critica";
export type EstadoCita = "pendiente" | "confirmada" | "en_curso" | "completada" | "cancelada";
export type Rol = "dueno" | "veterinario" | "centro" | "superadmin";
export type EspecieMascota = "perro" | "gato" | "ave" | "conejo" | "otro";
export type VistaHome = "landing" | "como-funciona" | "veterinarias" | "duenos" | "nosotros" | "contacto";
export type ModoLogin = 'ingresar' | 'crear' | 'recuperar';


export interface SolicitudPendiente {
  id: string; // "centro-3" o "veterinario-5": vienen de dos tablas distintas
  nombre: string;
  tipo: TipoSolicitud;
  fechaRegistro: string;
  detalle?: string;  // línea extra bajo el nombre (p. ej. especialidad y centro del veterinario)
}

export interface CitaResumen {
  id: number;
  mascota: string;
  dueno: string;
  veterinario: string;
  centro: string;
  fechaHora: string; // ya viene formateada para mostrar ("dd/mm · HH:mm"), a diferencia de Cita.fechaHora que es la fecha cruda en number
  estado: EstadoCita;
  urgencia: UrgenciaCita;
  motivo?: string;
  esPrueba?: boolean;                 // la cita es de un centro de pruebas
}

export interface RechazarModalProps {
  nombreSolicitud: string;            // detalle bajo el título, p. ej. "Karlota · 20/10 · 09:00"
  onCancelar: () => void;
  onConfirmar: (razon: string) => void;
  titulo?: string;                    // por defecto TEXTOS_RECHAZO.titulo
  descripcion?: string;               // por defecto TEXTOS_RECHAZO.descripcion
  ocupado?: boolean;                  // true mientras se guarda: bloquea el modal y muestra "Rechazando…"
  textoConfirmar?: string;            // por defecto TEXTOS_RECHAZO.confirmar
  textoProcesando?: string;           // por defecto TEXTOS_RECHAZO.procesando
  placeholder?: string;               // por defecto TEXTOS_RECHAZO.placeholder
  valorInicial?: string;              // texto sugerido con el que parte el campo
  etiqueta?: string;                  // por defecto TEXTOS_RECHAZO.etiqueta ("Motivo")
}

export interface SpinnerProps {
  tamano?: number;                    // px, por defecto 16
}

export interface ContadorCaracteresProps {
  actual: number;
  maximo: number;
}

export interface KpiCardProps {
  icon: ReactNode;          // un ícono de lucide, p. ej. <iconos.usuarios size={18} />
  label: string;
  value: number | string;
  hint?: ReactNode;         // línea de detalle bajo el número
  cargando?: boolean;       // mientras llegan los datos se muestra "–"
  onClick?: () => void;     // si viene, la tarjeta se puede apretar
}

// Números reales del panel de superadmin (ver getResumenSuperadmin)
export interface ResumenSuperadmin {
  usuarios: { total: number; duenos: number; veterinarios: number; superadmins: number };
  centros: { activos: number; dePrueba: number };
  veterinarios: { total: number; verificados: number; pendientes: number };
  citasHoy: { total: number; urgentes: number };
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  telefono?: number; // ya que un numero telefonico siempre será un numero 
  avatarUrl?: string;
  creadoEn: number; // si nos da un valor de date lo más seguro es que sea decimal por ende podemos truncarlo y extraer los valores que necesitamos
  password: string; // esto es solo momentaneo 
}

// Mascota tal como la usa la app (viene de la tabla mascotas de Supabase).
export interface Mascota {
  id: number;
  duenoId: string | null;          // uuid del dueño (null si el dueño borró su cuenta)
  nombre: string;
  especie: EspecieMascota;
  raza: string | null;
  fechaNacimiento: string | null;  // "2021-03-15" (columna date); null si no se conoce
  sexo: "macho" | "hembra";
  esterilizado: boolean;
  fotoUrl: string | null;          // URL pública lista para <img> (null = sin foto)
  fotoRuta: string | null;         // ruta en el bucket "mascotas" (para borrarla al cambiarla)
  pesoKg: number | null;
  alergias: string | null;         // se muestra como advertencia en la tarjeta
}

export interface Centro {
  id: number;
  nombre: string;
  direccion: string;
  comuna: string;
  telefono: number;
  horarioApertura: number // y este lo mismo que con el horario de cierre. 
  horarioCierre: number // puede que nos de un valor tipo 19.40, si fuese el caso, podemos mapearlo y extraer los valores.
  diasAtencion: string[]; // ["lunes", "martes", ...]
  especialidades: string[];
}


export interface Veterinario {
  id: number;
  usuarioId: number // FK -> Usuario (rol veterinario)
  centroIds: number[]; // FK -> Centro (puede atender en varios)
  especialidad: string;
  numeroColegiado: string;
}

export interface Cita {
  id: number;
  mascotaId: number; // FK -> Mascota
  duenoId: number; // FK -> Usuario
  veterinarioId?: number; // FK -> Veterinario (puede no estar asignado aun)
  centroId: number; // FK -> Centro
  fechaHora: number // este tipo de dato tiene que estar en number para que luego podamos mapearlo y extraer los atributs, tales como la hora o la fecha :p
  motivo: string;
  estado: EstadoCita;
  urgencia: UrgenciaCita; // sugerida por el sistema de IA
  sintomasReportados?: string[];
  creadaEn: string;
}


export interface Diagnostico {
  id: number;
  citaId: number; // FK -> Cita
  mascotaId: number; // FK -> Mascota
  veterinarioId: number; // FK -> Veterinario
  fecha: number; // ISO date
  descripcion: string;
  tratamiento?: string;
  derivadoA?: {
    tipo: "veterinario" | "centro";
    id: number;
    motivo: string;
  };
}


export interface RegistroHistorialMedico {
  id: number;
  mascotaId: number; // FK -> Mascota
  fecha: number; // 
  tipo: "diagnostico" | "vacuna" | "cirugia" | "control" | "otro";
  descripcion: string;
  veterinarioId?: number;
  centroId?: number;
}

export interface PacienteVeterinario {
  id: number; // mascotaId
  nombre: string;
  especie: string;
  raza: string;
  dueno: string;
  ultimaVisita: string;
  totalVisitas: number;
  fechaNacimiento: string | null; // "2022-05-14" (para calcular la edad)
  pesoKg: number | null;
  alergias: string | null;        // se muestra como advertencia al recetar
}

export interface MedicamentoReceta {
  nombre: string;
  dosis: string;
  frecuencia: string;
  duracion: string;
}

export interface NuevaReceta {
  mascotaId: number;
  medicamentos: MedicamentoReceta[];
  indicaciones: string;
  proximoControl?: string;            // "2026-10-26"
}
export interface RecetaModalProps {
  veterinarioId: number;
  pacienteInicialId?: number;     // si se abre desde "Recetar" en una cita, el paciente ya viene elegido
  nombreVeterinario?: string;     // para el subtítulo: "Dr. Camilo Rojas · Clínica VetSur · 13/10/2026"
  centro?: string;
  onCerrar: () => void;
  onGuardada?: () => void;        // avisa que se guardó (para recargar lo que corresponda)
}
export interface CitaProximaDueno {
  id: number;
  mascotaId: number;
  mascota: string;
  centro: string;
  dia: string;
  mes: string;
  hora: string;            // "10:30"
  puedeCancelar: boolean;  // solo pendiente o confirmada
  motivo: string;
  estado: EstadoCita;
  urgencia: UrgenciaCita;
  rechazo?: { motivo: string };   // solo si el veterinario la rechazó
}

export interface HistorialRecienteItem {
  id: number;
  mascota: string;
  descripcion: string;
  fecha: string;
}

// ---------- Sesión real (Supabase Auth + tabla perfiles) ----------
// Rol de la cuenta en la base de datos. "Admin de centro" no es un rol:
// es un cargo en la tabla admins_centro.
export type RolCuenta = "dueno" | "veterinario" | "superadmin" | "administrativo";

// La persona conectada. El id es el uuid de Supabase Auth (= perfiles.id).
export interface UsuarioActual {
  id: string;
  email: string;
  nombre: string;
  rol: RolCuenta;
  telefono: number | null;
  avatarUrl: string | null;   // URL pública de la foto de perfil (migración 44)
  avatarRuta: string | null;  // ruta en el bucket "avatares" (para cambiarla o quitarla)
  esPrueba: boolean;          // cuenta del equipo de desarrollo: usa solo centros de prueba
}

export interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
  telefono?: string;
  rol: "dueno" | "veterinario"; // nadie puede registrarse como superadmin
  veterinario?: DatosLaboralesVeterinario; // solo si rol = "veterinario"
}

export interface AuthContextValue {
  usuarioActual: UsuarioActual | null;
  cargando: boolean; // true mientras se recupera la sesión al abrir la app
  login: (email: string, password: string) => Promise<string | null>; // null = ok; si no, el mensaje de error
  registrar: (datos: DatosRegistro) => Promise<{ error?: string; requiereConfirmacion?: boolean }>;
  logout: () => Promise<void>;
  recargarPerfil: () => void; // vuelve a leer el perfil (después de editarlo)
  // Recuperar contraseña: manda el correo con el enlace (null = ok; si no, el error)
  recuperarPassword: (email: string) => Promise<string | null>;
  // Guarda la nueva contraseña de la sesión actual (la del enlace del correo)
  cambiarPassword: (nueva: string) => Promise<string | null>;
  enRecuperacion: boolean;     // se entró desde el enlace "restablecer contraseña"
  terminarRecuperacion: () => void;
}

export interface ModalPacientesProps {
  veterinarioId: number;
  onCerrar: () => void;
  onRecetar?: (mascotaId: number) => void;   // "Recetar" desde la ficha del paciente
}

// Pestañas del modal de agenda del veterinario
export type PestanaAgenda = "por_confirmar" | "agenda";

export interface ModalAgendaProps {
  veterinarioId: number;
  pestanaInicial?: PestanaAgenda;     // desde "Por confirmar" se abre directo en las solicitudes
  onCerrar: () => void;
  onCambio?: () => void;              // avisa que se confirmó/rechazó algo (para recargar el inicio)
}

export interface ConocenosModalProps {
  onCerrar:() => void; 

}

export interface NavbarProps {
  vistaActiva?: VistaHome;
  onNavegar?: (vista: VistaHome) => void;
  onIngresar?: () => void;
}

export interface ContactoScreenProps {
  onNavegar?: (vista: VistaHome) => void;
  onIngresar?: () => void;
}

export interface FooterProps {
  vistaActiva?: VistaHome;
  onNavegar?: (vista: VistaHome) => void;
}

export interface Contacto {
  id: number;
  nombre: string;
  correo: string;
  telefono?: number;        // opcional, no todos van a dejar número
  asunto: string;           // esto es tu "razon" — el motivo de la consulta, en palabras propias de cada persona
  mensaje: string;
  categoria: string;        // a qué tema real pertenece el mensaje (login, precios, notificaciones, etc).
                             // Dos personas casi nunca escriben el mismo "asunto", pero sí preguntan
                             // por el mismo tema de fondo — por eso agrupamos/contamos por categoria
                             // y no por el texto exacto del asunto.
  creadoEn: number;         // mismo formato que usas en Usuario/Cita (ej: 20251001)
  estado: "pendiente" | "respondido" | "cerrado"; // para que el superadmin sepa qué falta ver
}

export interface PreguntaFrecuente {
  pregunta: string;
  respuesta: string;
  cantidad: number; // cuántos mensajes de contactoMock caen en esta categoria (para mostrar la "moda")
}

// Servicios que se mostrarán en el home 
export interface Servicio {
  icono: LucideIcon;
  titulo: string;
  descripcion: string;
}

export interface ServiciosProps {
  titulo?: string;               // por defecto "¿Qué puedes hacer en AuraPet?"
  servicios?: Servicio[];        // si no se pasa, usa los mock del componente
  onIngresar?: () => void;       // por si agregas un botón "Agenda una cita"
}

export interface LoginScreenProps {
  onCerrar: () => void;
  onSolicitarCentro?: () => void; // abre el formulario de solicitud para centros
}

export interface ParaDuenosScreenProps {
  onNavegar?: (vista: VistaHome) => void;
  onIngresar?: () => void;
}

export interface CrearProfesionalModalProps {
  onClose: () => void;
}

// EDGE FUNCTIONS 
// ésto es lo que debe de ir en la carpeta de api con su metodo de post para crear un nuevo profesional
export interface DatosNuevoProfesional {
  nombre: string;
  correo: string;
  telefono: string;          // "56912345678" o "" si no hay
  password: string;           // la elige el superadmin (mín. 6 caracteres)
  numeroColegiado: string;
  especialidadId: number | null;   // la principal (la primera de especialidadIds)
  especialidadIds: number[];        // todas las marcadas (migración 45)
  especialidadOtra: string;   // "" si no tiene o está en el catálogo
  centroId: number | null;    // null = independiente o centro que aún no está en AuraPet
  centroMencionado: string;   // centro que aún no está en AuraPet ("" si no aplica)
  centroMencionadoComuna: string;
  esAdminCentro: boolean;
  esPrueba: boolean;
}

export interface DatosNuevoDueno {
  nombre: string;
  correo: string;
  telefono: string; // "56912345678" o ""
  esPrueba?: boolean; // cuenta de prueba (no aplica a superadmins)
}
export interface CrearDuenoModalProps {
  onClose: () => void;
}

// Crear superadmin: mismos datos que un dueño
export type DatosNuevoSuperadmin = DatosNuevoDueno;
export interface CrearSuperadminModalProps {
  onClose: () => void;
}

// Crear centro (solo superadmin). Un elemento por cada día que atiende.
export interface HorarioCentroNuevo {
  dia_semana: number;              // 1 = lunes ... 7 = domingo
  abre: string;                    // "09:00"
  cierra: string;                  // "19:00"
  inicio_colacion: string | null;  // null = atiende de corrido
  fin_colacion: string | null;
}
export interface DatosNuevoCentro {
  nombre: string;
  direccion: string;
  comuna: string;
  telefono: string;                // "56912345678" o ""
  esPrueba: boolean;
  horarios: HorarioCentroNuevo[];
  especialidadIds: number[];
}
export interface CrearCentroModalProps {
  onClose: () => void;
}

// Crear Mascota, el dueño puede hacerlo 
export interface DatosNuevaMascota {
  nombre: string;
  especie: EspecieMascota;
  sexo: "macho" | "hembra";
  raza: string;            // "" si no se sabe
  fechaNacimiento: string; // "2021-03-15" o "" si no se sabe
  pesoKg: string;          // "12.5" o ""
  esterilizado: boolean;
}

export interface CrearMascotaModalProps {
  duenoId: string;
  onClose: () => void;
  onCreada: () => void;
}

// Panel superadmin → "Centros y veterinarios": cada veterinario con sus centros
export interface CentroAsignado {
  id: number;
  nombre: string;
  esPrueba: boolean;
}
export interface VeterinarioAsignaciones {
  id: number;                 // id en la tabla veterinarios
  nombre: string;
  especialidad: string | null;
  numeroColegiado: string | null;
  estado: "pendiente" | "aprobado" | "rechazado";
  esPrueba: boolean;          // cuenta de prueba: solo se asigna a centros de prueba
  centros: CentroAsignado[];
  centroSolicitado: string | null;   // centro de AuraPet que pidió al registrarse (se asigna al aprobar)
  centroMencionado: string | null;   // centro que aún no está en AuraPet ("Nombre, comuna")
}

// =====================================================================
// ADMIN DE CENTRO
// "Admin de centro" es un cargo (tabla admins_centro), no un rol: lo puede
// tener un veterinario o una cuenta "administrativo".
// =====================================================================
export interface CentroAdministrado {
  id: number;
  nombre: string;
}

export interface HorarioCentro {
  diaSemana: number;               // 1 = lunes ... 7 = domingo
  abre: string;                    // "09:00"
  cierra: string;
  inicioColacion: string | null;
  finColacion: string | null;
}

export interface CentroDetalle {
  id: number;
  nombre: string;
  direccion: string;
  comuna: string;
  telefono: number | null;
  esPrueba: boolean;
  especialidades: string[];
  especialidadIds: number[];
  horarios: HorarioCentro[];
  tieneUci: boolean;
  urgencias247: boolean;
  urgenciasRevisadas: boolean;     // ya respondió las preguntas de urgencias/UCI
}

export interface MiembroEquipo {
  perfilId: string | null;
  nombre: string;
  tipo: "veterinario" | "admin";
  detalle: string;                 // especialidad del vet, o "Administrador"
}

export interface CitaCentro {
  id: number;
  fechaIso: string;                // timestamptz tal cual (para filtrar por día/mes)
  fechaHora: string;               // ya formateada: "10/09 · 10:30"
  mascota: string;
  dueno: string;
  veterinario: string;
  motivo: string;
  estado: EstadoCita;
  urgencia: UrgenciaCita;
}

export interface DatosEdicionCentro {
  nombre: string;
  direccion: string;
  comuna: string;
  telefono: string;                // "56912345678" o ""
  esPrueba?: boolean;              // solo el superadmin lo cambia (el admin de centro no)
}

export interface DatosNuevoAdministrativo {
  nombre: string;
  correo: string;
  telefono: string;                // "56912345678" o ""
  centroId: number;
  esPrueba: boolean;
}
export interface CrearAdministrativoModalProps {
  onClose: () => void;
}

export interface VeterinarioScreenProps {
  onAdministrarCentro?: (centroId: number) => void; // abre el panel de un centro que administra
}

export interface CentroAdminScreenProps {
  centroInicialId?: number;        // si viene, abre ese centro
  onVolver?: () => void;           // solo para veterinarios: volver a "Mi agenda"
}

// =====================================================================
// MODAL DE RECETA (componentes en components/receta/)
// =====================================================================

// Una columna de la tabla de medicamentos (ver COLUMNAS_MEDICAMENTO en constants.ts)
export interface ColumnaMedicamento {
  campo: keyof MedicamentoReceta;
  titulo: string;
  placeholder: string;
}

// Un botón de atajo para el próximo control: "En 7 días", etc.
export interface AtajoProximoControl {
  texto: string;
  dias: number;
}

export interface SelectorPacienteProps {
  pacientes: PacienteVeterinario[];
  pacienteId: number | null;
  onSeleccionar: (id: number | null) => void; // null = volver a elegir
  cargando?: boolean;
}

export interface TarjetaPacienteProps {
  paciente: PacienteVeterinario;
  onCambiar?: () => void;
}

export interface TablaMedicamentosProps {
  medicamentos: MedicamentoReceta[];
  onCambiar: (index: number, campo: keyof MedicamentoReceta, valor: string) => void;
  onAgregar: () => void;
  onEliminar: (index: number) => void;
}

export interface FilaMedicamentoProps {
  medicamento: MedicamentoReceta;
  numero: number;                 // para los aria-label: "Medicamento 2"
  puedeEliminar: boolean;         // la última fila que queda no se puede borrar
  onCambiar: (campo: keyof MedicamentoReceta, valor: string) => void;
  onEliminar: () => void;
}

export interface ProximoControlProps {
  valor: string;                  // "2026-10-20" o "" si no hay
  onCambiar: (fecha: string) => void;
}

// =====================================================================
// INICIO DEL VETERINARIO (components/veterinario/)
// =====================================================================

// Una cita de hoy, con lo que se muestra en "Próxima cita" y en la agenda
export interface CitaInicioVet {
  id: number;
  hora: string;                       // "10:30"
  motivo: string;
  sintomas: string[];
  estado: EstadoCita;
  urgenciaSugerida: UrgenciaCita | null;  // la que propone la IA
  urgencia: UrgenciaCita | null;          // la que confirmó el veterinario
  mascotaId: number;
  mascota: string;
  especie: string;
  raza: string | null;
  fechaNacimiento: string | null;
  alergias: string | null;
  condicionesCronicas: string | null;
  dueno: string;
  telefonoDueno: number | null;
  calificacion: number | null;        // estrellas que le dio el dueño (migración 58); null = sin calificar
}

// Pendientes de la columna derecha
export interface UrgenciaPorConfirmar {
  citaId: number;
  mascota: string;
  fechaHora: string;                  // "13/10 · 10:30"
  urgenciaSugerida: UrgenciaCita;
}
export interface ControlProximo {
  recetaId: number;
  mascota: string;
  fecha: string;                      // "2026-10-16"
}
export interface RecetaReciente {
  id: number;
  mascota: string;
  creadaEn: string;                   // timestamptz
}

// Todo lo que muestra la pantalla de inicio, en una sola consulta
export interface InicioVeterinarioDatos {
  citasHoy: CitaInicioVet[];
  porConfirmar: number;               // citas pendientes de hoy en adelante
  urgenciasPorConfirmar: UrgenciaPorConfirmar[];
  controlesProximos: ControlProximo[];
  recetasRecientes: RecetaReciente[];
  atencionesPorDia: number[];         // índice 0 = día 1 del mes
}

// Cambio que puede hacer el veterinario sobre su cita (función actualizar_mi_cita)
export interface CambioCita {
  estado?: EstadoCita;
  urgencia?: UrgenciaCita;
}

// Botón de "siguiente paso" según el estado actual (ver SIGUIENTE_PASO_CITA)
export interface PasoCita {
  estado: EstadoCita;
  texto: string;
}

export interface InicioVeterinarioProps {
  veterinarioId: number;              // -1 mientras carga
  nombre: string;
  onRecetar: (mascotaId: number) => void;
  onVerPorConfirmar?: () => void;     // abre la agenda en las solicitudes por confirmar
  recargaExterna?: number;            // cambia cuando otra pantalla (la agenda) modificó citas
  onCompletarPerfil: (paso: PasoPerfilVeterinario) => void; // un paso de "Completa tu perfil"
  recargaPerfil?: number;             // cambia al cerrar Configuración (foto, teléfono, especialidades)
}

export interface ProximaCitaProps {
  cita: CitaInicioVet | undefined;
  ocupado: boolean;                   // mientras se guarda un cambio
  onCambiar: (citaId: number, cambio: CambioCita) => void;
  onRecetar: (mascotaId: number) => void;
}

export interface AgendaHoyProps {
  citas: CitaInicioVet[];
  destacadaId?: number;               // la "próxima cita" se resalta
  onMostrarQr?: (cita: CitaInicioVet) => void; // QR para calificar (citas completadas)
}

export interface PendientesVeterinarioProps {
  urgencias: UrgenciaPorConfirmar[];
  controles: ControlProximo[];
  recetas: RecetaReciente[];
}

export interface AtencionesMesProps {
  atencionesPorDia: number[];
}

// ---------- Componentes genéricos (components/ui/) ----------
export interface TarjetaPanelProps {
  titulo?: string;
  accion?: ReactNode;                 // algo a la derecha del título (botón, selector)
  className?: string;
  children: ReactNode;
}

export interface IndicadorProps {
  etiqueta: string;
  valor: ReactNode;
  tono?: "normal" | "alerta";         // alerta = número en rojo
  progreso?: number;                  // 0 a 1: muestra una barrita debajo
  onClick?: () => void;               // si viene, el indicador se puede apretar
}

export interface EstadoVacioProps {
  texto: string;
  icono?: ReactNode;
}

export interface BarraGrafico {
  etiqueta: string;                   // para el tooltip: "13 oct"
  valor: number;
  futuro?: boolean;                   // día que aún no llega: barra tenue sin altura
  destacado?: boolean;                // hoy
}

export interface GraficoBarrasProps {
  barras: BarraGrafico[];
  marcasEje: number[];                // índices (desde 1) que muestran su número abajo
  unidad: string;                     // "atenciones"
  unidadSingular: string;             // "atención" (cuando el valor es 1)
  altura?: number;                    // px
}

// =====================================================================
// PANEL DEL DUEÑO (components/dueno/)
// =====================================================================

export type TipoRegistro = "diagnostico" | "vacuna" | "cirugia" | "control" | "otro";

// Secciones que se ven en el panel; "Solicitar cita" y "Configuración" abren modales
export type SeccionDueno = "inicio" | "mascotas" | "historial" | "publicaciones" | "refugio";
export interface ItemMenuDueno {
  id: SeccionDueno | "solicitar" | "adopcion" | "configuracion";
  texto: string;
  icono: LucideIcon;
}

// Historial médico completo
export interface RegistroMedicoDueno {
  id: number;
  mascotaId: number;
  mascota: string;
  fecha: string;                   // "20 dic 2025"
  tipo: TipoRegistro;
  descripcion: string;
  tratamiento: string | null;
  proximaDosis: string | null;     // "20 dic 2026"
}
export interface RecetaDueno {
  id: number;
  mascotaId: number;
  mascota: string;
  fecha: string;                   // "13/10/2026"
  indicaciones: string | null;
  proximoControl: string | null;   // "20 oct 2026"
  medicamentos: MedicamentoReceta[];
}
export interface HistorialDueno {
  registros: RegistroMedicoDueno[];
  recetas: RecetaDueno[];
}

// Para solicitar una cita
export interface CentroParaCita {
  id: number;
  nombre: string;
  comuna: string;
  esPrueba: boolean;
  horarios: HorarioCentro[];       // vacío = el centro no registró horarios
  urgencias247: boolean;           // atiende urgencias las 24 horas (migración 54)
  tieneUci: boolean;
  estadoUci: EstadoUciCentro | null; // estado en vivo de la UCI (null = nunca lo informó)
}
export interface VeterinarioParaCita {
  id: number;
  nombre: string;
  especialidad: string | null;
  urgencias247?: boolean;          // sello "Urgencias 24/7" del profesional (migración 57)
  tieneHorario?: boolean;          // publicó su horario en ese lugar
  calificacionPromedio?: number | null; // promedio de estrellas (migración 58), null = sin calificaciones
  calificaciones?: number;         // cuántas calificaciones tiene
}
export interface DatosSolicitudCita {
  mascotaId: number;
  centroId: number | null;         // null = atención independiente (sin centro, migración 35)
  veterinarioId: number | null;    // null = sin preferencia (obligatorio si es independiente)
  fechaHora: string;               // ISO (timestamptz)
  motivo: string;
  sintomas: string[];
}

// ---------- Props ----------
export interface MenuDuenoProps {
  seccion: SeccionDueno;
  onElegir: (id: ItemMenuDueno["id"]) => void;
  conRefugio: boolean;   // muestra "Mi refugio" (solo si administra alguno)
}

export interface MascotaCardProps {
  mascota: Mascota;
  onSolicitarCita?: (mascotaId: number) => void;
  onFotoCambiada: () => void;      // recargar la lista después de agregar o cambiar la foto
}

export interface GrillaMascotasProps {
  mascotas: Mascota[];
  onAgregar: () => void;
  onSolicitarCita?: (mascotaId: number) => void;
  onFotoCambiada: () => void;
}

// ---------- Foto de la mascota (migración 60) ----------
/** Foto de un formulario: elegida y recortada, lista para enviarla con el resto de los datos. */
export interface FotoElegida {
  archivo: File | null;          // la foto ya recortada (null = sin foto)
  vista: string | null;          // URL local para la vista previa
  porRecortar: string | null;    // abre el recortador con esta imagen
  error: string | null;
  elegir: (archivo: File) => void;
  recortada: (archivo: File) => void;
  cancelarRecorte: () => void;
  quitar: () => void;
}

export interface AvatarMascotaProps {
  url: string | null;
  especie: EspecieMascota;
  className?: string;
}

export interface CampoFotoMascotaProps {
  foto: FotoElegida;
  especie: EspecieMascota | null; // para el emoji mientras no hay foto
  nombre: string;
}

export interface ProximasCitasDuenoProps {
  citas: CitaProximaDueno[];
  onCancelar: (citaId: number) => void;
  cancelandoId: number | null;     // cita que se está cancelando (deshabilita su botón)
}

export interface HistorialRecienteProps {
  items: HistorialRecienteItem[];
}

export interface HistorialMedicoProps {
  mascotas: Mascota[];
  historial: HistorialDueno;
  cargando: boolean;
}

export interface TarjetaRecetaProps {
  receta: RecetaDueno;
}

export interface SolicitarCitaModalProps {
  mascotas: Mascota[];
  mascotaInicialId?: number;       // si se abre desde la tarjeta de una mascota
  onClose: () => void;
  onCreada: () => void;            // para recargar "Próximas citas"
}

// =====================================================================
// CUENTAS DE PRUEBA
// =====================================================================
export interface CasillaCuentaPruebaProps {
  marcada: boolean;
  onCambiar: (marcada: boolean) => void;
  titulo?: string;                 // por defecto "Cuenta de prueba"
  ayuda?: string;                  // por defecto TEXTO_CUENTA_PRUEBA
}

// =====================================================================
// EDITAR CUENTAS (superadmin → Usuarios)
// =====================================================================

// Una cuenta tal como la devuelve listar_usuarios()
export interface CuentaUsuario {
  id: string;
  nombre: string;
  email: string;
  rol: RolCuenta;
  telefono: number | null;
  es_prueba: boolean;
  desactivado_en: string | null;    // null = activa
  creado_en: string;
}

// Lo que se puede cambiar de una cuenta. Solo se manda lo que cambió.
export interface CambiosCuenta {
  nombre?: string;
  telefono?: number | null;
  activa?: boolean;
  esPrueba?: boolean;
}

// Una línea del resumen "Vas a cambiar..." antes de guardar una cuenta real
export interface CambioResumen {
  campo: string;
  antes: string;
  despues: string;
}

export interface EditarCuentaModalProps {
  cuenta: CuentaUsuario;
  esMiCuenta: boolean;              // no se permite desactivar la propia cuenta
  onClose: () => void;
  onGuardada: () => void;           // para recargar la lista
}

export interface DesbloqueoCuentaRealProps {
  onDesbloquear: () => void;        // se llama cuando el código escrito coincide
  titulo?: string;                  // por defecto "Esta es una cuenta real"
}

// =====================================================================
// FILTROS REUTILIZABLES (hooks/useFiltro.ts + components/ui/BarraFiltros.tsx)
// =====================================================================

// Un chip de filtro: su valor y el texto que se ve
export interface OpcionFiltro<F extends string> {
  valor: F;
  texto: string;
}

export interface OpcionesFiltro<T, F extends string> {
  items: T[];
  camposBusqueda: (item: T) => (string | null | undefined)[]; // textos donde busca el buscador
  filtros: Record<F, (item: T) => boolean>;                  // qué deja pasar cada chip
  filtroInicial: F;
}

export interface BarraFiltrosProps<F extends string> {
  busqueda: string;
  onBuscar: (texto: string) => void;
  placeholder: string;
  opciones: OpcionFiltro<F>[];
  filtro: F;
  onFiltro: (filtro: F) => void;
  cantidad?: (filtro: F) => number;   // si se pasa, muestra el número en cada chip
}

// =====================================================================
// SUPERADMIN → CENTROS
// =====================================================================
export type FiltroUsuarios = "todos" | RolCuenta | "prueba";
export type FiltroAsignaciones = "todos" | "sinCentro" | "pendientes" | "prueba";
export type FiltroCentros = "todos" | "aprobado" | "pendiente" | "rechazado" | "prueba" | "real" | "eliminados";
export type EstadoVerificacion = "pendiente" | "aprobado" | "rechazado";

// Un centro en la lista del superadmin
export interface CentroListado {
  id: number;
  nombre: string;
  direccion: string;
  comuna: string;
  telefono: number | null;
  estado: EstadoVerificacion;
  esPrueba: boolean;
  veterinarios: number;              // cuántos veterinarios atienden ahí
  creadoEn: string;
  eliminadoEn: string | null;        // "eliminado" = desactivado (migración 43); el historial se conserva
  motivoEliminacion: string | null;
}

export interface EditarCentroModalProps {
  centro: CentroListado;
  onClose: () => void;
  onGuardado: () => void;
}

// =====================================================================
// FICHA DEL PACIENTE (veterinario) — ver migración 19
// =====================================================================
export type SexoMascota = "macho" | "hembra";

// Datos clínicos que el veterinario tratante puede actualizar
export interface DatosClinicosPaciente {
  pesoKg: number | null;
  alergias: string | null;
  condicionesCronicas: string | null;
  esterilizado: boolean;
  microchip: string | null;
}

// Un registro del historial tal como lo muestra la ficha
export interface RegistroFicha {
  id: number;
  fecha: string;                      // "20 dic 2025"
  tipo: TipoRegistro;
  descripcion: string;
  tratamiento: string | null;
  proximaDosis: string | null;        // "2026-12-20" (columna date, para calcular si venció)
  veterinario: string | null;         // quién lo registró
  centro: string | null;
  esMio: boolean;                     // lo registró el veterinario conectado
}

export interface FichaPaciente {
  id: number;                         // mascotaId
  nombre: string;
  especie: string;
  raza: string;
  sexo: SexoMascota;
  edad: number | null;                // años (null = sin fecha de nacimiento)
  fechaNacimiento: string | null;
  dueno: string;
  telefonoDueno: number | null;
  datosClinicos: DatosClinicosPaciente;
  historial: RegistroFicha[];         // del más reciente al más antiguo
}

// Estado de una vacuna según su próxima dosis
export type EstadoVacuna = "al_dia" | "por_vencer" | "vencida";

export interface VacunaFicha {
  registroId: number;
  nombre: string;                     // descripción de la vacuna
  aplicada: string;                   // "20 dic 2025"
  proximaDosis: string;               // "20 dic 2026"
  estado: EstadoVacuna;
}

export interface NuevoRegistroMedico {
  mascotaId: number;
  tipo: TipoRegistro;
  fecha: string;                      // "2026-10-18"
  descripcion: string;
  tratamiento: string;                // "" = sin tratamiento
  proximaDosis: string;               // "" = sin próxima dosis
}

// Lo que manda el formulario de datos clínicos. Los textos vacíos borran el dato.
export interface CambiosDatosClinicos {
  pesoKg: number | null;              // null = no cambiar
  alergias: string;
  condicionesCronicas: string;
  esterilizado: boolean;
  microchip: string;
}

// Qué muestra el modal de la ficha
export type VistaFicha = "resumen" | "registro" | "datos" | "derivar";

export interface FichaPacienteModalProps {
  mascotaId: number;
  onCerrar: () => void;
  onRecetar?: (mascotaId: number) => void;
}

export interface DatoFichaProps {
  etiqueta: string;
  valor: ReactNode;                   // null/"" se muestra como "Sin registrar"
}

export interface AlertasClinicasProps {
  alergias: string | null;
  condicionesCronicas: string | null;
}

export interface ResumenPacienteProps {
  ficha: FichaPaciente;
}

export interface EstadoVacunasProps {
  vacunas: VacunaFicha[];
}

export interface HistorialPacienteProps {
  registros: RegistroFicha[];
}

export interface AvisoFichaIncompletaProps {
  faltanDatos: boolean;
  faltaHistorial: boolean;
  onCompletarDatos: () => void;
  onAgregarRegistro: () => void;
}

export interface FormRegistroMedicoProps {
  mascotaId: number;
  onGuardado: () => void;
  onCancelar: () => void;
}

export interface FormDatosClinicosProps {
  mascotaId: number;
  datos: DatosClinicosPaciente;
  onGuardado: () => void;
  onCancelar: () => void;
}

export type VarianteBoton = "primario" | "secundario" | "peligro" | "secundarioClaro"; // secundarioClaro: sobre paneles claros

export interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton;           // por defecto "primario"
  cargando?: boolean;                 // muestra Spinner y deshabilita
  icono?: ReactNode;                  // ícono a la izquierda del texto
}

// =====================================================================
// SOLICITAR UNIRSE COMO CENTRO (página pública) — ver migración 20
// =====================================================================
export type CargoResponsable = "dueno" | "director_medico" | "administrador" | "otro";

export interface DatosSolicitudCentro {
  // Paso 1: el centro
  nombreCentro: string;
  direccion: string;
  comuna: string;
  telefonoCentro: string;             // 9 dígitos, sin el +56
  especialidadIds: number[];
  sitioWeb: string;
  // Paso 2: el responsable
  nombreResponsable: string;
  cargo: CargoResponsable | "";       // "" = todavía no elige
  correo: string;
  telefonoResponsable: string;        // 9 dígitos, sin el +56
  mensaje: string;
  // Paso 3: revisar
  aceptaContacto: boolean;
}

export type CampoSolicitud = keyof DatosSolicitudCentro;
export type ErroresSolicitud = Partial<Record<CampoSolicitud, string>>;
export type PasoSolicitud = 0 | 1 | 2;  // Tu centro · Responsable · Revisar

export interface PasoWizard {
  titulo: string;
  campos: CampoSolicitud[];           // lo que se valida al apretar "Continuar"
}

export interface EspecialidadOpcion {
  id: number;
  nombre: string;
}

export interface OpcionChip<T extends string | number> {
  valor: T;
  texto: string;
}

export interface ItemConIcono {
  icono: LucideIcon;
  titulo: string;
  detalle?: string;
}

export interface PreguntaRespuesta {
  pregunta: string;
  respuesta: string;
}

// Lo que expone useWizardSolicitud a la vista
export interface WizardSolicitud {
  datos: DatosSolicitudCentro;
  paso: PasoSolicitud;
  errores: ErroresSolicitud;          // solo los visibles (campos tocados o paso intentado)
  actualizar: <C extends CampoSolicitud>(campo: C, valor: DatosSolicitudCentro[C]) => void;
  marcarTocado: (campo: CampoSolicitud) => void;
  avanzar: () => CampoSolicitud | null;   // devuelve el primer campo con error (para darle foco) o null
  retroceder: () => void;
  irAPaso: (paso: PasoSolicitud) => void;
}

export interface SolicitarCentroVistaProps {
  especialidades: EspecialidadOpcion[];
  enviando: boolean;
  error: string | null;               // error del servidor
  enviadoA: string | null;            // correo; si viene, se muestra el estado de éxito
  onEnviar: (datos: DatosSolicitudCentro) => void;
  onVolverInicio: () => void;
}

export interface PanelMarcaSolicitudProps {
  imagen: string;
  onVolverInicio: () => void;
}

export interface IndicadorPasosProps {
  pasos: PasoWizard[];
  actual: number;
  onIrAPaso: (indice: number) => void;   // solo deja volver a pasos ya completados
}

export interface CampoFormularioProps {
  campo: CampoSolicitud;
  etiqueta: string;
  valor: string;
  error?: string;
  opcional?: boolean;
  placeholder?: string;
  prefijo?: string;                   // p. ej. "+56", fijo a la izquierda del input
  tipo?: "text" | "email" | "tel" | "url";
  multilinea?: boolean;
  maxLength?: number;
  sugerencias?: string[];             // datalist (p. ej. comunas)
  inputMode?: "text" | "numeric" | "email" | "url" | "tel";
  onCambiar: (valor: string) => void;
  onSalir: () => void;
}

export interface SelectorChipsProps<T extends string | number> {
  etiqueta: string;
  opciones: OpcionChip<T>[];
  seleccion: T[];                     // en selección única lleva 0 o 1 elemento
  multiple?: boolean;
  opcional?: boolean;
  error?: string;
  id: string;
  onCambiar: (seleccion: T[]) => void;
}

export interface PasoFormularioProps {
  wizard: WizardSolicitud;
}

export interface PasoCentroProps extends PasoFormularioProps {
  especialidades: EspecialidadOpcion[];
}

export interface PasoRevisarProps extends PasoFormularioProps {
  especialidades: EspecialidadOpcion[];
  error: string | null;
}

export interface TarjetaResumenProps {
  titulo: string;
  filas: { etiqueta: string; valor: string }[];
  onEditar: () => void;
}

export interface PreguntasFrecuentesSolicitudProps {
  preguntas: PreguntaRespuesta[];
}

export interface EstadoExitoSolicitudProps {
  correo: string;
  onVolverInicio: () => void;
}

// Detalle de una solicitud de centro, para que el superadmin la revise
export interface SolicitudCentroDetalle {
  id: number;
  nombreCentro: string;
  direccion: string;
  comuna: string;
  telefonoCentro: number;
  especialidades: string[];
  sitioWeb: string | null;
  nombreResponsable: string;
  cargo: string;                      // ya traducido ("Director/a médico/a")
  correo: string;
  telefonoResponsable: number;
  mensaje: string | null;
  fecha: string;                      // "18/10/2026"
}

export interface DetalleSolicitudCentroModalProps {
  solicitudId: number;
  ocupado: boolean;                   // mientras se aprueba
  error: string | null;
  onAprobar: () => void;
  onRechazar: () => void;
  onCerrar: () => void;
}

// =====================================================================
// PANEL DEL SUPERADMIN
// =====================================================================
export type SeccionSuperAdmin = "resumen" | "usuarios" | "centros" | "asignaciones" | "aprobaciones" | "suscripciones" | "mensajes" | "eliminaciones" | "notas" | "citas" | "publicaciones" | "refugios" | "miRefugio" | "moderacion";

export interface ItemMenuSuperAdmin {
  seccion: SeccionSuperAdmin;
  texto: string;
  icono: LucideIcon;
}

export type TipoCrearSuperAdmin = "profesional" | "dueno" | "administrativo" | "superadmin" | "centro";

export interface OpcionCrearSuperAdmin {
  tipo: TipoCrearSuperAdmin;
  texto: string;
  icono: LucideIcon;
}

export interface AvisoEstado {
  tipo: "ok" | "error" | "info";
  texto: string;
}

// ---- Componentes de UI reutilizables ----
export interface AvisoProps extends AvisoEstado {
  onCerrar?: () => void;
}

export interface EtiquetaProps {
  texto: string;
  fondo: string;
  color: string;
}

export interface TablaPanelProps {
  titulo?: ReactNode;
  accion?: ReactNode;                 // a la derecha del título (p. ej. "Ver todas")
  columnas: string;                   // grid-template-columns, p. ej. "2fr 1fr 1fr"
  encabezados: string[];
  cargando?: boolean;
  error?: string | null;
  vacio: string;                      // texto cuando no hay filas
  cantidad: number;                   // cuántas filas hay (para saber si mostrar "vacío")
  children: ReactNode;
}

export interface FilaTablaProps {
  columnas: string;
  atenuada?: boolean;                 // p. ej. mientras se guarda
  children: ReactNode;
}

export interface PaginacionProps {
  pagina: number;                     // empieza en 1
  porPagina: number;
  total: number;
  onCambiar: (pagina: number) => void;
}

// ---- Piezas del panel ----
export interface MenuLateralSuperAdminProps {
  seccion: SeccionSuperAdmin;
  pendientes: number;                 // contador junto a "Aprobaciones"
  onCambiar: (seccion: SeccionSuperAdmin) => void;
  onDarEnAdopcion: () => void;
  conRefugio: boolean;
  contadores?: Partial<Record<SeccionSuperAdmin, number>>; // número junto a otras secciones (p. ej. Moderación)
}

export interface BarraSuperiorSuperAdminProps {
  avatarUrl: string | null;
  nombre: string;
  pendientes: number;
  onCrear: (tipo: TipoCrearSuperAdmin) => void;
  onNotificaciones: () => void;
  onConfiguracion: () => void;
}

export interface MenuCrearProps {
  onElegir: (tipo: TipoCrearSuperAdmin) => void;
}

export interface TablaSolicitudesProps {
  solicitudes: SolicitudPendiente[];
  cargando?: boolean;
  titulo?: ReactNode;
  accion?: ReactNode;
  onAprobar: (s: SolicitudPendiente) => void;
  onRechazar: (s: SolicitudPendiente) => void;
  onVerDetalle: (s: SolicitudPendiente) => void;
}

export interface TablaCitasProps {
  citas: CitaResumen[];
  cargando?: boolean;
  error?: string | null;
  vacio: string;
  titulo?: ReactNode;
  accion?: ReactNode;
}

// Lo que expone useSolicitudesSuperAdmin (aprobar/rechazar desde cualquier sección)
export interface SolicitudesSuperAdmin {
  pendientes: SolicitudPendiente[];
  cargando: boolean;
  version: number;                    // sube cada vez que se resuelve una solicitud
  aviso: AvisoEstado | null;
  cerrarAviso: () => void;
  aprobar: (s: SolicitudPendiente) => void;
  aRechazar: SolicitudPendiente | null;
  pedirRechazo: (s: SolicitudPendiente) => void;
  cancelarRechazo: () => void;
  confirmarRechazo: (razon: string) => void;
  enDetalle: SolicitudPendiente | null;
  abrirDetalle: (s: SolicitudPendiente) => void;
  cerrarDetalle: () => void;
  ocupado: boolean;
  errorDetalle: string | null;
}

export interface ResumenSuperAdminProps {
  solicitudes: SolicitudesSuperAdmin;
  recarga: number;
  onIrA: (seccion: SeccionSuperAdmin) => void;
}

export interface AprobacionesSuperAdminProps {
  solicitudes: SolicitudesSuperAdmin;
}

// ---- Historial de aprobaciones ----
export type DecisionSolicitud = "aprobado" | "rechazado";
export type FiltroHistorial = "todas" | DecisionSolicitud;
export type PestanaAprobaciones = "pendientes" | "historial";

export interface SolicitudHistorial {
  id: string;                         // "veterinario-4", "centro-2", "solicitud_centro-7"
  tipo: TipoSolicitud;
  nombre: string;
  decision: DecisionSolicitud;
  revisadoPor: string;
  fecha: string;                      // "18/10/2026"
  fechaISO: string;                   // para ordenar
  motivo: string | null;
}

// ---- Citas (getAllCitas) ----
export type RangoCitas = "proximas" | "hoy" | "pasadas" | "todas";

export interface FiltrosCitas {
  busqueda: string;
  estado: EstadoCita | null;
  urgencia: UrgenciaCita | null;
  rango: RangoCitas;
  pagina: number;                     // empieza en 1
  porPagina: number;
}

export interface PaginaCitas {
  citas: CitaResumen[];
  total: number;
}

// =====================================================================
// REGISTRO DE VETERINARIOS: dónde trabaja y especialidad (migración 23)
// =====================================================================
export type ModoCentroVeterinario = "independiente" | "centro_aurapet" | "centro_externo";

export interface DatosLaboralesVeterinario {
  modoCentro: ModoCentroVeterinario;
  centroId: number | null;            // si modoCentro = "centro_aurapet"
  centroNombre: string;               // si modoCentro = "centro_externo"
  centroComuna: string;
  especialidadIds: number[];          // del catálogo (además de medicina general), sin límite (migración 45)
  especialidadOtra: string;           // escrita a mano si no está en el catálogo
}

export interface CentroOpcion {
  id: number;
  nombre: string;
  comuna?: string;
}

export interface OpcionModoCentro {
  valor: ModoCentroVeterinario;
  titulo: string;
  detalle: string;
}

export interface SelectorCentroVeterinarioProps {
  datos: DatosLaboralesVeterinario;
  centros: CentroOpcion[];
  onCambiar: (cambios: Partial<DatosLaboralesVeterinario>) => void;
  ayudaCentroAuraPet?: string;        // p. ej. "Quedará asignado cuando aprobemos tu cuenta"
}

export interface SelectorEspecialidadProps {
  especialidades: EspecialidadOpcion[];
  especialidadIds: number[];
  especialidadOtra: string;
  onCambiar: (cambios: Pick<Partial<DatosLaboralesVeterinario>, 'especialidadIds' | 'especialidadOtra'>) => void;
  opcional?: boolean;                 // muestra "(opcional)" (registro); por defecto true
}

// Lo que necesita la barra superior del panel del veterinario
export interface InfoVeterinario {
  id: number | null;                  // id en la tabla veterinarios (null si la cuenta aún no tiene ficha)
  centros: string[];                  // nombres de los centros donde atiende
  estado: EstadoVerificacion | null;  // "pendiente" mientras el superadmin no aprueba su cuenta
  centroSolicitado: string | null;    // centro de AuraPet que pidió (se asigna al aprobar)
  centroMencionado: string | null;    // centro que aún no está en AuraPet
}

// =====================================================================
// SUSCRIPCIÓN DE LOS CENTROS (migración 24)
// =====================================================================
export type PlanId = "inicial" | "profesional" | "gestion";
export type EstadoSuscripcion = "prueba" | "activa" | "vencida" | "cancelada";
export type EstadoHistorialSuscripcion = "completado" | "pendiente" | "rechazado";

export interface Plan {
  id: PlanId;
  nombre: string;
  precioMensual: number;              // CLP (0 = gratis)
  limiteVeterinarios: number | null;  // null = ilimitado
}

// Una fila del comparador: qué incluye cada plan (true / false / texto como "Ilimitados")
export interface FuncionPlan {
  texto: string;
  valores: Record<PlanId, boolean | string>;
}

export interface SuscripcionCentro {
  plan: Plan;
  estado: EstadoSuscripcion;
  inicio: string;                     // "2026-10-18"
  finPrueba: string | null;
  renovacion: string | null;
  veterinarios: number;               // uso real
  citasMes: number;
  planSolicitado: PlanId | null;      // solicitud de cambio en revisión
}

export interface HistorialSuscripcionItem {
  id: number;
  fecha: string;                      // "18/10/2026"
  accion: string;
  detalle: string | null;
  estado: EstadoHistorialSuscripcion;
}

export interface SeccionSuscripcionProps {
  centroId: number;
}

export interface HeroPlanProps {
  suscripcion: SuscripcionCentro;
  planMejora: Plan | null;            // a qué plan sugiere mejorar (null = ya está en el mejor)
  onMejorar: (plan: Plan) => void;
}

export interface UsoPlanProps {
  suscripcion: SuscripcionCentro;
  planMejora: Plan | null;
  onMejorar: (plan: Plan) => void;
}

export interface BarraUsoProps {
  etiqueta: string;
  usado: number;
  limite: number;
}

export interface ComparadorPlanesProps {
  planes: Plan[];
  planActual: PlanId;
  estadoActual: EstadoSuscripcion;
  planSolicitado: PlanId | null;
  onElegir: (plan: Plan) => void;
}

export interface TarjetaPlanProps {
  plan: Plan;
  esActual: boolean;
  esRecomendado: boolean;
  solicitado: boolean;                // hay una solicitud en revisión para este plan
  onElegir: () => void;
}

export interface CambioPlanModalProps {
  centroId: number;
  plan: Plan;
  onCerrar: () => void;
  onEnviado: () => void;              // para recargar la suscripción y el historial
}

export interface AcordeonProps {
  titulo?: string;
  items: PreguntaRespuesta[];
}

// =====================================================================
// DETALLE COMPLETO DE UN USUARIO (Superadmin → Usuarios → Ver detalles)
// =====================================================================
export interface CentroDeUsuario {
  id: number;
  nombre: string;
  comuna: string;
  esPrueba: boolean;
}

export interface MascotaDeUsuario {
  id: number;
  nombre: string;
  especie: string;                    // "Perro"
  raza: string | null;
  sexo: SexoMascota;
  edad: string | null;                // "3 años"
}

// Cita resumida para listas cortas (detalle de usuario y de centro)
export interface CitaDeUsuario {
  id: number;
  fecha: string;                      // "10/09 · 10:30"
  estado: EstadoCita;
  mascota: string;
  detalle: string;                    // línea secundaria: "Centro · Veterinario" o "Dueño · Veterinario"
}

export interface FichaProfesionalDeUsuario {
  estado: EstadoVerificacion;
  especialidad: string | null;
  numeroColegiado: string | null;
  revisadoPor: string | null;
  revisadoEn: string | null;          // "18/10/2026"
  motivoRechazo: string | null;
  centroSolicitado: string | null;
  centroMencionado: string | null;    // "Clínica X, Ñuñoa"
}

export interface DetalleUsuario {
  cuenta: {
    id: string;
    nombre: string;
    email: string;
    rol: RolCuenta;
    telefono: number | null;
    esPrueba: boolean;
    activa: boolean;
    registro: string;                 // "18/10/2026"
    ultimoAcceso: string | null;      // "18/10 · 19:20" (null = nunca ha entrado)
    correoConfirmado: boolean;
  };
  veterinario: FichaProfesionalDeUsuario | null;
  centrosAtiende: CentroDeUsuario[];
  centrosAdministra: CentroDeUsuario[];
  mascotas: MascotaDeUsuario[];
  citas: { total: number; proximas: number; completadas: number; canceladas: number };
  ultimasCitas: CitaDeUsuario[];
  recetasEmitidas: number;
}

export interface DetalleUsuarioModalProps {
  perfilId: string;
  onCerrar: () => void;
  onEditar: () => void;               // abre el modal de edición de la cuenta
}

export interface SeccionDetalleProps {
  titulo: string;
  icono?: ReactNode;
  children: ReactNode;
  ancha?: boolean;                    // ocupa las dos columnas
}

export interface ListaCentrosUsuarioProps {
  centros: CentroDeUsuario[];
  vacio: string;
}

export interface NumeroResumen {
  texto: string;
  valor: number;
}

export interface ResumenActividadProps {
  numeros: NumeroResumen[];
}

export interface ListaMascotasUsuarioProps {
  mascotas: MascotaDeUsuario[];
}

export interface ListaCitasUsuarioProps {
  citas: CitaDeUsuario[];
}

// Lo que devuelve tal cual la función detalle_usuario (jsonb, nombres de columnas)
export interface DetalleUsuarioCrudo {
  cuenta: {
    id: string; nombre: string; email: string; rol: RolCuenta; telefono: number | null;
    es_prueba: boolean; desactivado_en: string | null; creado_en: string;
    ultimo_acceso: string | null; correo_confirmado: boolean;
  };
  veterinario: {
    estado: EstadoVerificacion; especialidad: string | null; numero_colegiado: string | null;
    revisado_por: string | null; revisado_en: string | null; motivo_rechazo: string | null;
    centro_solicitado: string | null; centro_mencionado: string | null; centro_mencionado_comuna: string | null;
  } | null;
  centros_atiende: { id: number; nombre: string; comuna: string; es_prueba: boolean }[];
  centros_administra: { id: number; nombre: string; comuna: string; es_prueba: boolean }[];
  mascotas: { id: number; nombre: string; especie: string; raza: string | null; sexo: SexoMascota; fecha_nacimiento: string | null }[];
  citas: { total: number; proximas: number; completadas: number; canceladas: number };
  ultimas_citas: { id: number; fecha_hora: string; estado: EstadoCita; mascota: string; centro: string; veterinario: string | null }[];
  recetas_emitidas: number;
}

// =====================================================================
// DETALLE COMPLETO DE UN CENTRO (Superadmin → Centros → Ver detalles)
// =====================================================================
export interface HorarioDeCentro {
  dia: number;                        // 1 = lunes ... 7 = domingo
  texto: string;                      // "09:00–19:00 · colación 14:00–15:00"
}

// Una persona en una lista corta (administradores, veterinarios)
export interface PersonaDeCentro {
  id: string;
  nombre: string;
  detalle: string;                    // línea secundaria (correo, especialidad...)
  etiqueta?: EtiquetaProps;
}

export interface DetalleCentro {
  centro: {
    id: number;
    nombre: string;
    direccion: string;
    comuna: string;
    telefono: number | null;
    estado: EstadoVerificacion;
    esPrueba: boolean;
    creado: string;                   // "18/10/2026"
    revisadoPor: string | null;
    revisadoEn: string | null;
    motivoRechazo: string | null;
  };
  horarios: HorarioDeCentro[];
  especialidades: string[];
  suscripcion: {
    plan: string;
    precio: number;
    estado: EstadoSuscripcion;
    finPrueba: string | null;         // "23 oct 2026"
    renovacion: string | null;
    planSolicitado: string | null;
  } | null;
  administradores: PersonaDeCentro[];
  veterinarios: PersonaDeCentro[];
  citas: { total: number; hoy: number; proximas: number; completadas: number; canceladas: number; pacientes: number };
  ultimasCitas: CitaDeUsuario[];
  solicitudOrigen: {
    responsable: string;
    cargo: string;
    correo: string;
    telefono: number;
    sitioWeb: string | null;
    mensaje: string | null;
    fecha: string;
  } | null;
}

// Lo que devuelve tal cual la función detalle_centro (jsonb)
export interface DetalleCentroCrudo {
  centro: {
    id: number; nombre: string; direccion: string; comuna: string; telefono: number | null;
    estado: EstadoVerificacion; es_prueba: boolean; creado_en: string;
    revisado_por: string | null; revisado_en: string | null; motivo_rechazo: string | null;
  };
  horarios: { dia: number; abre: string; cierra: string; inicio_colacion: string | null; fin_colacion: string | null }[];
  especialidades: string[];
  suscripcion: {
    plan: string; precio: number; estado: EstadoSuscripcion;
    fin_prueba: string | null; renovacion: string | null; plan_solicitado: string | null;
  } | null;
  administradores: { id: string; nombre: string; email: string; rol: RolCuenta; desde: string }[];
  veterinarios: { id: number; nombre: string; especialidad: string | null; numero_colegiado: string | null; estado: EstadoVerificacion }[];
  citas: DetalleCentro["citas"];
  ultimas_citas: { id: number; fecha_hora: string; estado: EstadoCita; mascota: string; dueno: string | null; veterinario: string | null }[];
  solicitud_origen: {
    nombre_responsable: string; cargo: string; correo: string; telefono: number;
    sitio_web: string | null; mensaje: string | null; creado_en: string;
  } | null;
}

export interface DetalleCentroModalProps {
  centroId: number;
  onCerrar: () => void;
  onEditar: () => void;               // abre el modal de edición del centro
}

export interface HorarioCentroListaProps {
  horarios: HorarioDeCentro[];
}

export interface ListaPersonasCentroProps {
  personas: PersonaDeCentro[];
  vacio: string;
}

// =====================================================================
// SUSCRIPCIONES (vista del superadmin) — ver migración 28
// =====================================================================
export type FiltroSuscripciones = "todas" | "por_atender" | "prueba" | "activa" | "vencida";

export interface SuscripcionListada {
  centroId: number;
  centro: string;
  comuna: string;
  esPrueba: boolean;                  // centro de prueba (no el estado "prueba")
  plan: string;                       // nombre del plan
  estado: EstadoSuscripcion;          // estado efectivo (una prueba pasada ya sale "vencida")
  vence: string | null;               // fin de prueba o próxima renovación, "23 oct 2026"
  veterinarios: number;
  limite: number | null;              // null = ilimitado
  solicitud: {
    id: number;
    plan: string;                     // nombre del plan pedido
    mensaje: string | null;
    solicitante: string;
    fecha: string;                    // "18 oct 2026"
  } | null;
}

// =====================================================================
// DERIVACIONES — ver migración 29
// =====================================================================
export type EstadoDerivacion = "pendiente" | "realizada" | "cancelada";
export type TipoDestinoDerivacion = "veterinario" | "centro";
export type PestanaDerivaciones = "recibidas" | "enviadas";

export interface DestinoDerivacion {
  tipo: TipoDestinoDerivacion;
  id: number;
  nombre: string;
  detalle: string;                    // especialidades (veterinario) o comuna (centro)
  especialidadIds: number[];          // para filtrar al derivar (migración 46)
}

export interface Derivacion {
  id: number;
  mascotaId: number;
  mascota: string;
  fecha: string;                      // "18/10/2026"
  origen: string;                     // quién derivó
  destino: string;
  motivo: string;
  estado: EstadoDerivacion;
  resultado: string | null;
  puedoResponder: boolean;            // soy el destino y está pendiente
  puedoCancelar: boolean;             // la hice yo y está pendiente
  direccion?: "recibida" | "enviada"; // solo en la vista del veterinario
  especie?: string;
  dueno?: string;
}

export interface NuevaDerivacion {
  mascotaId: number;
  destino: Pick<DestinoDerivacion, "tipo" | "id">;
  motivo: string;
}

export interface TarjetaDerivacionProps {
  derivacion: Derivacion;
  mostrarMascota?: boolean;           // en listas de varias mascotas
  onCambio?: () => void;              // tras responder/cancelar (para recargar)
  onVerFicha?: (mascotaId: number) => void;
}

export interface DerivacionesPacienteProps {
  mascotaId: number;
  recarga: number;
}

export interface FormDerivacionProps {
  mascotaId: number;
  onGuardado: () => void;
  onCancelar: () => void;
}

export interface DerivacionesModalProps {
  onCerrar: () => void;
  onRecetar?: (mascotaId: number) => void;
}

export interface DerivacionesDuenoProps {
  derivaciones: Derivacion[];
}

// =====================================================================
// CONTACTO (formulario público + bandeja del superadmin) — migración 30
// =====================================================================
export type EstadoContacto = "pendiente" | "respondido" | "cerrado";
export type FiltroMensajes = "todos" | EstadoContacto;

export interface DatosContacto {
  nombre: string;
  correo: string;
  asunto: string;
  mensaje: string;
}

export interface MensajeContacto extends DatosContacto {
  id: number;
  estado: EstadoContacto;
  fecha: string;                      // "18/10/2026 14:05"
}

export interface OtraFormaContacto {
  titulo: string;
  descripcion: string;
  icono: LucideIcon;
  correo: string;
}

// =====================================================================
// PANEL DEL CENTRO (admin del centro)
// =====================================================================
export type SeccionCentroAdmin = "resumen" | "agenda" | "equipo" | "centro" | "suscripcion" | "publicaciones" | "refugio";

export interface ItemMenuCentroAdmin {
  seccion: SeccionCentroAdmin;
  texto: string;
  icono: LucideIcon;
}

export interface SeccionDeCentroProps {
  centroId: number;
}

export interface SeccionResumenCentroProps extends SeccionDeCentroProps {
  onIrA: (seccion: SeccionCentroAdmin) => void;
}

export interface TarjetaCentroProps {
  titulo: string;
  accion?: ReactNode;
  children: ReactNode;
}

export interface FormularioCentroProps {
  centro: CentroDetalle;
  onGuardado: () => void;
}

export interface MenuLateralCentroProps {
  seccion: SeccionCentroAdmin;
  onCambiar: (seccion: SeccionCentroAdmin) => void;
  onVolver?: () => void;
  onConfiguracion: () => void;
  onDarEnAdopcion: () => void;
  conRefugio: boolean;
}

// Números del resumen (lib/centroAdmin.ts los calcula a partir de las citas)
export interface ResumenCitasCentro {
  hoy: number;
  porConfirmar: number;              // pendientes desde ahora en adelante
  mes: number;                       // del mes en curso, sin canceladas
  proximas: CitaCentro[];            // las siguientes (no canceladas), más cercana primero
}

export interface EtiquetaCitaProps {
  valor: EstadoCita | UrgenciaCita;   // clave de badgeStyles
  texto: string;
}

// ---- Configuración → Privacidad y datos (migración 31) ----
export interface SeccionPrivacidadProps {
  perfilId: string;
}

// =====================================================================
// ELIMINACIÓN DE CUENTA — ver migración 32
// =====================================================================
export type EstadoSolicitudEliminacion = "pendiente" | "aprobada" | "rechazada";

export interface SolicitudEliminacion {
  id: number;
  motivo: string | null;
  estado: EstadoSolicitudEliminacion;
  respuesta: string | null;
  fecha: string;                       // "19/10 · 14:05"
}

export interface SolicitudEliminacionListada extends SolicitudEliminacion {
  perfilId: string;
  nombre: string;
  correo: string;
  rol: RolCuenta;
}

export interface SolicitarEliminacionProps {
  perfilId: string;
}

// =====================================================================
// NOTAS PERSONALES — ver migración 33
// =====================================================================
export type ColorNota = "menta" | "arena" | "cielo" | "lavanda" | "coral";

export interface Nota {
  id: number;
  titulo: string;
  contenido: string;
  color: ColorNota;
  fijada: boolean;
  actualizada: string;                 // "19/10 · 14:05"
}

export interface DatosNota {
  titulo: string;
  contenido: string;
  color: ColorNota;
}

export interface TarjetaNotaProps {
  nota: Nota;
  ocupado: boolean;
  onEditar: () => void;
  onFijar: () => void;
  onBorrar: () => void;
}

export interface FormNotaProps {
  inicial?: DatosNota;                 // si viene, se está editando
  ocupado: boolean;
  onGuardar: (datos: DatosNota) => void;
  onCancelar: () => void;
}

export interface PanelNotasProps {
  descripcion?: string;
}

export interface NotasModalProps {
  onCerrar: () => void;
}

// =====================================================================
// FICHA MÉDICA EN PDF — ver migración 34 y lib/pdf/
// =====================================================================
export type TipoPdfFicha = "completa" | "resumen";

export interface RecetaFicha {
  id: number;
  fecha: string;                       // "20 oct 2026"
  indicaciones: string | null;
  proximoControl: string | null;       // "27 oct 2026"
  veterinario: string;
  colegiado: string | null;
  centro: string | null;
  medicamentos: MedicamentoReceta[];
}

export interface DerivacionFicha {
  fecha: string;                       // "20/10/2026"
  origen: string;
  destino: string;
  motivo: string;
  estado: EstadoDerivacion;
  resultado: string | null;
}

// Todo lo que lleva el PDF, ya con textos listos para imprimir
export interface FichaPdf {
  codigo: string;                      // "#000342"
  emitida: string;                     // "20 de octubre de 2026, 14:30 h"
  paciente: {
    nombre: string;
    especie: string;
    raza: string;
    sexo: string;
    nacimiento: string;                // "12 abr 2019 (7 años)" o "Sin registrar"
    peso: string;
    esterilizado: string;
    microchip: string;
  };
  tutor: { nombre: string; telefono: string };
  alergias: string | null;
  condicionesCronicas: string | null;
  vacunas: VacunaFicha[];
  historial: RegistroFicha[];
  recetas: RecetaFicha[];
  derivaciones: DerivacionFicha[];
}

export interface OpcionMascotaPdf {
  id: number;
  nombre: string;
}

export interface DescargaFichaPdfProps {
  mascotas: OpcionMascotaPdf[];        // si hay una sola, no se muestra el selector
  mascotaInicialId?: number | null;
}

export interface BotonRecetaPdfProps {
  mascotaId: number;
  recetaId: number;
  texto?: string;
}

// =====================================================================
// TIPOS QUE ESTABAN SUELTOS EN OTROS ARCHIVOS (ordenados el 20-10-2026)
// =====================================================================

// ---- Tema (lib/tema.ts, Configuración → Apariencia) ----
export type Tema = "claro" | "oscuro" | "auto";

export interface OpcionTema {
  valor: Tema;
  texto: string;
  icono: LucideIcon;
}

// ---- Configuración (Modal/ConfiguracionModal.tsx) ----
export interface ConfiguracionModalProps {
  onCerrar: () => void;
  seccionInicial?: SeccionConfiguracion; // abre esa sección (p. ej. desde "Completa tu perfil")
}

export type SeccionConfiguracion = "perfil" | "especialidades" | "seguridad" | "apariencia" | "notificaciones" | "privacidad" | "ayuda";

export interface FilaConfiguracionProps {
  icono: ReactNode;
  titulo: string;
  descripcion: string;
  abierta?: boolean;
  proximamente?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}

export interface SeccionPerfilProps {
  onGuardado: () => void;
}

export interface CampoClaveProps {
  placeholder: string;
  value: string;
  onChange: (valor: string) => void;
  autoComplete: string;
}

export interface SeccionSeguridadProps {
  onCerrarModal: () => void;
}

// ---- Agenda del veterinario (Api/getInfo.tsx → getAgendaVeterinario) ----
export interface CitaAgendaItem {
  id: number;
  hora: string;           // "10:30 AM"
  fecha: string;          // "10/09 · 10:30" (la agenda trae citas de varios días)
  mascota: string;
  especie: string;
  raza: string;
  dueno: string;
  motivo: string;
  estado: EstadoCita;
  urgencia: UrgenciaCita;
  fechaHora: string;      // ISO de la base (para reagendar y agrupar por día)
  centroId: number | null;
  centro: string | null;  // null = atención independiente
  reagendada: boolean;    // el veterinario le cambió la hora
}

// ---- Crear centro (Modal/CrearCentroModal.tsx): un día del formulario de horarios ----
export interface DiaFormulario {
  dia: number;           // 1 = lunes ... 7 = domingo
  nombre: string;
  atiende: boolean;
  abre: string;
  cierra: string;
  conColacion: boolean;
  inicioColacion: string;
  finColacion: string;
}

// ---- Login: tipo de cuenta al registrarse ----
export type RolRegistro = "dueno" | "veterinario";

// ---- Landing ----
export interface TestimonioHome {
  texto: string;
  nombre: string;
  rol: string;
}

export interface PasoHome {
  numero: number;
  titulo: string;
  descripcion: string;
}

// ---- Derivaciones: qué respuesta se está escribiendo en la tarjeta ----
export type RespuestaDerivacion = "realizada" | "rechazo" | null;

// ---- PDF (lib/pdf/plantilla.ts) ----
export type RgbPdf = readonly [number, number, number];

// "Lienzo": el documento + la posición vertical (y) por la que vamos dibujando
export interface LienzoPdf {
  doc: import("jspdf").jsPDF;
  y: number;
  ancho: number;
  alto: number;
}

export interface OpcionesTextoPdf {
  x?: number;
  ancho?: number;
  tam?: number;
  negrita?: boolean;
  color?: RgbPdf;
}

// Lo que devuelve ficha_pdf (jsonb, migración 34) antes de pasarlo a textos
export interface FichaPdfCruda {
  mascota: {
    id: number; nombre: string; especie: string; raza: string | null; sexo: "macho" | "hembra";
    fecha_nacimiento: string | null; peso_kg: number | null; esterilizado: boolean; microchip: string | null;
    alergias: string | null; condiciones_cronicas: string | null;
  };
  tutor: { nombre: string | null; telefono: number | null };
  historial: {
    id: number; fecha: string; tipo: TipoRegistro; descripcion: string; tratamiento: string | null;
    proxima_dosis: string | null; veterinario: string | null; centro: string | null;
  }[];
  recetas: {
    id: number; fecha: string; indicaciones: string | null; proximo_control: string | null;
    veterinario: string | null; colegiado: string | null; centro: string | null; medicamentos: MedicamentoReceta[];
  }[];
  derivaciones: {
    fecha: string; origen: string | null; destino: string | null; motivo: string;
    estado: EstadoDerivacion; resultado: string | null;
  }[];
}

// =====================================================================
// MODAL DE CONFIRMACIÓN (reemplaza window.confirm en toda la app)
// =====================================================================
// peligro = borra o deshace algo (rojo); advertencia = cambio importante (ámbar)
export type TipoConfirmacion = "peligro" | "advertencia";

export interface OpcionesConfirmacion {
  tipo: TipoConfirmacion;
  titulo: string;
  mensaje: string;
  detalle?: string;                    // qué se afecta, p. ej. el título de la nota
  permanente?: boolean;                // muestra "Atención: se eliminará de forma permanente…"
  textoConfirmar: string;
  textoCancelar?: string;
}

// confirmar(...) abre el modal y responde true (Confirmar) o false (Cancelar)
export type FuncionConfirmar = (opciones: OpcionesConfirmacion) => Promise<boolean>;

export interface ConfirmacionProviderProps {
  children: ReactNode;
}

export interface ConfirmarModalProps {
  opciones: OpcionesConfirmacion;
  onResponder: (aceptado: boolean) => void;
}

// =====================================================================
// Adopción
// =====================================================================
export type EspecieAdopcion = 'perro' | 'gato' | 'otro';

/** Lo mínimo de un animal en adopción para mostrarlo en una tarjeta chica (login, carruseles). */
export interface AnimalAdopcionResumen {
  id: number;
  nombre: string;
  especie: EspecieAdopcion;
  edad: string;            // "2 años", "4 meses"
  comuna: string;
  revisadoPorVet: boolean; // tiene al menos un chequeo de un veterinario de la red
  fotoUrl: string | null;
  refugioId?: number | null; // si se publicó a nombre de un refugio
  refugio?: string | null;
}

export type TamanoAdopcion = 'pequeno' | 'mediano' | 'grande';
export type EtapaAdopcion = 'cachorro' | 'adulto' | 'senior';
export type SexoAdopcion = 'macho' | 'hembra';
export type EstadoAdopcion = 'disponible' | 'en_proceso';
export type FiltroEspecieAdopcion = 'todos' | EspecieAdopcion;

/** Chequeo que le hizo un veterinario de la red al animal (el sello de confianza). */
export interface ChequeoAdopcion {
  veterinario: string;
  centro: string | null;
  fecha: string;        // "2026-10-12"
  resumen: string;      // "Vacunas al día, esterilizada"
  solidario: boolean;   // el veterinario no lo cobró
}

/** Animal publicado en /adopta (todo lo que muestra la página). */
export interface AnimalAdopcion extends AnimalAdopcionResumen {
  raza: string;
  sexo: SexoAdopcion;
  tamano: TamanoAdopcion;
  etapa: EtapaAdopcion;
  personalidad: string[];
  frase: string | null;   // en primera persona: "Me encanta dormir al sol"
  chequeo: ChequeoAdopcion | null;
  estado: EstadoAdopcion;
}

/** Animal que ya encontró familia ("Ya tienen familia"). */
export interface HistoriaAdopcion {
  id: number;
  nombre: string;
  especie: EspecieAdopcion;
  frase: string;          // lo que cuenta quien lo adoptó
  adoptante: string;
  fotoUrl: string | null;
}

export interface EstadisticasAdopcion {
  esperando: number;
  revisados: number;
  conFamilia: number;
}

/** Filtros del panel lateral "Más filtros" (null = cualquiera). */
export interface FiltrosExtraAdopcion {
  soloRevisados: boolean;
  tamano: TamanoAdopcion | null;
  etapa: EtapaAdopcion | null;
  sexo: SexoAdopcion | null;
  comuna: string | null;
}

export interface OpcionAdopcion<V extends string> {
  valor: V;
  label: string;
}

export interface FotoMosaico {
  src: string;
  alt: string;
}

export interface AvatarAnimalProps {
  especie: EspecieAdopcion;
  fotoUrl: string | null;
  nombre: string;
  tono: string;
  tamanoIcono?: number;
  className?: string;
}

export interface SelloRevisadoProps {
  chequeo: ChequeoAdopcion;
  completo?: boolean; // true: muestra quién lo revisó y el resumen
}

export interface MosaicoHeroAdopcionProps {
  fotos: FotoMosaico[];
  etiqueta: string | null;
}

export interface HeroAdopcionProps {
  estadisticas: EstadisticasAdopcion;
  fotos: FotoMosaico[];
  etiquetaFlotante: string | null;
  onConocerlos: () => void;
  onDarEnAdopcion: () => void;
}

export interface TarjetaDestacadaAdopcionProps {
  animal: AnimalAdopcion;
  onConocer?: (animal: AnimalAdopcion) => void;
}

export interface FiltrosAdopcionProps {
  especie: FiltroEspecieAdopcion;
  onEspecie: (especie: FiltroEspecieAdopcion) => void;
  soloRevisados: boolean;
  onSoloRevisados: (activo: boolean) => void;
  filtrosActivos: number;
  onMasFiltros: () => void;
}

export interface PanelFiltrosAdopcionProps {
  abierto: boolean;
  busqueda: string;
  onBusqueda: (texto: string) => void;
  filtros: FiltrosExtraAdopcion;
  onCambiar: (cambios: Partial<FiltrosExtraAdopcion>) => void;
  comunas: string[];
  resultados: number;
  onLimpiar: () => void;
  onCerrar: () => void;
}

export interface GrupoOpcionesAdopcionProps<V extends string> {
  titulo: string;
  opciones: readonly OpcionAdopcion<V>[];
  valor: V | null;
  onElegir: (valor: V | null) => void;
}

export interface TarjetaAdopcionProps {
  animal: AnimalAdopcion;
  alto: number;
  tono: string;
  onConocer?: (animal: AnimalAdopcion) => void;
}

export interface GrillaAdopcionProps {
  animales: AnimalAdopcion[];
  cargando: boolean;
  hayPublicaciones: boolean; // false = la base no tiene ninguno (no es culpa de los filtros)
  error?: string;
  onLimpiarFiltros: () => void;
  onConocer?: (animal: AnimalAdopcion) => void;
}

export interface BandaDarEnAdopcionProps {
  onPublicar: () => void;
}

export interface HistoriasExitoProps {
  historias: HistoriaAdopcion[];
}

export interface PolaroidHistoriaProps {
  historia: HistoriaAdopcion;
  giro: number;   // grados
  tono: string;
}

// ---------- Ficha del animal (/adopta/:id) ----------
export type RasgoAdopcion = 'energia' | 'sociablePerros' | 'sociableGatos' | 'sociableNinos';
export type RasgosAdopcion = Record<RasgoAdopcion, number | null>; // 1 a 5

export interface PublicadorAdopcion {
  nombre: string;
  tipo: string;        // "Rescatista particular", nombre del centro…
  adopciones: number;  // adopciones concretadas
}

export interface FichaAdopcion extends AnimalAdopcion {
  historia: string | null;
  fotos: string[];     // URLs públicas
  rasgos: RasgosAdopcion;
  vacunasAlDia: boolean;
  esterilizado: boolean;
  conMicrochip: boolean;
  pesoKg: number | null;
  alergias: string | null;
  solicitaChequeo: boolean;
  adoptado: boolean;
  publicador: PublicadorAdopcion;
  esMia: boolean;
  yaPostule: boolean;
}

export interface GaleriaAdopcionProps {
  fotos: string[];
  nombre: string;
  especie: EspecieAdopcion;
}

export interface CabeceraFichaAdopcionProps {
  ficha: FichaAdopcion;
}

export interface BarraRasgoAdopcionProps {
  etiqueta: string;
  valor: number | null;
}

export interface TarjetaPersonalidadAdopcionProps {
  personalidad: string[];
  rasgos: RasgosAdopcion;
}

export interface ItemSaludAdopcionProps {
  icono: ReactNode;
  etiqueta: string;
  valor?: string;
  pendiente?: boolean; // se muestra atenuado ("Vacunas pendientes")
}

export interface TarjetaSaludAdopcionProps {
  ficha: FichaAdopcion;
}

export interface ChequeoDestacadoAdopcionProps {
  chequeo: ChequeoAdopcion | null;
  solicitado: boolean;
}

export type EstadoBotonAdoptar = 'disponible' | 'mia' | 'postulado' | 'en_proceso' | 'adoptado';

export interface TarjetaPublicadorAdopcionProps {
  publicador: PublicadorAdopcion;
  nombreAnimal: string;
  sexo: SexoAdopcion;
  estadoBoton: EstadoBotonAdoptar;
  guardado: boolean;
  textoCompartir: string;
  onAdoptar: () => void;
  onCompartir: () => void;
  onGuardar: () => void;
}

export interface FilaOtrosAdopcionProps {
  animales: AnimalAdopcion[];
  onConocer: (animal: AnimalAdopcion) => void;
}

export interface TarjetaOtroAdopcionProps {
  animal: AnimalAdopcion;
  tono: string;
  onConocer: (animal: AnimalAdopcion) => void;
}

export interface AvisoConfianzaAdopcionProps {
  compacto?: boolean; // versión chica para la columna lateral de la ficha
  onReportar?: () => void; // en la ficha abre "Reportar publicación"; sin esto, lleva a /contacto
}

// ---------- Formularios por pasos (postular y publicar) ----------
/** Un paso del formulario: su título y qué campos valida al avanzar. */
export interface PasoFormulario<C extends string> {
  titulo: string;
  campos: readonly C[];
}

export type ErroresFormulario<C extends string> = Partial<Record<C, string>>;

export interface OpcionesFormularioPasos<D, C extends string> {
  inicial: D;
  pasos: readonly PasoFormulario<C>[];
  validar: (datos: D) => ErroresFormulario<C>;
}

export interface IndicadorPasosAdopcionProps {
  pasos: readonly string[];
  actual: number;
}

export interface CampoSiNoAdopcionProps {
  etiqueta: string;
  valor: boolean | null;
  onCambiar: (valor: boolean) => void;
  error?: string;
}

export interface CampoTextoAdopcionProps {
  id: string;
  etiqueta: string;
  valor: string;
  onCambiar: (valor: string) => void;
  error?: string;
  placeholder?: string;
  multilinea?: boolean;
  maximo?: number;
  tipo?: 'text' | 'number';
  ayuda?: string;
}

export interface CampoSelectAdopcionProps {
  id: string;
  etiqueta: string;
  valor: string;
  opciones: readonly { valor: string; label: string }[];
  onCambiar: (valor: string) => void;
  error?: string;
  placeholder?: string;
}

// ---------- Postular ("Quiero adoptarlo") ----------
export type ViviendaAdopcion = 'casa' | 'departamento' | 'parcela';
export type TenenciaAdopcion = 'propia' | 'arrendada' | 'familiar';

export interface DatosPostulacionAdopcion {
  vivienda: ViviendaAdopcion | null;
  tienePatio: boolean | null;
  tenencia: TenenciaAdopcion | null;
  permitenMascotas: boolean | null;
  hayNinos: boolean | null;
  edadesNinos: string;
  otrasMascotas: boolean | null;
  cualesMascotas: string;
  todosDeAcuerdo: boolean | null;
  experiencia: string;
  motivo: string;
  aceptaCompromiso: boolean;
}

export type CampoPostulacionAdopcion = keyof DatosPostulacionAdopcion;

export interface PasoPostulacionProps {
  datos: DatosPostulacionAdopcion;
  errores: ErroresFormulario<CampoPostulacionAdopcion>;
  onCambiar: <K extends CampoPostulacionAdopcion>(campo: K, valor: DatosPostulacionAdopcion[K]) => void;
}

export interface PasoConfirmacionPostulacionProps extends PasoPostulacionProps {
  nombreAnimal: string;
}

export interface ModalPostulacionAdopcionProps {
  adopcionId: number;
  nombreAnimal: string;
  publicador: string;
  onCerrar: () => void;
  onEnviada: () => void;
}

export interface PostulacionEnviadaAdopcionProps {
  publicador: string;
  onVerMas: () => void;
}

// ---------- Publicar ("Dar en adopción") ----------
export interface FotoNuevaAdopcion {
  id: string;
  archivo: File;
  vista: string; // URL local para la vista previa
}

export interface DatosPublicarAdopcion {
  fotos: FotoNuevaAdopcion[];
  nombre: string;
  especie: EspecieMascota | null;
  sexo: SexoAdopcion | null;
  anios: string;
  meses: string;
  tamano: TamanoAdopcion | null;
  comuna: string;
  solicitaChequeo: boolean;
  personalidad: string[];
  rasgos: RasgosAdopcion;
  frase: string;
  raza: string;
  pesoKg: string;
  vacunasAlDia: boolean;
  esterilizado: boolean;
  conMicrochip: boolean;
  alergias: string;
  historia: string;
  refugioId: number | null;
}

export type CampoPublicarAdopcion = keyof DatosPublicarAdopcion;

export interface PasoPublicarProps {
  refugios?: OpcionRefugio[]; // refugios que administra (para publicar a su nombre)
  datos: DatosPublicarAdopcion;
  errores: ErroresFormulario<CampoPublicarAdopcion>;
  onCambiar: <K extends CampoPublicarAdopcion>(campo: K, valor: DatosPublicarAdopcion[K]) => void;
}

export interface ZonaFotosAdopcionProps {
  fotos: FotoNuevaAdopcion[];
  onCambiar: (fotos: FotoNuevaAdopcion[]) => void;
  error?: string;
}

export interface SelectorNivelAdopcionProps {
  etiqueta: string;
  valor: number | null;
  onCambiar: (valor: number | null) => void;
}

export interface SelectorEtiquetasAdopcionProps {
  opciones: readonly string[];
  elegidas: string[];
  maximo: number;
  onCambiar: (elegidas: string[]) => void;
  error?: string;
}

export interface InterruptorAdopcionProps {
  etiqueta: string;
  activo: boolean;
  onCambiar: (activo: boolean) => void;
}

export interface BandaPasosPublicarProps {
  pasos: readonly { icono: LucideIcon; texto: string; detalle: string }[];
}

export interface InvitacionSesionAdopcionProps {
  onIngresar: () => void;
}

export interface PublicacionListaAdopcionProps {
  nombre: string;
  onVer: () => void;
  onOtra: () => void;
}

export interface FormularioPublicarAdopcionProps {
  onVerPublicacion: (id: number) => void;
  onPublicada?: (id: number) => void;
  enModal?: boolean; // sin sombra ni bordes, porque ya está dentro del modal
  refugioId?: number; // publicar a nombre de este refugio (viene marcado)
}

export interface DarEnAdopcionModalProps {
  onCerrar: () => void;
  onPublicada?: (id: number) => void;
  refugioId?: number;
}

export interface ItemMenuDarEnAdopcionProps {
  className: string;
  claseTexto: string;
  onClick: () => void;
}

export interface MiniTarjetaAdopcionProps {
  animal: AnimalAdopcionResumen;
  tono: string; // fondo del avatar si no hay foto
}

export interface CarruselAdopcionLoginProps {
  animales: AnimalAdopcionResumen[];
  onVerTodos: () => void;
}

export interface FranjaAdopcionLoginProps {
  total: number;
  onVerTodos: () => void;
}

// =====================================================================
// Mis publicaciones (migración 39)
// =====================================================================
export type EstadoPublicacion = 'publicada' | 'en_proceso' | 'adoptada' | 'retirada';
export type FiltroPublicaciones = 'activos' | 'en_proceso' | 'adoptados' | 'retirados';
export type HitoCaminoCasa = 'publicada' | 'revisada' | 'postulaciones' | 'elegida' | 'adoptada';

export interface PublicacionPropia {
  id: number;
  nombre: string;
  especie: EspecieAdopcion;
  raza: string;
  edad: string;
  comuna: string;
  fotoUrl: string | null;
  estado: EstadoPublicacion;
  creadaEn: string;
  adoptadaEn: string | null;
  testimonio: string | null;
  solicitaChequeo: boolean;
  revisadaPor: string | null;
  postulaciones: number;
  nuevas: number;
  elegido: string | null;
  refugio: string | null;
  moderacion?: AvisoModeracion;   // oculta o advertida por el equipo AuraPet (migración 47)
}

export type TipoActividadPublicacion = 'postulacion' | 'eleccion' | 'atencion' | 'adopcion';

export interface ActividadPublicacion {
  tipo: TipoActividadPublicacion;
  adopcionId: number;
  animal: string;
  persona: string | null;
  fecha: string;
}

export type EstadoPostulacion = 'pendiente' | 'aceptada' | 'rechazada';

export interface PostulacionRecibida {
  id: number;
  nombre: string;
  correo: string;
  telefono: number | null;
  vivienda: ViviendaAdopcion;
  tienePatio: boolean;
  tenencia: TenenciaAdopcion;
  permitenMascotas: boolean | null;
  hayNinos: boolean;
  edadesNinos: string | null;
  otrasMascotas: boolean;
  cualesMascotas: string | null;
  todosDeAcuerdo: boolean;
  experiencia: string | null;
  motivo: string;
  estado: EstadoPostulacion;
  creadaEn: string;
}

export interface RazonAfinidad {
  tipo: 'ok' | 'alerta';
  texto: string;
}

export interface AfinidadPostulacion {
  porcentaje: number;
  razones: RazonAfinidad[];
}

export interface DatosConcretarAdopcion {
  testimonio: string;
  traspasar: boolean;
}

export interface SeccionMisPublicacionesProps {
  onDarEnAdopcion: () => void;
  version: number; // sube al publicar algo nuevo, para recargar
}

export interface EncabezadoMisPublicacionesProps {
  publicados: number;
  nuevas: number;
  adoptados: number;
  onDarEnAdopcion: () => void;
}

export interface CaminoCasaProps {
  publicacion: PublicacionPropia;
  compacto?: boolean;
}

export interface TarjetaPublicacionDestacadaProps {
  publicacion: PublicacionPropia;
  onRevisar: (p: PublicacionPropia) => void;
}

export interface ActividadPublicacionesProps {
  actividad: ActividadPublicacion[];
}

export interface TarjetaPublicacionProps {
  publicacion: PublicacionPropia;
  tono: string;
  onRevisar: (p: PublicacionPropia) => void;
  onVer: (p: PublicacionPropia) => void;
  onRetirar: (p: PublicacionPropia) => void;
  onReactivar: (p: PublicacionPropia) => void;
}

export interface PestanasSubrayadasProps<V extends string> {
  opciones: readonly { valor: V; label: string; cantidad?: number }[];
  valor: V;
  onCambiar: (valor: V) => void;
  etiqueta: string;
}

export interface ElegirFamiliaProps {
  publicacion: PublicacionPropia;
  onVolver: () => void;
  onCambio: () => void; // algo cambió (aceptar/rechazar/adoptar): recargar la lista
}

export interface AnilloProgresoProps {
  porcentaje: number;
  tamano?: number;
  grosor?: number;
  etiqueta?: string;   // texto dentro del anillo (por defecto "NN %")
  color?: string;
}

export interface TarjetaPostulanteProps {
  postulacion: PostulacionRecibida;
  afinidad: AfinidadPostulacion;
  seleccionada: boolean;
  onElegir: () => void;
}

export interface PerfilPostulanteProps {
  postulacion: PostulacionRecibida;
}

export interface TarjetaAfinidadProps {
  nombreAnimal: string;
  afinidad: AfinidadPostulacion;
  postulacion: PostulacionRecibida;
}

export interface PanelLateralAdopcionProps {
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
  pie?: ReactNode;
  ancho?: 'mediano' | 'grande';
}

export interface PanelAdoptadaProps {
  nombreAnimal: string;
  fotoAnimal: string | null;
  especie: EspecieAdopcion;
  postulacion: PostulacionRecibida;
  ocupado: boolean;
  error: string | null;
  onConfirmar: (datos: DatosConcretarAdopcion) => void;
  onCerrar: () => void;
}

// =====================================================================
// Adopción solidaria (veterinario)
// =====================================================================
export interface AnimalParaVeterinario {
  id: number;
  nombre: string;
  especie: EspecieAdopcion;
  raza: string;
  edad: string;
  comuna: string;
  fotoUrl: string | null;
  enProceso: boolean;
  solicitaAtencion: boolean;
  revisada: boolean;
  yaAtendi: boolean;
  diasEsperando: number;
  publicador: string;
  refugio: string | null;
  enMiComuna: boolean;
}

export interface MesSolidario {
  mes: string;   // "2026-10"
  total: number;
}

export interface ResumenSolidario {
  atenciones: number;
  solidarias: number;
  adoptados: number;
  aliado: boolean;
  porMes: MesSolidario[];
}

export interface AtencionPropia {
  id: number;
  adopcionId: number;
  nombre: string;
  especie: EspecieAdopcion;
  fotoUrl: string | null;
  fecha: string;
  resumen: string;
  solidario: boolean;
  centro: string | null;
  estado: string;
}

export interface CentroAtencion {
  id: number;
  nombre: string;
  comuna: string;
}

export type EstadoGeneralAtencion = 'sano' | 'en_tratamiento' | 'en_observacion';
export type ProcedimientoAtencion = 'vacunas' | 'desparasitacion' | 'esterilizacion' | 'microchip' | 'examen_general';
export type PestanaSolidaria = 'esperando' | 'todos' | 'mias';
export type OrdenSolidaria = 'antiguos' | 'recientes';

export interface DatosAtencionAdopcion {
  fecha: string;
  centroId: number | null;
  estadoGeneral: EstadoGeneralAtencion;
  procedimientos: ProcedimientoAtencion[];
  pesoKg: string;
  resumen: string;
  solidario: boolean;
  monto: string;
}

export interface FiltrosSolidaria {
  comuna: string | null;
  especie: EspecieAdopcion | null;
  soloRefugios: boolean;
  orden: OrdenSolidaria;
}

// Lo que muestra el centro del panel del veterinario
export type VistaVeterinario = 'inicio' | 'agenda' | 'publicaciones' | 'solidaria' | 'refugio' | 'horario';

export interface SeccionAdopcionSolidariaProps {
  veterinario: string; // nombre para la vista previa del sello
}

export interface TarjetaImpactoProps {
  resumen: ResumenSolidario;
}

export interface MiniBarrasProps {
  datos: MesSolidario[];
}

export interface TarjetaAliadoSolidarioProps {
  activo: boolean;
  ocupado: boolean;
  onCambiar: (activo: boolean) => void;
}

export interface TarjetaUrgenteProps {
  animal: AnimalParaVeterinario;
  onAtender: (a: AnimalParaVeterinario) => void;
}

export interface TarjetaAnimalVeterinarioProps {
  animal: AnimalParaVeterinario;
  tono: string;
  onAtender: (a: AnimalParaVeterinario) => void;
  onVerFicha: (a: AnimalParaVeterinario) => void;
}

export interface FiltrosSolidariaProps {
  filtros: FiltrosSolidaria;
  comunas: string[];
  onCambiar: (cambios: Partial<FiltrosSolidaria>) => void;
}

export interface ListaMisAtencionesProps {
  atenciones: AtencionPropia[];
  onVerFicha: (adopcionId: number) => void;
}

export interface ControlSegmentadoProps<V extends string> {
  etiqueta: string;
  opciones: readonly { valor: V; label: string; icono?: LucideIcon }[];
  valor: V;
  onCambiar: (valor: V) => void;
}

export interface PanelRegistrarAtencionProps {
  animal: AnimalParaVeterinario;
  centros: CentroAtencion[];
  veterinario: string;
  onCerrar: () => void;
  onGuardada: () => void;
}

export interface VistaPreviaAtencionProps {
  animal: AnimalParaVeterinario;
  veterinario: string;
  centro: string | null;
  datos: DatosAtencionAdopcion;
}

// =====================================================================
// Refugios
// =====================================================================
export type RecepcionRefugio = 'abierto' | 'limitado' | 'sin_cupos';

export interface Refugio {
  id: number;
  nombre: string;
  comuna: string;
  region: string;
  descripcion: string | null;
  logoUrl: string | null;
  portadaUrl: string | null;
  telefono: number | null;
  correo: string | null;
  cuposTotales: number;
  cuposOcupados: number;
  recibe: RecepcionRefugio;
  especies: string[];
  enAdopcion: number;
  fotos: string[];
  aliados: number;
}

export interface ResumenRefugios {
  refugios: number;
  animales: number;
  aliados: number;
}

export interface OpcionRefugio {
  id: number;
  nombre: string;
}

export interface FiltrosRefugios {
  region: string | null;
  comuna: string | null;
  soloAbiertos: boolean;
  especie: 'perro' | 'gato' | null;
}

export interface TarjetaRefugioProps {
  refugio: Refugio;
  onVerAnimales: (r: Refugio) => void;
}

export interface FranjaNecesitanAyudaProps {
  refugios: Refugio[];
  onVer: (r: Refugio) => void;
}

export interface FiltrosRefugiosProps {
  filtros: FiltrosRefugios;
  regiones: string[];
  comunas: string[];
  onCambiar: (cambios: Partial<FiltrosRefugios>) => void;
}

export interface PestanasAdoptaProps {
  actual: 'animales' | 'refugios';
}

// =====================================================================
// Gestión de refugios: panel del superadmin y "Mi refugio" (migración 42)
// =====================================================================
export type EstadoRefugio = 'pendiente' | 'aprobado' | 'rechazado';
export type EspecieRefugio = 'perro' | 'gato' | 'otro';
export type FiltroEstadoRefugio = 'todos' | EstadoRefugio;

export interface AdminDeRefugio {
  id: string;
  nombre: string;
  correo: string;
  esPrueba: boolean;
}

// Lo que ve el superadmin: el refugio público más su estado y su equipo
export interface RefugioAdmin extends Refugio {
  logoRuta: string | null;      // ruta en el bucket (para no perderla al editar)
  portadaRuta: string | null;
  estado: EstadoRefugio;
  esPrueba: boolean;
  creadoEn: string;
  administradores: AdminDeRefugio[];
  // Lo que mandó al postular desde "Súmate a AuraPet" (migración 48)
  fotosLugar: string[];
  responsable: string | null;
  sitioWeb: string | null;
  mensaje: string | null;
  correoAcceso: string | null;   // postuló sin cuenta: al aprobar se invita a este correo
}

export interface FiltrosRefugiosAdmin {
  texto: string;
  estado: FiltroEstadoRefugio;
  region: string | null;
  incluirPrueba: boolean;
}

export interface KpisRefugiosAdmin {
  verificados: number;
  porRevisar: number;
  animales: number;
  ocupacion: number;   // 0–100, promedio de los verificados con cupos
}

export interface CuentaEncontrada {
  id: string;
  nombre: string;
  correo: string;
  rol: string;
  esPrueba: boolean;
}

// Imagen del refugio: la que ya está guardada (ruta) o una nueva elegida (archivo)
export interface ImagenRefugio {
  ruta: string | null;
  archivo: File | null;
  vista: string | null;   // URL para mostrarla
}

export interface DatosRefugio {
  nombre: string;
  region: string;
  comuna: string;
  telefono: string;
  correo: string;
  descripcion: string;
  logo: ImagenRefugio;
  portada: ImagenRefugio;
  cuposTotales: number;
  cuposOcupados: number;
  recibe: RecepcionRefugio;
  especies: EspecieRefugio[];
  esPrueba: boolean;
  administradores: AdminDeRefugio[];
}
export type CampoRefugio = Extract<keyof DatosRefugio, string>;

// Lo que puede editar quien administra el refugio
export type DatosEditarMiRefugio = Pick<DatosRefugio, 'descripcion' | 'telefono' | 'correo' | 'especies' | 'logo' | 'portada'>;

export interface MiembroRefugio {
  id: string;
  nombre: string;
}

export interface DetalleMiRefugio extends Omit<Refugio, 'enAdopcion' | 'fotos' | 'aliados'> {
  logoRuta: string | null;
  portadaRuta: string | null;
  estado: EstadoRefugio;
  cuposActualizadosEn: string;
  publicadosMes: number;
  postulacionesMes: number;
  adoptadosMes: number;
  porMes: MesSolidario[];
  equipo: MiembroRefugio[];
}

export type PestanaMiRefugio = 'publicada' | 'en_proceso' | 'adoptada';

// ---------- Props: piezas compartidas ----------
export interface LogoRefugioProps {
  nombre: string;
  logoUrl: string | null;
  tamano?: 'chico' | 'mediano' | 'grande';
}

export interface ChipEstadoRefugioProps {
  estado: EstadoRefugio;
}

export interface ContadorNumeroProps {
  etiqueta: string;
  valor: number;
  minimo?: number;
  maximo?: number;
  onCambiar: (valor: number) => void;
  grande?: boolean;
}

export interface SelectorRecepcionProps {
  valor: RecepcionRefugio;
  onCambiar: (valor: RecepcionRefugio) => void;
  compacto?: boolean;     // barra segmentada en vez de tarjetas
  deshabilitado?: boolean;
}

export interface SelectorEspeciesProps {
  valor: EspecieRefugio[];
  onCambiar: (valor: EspecieRefugio[]) => void;
  error?: string;
}

export interface CampoImagenesRefugioProps {
  nombre: string;
  logo: ImagenRefugio;
  portada: ImagenRefugio;
  onLogo: (archivo: File) => void;
  onPortada: (archivo: File) => void;
  error?: string;
}

export interface BuscadorCuentasProps {
  excluir: string[];     // ids ya agregados
  refugioDePrueba: boolean;
  onAgregar: (cuenta: CuentaEncontrada) => void;
}

export interface ListaAdministradoresProps {
  administradores: AdminDeRefugio[];
  onQuitar?: (id: string) => void;
}

export interface BarraOcupacionProps {
  ocupados: number;
  totales: number;
}

export interface ToastProps {
  mensaje: string | null;
}

// ---------- Props: superadmin ----------
export interface BandaKpisRefugiosProps {
  kpis: KpisRefugiosAdmin;
  onRevisar: () => void;
}

export interface AvisoRefugiosPorRevisarProps {
  refugios: RefugioAdmin[];
  onRevisar: () => void;
}

export interface FiltrosRefugiosAdminProps {
  filtros: FiltrosRefugiosAdmin;
  regiones: string[];
  onCambiar: (cambios: Partial<FiltrosRefugiosAdmin>) => void;
}

export interface TablaRefugiosAdminProps {
  refugios: RefugioAdmin[];
  seleccionadoId: number | null;
  onVer: (r: RefugioAdmin) => void;
  onEditar: (r: RefugioAdmin) => void;
  onVerAnimales: (r: RefugioAdmin) => void;
  onVerificar: (r: RefugioAdmin, aprobar: boolean) => void;
}

export interface FilaRefugioAdminProps extends Omit<TablaRefugiosAdminProps, 'refugios' | 'seleccionadoId'> {
  refugio: RefugioAdmin;
  seleccionado: boolean;
}

export interface MenuAccionesRefugioProps {
  refugio: RefugioAdmin;
  onVer: () => void;
  onEditar: () => void;
  onVerAnimales: () => void;
  onVerificar: (aprobar: boolean) => void;
}

export interface PanelDetalleRefugioProps {
  refugio: RefugioAdmin;
  ocupado: boolean;
  onCerrar: () => void;
  onEditar: () => void;
  onVerificar: (aprobar: boolean) => void;
}

export interface ModalRefugioProps {
  refugio: RefugioAdmin | null;   // null = nuevo
  onCerrar: () => void;
  onGuardado: () => void;
}

export interface PasoRefugioProps {
  datos: DatosRefugio;
  errores: ErroresFormulario<CampoRefugio>;
  onCambiar: <K extends CampoRefugio>(campo: K, valor: DatosRefugio[K]) => void;
}

export interface PasoDatosRefugioProps extends PasoRefugioProps {
  onLogo: (archivo: File) => void;
  onPortada: (archivo: File) => void;
  errorImagen: string | null;
}

export interface PasoAdministradoresRefugioProps extends Omit<PasoRefugioProps, 'onCambiar'> {
  onAgregar: (cuenta: CuentaEncontrada) => void;
  onQuitar: (id: string) => void;
}

export interface VistaPreviaRefugioProps {
  datos: DatosRefugio;
}

export interface StepperCirculosProps {
  pasos: readonly string[];
  actual: number;
}

// ---------- Props: Mi refugio ----------
export interface SelectorMiRefugioProps {
  refugios: OpcionRefugio[];
  valor: number;
  onCambiar: (id: number) => void;
}

export interface HeroMiRefugioProps {
  refugio: DetalleMiRefugio;
  onVerPublica: () => void;
}

export interface TarjetaCapacidadRefugioProps {
  ocupados: number;
  totales: number;
  actualizadoEn: string;
  onCambiar: (ocupados: number) => void;
}

export interface TarjetaRecepcionRefugioProps {
  valor: RecepcionRefugio;
  ocupado: boolean;
  onCambiar: (valor: RecepcionRefugio) => void;
}

export interface TarjetaEsteMesRefugioProps {
  publicados: number;
  postulaciones: number;
  adoptados: number;
  porMes: MesSolidario[];
}

export interface AnimalesDelRefugioProps {
  animales: PublicacionPropia[];
  cargando: boolean;
  pestanas: { valor: PestanaMiRefugio; label: string; cantidad: number }[];
  pestana: PestanaMiRefugio;
  onPestana: (p: PestanaMiRefugio) => void;
  onPublicar: () => void;
  onVerPostulaciones: (p: PublicacionPropia) => void;
}

export interface TarjetaAnimalRefugioProps {
  animal: PublicacionPropia;
  tono: string;
  onVerPostulaciones: (p: PublicacionPropia) => void;
}

export interface TarjetaDatosRefugioProps {
  refugio: DetalleMiRefugio;
  onEditar: () => void;
}

export interface TarjetaEquipoRefugioProps {
  equipo: MiembroRefugio[];
}

export interface PanelEditarRefugioProps {
  refugio: DetalleMiRefugio;
  onCerrar: () => void;
  onGuardado: () => void;
}

export interface IconosEspeciesProps {
  especies: string[];
  conTexto?: boolean;
}

export interface CampoTelefonoProps {
  id: string;
  etiqueta: string;
  valor: string;
  onCambiar: (valor: string) => void;
  error?: string;
}

export interface PanelMiRefugioProps {
  refugioId: number;
}

// Posición de un menú flotante (fixed), calculada desde su botón
export interface PosicionMenu {
  top?: number;
  bottom?: number;
  right: number;
}

// =====================================================================
// Recortar una imagen antes de subirla (zoom y encuadre)
// =====================================================================
export interface FormatoRecorte {
  aspecto: number;                 // ancho / alto del marco (1 = cuadrado)
  forma: 'circulo' | 'rectangulo'; // cómo se ve el marco (el archivo siempre es rectangular)
  salida: { ancho: number; alto: number }; // tamaño del archivo final, en px
}

export interface ModalRecorteImagenProps {
  url: string;                     // vista previa del archivo elegido
  formato: FormatoRecorte;
  titulo: string;
  onListo: (archivo: File) => void;
  onCancelar: () => void;
}

export type CampoImagenRefugio = 'logo' | 'portada';

export interface ImagenPorRecortar {
  campo: CampoImagenRefugio;
  url: string;
}

// =====================================================================
// Foto de perfil (migración 44)
// =====================================================================
export interface FotoPerfilProps {
  nombre: string;
  url: string | null;
  className?: string;   // la clase del círculo de cada pantalla (tamaño y colores)
}

export interface CampoFotoPerfilProps {
  nombre: string;
}

// =====================================================================
// Varias especialidades por veterinario y filtro al pedir hora (migración 45)
// =====================================================================
export interface ProfesionalParaCita {
  veterinarioId: number;
  nombre: string;
  centroId: number | null;           // null = atiende de forma independiente
  especialidadIds: number[];
  especialidades: string | null;     // "Cirugía, Dermatología"
  urgencias247: boolean;             // sello "Urgencias 24/7" (migración 57)
  tieneHorario: boolean;             // publicó su horario de atención en ese lugar
  calificacionPromedio: number | null; // promedio de estrellas (migración 58)
  calificaciones: number;
}

export interface MisEspecialidades {
  ids: number[];
  otra: string;
}

export interface FiltroEspecialidadesProps {
  especialidades: EspecialidadOpcion[];
  seleccion: number[];
  onCambiar: (seleccion: number[]) => void;
  etiqueta: string;
  ayuda: string;
  tono?: 'tema' | 'oscuro';          // 'oscuro' = dentro de la ficha (siempre oscura)
}

export interface SeccionEspecialidadesProps {
  onGuardado: () => void;
}

// =====================================================================
// Reportar publicaciones y moderación (migración 47)
// =====================================================================
export type MotivoReporte = 'dinero' | 'estafa' | 'riesgo' | 'inapropiado' | 'adoptado' | 'otro';
export type EstadoCasoModeracion = 'pendiente' | 'resuelto' | 'descartado';
export type DecisionModeracion = 'ocultar' | 'advertir' | 'descartar';

export interface OpcionMotivoReporte {
  valor: MotivoReporte;
  label: string;
  icono: LucideIcon;
  color: string;      // del cuadrito del ícono y del borde al elegirlo
  fondo: string;      // fondo suave al elegirlo
}

export interface ModalReportarAdopcionProps {
  adopcionId: number;
  nombre: string;
  fotoUrl: string | null;
  especie: EspecieAdopcion;
  onCerrar: () => void;
}

export interface TarjetaMotivoReporteProps {
  opcion: OpcionMotivoReporte;
  activa: boolean;
  onElegir: (motivo: MotivoReporte) => void;
}

export interface ReporteEnviadoProps {
  nombre: string;
  numero: string;
  onCerrar: () => void;
}

export interface ChipMotivoReporteProps {
  motivo: MotivoReporte;
}

export interface ReporteDeCaso {
  motivo: MotivoReporte;
  comentario: string | null;
  creadaEn: string;
}

export interface CasoModeracion {
  adopcionId: number;
  nombre: string;
  especie: EspecieAdopcion;
  raza: string | null;
  edad: string;
  comuna: string;
  fotoUrl: string | null;
  estadoPublicacion: EstadoPublicacion;
  publicadaEn: string;
  publicador: string;
  esPrueba: boolean;
  reportes: number;
  motivoPrincipal: MotivoReporte;
  urgente: boolean;
  ultimoReporte: string;
  publicaciones: number;
  reportesPrevios: number;
  cuentaCreadaEn: string;
  decision: DecisionModeracion | null;
  detalle: ReporteDeCaso[];
}

export interface ResumenModeracion {
  porRevisar: number;
  urgentes: number;
  horasRespuesta: number | null;
  ocultas: number;
}

export interface AvisoModeracion {
  tipo: 'oculta' | 'advertencia';
  mensaje: string;
}

export interface FilaCasoModeracionProps {
  caso: CasoModeracion;
  activo: boolean;
  onElegir: (caso: CasoModeracion) => void;
}

export interface DetalleCasoModeracionProps {
  caso: CasoModeracion;
  ocupado: boolean;
  onDecidir: (decision: DecisionModeracion) => void;
}

export interface EncabezadoModeracionProps {
  resumen: ResumenModeracion;
  estado: EstadoCasoModeracion;
  onEstado: (estado: EstadoCasoModeracion) => void;
}

export interface AvisoModeracionPublicacionProps {
  aviso: AvisoModeracion;
}

export interface SeccionModeracionProps {
  onCambio: () => void;   // se resolvió un caso (para actualizar el contador del menú)
}

// =====================================================================
// "Súmate a AuraPet": landing y postulación de refugios (migración 48)
// =====================================================================

export interface DatosPostularRefugio {
  nombre: string;
  region: string;
  comuna: string;
  descripcion: string;
  logo: ImagenRefugio;
  cuposTotales: number;
  cuposOcupados: number;
  recibe: RecepcionRefugio;
  especies: EspecieRefugio[];
  fotos: FotoNuevaAdopcion[];   // del lugar: 2 a 6, la primera es la portada
  responsable: string;
  telefono: string;
  correo: string;
  sitioWeb: string;
  mensaje: string;
}
export type CampoPostularRefugio = Extract<keyof DatosPostularRefugio, string>;

export interface PasoPostularRefugioProps {
  datos: DatosPostularRefugio;
  errores: ErroresFormulario<CampoPostularRefugio>;
  onCambiar: <K extends CampoPostularRefugio>(campo: K, valor: DatosPostularRefugio[K]) => void;
}

export interface PasoTuRefugioProps extends PasoPostularRefugioProps {
  onLogo: (archivo: File) => void;
  errorLogo: string | null;
}

export interface PasoConDetalle {
  titulo: string;
  detalle: string;
}

export interface StepperVerticalProps {
  pasos: readonly PasoConDetalle[];
  actual: number;
}

export interface PanelPostulacionProps {
  datos: DatosPostularRefugio;
  paso: number;
}

export interface PasoContactoRefugioProps extends PasoPostularRefugioProps {
  conSesion: boolean;   // sin sesión el correo es obligatorio (ahí llega el acceso)
}

export interface AvisoCuentaPostulacionProps {
  nombre: string | null;   // con sesión: a nombre de quién queda
  onIngresar: () => void;
}

export interface PostulacionEnviadaProps {
  nombre: string;
  correoAcceso: string | null;   // postuló sin cuenta: a dónde llegará el acceso
  onVolver: () => void;
}

export interface ResultadoAprobarRefugio {
  invitada: boolean;   // true = se creó la cuenta y se mandó la invitación
  correo: string;
}

export interface TarjetaSumate {
  icono: LucideIcon;
  titulo: string;
  texto: string;
}

export interface HeroSumateProps {
  resumen: ResumenRefugios | null;
  onPostular: () => void;
}

export interface TestimonioSumateProps {
  historia: HistoriaAdopcion;
}

export interface CierreSumateProps {
  onPostular: () => void;
}

export interface GaleriaLugarRefugioProps {
  fotos: string[];
  nombre: string;
}

export interface CampoComunaRefugioProps {
  id: string;
  etiqueta: string;
  region: string;      // en la Metropolitana sugiere comunas
  valor: string;
  onCambiar: (valor: string) => void;
  error?: string;
}

export interface DatosPostulacionRefugioProps {
  refugio: RefugioAdmin;
}


// =====================================================================
// Mi horario del veterinario: reagendar, cancelar y bloquear horas (migración 52)
// =====================================================================
export interface BloqueoHorario {
  id: number;
  desde: string;   // ISO
  hasta: string;   // ISO
  motivo: string;
}

export type AccionCambioCita = "reagendar" | "cancelar";

// Lo que se manda junto con cualquier cambio: el mensaje y si se avisa al centro
export interface DatosAvisoCambio {
  mensaje: string;
  avisarCentro: boolean;
}

export interface DatosReagendarCita extends DatosAvisoCambio {
  citaId: number;
  nuevaFecha: string;  // ISO
}

export interface DatosCancelarCitaVeterinario extends DatosAvisoCambio {
  citaId: number;
  motivo: string;
}

export interface DatosBloquearHorario extends DatosAvisoCambio {
  desde: string;          // ISO
  hasta: string;          // ISO
  motivo: string;
  cancelarCitas: boolean; // cancela (y avisa) las citas que caen en el rango
}

export interface ModificarCitaModalProps {
  cita: CitaAgendaItem;
  horasLibres?: HoraLibre[];  // desde la grilla: reagendar eligiendo una hora libre
  onCerrar: () => void;
  onListo: () => void;    // se guardó el cambio (para recargar la agenda)
}

export interface BloquearHorarioModalProps {
  citas: CitaAgendaItem[];   // la agenda, para mostrar las citas que caen en el rango
  inicial?: ValoresBloqueo;  // desde la grilla: la hora que se tocó
  onCerrar: () => void;
  onListo: () => void;
}

export interface AvisarCambioProps {
  dueno: string;
  centros: string[];         // centros a los que se puede avisar (vacío = solo el dueño)
  avisarCentro: boolean;
  onAvisarCentro: (valor: boolean) => void;
  mensaje: string;
  onMensaje: (valor: string) => void;
  deshabilitado: boolean;
}

export interface ChipsMotivoProps {
  etiqueta: string;
  opciones: readonly string[];
  valor: string;
  onCambiar: (valor: string) => void;
  deshabilitado: boolean;
}

export interface ResumenCambioProps {
  titulo: string;
  detalle: string;
  onCerrar: () => void;
}

// Avisos de cambios de hora (dueño y administradores de centro)
export type TipoAvisoCita = "cita_reagendada" | "cita_cancelada";

export interface AvisoCita {
  id: number;
  tipo: TipoAvisoCita;
  titulo: string;
  mensaje: string;
  fechaAnterior: string | null;
  fechaNueva: string | null;
  creadaEn: string;
}

export interface AvisosCitasProps {
  centroId?: number;   // en el panel del centro: solo los avisos de ese centro
}


// =====================================================================
// Horario de atención y perfil profesional del veterinario (migración 53)
// =====================================================================
export interface TramoHorario {
  centroId: number | null;   // null = atención independiente
  diaSemana: number;         // 1 = lunes ... 7 = domingo
  desde: string;             // "09:00"
  hasta: string;             // "18:00"
}

export interface HorarioCentroDia {
  diaSemana: number;
  abre: string;
  cierra: string;
}

export interface LugarAtencion {
  centroId: number | null;
  nombre: string | null;     // null = atención independiente
  horarioCentro: HorarioCentroDia[];
}

export interface HorarioAtencion {
  independiente: boolean;
  urgencias247: boolean;
  aDomicilio: boolean;
  comunas: string[];
  duracion: number;
  lugares: LugarAtencion[];
  tramos: TramoHorario[];
}

// Formulario: un día de un lugar
export interface DiaHorarioForm {
  activo: boolean;
  desde: string;
  hasta: string;
}

// Clave del lugar (id del centro o "independiente") -> sus 7 días (índice 0 = lunes)
export type HorarioPorLugar = Record<string, DiaHorarioForm[]>;

export interface DatosHorarioAtencion {
  tramos: TramoHorario[];
  duracion: number;
  urgencias247: boolean;
  aDomicilio: boolean;
  comunas: string[];
}

export type PasoPerfilVeterinario = "foto" | "telefono" | "especialidades" | "colegiado" | "horario" | "zona";

export interface ProgresoPerfilVeterinario {
  independiente: boolean;
  pasos: Partial<Record<PasoPerfilVeterinario, boolean>>; // sin "zona" si no es independiente
}

export interface ProgresoPerfilProps {
  recarga: number;
  onCompletar: (paso: PasoPerfilVeterinario) => void;
}

export interface TarjetaLugarHorarioProps {
  lugar: LugarAtencion;
  dias: DiaHorarioForm[];
  onCambiarDia: (indice: number, cambio: Partial<DiaHorarioForm>) => void;
  onUsarHorarioCentro: () => void;
  deshabilitado: boolean;
}

export interface CampoComunasProps {
  comunas: string[];
  onCambiar: (comunas: string[]) => void;
  deshabilitado: boolean;
}

export interface TarjetaColegiadoProps {
  onRegistrado: () => void;
}

// Lo que se edita en "Mi horario de atención" (hooks/useHorarioAtencion.ts)
export interface EstadoHorarioAtencion {
  mostrarTelefono: boolean;  // aparecer con su teléfono en /urgencias (migración 55)
  form: HorarioPorLugar;
  duracion: number;
  urgencias247: boolean;
  aDomicilio: boolean;
  comunas: string[];
}

// =====================================================================
// Mi Agenda: la semana con todas las horas (etapa 2)
// =====================================================================
export type TipoCeldaAgenda = "libre" | "tomada" | "bloqueada" | "pasada";

export interface CeldaAgenda {
  fecha: string;             // "2026-11-06"
  hora: string;              // "16:00"
  inicio: string;            // ISO
  fin: string;               // ISO
  tipo: TipoCeldaAgenda;
  cita: CitaAgendaItem | null;
  bloqueo: BloqueoHorario | null;
  fueraDeHorario: boolean;   // una cita que cae fuera del horario configurado
}

export interface DiaSemanaAgenda {
  fecha: string;
  titulo: string;            // "Jueves 6 nov"
  esHoy: boolean;
}

export interface SemanaAgenda {
  dias: DiaSemanaAgenda[];
  horas: string[];                       // filas de la grilla, ordenadas
  celdas: Record<string, CeldaAgenda>;   // clave "fecha|hora"
}

export interface DatosSemanaAgenda {
  tramos: TramoHorario[];
  duracion: number;
  citas: CitaAgendaItem[];
  bloqueos: BloqueoHorario[];
  ahora: Date;
}

export interface HoraLibre {
  fecha: string;
  hora: string;
  inicio: string;            // ISO
}

export interface SeccionMiAgendaProps {
  veterinarioId: number;
  onConfigurarHorario: () => void;
  onVerPorConfirmar: () => void;
  recarga: number;           // sube cuando el modal de la agenda cambió algo
  onCambio: () => void;      // avisa al resto del panel (inicio)
}

export interface GrillaSemanaProps {
  semana: SemanaAgenda;
  onElegirCelda: (celda: CeldaAgenda) => void;
}

export interface CeldaAgendaProps {
  celda: CeldaAgenda | undefined;
  onElegir: (celda: CeldaAgenda) => void;
}

// Calificar al veterinario con QR (migración 58)
export interface QrCalificacion {
  token: string;
  venceEn: string;           // ISO: vence a los 30 minutos
}

export interface CalificacionRecibida {
  estrellas: number;
  comentario: string | null;
  mascota: string;
  creadaEn: string;
}

export interface ResumenCalificaciones {
  promedio: number | null;
  cantidad: number;
  ultimas: CalificacionRecibida[];
}

export interface ModalQrCalificacionProps {
  citaId: number;
  mascota: string;
  onCerrar: () => void;
}

export interface EstrellasFijasProps {
  estrellas: number;
}

export interface EtiquetaCalificacionProps {
  estrellas: number | null;  // null = sin calificar
}

export interface TarjetaMisCalificacionesProps {
  recarga?: number;          // cambia cuando se terminó una atención
}

// Pedir hora eligiendo entre horas libres (migración 57)
export interface HorasDisponibles {
  conHorario: boolean;       // false = nadie publicó horario: el dueño escribe la hora a mano
  horas: HoraLibre[];
}

export interface SelectorHorasPorDiaProps {
  horas: HoraLibre[];
  elegida: string | null;    // inicio ISO de la elegida
  onElegir: (hora: HoraLibre) => void;
  etiqueta: string;
  deshabilitado?: boolean;
}

export interface SelectorHoraCitaProps {
  centroId: number | null;          // null = atención independiente
  veterinarioId: number | null;     // null = cualquiera del centro
  pendiente: string | null;         // qué falta elegir antes de ver las horas (null = listo)
  horariosCentro: HorarioCentro[];  // para la ayuda "Ese día atiende de… a…" en la hora a mano
  valor: string | null;             // ISO elegido
  onCambiar: (iso: string | null) => void;
}

export interface SelloUrgencias247Props {
  texto?: string;
}

export interface InfoLugarCitaProps {
  centro: CentroParaCita | null;
  veterinario: VeterinarioParaCita | null;
  ahora: Date;
}

export interface SelectorHoraLibreProps {
  horas: HoraLibre[];
  elegida: string | null;    // inicio ISO de la elegida
  onElegir: (hora: HoraLibre) => void;
  deshabilitado: boolean;
}

export interface ValoresBloqueo {
  fecha: string;
  desde: string;
  hasta: string;
}


// =====================================================================
// Centros: horario editable, urgencias, UCI y progreso (migración 54)
// =====================================================================
export type EstadoUci = "disponible" | "pocos_cupos" | "sin_cupos" | "no_operativa";
export type MotivoUci = "faltan_profesionales" | "falta_instrumental" | "otro";

export interface EstadoUciCentro {
  centroId: number;
  estado: EstadoUci;
  motivo: MotivoUci | null;
  detalle: string | null;
  actualizadoEn: string;
}

export interface OpcionEstadoUci {
  valor: EstadoUci;
  texto: string;
  ayuda: string;
}

export interface OpcionMotivoUci {
  valor: MotivoUci;
  texto: string;
}

export type PasoPerfilCentro = "telefono" | "horario" | "especialidades" | "equipo" | "urgencias";
export type ProgresoPerfilCentro = Record<PasoPerfilCentro, boolean>;

// Tarjeta de progreso genérica (veterinario y centro)
export interface PasoProgreso {
  id: string;
  texto: string;
  Icono: LucideIcon;
}

export interface TarjetaProgresoProps {
  titulo: string;
  porcentaje: number;
  textoPorcentaje: string;   // "Tu perfil está al 60%"
  ayuda: string;
  pendientes: PasoProgreso[];
  onElegir: (id: string) => void;
}

export interface ProgresoPerfilCentroProps {
  centroId: number;
  recarga?: number;
  onIrA: (seccion: SeccionCentroAdmin) => void;
}

export interface TarjetaDeCentroProps {
  centro: CentroDetalle;
  onGuardado: () => void;
}

export interface FilasHorarioCentroProps {
  dias: DiaFormulario[];
  onCambiarDia: (dia: number, cambio: Partial<DiaFormulario>) => void;
  deshabilitado: boolean;
}

export interface PanelEstadoUciProps {
  centroId: number;
  compacto?: boolean;    // en el Resumen: solo los botones de estado
}

export interface DatosEstadoUci {
  estado: EstadoUci;
  motivo: MotivoUci | null;
  detalle: string;
}


// =====================================================================
// Urgencias sin cuenta: página pública /urgencias (migración 55)
// =====================================================================
export interface CentroUrgencia {
  id: number;
  nombre: string;
  direccion: string;
  comuna: string;
  telefono: number | null;
  urgencias247: boolean;
  tieneUci: boolean;
  estadoUci: EstadoUciCentro | null;
  horarios: HorarioCentro[];
}

export interface VeterinarioUrgencia {
  id: number;
  nombre: string;
  telefono: number;
  avatarUrl: string | null;
  aDomicilio: boolean;
  comunas: string[];
}

export interface ListaUrgencias {
  centros: CentroUrgencia[];
  veterinarios: VeterinarioUrgencia[];
}

// Un centro listo para mostrar: si está abierto ahora y en qué orden va
export interface CentroUrgenciaVista extends CentroUrgencia {
  abiertoAhora: boolean;
  uciVigente: boolean;       // tiene estado de UCI actualizado hace poco
  prioridad: number;         // 0 = UCI con lugar · 1 = 24/7 · 2 = abierto · 3 = cerrado
}

export interface FiltrosUrgencias {
  comuna: string;            // "" = todas
  soloAbiertos: boolean;
  soloUciDisponible: boolean;
}

export interface FiltrosUrgenciasProps {
  comunas: string[];
  filtros: FiltrosUrgencias;
  onCambiar: (cambio: Partial<FiltrosUrgencias>) => void;
}

export interface TarjetaCentroUrgenciaProps {
  centro: CentroUrgenciaVista;
  ahora: Date;
}

export interface TarjetaVetUrgenciaProps {
  veterinario: VeterinarioUrgencia;
}

export interface EtiquetaEstadoUciProps {
  estado: EstadoUciCentro;
  ahora: Date;
}

export interface TelefonoEnUrgencias {
  mostrar: boolean;
  tieneTelefono: boolean;
}
