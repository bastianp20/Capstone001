# AuraPet — contexto del proyecto (backend `auraPet-Backend`)

AuraPet es una plataforma de salud y adopción de mascotas (Capstone APT122, Región Metropolitana de Chile). Este repo es el **backend**: la base de datos y las Edge Functions de **Supabase**. No hay un servidor propio. En la carpeta padre (`Capstone001/`, un solo repositorio git) están la web (`auraPet`, React + Vite) y la app móvil (`aurApp`, Expo). Las dos usan esta misma base.

- **Idioma:** todo en español de Chile: tablas, columnas, funciones, políticas, comentarios y mensajes de error que ve el usuario.
- **Stack:** PostgreSQL 17 en Supabase (Auth, base de datos, API, Storage, Realtime y Edge Functions en Deno), con la CLI de Supabase como dependencia de npm.
- **Secretos:** `.env` en la raíz y `supabase/functions/.env` (para `secrets:set`). Nunca se suben a git ni se copian en el código. El front solo usa la publishable key; la service role key vive solo en las Edge Functions.

## Principio central

**Las reglas viven en la base, no en el front.** Quién ve qué (RLS), los límites de los planes, quién puede ver una ficha y las validaciones de negocio están en políticas, triggers y funciones SQL. La web y la app llaman `supabase.rpc(...)` o consultan tablas, y la base vuelve a validar todo. Si una tarea necesita un permiso o una regla nueva, se hace aquí con una migración, no en el front.

## Comandos

```bash
npx supabase login
npx supabase link --project-ref <ID del proyecto>
npm run db:push                               # aplica las migraciones pendientes al proyecto enlazado
npx supabase db push --include-seed           # además corre seed.sql (catálogos)
npm run gen:types                             # regenera ../auraPet/src/lib/database.types.ts
npm run functions:deploy -- <nombre>          # publica una Edge Function
npm run secrets:set                           # sube supabase/functions/.env como secretos
```

Después de `gen:types`, la app copia el archivo generado: `aurApp/src/lib/database.types.ts` es una copia del de la web.

## Estructura

- `supabase/migrations/NN_descripcion_en_snake_case.sql` → la historia completa del esquema, numerada en orden (`01_esquema_inicial.sql` … `60_fotos_de_mascotas.sql`). **Nunca edites una migración ya aplicada.** Cada cambio va en una migración nueva con el número siguiente, idempotente cuando se pueda (`create or replace`, `if not exists`, `drop policy if exists`).
- `supabase/seed.sql` → solo catálogos que la app necesita (especialidades y categorías de contacto). Se puede correr varias veces.
- `supabase/functions/<nombre>/index.ts` → Edge Functions (Deno): `crear-profesional`, `crear-dueno`, `crear-administrativo`, `crear-superadmin` y `aprobar-refugio`.
  - Usan `verify_jwt = false` en `config.toml` y revisan ellas mismas quién llama: crean un cliente con el token de esa persona y llaman a `es_superadmin`.
  - Responden JSON con CORS y `{ error: "mensaje para el usuario" }` cuando algo falla.
- `supabase/pruebas/` y `datos_prueba*` → datos de demo y scripts de prueba (`borrar_datos_prueba.sql` los quita). **No se suben a git.**
- `docs/Guia-Backend-AuraPet.docx` → guía del backend para el equipo.
- `_to_delete/` → borradores que el equipo revisará antes de borrar (p. ej. un `53_correos_de_avisos.sql` que **no** es parte de las migraciones). No los uses.

## Cómo se escribe una migración (sigue el estilo de las existentes)

- **Encabezado:** un bloque de comentarios con `AuraPet — NN: título`, qué problema resuelve, las decisiones del usuario con su fecha y la lista de tablas y funciones que crea o cambia (mira `58_calificar_con_qr.sql`).
- **Tablas:**
  - `id bigint generated always as identity primary key`, o `uuid` cuando referencia a `perfiles` / `auth.users`;
  - `check` para las reglas simples y `timestamptz default now()` para las fechas (`creada_en`, …);
  - siempre `alter table … enable row level security` y sus políticas, que se nombran con una frase en español (`"calificaciones: las ve el veterinario, quien calificó y el superadmin"`).
- **Funciones (RPC):**
  - `security definer set search_path = ''`, con los nombres siempre calificados (`public.tabla`);
  - parámetros con prefijo `p_` (`p_centro_id`, `p_fecha_hora`);
  - revisan la sesión y los permisos al comienzo y lanzan `raise exception` con un mensaje claro para el usuario (le llega tal cual a la web y a la app);
  - las funciones internas se cierran con `revoke execute … from public, anon, authenticated`; las públicas sin cuenta (urgencias, listados de adopción) se abren a `anon` de forma explícita.
- **Ayudantes de permisos que ya existen (úsalos):** `es_superadmin()`, `es_cuenta_de_prueba()`, `mi_veterinario_id()`, `es_mi_mascota()`, `es_mi_paciente()`, `es_admin_de_centro()`, `es_veterinario_de_centro()`, `es_veterinario_independiente()`, `puedo_gestionar_centro()`, `es_admin_de_refugio()` y `puedo_gestionar_adopcion()`.
- **Mundo de prueba:** las cuentas, centros, refugios y adopciones tienen `es_prueba`. Toda visibilidad nueva debe compararse con igualdad, `es_prueba = public.es_cuenta_de_prueba()`. Así las cuentas de prueba solo ven cosas de prueba y las reales solo cosas reales (regla del usuario, migración 41). Los visitantes sin sesión cuentan como mundo real.
- **Realtime:** donde se necesita, la tabla se agrega a la publicación `supabase_realtime` revisando antes que exista (ver la 54).
- **Storage:** buckets públicos `adopciones` (fotos, 5 MB), `avatares` (2 MB) y `mascotas` (2 MB, migración 60). Cada persona sube solo a su carpeta.

## Modelo de datos (resumen)

- **Cuentas:** `perfiles` (rol `dueno` / `veterinario` / `administrativo` / `superadmin`, `es_prueba`, `desactivado_en`; eliminar cuenta = desactivar), `veterinarios`, `veterinario_especialidades` y `especialidades`.
- **Centros:**
  - `centros`, `admins_centro`, `veterinario_centros`, `centro_especialidades`, `horarios_centro` y `estado_uci_centros`;
  - suscripciones: `planes`, `suscripciones_centro`, `historial_suscripcion` y `solicitudes_plan`. La base impone el tope de veterinarios del plan.
- **Atención:**
  - `mascotas`, `citas` (`pendiente` → `confirmada` → `en_curso` → `completada` / `cancelada`), `registros_medicos`, `recetas` + `receta_medicamentos` y `derivaciones`;
  - horario del veterinario: `horarios_veterinario` y `bloqueos_veterinario`;
  - avisos dentro de la app: `notificaciones`;
  - calificación con QR: `calificaciones` y `codigos_calificacion`.
- **Adopción:** `adopciones`, `chequeos_adopcion`, `postulaciones_adopcion`, `reportes_adopcion`, `refugios` y `admins_refugio`.
- **Otros:** `mensajes_contacto` + `categorias_contacto`, `solicitudes_centro`, `solicitudes_eliminacion` y `notas`.

## Validar antes de entregar

El repo no tiene pruebas automáticas. Hasta ahora, cada migración se validó corriendo **todas** las migraciones en orden en un Postgres local (PGlite), con pruebas del flujo y de los permisos por rol. Haz lo mismo con una migración nueva, o explica cómo la probaste. Nunca ejecutes `db push` contra el proyecto real sin que el usuario lo pida.
