# AuraPet — contexto del proyecto (web `auraPet`)

AuraPet es una plataforma de salud y adopción de mascotas (Capstone APT122, Región Metropolitana de Chile). Este repo es la **web**. En la carpeta padre (`Capstone001/`, un solo repositorio git) también están la app móvil (`aurApp`, Expo) y el backend (`auraPet-Backend`, migraciones de Supabase). La web y la app usan **la misma base de Supabase** y siguen la misma forma de código. Si cambias algo que también existe en la app, avisa que falta replicarlo allá.

- **Idioma:** todo en español de Chile: textos, nombres de variables, componentes, hooks, carpetas y comentarios. Tuteo ("Pide hora"), sin voseo.
- **Stack:** React 19 + Vite 8 + TypeScript 6, React Router 7, React Compiler (plugin de Babel), Supabase JS, CSS Modules, lucide-react (íconos), jsPDF + jspdf-autotable (PDF), qrcode.react. Tipografías Plus Jakarta Sans (marca) e Inter (texto).
- **Credenciales:** `.env.local` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Nunca se suben a git. En el front solo va la publishable key; lo privado vive en las Edge Functions.
- **Hosting:** todavía sin decidir. No agregues configuración de Vercel ni de otro hosting hasta que el equipo lo elija.

## Comandos

```bash
npm run dev            # http://localhost:5173
npm run build          # tsc -b + vite build
npm run lint           # ESLint
npm test               # Vitest en modo watch (npm run test:run para una pasada)
npm run test:coverage
```

Antes de terminar, corre `npm run build` (o `npx tsc -b`), `npm run lint` y `npm run test:run`.

## Roles, rutas y paneles

`RolCuenta = 'dueno' | 'veterinario' | 'administrativo' | 'superadmin'`. Las rutas están en `src/App.tsx`:

- **Públicas sin sesión** (con sesión redirigen a `/panel`), con NavBar y Footer (`Auth/Layout/AuthLayout`): `/`, `/como-funciona`, `/veterinarias`, `/duenos`, `/nosotros` y `/contacto`. Además, `/solicitar-centro`, que va a pantalla completa.
- **Públicas con o sin sesión:** urgencias y adopción (`/adopta`, `/adopta/:id`, publicar, refugios, súmate y postular refugio). Los nombres de ruta están en `constants.ts` (`RUTA_*`).
- **Protegida:** `/panel` (`RutaProtegida`). `screens/Login/LoginRol.tsx` elige el panel según el rol:
  - dueño → `screens/dueños/duenos.tsx`;
  - veterinario → `screens/Veterinario/VeterinarioScreen.tsx`; si además administra un centro, puede pasar a `CentroAdminScreen` y volver;
  - administrativo → `screens/CentroAdmin/CentroAdminScreen.tsx`;
  - superadmin → `screens/SuperAdmin/SuperAdminScreen.tsx`.
- `/nueva-contrasena`: destino del correo para restablecer la contraseña.
- Cada panel es una pantalla con secciones (`Seccion*`) y abre modales de `src/Modal/`. No hay una ruta por sección.

Refugio **no** es un rol: es una cuenta normal que administra un refugio (`admins_refugio`). Las cuentas "de prueba" (`es_prueba`) solo ven datos de prueba; esa regla la impone la base.

## Dónde va cada cosa (reglas del equipo, obligatorias)

- `src/constants.ts` → **todos** los textos visibles, rutas (`RUTA_*`), opciones, límites y colores. Es la única fuente de verdad. No escribas textos sueltos dentro de los componentes.
- `src/interfaces.ts` → **todos** los tipos y props, en un solo archivo grande. Busca por sección.
- `src/Api/getInfo.tsx` → lecturas; `src/Api/postInfo.ts` → escrituras. Cada función:
  - pide a Supabase solo lo necesario;
  - lanza un `Error` con un mensaje para el usuario;
  - pasa los datos de snake_case a camelCase.
  
  Los permisos y las reglas los imponen RLS y las funciones SQL (`supabase.rpc`). Sus mensajes de error llegan tal cual.
- `src/hooks/useXxx.ts` → **toda la lógica con estado**. Hay genéricos que debes reutilizar:
  - `useConsulta(() => getX(id), [id])` para leer;
  - `useAccion()` para guardar (maneja `ocupado` y `error`);
  - `useFiltro`, `useFormularioPasos`, `useConfirmar` (modal propio en vez de `window.confirm`), `useToast`, `useTeclaEscape`, `useDescargaPdf`.
  
  Nunca dejes estado suelto en `constants.ts`.
- `src/lib/` → reglas puras sin React (fechas, horarios, adopción, urgencias, validaciones…), fáciles de probar. Los PDF están en `lib/pdf/`. `lib/supabase.ts` crea el cliente. `lib/database.types.ts` es **generado**: no lo edites a mano salvo emergencia, y en ese caso avisa.
- `src/components/<modulo>/` → componentes; los reutilizables van en `components/ui/` (Boton, Etiqueta, TablaPanel, KpiCard, TarjetaPanel, EstadoVacio, Paginacion, FiltroEspecialidades…). Antes de crear uno, busca si ya existe.
- `src/screens/<Modulo>/` → pantallas. `src/Modal/` → modales.
- `src/css/` → estilos:
  - un CSS Module por componente o pantalla (`css/ui/Boton.module.css`, `css/veterinario/...`);
  - algunos CSS globales con prefijo de clase (p. ej. `ap-` en `AdopcionPanel.css`);
  - **sin estilos en línea**;
  - colores y tokens solo desde `css/theme.css`, nunca valores fijos.
- `src/Auth/AuthContext.tsx` → sesión con Supabase Auth y perfil desde la tabla `perfiles`.
- `_to_delete/` → copias viejas que el equipo revisará antes de borrar. No las uses ni las edites. Está ignorada en git.
- Datos de demo o de prueba **no se suben** (`datos_prueba*`, `*_demo.*`, `*.demo.*`, ignorados en `.gitignore`).
- Principios del equipo: SOLID y clean code. Componentes chicos e independientes; si algo se repite, se saca a un componente o a un hook.

## Diseño

- Verde azulado `#0F8F80` como primario, coral para la acción destacada y tarjetas en tonos pastel. Los diseños de referencia se hacen con Gemini.
- **Modo oscuro:**
  - tokens en `css/theme.css` con `:root[data-tema="claro"|"oscuro"|"auto"]`;
  - la preferencia se guarda en Configuración → Apariencia (`lib/tema.ts`);
  - solo aplica dentro de los paneles (`useTemaDelPanel`); la landing pública queda **siempre en claro**;
  - todo estilo nuevo debe verse bien en los dos modos.

## Pruebas

- Vitest + Testing Library (jsdom), siempre en hora de Chile (`TZ=America/Santiago` en `vite.config.ts`).
- Cada prueba va **al lado de su archivo** con el mismo nombre: `useFiltro.ts` → `useFiltro.test.ts`.
- Ayudas en `src/test/`:
  - `supabaseFalso` (Supabase simulado e `iniciarSesion`);
  - `renderizar(<App />, { ruta, usuario })`, que monta con rutas, sesión y confirmaciones y espera a que carguen los datos;
  - `probarHook`;
  - `datos` y `comodin`.
- Los snapshots quedaron **comentados por decisión del usuario**: no los vuelvas a activar sin preguntar.

## Funciones que viven en el backend

- Crear cuentas de veterinario, dueño, administrativo y superadmin, y aprobar refugios, lo hacen las Edge Functions de `auraPet-Backend/supabase/functions/` (`supabase.functions.invoke`).
- Si una tarea necesita una tabla, una columna, una política o una función SQL nueva, va como **migración nueva** en `auraPet-Backend`, nunca como lógica de permisos en el front. Después hay que regenerar los tipos con `npm run gen:types`, que escribe en `src/lib/database.types.ts` de este repo; la app copia ese mismo archivo.
