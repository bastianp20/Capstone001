This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

---

# AuraPet — contexto del proyecto (app móvil `aurApp`)

AuraPet es una plataforma de salud y adopción de mascotas (Capstone, Región Metropolitana de Chile). Este repo es la **app móvil**; en la misma carpeta padre (`Capstone001/`) están la web (`auraPet`, React + Vite) y el backend (`auraPet-Backend`, migraciones de Supabase). La app y la web usan **la misma base de Supabase** y repiten la misma forma de código: si algo existe en la web, mírala antes de inventar.

- **Idioma:** todo en español de Chile (textos, nombres de variables, componentes, hooks y comentarios). Tuteo ("Pide hora", "Elige"), sin voseo.
- **Stack:** Expo SDK 58, React Native 0.88, React 19, Expo Router (rutas tipadas), React Compiler activado, Reanimated 4, `react-native-svg`, `expo-image`, Supabase JS, AsyncStorage. Fuente Plus Jakarta Sans. Solo Android en producción (EAS, paquete `cl.aurapet.app`).
- **Credenciales:** `.env.local` con `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `EXPO_PUBLIC_URL_WEB`. Nunca se suben a git; en la app solo va la publishable key.

## Roles y qué ve cada uno

`RolCuenta = 'dueno' | 'veterinario' | 'administrativo' | 'superadmin'`. `components/navegacion/NavegadorRaiz.tsx` decide con `Stack.Protected`:

| Rol | Rutas | Pestañas |
|---|---|---|
| Sin sesión | `login`, `urgencias` | — |
| Dueño | `(tabs)`, `pedir-hora`, `mascota/*`, `calificar/*` | Inicio, Citas, Adopta, Historial, Perfil |
| Veterinario | `veterinario/*` (atención, receta, derivar, QR, solidaria, horario…) | Hoy, Agenda, Pacientes, Perfil |
| Administrativo de centro (o vet que administra un centro, con `modoCentro`) | `centro/*` | Resumen, Agenda, Equipo, Mi centro |
| Superadmin | `admin/*` | Resumen, Aprobaciones, Mensajes, Perfil |
| Todos con sesión | `cuenta/*`, `adopcion/*`, `refugio/[id]` | — |

Refugio **no** es un rol: es una cuenta normal que administra un refugio (fila "Mi refugio" en el perfil). El registro desde la app crea solo cuentas de dueño; veterinarios y centros se registran en la web.

## Dónde va cada cosa (reglas del equipo, obligatorias)

- `src/app/` → **solo rutas**. Cada archivo re-exporta una pantalla: `export { default } from '@/screens/veterinario/HoyScreen';`. Los `_layout.tsx` arman pestañas con `PestanasRol`.
- `src/screens/<modulo>/<Nombre>Screen.tsx` → pantallas.
- `src/components/<modulo>/` → componentes; los genéricos y reutilizables en `components/ui/` (TarjetaAccion, EstadoVacio, HojaInferior, ChipsOpcion, FondoDegradado, Icono…). Antes de crear uno, busca si ya existe.
- `src/hooks/useXxx.ts` → **toda la lógica con estado**. Nunca estado suelto en `constants.ts`.
- `src/lib/` → cálculos puros sin estado (fechas, formatos, agenda…) y almacenes pequeños con `useSyncExternalStore` (`preferenciaTutorial`, `guardadosAdopcion`). Si el estado se lee con `useSyncExternalStore`, se **reemplaza entero** en cada cambio: el React Compiler memoriza referencias.
- `src/interfaces.ts` → **todos** los tipos y props (un solo archivo, ~3000 líneas; busca por sección `// ─── …`).
- `src/constants/constants.ts` → **todos** los textos visibles (`TEXTOS_*`), paletas, listas de opciones y contenido estático (p. ej. `TUTORIALES`). No escribas textos sueltos dentro de los componentes.
- `src/css/<Pagina>Page.ts` → estilos, un archivo por página + `Compartido.ts`. Siempre con `crearEstilos((COLORES, TONOS_TARJETA) => ({...}))`, que devuelve un hook `useXxxStyles()` con la versión clara u oscura. No uses colores fijos: usa `COLORES` (`PALETA_CLARA` / `PALETA_OSCURA`) o `useColores()`.
- `src/Api/getInfo.ts` → lecturas; `src/Api/postInfo.ts` → escrituras. Piden a Supabase solo lo necesario, lanzan `Error` con un mensaje para el usuario y pasan de snake_case a camelCase. Permisos y reglas los imponen RLS y funciones SQL (RPC) de la base; sus mensajes de error llegan tal cual.
- `src/lib/database.types.ts` → copia de los tipos generados en la web (`npm run gen:types` en `auraPet-Backend`). Si la base cambia, se vuelve a copiar.
- `src/context/` → `TemaContext` y un contexto de datos por rol (`DatosDuenoContext`, `VeterinarioContext`, `CentroContext`, `SuperadminContext`) sobre el hook genérico `useCargaDatos`. Sesión en `src/Auth/AuthContext.tsx`.
- Imágenes en `assets/images/`; se cargan con `require('@/assets/images/…')` (alias `@/assets/*`). Ilustraciones del tutorial en `assets/images/imagenes tutorial/<rol> tutorial/<rol>_N.png`.
- `_to_delete/` → copias viejas que el equipo revisará antes de borrar. No las uses ni las edites (están excluidas de `tsconfig`).

## Diseño

- Cálido y con color: verde azulado `#0F8F80` (primario), coral `#FF7A59` para la acción principal y tarjetas en tonos pastel (`menta`, `lavanda`, `durazno`, `crema`). Modo claro, oscuro y automático (Perfil).
- Íconos propios estilo Lucide dibujados con SVG en `components/ui/Icono.tsx` (`NombreIcono` en `interfaces.ts`). Para un ícono nuevo, agrega su trazo ahí.
- Las referencias visuales se hacen con Gemini; las ilustraciones son 3D estilo plastilina (clay).
- Android: no anides un `ScrollView` horizontal dentro de otras vistas (se estira a todo el alto); usa filas con salto de línea. Radio de píldora = mitad del alto (999 no siempre funciona).

## Tutorial (`components/tutorial/`)

- Se abre solo **al abrir la app, antes del login**, una vez por apertura, hasta que se marque "No volver a mostrar" (AsyncStorage `aurapet:tutorial-oculto:inicio`). También se abre a mano desde el login ("Ver tutorial") y desde Perfil ("Ver tutorial ahora"), con `abrirTutorialAhora()`.
- Flujo: `TutorialAlAbrir` (Modal en `NavegadorRaiz`) → `FlujoTutorial` → `SelectorTutorial` ("¿Cómo usarás AuraPet?": tarjeta grande Dueño + Veterinario y Centro) → `CarruselTutorial` del rol elegido (`LaminaTutorial` con `FondoDegradado`, `EscenaTutorial`, `TituloDestacado`, `BarraSegmentada`, "Saltar" y `BotonAvanceTutorial`, que en la última lámina dice "Empezar").
- Contenido en `constants.ts`: `TUTORIALES` (dueño 6, veterinario 5, centro 4 láminas), `OPCIONES_SELECTOR_TUTORIAL`, `DEGRADADOS_TUTORIAL`, `COLOR_ICONO_TUTORIAL`, `TEXTOS_TUTORIAL`. En el título, la palabra entre `*asteriscos*` sale en verde.
- Escena de cada lámina: la ilustración (`IlustracionTutorial`: `fuente`, `tamano`, `arriba`, `alto`, `traeTarjetas`) en un marco redondeado, o un ícono grande si la lámina no tiene. Encima van las `TarjetaFlotante`s (texto, chips, estrellas, acción, progreso, QR) en posiciones fijas (`arribaIzquierda`, `arribaDerecha`, `centroIzquierda`, `centroDerecha`, `abajo`), salvo que la imagen ya las traiga dibujadas (`traeTarjetas: true`). La tarjeta de tipo `accion` lleva su botón como píldora a la derecha.
- Estado de las ilustraciones:
  - **Dueño 6/6:** cuadradas 1024×1024, solo la escena, sin textos (`traeTarjetas: false`). Se pidieron dejando libres las zonas de sus tarjetas.
  - **Veterinario 5/5:** imágenes de Gemini 704×1520 con la interfaz dibujada. Se muestra la franja de la ilustración (`traeTarjetas: true`).
  - **Centro 4/4:** como las del dueño (cuadradas, sin textos, `traeTarjetas: false`).
  - **Selector:** `selector_dueno`, `selector_veterinario` y `selector_centro`, PNG sin fondo (`OpcionSelectorTutorial.imagen`). Las tarjetas son tipo bento de alto fijo: en la grande, la ilustración ocupa la mitad derecha a todo el alto; en las chicas llena la parte de abajo, bajo el título y la frase.
  - En `inicio tutorial/` y en `selector tutorial/selector_1…4.png` hay maquetas viejas de Gemini que **no** se usan en el código.
- Para ilustraciones nuevas, pídelas como las del dueño: cuadradas, sin textos, fondo con el degradado del tono de la lámina (`DEGRADADOS_TUTORIAL.claro`) y espacio libre donde van sus tarjetas.

## Comprobar antes de terminar

`npx tsc --noEmit` sin errores (y `npx expo lint` si ESLint está instalado). No hay pruebas automáticas en la app todavía.
