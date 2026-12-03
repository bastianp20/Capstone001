# AuraPet — Capstone001

Plataforma de salud y adopción de mascotas (Capstone APT122, Región Metropolitana de Chile). Un solo repositorio git con tres proyectos que comparten **la misma base de Supabase**:

| Carpeta | Qué es | Contexto detallado |
|---|---|---|
| `auraPet/` | Web: React 19 + Vite + TypeScript, CSS Modules | `auraPet/AGENTS.md` |
| `aurApp/` | App móvil: Expo SDK 58 + React Native + Expo Router (Android) | `aurApp/AGENTS.md` |
| `auraPet-Backend/` | Supabase: migraciones SQL (RLS, funciones RPC), seed y Edge Functions (Deno) | `auraPet-Backend/AGENTS.md` |

Lee el `AGENTS.md` de la carpeta donde vas a trabajar antes de cambiar nada.

Decisiones, próximas actividades y mejoras futuras: `docs/decisiones.md`. Revísalo antes de proponer cambios grandes o de arquitectura.

Reglas que valen para los tres:
- Todo en español de Chile: textos, nombres de código y comentarios.
- Las reglas de negocio y los permisos viven en la base (backend). La web y la app solo los usan.
- Un cambio de base es una migración nueva en `auraPet-Backend`, más `npm run gen:types`, más copiar `database.types.ts` a la app.
- Lo que existe en la web suele existir en la app con la misma forma: `constants`, `interfaces`, `Api/getInfo` y `Api/postInfo`, `hooks/` y `lib/`. Si cambias una, revisa la otra.
- Nunca subas a git credenciales (`.env*`), `_to_delete/` ni datos de demo o de prueba (`datos_prueba*`, `*_demo.*`).
- No hagas commit ni `db push` a menos que el usuario lo pida.
