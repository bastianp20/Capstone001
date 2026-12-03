# AuraPet — decisiones, próximas actividades y mejoras futuras

Registro vivo del equipo. Antes de proponer un cambio grande, revisa aquí si ya hay algo decidido. Cada entrada lleva su fecha.

---

## Próximas actividades

### 1. Seguridad del login: fuerza bruta y bots (30-11-2026)

**Objetivo:** que nadie pueda probar contraseñas en masa ni registrar cuentas o pedir recuperaciones con bots, ni en la web ni en la app.

**Idea clave:** limitar intentos solo en el formulario **no protege**. Un atacante se salta la página y llama directo a la API de Supabase Auth con la publishable key, que es pública. La protección real tiene que estar del lado de Supabase; lo del front es una ayuda.

Plan por capas, en orden de prioridad:

1. **Límite de intentos por IP en Supabase Auth** (servidor).
   - Dashboard → Authentication → Rate Limits → "sign-ups and sign-ins". Hoy está en el valor por defecto (30 cada 5 minutos por IP; en `config.toml` es `sign_in_sign_ups = 30`). Bajarlo, por ejemplo a 10, y dejar el mismo valor en `auraPet-Backend/supabase/config.toml`.
   - Hay un reporte abierto de que este límite no siempre se aplica como se configura. Hay que **probarlo**: varios intentos seguidos con una contraseña mala deberían terminar en un error 429.
2. **CAPTCHA en Supabase Auth con Cloudflare Turnstile** (servidor + clientes).
   - Supabase lo valida en inicio de sesión, registro y recuperación de contraseña. Turnstile es gratis y casi siempre invisible para las personas.
   - Se activa en Authentication → Bot and Abuse Protection. Cada cliente manda `options: { captchaToken }` en `signInWithPassword`, `signUp` y `resetPasswordForEmail`.
   - **Ojo:** una vez activado, Supabase exige el token a **todos** los clientes. La web y la app tienen que estar listas **antes** de encenderlo, o el login de la app deja de funcionar.
     - Web: componente de Turnstile (p. ej. `@marsidev/react-turnstile`).
     - App: Turnstile no tiene componente nativo; se muestra dentro de una WebView. Revisar con la documentación de Expo SDK 58.
   - Las claves van en `.env.local` (clave del sitio) y en el panel de Supabase (clave secreta). Nunca en el código.
3. **Bloqueo por cuenta después de N fallos** (servidor; depende del plan).
   - El Password Verification Hook de Supabase permite rechazar intentos de una cuenta después de varios fallos, pero solo está en los planes Teams y Enterprise. Con el plan actual queda como mejora futura; las capas 1 y 2 cubren lo principal.
4. **Ayudas en el formulario** (web y app; no son seguridad por sí solas).
   - Después de 5 fallos seguidos, deshabilitar "Ingresar" con una cuenta regresiva que crece (30 s, 60 s, 120 s…). Ya existe `useCuentaRegresiva` en la web.
   - Mensaje siempre genérico, que no revele si la cuenta existe. La web ya responde "Email o contraseña incorrectos." (`Auth/AuthContext.tsx`); falta revisar la app (`lib/erroresAuth.ts`) y que el registro y la recuperación de contraseña tampoco digan si un correo ya está registrado.
   - Campo trampa invisible (honeypot) en registro, recuperación y contacto, como el que ya usa "Postular refugio".
5. **HTTPS obligatorio** (hosting).
   - Toda la web en HTTPS, con redirección automática de `http://` a `https://` y la cabecera HSTS. Lo da el hosting cuando se elija (no está decidido). Sumar cabeceras de seguridad básicas: `Content-Security-Policy`, `X-Frame-Options` / `frame-ancestors` y `Referrer-Policy`.
   - En Supabase → Authentication → URL Configuration, la Site URL y las Redirect URLs de producción solo con `https://` (localhost queda en `http://` para desarrollo).
   - La API de Supabase ya responde solo por HTTPS. En la app, `EXPO_PUBLIC_URL_WEB` debe ser `https://`.

**Cómo verificar:** pruebas unitarias del bloqueo del formulario; probar a mano el 429 de Supabase y el CAPTCHA en la web y en la app. Repetir el análisis con OWASP ZAP y anotar los resultados en `Informe_de_Pruebas.docx`.

## Decisiones tomadas

### Envío de correos con Resend; Nodemailer descartado (30-11-2026)

- **Proveedor: Resend**, plan gratis (100 correos al día y 3.000 al mes, sin tarjeta). Si AuraPet crece, se pasa al plan pagado.
- **Nodemailer descartado.** Es una librería de Node.js para servidores:
  - no funciona en la web ni en la app, y dejaría la contraseña del correo a la vista;
  - AuraPet no tiene servidor propio, y las Edge Functions de Supabase no pueden abrir conexiones SMTP en los puertos 25 y 587.
- **Cómo se usa:**
  1. **Correos de Auth** (recuperar contraseña, confirmar cuenta, invitaciones): SMTP de Resend en Supabase → Authentication → SMTP Settings, sin código.
  2. **Correos de la app** (avisos de citas, reagendadas, postulaciones, recordatorios): una Edge Function `enviar-correo` llama a la API de Resend por HTTPS. Se dispara con un webhook de la base, por ejemplo al crear una fila en `notificaciones` (migración 52). La API key de Resend va como secreto de Supabase, nunca en el código.
- **Requisito:** sin dominio propio, Resend solo envía pruebas al correo de la cuenta. Para enviar a usuarios reales hay que **verificar un dominio** (registros DNS), así que se decide junto con el hosting.
- **Punto de partida:** el borrador `auraPet-Backend/_to_delete/53_correos_de_avisos.sql`, que nunca se aplicó.

---

## Mejoras futuras

### Arquitectura de puertos y adaptadores (hexagonal) (30-11-2026)

**Hoy:** la arquitectura es cliente–BaaS. La web y la app hablan directo con Supabase, y las reglas de negocio y los permisos viven en la base (RLS y funciones SQL). Los clientes están en capas (interfaz → hooks → `lib/` y `Api/`), pero no son hexagonales: no hay puertos entre los hooks y Supabase.

**Mejora propuesta:**
1. **Núcleo compartido entre la web y la app.**
   - Un paquete común con el dominio (tipos y reglas puras) y los **puertos** (interfaces como `RepositorioCitas`); Supabase queda como un **adaptador** intercambiable.
   - Los hooks reciben el puerto en vez de importar `Api/`.
   - Ganancias: no duplicar código entre web y app, pruebas con un adaptador falso chico y poder cambiar de proveedor reescribiendo solo el adaptador.
   - Se puede hacer de a poco, módulo por módulo, empezando por citas.
2. **Servicio hexagonal para integraciones externas,** solo cuando lleguen: IA, Google Calendar de los centros, notificaciones push y correos, y pagos de planes. Sería un servicio **al lado** de Supabase, con un puerto por integración (p. ej. "Calendario", "Modelo de IA") para poder cambiar de proveedor.

**Lo que no se cambia:** las reglas de seguridad siguen en la base de datos (RLS). Los clientes no son confiables, así que un núcleo en el cliente nunca es la fuente de verdad. No se recomienda mover toda la lógica a un servidor propio.

### Otras mejoras futuras ya acordadas (de los documentos de la Fase 2)

- **Inteligencia artificial:**
  - Primero se pensó para priorizar urgencias por síntomas, luego para recomendar mascotas compatibles en adopción.
  - Se dejó para después y se priorizó un MVP estable (Sprint Backlog, retrospectivas, `Innovacion.docx`).
  - La "afinidad" de adopción de hoy son reglas simples, no IA.
- **Contenedores:** Dockerfile multietapa para la web, `docker-compose` y Supabase local con `supabase start` (`Levantamiento_Localhost.docx`, sección 8).
- **Producción:**
  - Elegir hosting.
  - Definir disponibilidad (meta 99 % mensual) y respaldos según el plan de Supabase (`Requisitos_No_Funcionales.docx`, RNF-13 y RNF-15).
  - SMTP propio para los correos de Auth.
- **Bloqueo por cuenta en el login** con el Password Verification Hook, si se pasa a un plan de Supabase que lo incluya (ver la actividad 1, capa 3).

### Nuevas líneas de negocio: estética, seguro y marketplace (30-11-2026, idea en evaluación)

Brainstorming inicial; nada está decidido todavía. La idea que une todo: pasar de conectar dueños con clínicas a conectarlos con **proveedores de servicios para mascotas**, usando la **ficha de la mascota** como ventaja (alergias, vacunas, peso, raza).

- **Peluquería y estética** (baño, corte, uñas, deslanado). Es la más cercana a lo que existe.
  - "Pedir hora" se divide en **Salud** o **Estética**. El dueño elige servicios, ve un precio estimado según el tamaño y el pelaje (de la ficha), y elige salón u hora libre.
  - Después: recordatorio, atención y **calificación con QR**, igual que hoy. Queda un historial de estética.
  - El salón ve alergias, vacunas al día y notas de comportamiento; se avisa si la antirrábica está vencida.
  - Un salón sería un "centro" de otro tipo, con equipo, horario y plan. Una clínica puede ofrecer servicios de los dos tipos.
- **Seguro de mascotas.** AuraPet como **canal**, no como aseguradora: alianza con una aseguradora o corredora. Los seguros están regulados (CMF); confirmar con asesoría legal.
  - La ficha precarga la cotización. Al comienzo, la contratación es por enlace de referido.
  - La póliza queda en el perfil de la mascota.
  - **Pedir reembolso** con la atención, la receta y la boleta que ya están en el sistema (ya hay PDF), y el estado llega por los avisos.
  - Sello "Clínica en convenio" y un mes de seguro al adoptar.
  - Requiere consentimiento explícito para compartir la ficha.
- **Marketplace**, por niveles:
  - **A. Vitrina** de negocios aliados, sin pagos.
  - **B. Afiliados**, con comisión por venta.
  - **C. Marketplace completo:** pagos, despacho, devoluciones y boletas.
  - Ideas que lo diferencian: recomendaciones según la ficha, aviso de recompra, de la receta a dónde comprarla (los medicamentos tienen regulación propia) y kit de bienvenida al adoptar.
- **Transversal:**
  - Pagos en línea, que hoy no existen (Webpay, Mercado Pago o Flow). Recomendación: dejarlos para una segunda etapa.
  - Generalizar "centro" a **negocio** con un tipo y un catálogo de **servicios** con duración y precio.
  - Pagos, aseguradora y despacho entran como puertos del servicio hexagonal (ver arriba).
- **Orden propuesto:** estética → seguro por referido → marketplace vitrina o afiliados → pagos en línea.
- **Por definir:**
  - cómo gana dinero AuraPet en cada una (plan, comisión o referido);
  - si los salones los aprueba el superadmin;
  - si el marketplace es solo para negocios registrados;
  - qué aseguradora;
  - si esto entra en el Capstone o es visión de producto para después.

### Ideas del equipo para dueños, centros y adopción (30-11-2026, notas del equipo)

Entre paréntesis, lo que ya existe en AuraPet y sirve de base.

**Buscar y elegir dónde atender**
- **Comparar precios:** el valor de una consulta o un procedimiento cambia según la clínica, el profesional y el sector. Mostrar precios de referencia por servicio para comparar. (Hoy no se guardan precios; se relaciona con el catálogo de servicios de la idea de estética.)
- **Tipos de centro:** no todos los centros veterinarios son iguales. Distinguir:
  - **Consulta:** vacunas, desparasitaciones y controles.
  - **Clínica:** con pabellón quirúrgico; algunas con laboratorio e imágenes.
  - **Urgencias.**
  - **Clínica de especialidades.**
  - **Veterinario a domicilio.**
  
  Permitir filtrar por tipo. (Hoy hay especialidades por centro y veterinario, veterinarios independientes y las marcas `urgencias_24_7` y `tiene_uci` del centro; falta el tipo de establecimiento y sus servicios, como pabellón, laboratorio e imágenes.)
- **Animales exóticos:** las veterinarias de exóticos son difíciles de encontrar. Agrupar los centros que los atienden, con valores de referencia. (Las especies de mascota son perro, gato, ave, conejo y otro; faltaría marcar qué especies atiende cada centro.)
- **Centros de urgencias:** no todas las clínicas atienden urgencias. Identificarlas con claridad. (Ya existe: la página Urgencias, con centros 24/7, estado de la UCI en vivo y acceso sin cuenta. Se puede reforzar con el tipo de centro.)
- **Verificación legal de los centros:** pedir la resolución sanitaria de la Seremi de Salud y la inscripción municipal, que exige la Ley 21.020, al registrar o aprobar un centro. (Hoy el superadmin aprueba centros sin estos documentos; habría que sumarlos a la solicitud y a la revisión.)

**Medicamentos**
- **Buscador de farmacias veterinarias:** los medicamentos suelen costar más en la misma veterinaria. Mostrar farmacias cercanas donde comprarlos. (Se conecta con "de la receta a dónde comprarla" del marketplace.)
- **Información sobre medicamentos de uso veterinario con receta retenida:** explicar cuáles la necesitan y cómo comprarlos. (Las recetas que emite el veterinario ya quedan en la ficha y en PDF.)

**Historial y orientación al tutor**
- **Historial clínico o certificado de la mascota:** un documento con el que el dueño accede al historial médico y lo comparte. (Ya existe la ficha en PDF: completa, resumen de una página y receta. Se podría sumar un certificado verificable, por ejemplo con un QR que valide su autenticidad.)
- **Guías para tutores:** lo mínimo que debería saber un tutor: tenencia responsable, microchip, vacunas, qué hacer ante una intoxicación y prácticas que se pueden hacer en casa. (Contenido nuevo; podría aparecer en el inicio del dueño según la especie y la edad de su mascota.)

**Adopción**
- **Centros y organizaciones de adopción acreditados.** (Ya existen refugios verificados por el superadmin, "Súmate a AuraPet" y el sello "Revisado por veterinario". Faltaría definir qué significa "acreditado" y qué documentos se piden.)
- **Apadrinar o donar insumos** a refugios y animales en adopción. (Nuevo. Si hay dinero de por medio, depende de los pagos en línea. Donar insumos podría partir como una lista de necesidades de cada refugio.)
