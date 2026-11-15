# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

RideNotes — app cliente (PWA) del módulo `ridenotes` del backend `endpoints` (repo hermano, `src/endpoints/ridenotes/`): memoria personal de conductores de Uber y DiDi. Se despliega en Vercel en `ridenotes.hckr.mx`; la API vive en `https://endpoints.hckr.mx/ridenotes`.

**Cualquier cambio de base de datos, modelos o endpoints va en el repo `endpoints`, nunca aquí.** Este proyecto no tiene Supabase, `db.sql` ni migraciones: solo consume la API (ver `endpoints/src/endpoints/ridenotes/README.md` y `api.http`).

- Vista principal (`/`, `pages/home.jsx`): lista de conductores (`GET /drivers`, paginada de 20 con scroll infinito vía `useLoadMore`/IntersectionObserver). Cada tarjeta (`components/drivers/driver-card.jsx`) muestra avatar, nombre, plataforma del último avistamiento, placas · marca modelo, mi calificación (`internal_rating`, "Sin evaluar" si es 0), calificación de la app (`platform_rating`), último comentario y cuándo se vio.
- Tocar la tarjeta abre el **drawer de detalle** (`driver-drawer.jsx`, `GET /drivers/:id`): estadísticas, mis evaluaciones y avistamientos. La estrella a la derecha de cada tarjeta es el **acceso directo a calificar**: abre `rate-drawer.jsx` sin pasar por el detalle. El drawer de detalle también trae el botón "Calificar" (drawer sobre drawer).
- Calificar (`POST /drivers/:id/evaluations`): siempre pide estrellas (1–5, obligatorias) y una nota opcional (máx. 2000). Al guardar invalida `['drivers']` (lista + perfil).
- Eliminar (`components/drivers/delete-drawer.jsx` + `ui/confirm-drawer.jsx`, drawer de confirmación rojo con "Cancelar"; no se puede cerrar mientras borra): en el detalle, un bote de basura por evaluación (`DELETE /evaluations/:id`) y por avistamiento (`DELETE /sightings/:id`), y la sección "Administrar" al final con "Quitar avatar" (solo si tiene; `DELETE /drivers/:id/avatar`) y "Eliminar conductor" (`DELETE /drivers/:id`, borra también sus avistamientos, evaluaciones y avatar; cierra el detalle y quita su query para no refetchear un 404). Todo con `deleteMutation(path)`; al terminar invalida `['drivers']`. El backend también tiene `PATCH` de conductor/avistamiento/evaluación, aún sin usar en la app.
- Drawers en la URL con nuqs (`driver=<id>`, `rate=<id>`, `history: 'push'` para que "atrás" los cierre), así que son enlazables. Los drawers conservan el último id/conductor mientras corre la animación de cierre (`$lastId`).
- **Auth**: el backend exige el header `x-dnn-apikey` (`APP_SECRET`). La clave viene de `VITE_API_KEY` (`helpers/api.js`): en local en `.env`, en Vercel como variable de entorno del proyecto. Al ser `VITE_*` queda dentro del bundle público (riesgo aceptado, igual que el RLS abierto del módulo); hay que redeployar al cambiarla.
- Pull to refresh en la lista (`hooks/use-pull-to-refresh.js` + `components/drivers/pull-indicator.jsx`): gesto táctil en `window` solo con scroll arriba y sin drawers abiertos; al soltar pasado el umbral (72 px) llama `query.refetch`.
- Offline: la lista se guarda en localStorage (`cache`, clave `drivers`) y se usa como `initialData` (stale → refetch). `AppShell` muestra la píldora "Sin conexión".

- Ajustes (`/settings`, `pages/settings.jsx`, ícono de engrane en el header junto al botón de actualizar la lista): sección Aplicación (`components/settings/app-section.jsx`) con versión, compilación (commit corto), fecha, estado de actualización y el botón "Forzar actualización" (`forceRefresh` de `helpers/pwa.js`: desregistra service workers, borra cachés y recarga; no borra datos). Cuando hay una versión nueva el botón pasa a "Actualizar ahora".

Commands: `pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm format`.

## Stack

Mismo que filapp/pinia (de ahí se portaron `ui/drawer.jsx`, PWA/SW, providers, helpers y estilos):

- React 19 + Vite 8, plain JavaScript (JSX) — no TypeScript, ever
- Package manager: pnpm. Runtime: Node 24.
- TanStack Router (code-based, `src/router.jsx`), TanStack Query, nuqs
- Tailwind CSS v4, CSS-based config (`@theme` en `src/css/index.css`)
- shadcn/ui sobre base-ui (no Radix); config en `components.json`
- Icons: Lucide; toasts: sonner; fechas: date-fns
- Formatting: Prettier (`prettier.config.cjs`, 4 spaces, single quotes, `jsxSingleQuote`, 100 cols)
- Env: `VITE_API_KEY` (requerida) y `VITE_API_URL` (opcional, default `https://endpoints.hckr.mx/ridenotes`). Ver `.env.example`.

## Code conventions

- JavaScript only. `export const` para todo; sin default exports.
- `useRef`: prefijo `$`, sin sufijo `Ref`.
- `async/await`, nunca `.then()/.catch()` (excepto `response.json().catch` en `helpers/api.js`).
- `kebab-case` en archivos y carpetas. Componentes PascalCase, hooks `use*`.
- `src/components/` por dominio; `src/ui/` primitivas planas estilo shadcn; `src/helpers/`; `src/hooks/`; `src/constants/`; `src/providers/`; `src/queries/`; `src/pages/` un archivo por página.
- Queries como factories de TanStack Query en `src/queries/` (`driversQuery()`, `driverQuery(id)`, `evaluateMutation()`).
- Providers con `createProviders` en `src/providers/providers.jsx`.
- Sin comentarios obvios. Estados loading/empty/error como componentes con early returns; `match()` en vez de ternarios anidados.
- Valores de runtime vía CSS custom property (`bg-(--platform-color)` + `style={{ '--platform-color': color }}`), nunca `style={{ color }}`.
- Clases condicionales con objeto en `cn()`, nunca ternarios.
- Íconos con `[&>svg]:size-X` en el contenedor, no la prop `size` de Lucide.
- Preferir `rem` sobre `px` y la escala de spacing sobre valores arbitrarios.
- No sobreingeniería: lo más simple que funcione.

## Mobile first, desktop opcional (como filapp)

- Diseñado para teléfono vertical. En desktop **no hay layout aparte**: el shell (`AppShell`) está limitado a `max-w-lg`, centrado y con borde lateral (`desktop:border-x`); los drawers también (`max-w-lg mx-auto` en `ui/drawer.jsx`) y siguen siendo bottom sheets. Sin capas `sm:`/`lg:`.
- Mecánica móvil: viewport `maximum-scale=1, user-scalable=no, viewport-fit=cover`; `overscroll-none`; `min-h-dvh` (nunca `vh`); `pt-safe`/`pb-safe`; inputs a 16px; touch targets ≥ 44px (`size-11`/`h-11`/`h-12`); toasts abajo-centro.
- Todos los modales son `Drawer` (`src/ui/drawer.jsx`, el custom de stuffbox sobre base-ui Dialog con handle y drag-to-dismiss); no hay dialogs centrados. Abrir con `initialFocus={false}` salvo que deba enfocar un input; drawers apilados con `overlayClassName='bg-black/50'`.
- Barra del gesto de iOS falsa en la PWA instalada (`iphone-pwa:block`), igual que filapp/pinia. `DeviceProvider` pone `data-*` en `<html>` y `css/variants.css` los expone como variantes (`desktop:`, `touch:`, `iphone-pwa:`…).

## PWA

- `public/manifest.webmanifest`, `public/icons/`, `apple-touch-icon.png`, theme color `#4f46e5`, fondo `#f2f3ff`.
- Íconos y splash salen del badge del header (degradado indigo-400→600, `Car` blanco inclinado -6°): `node scripts/generate-icons.mjs` y `node scripts/generate-splash.mjs` (requieren `rsvg-convert` y `magick`; el segundo reescribe los bloques `splash`/`boot` de `index.html`). No editar los PNG a mano. Si cambia el color de fondo: `BACKGROUND` en el script de splash, el `<style>` de `index.html` y `background_color` del manifest.
- Service worker: `public/sw.js` + `scripts/vite-precache.js` (plugin de `vite.config.js`) lo rellenan al compilar con todos los archivos de `dist` y un hash como versión. Solo se registra en producción: probar offline con `pnpm build && pnpm preview`. La versión nueva se aplica sola al volver a enfocar la app (`helpers/pwa.js`).
- Las llamadas a la API son cross-origin, así que el SW no las intercepta (solo mismo origen).

## App version and update check

Mismo mecanismo que pinia. `scripts/app-metadata.js` arma una vez por corrida de `vite` `{ name, version, commit, shortCommit, branch, environment, builtAt }` (commit de `VERCEL_GIT_COMMIT_SHA`, o `git rev-parse HEAD`, o `'unknown'`); `appMetadataPlugin` lo emite como `dist/version.json` (y lo sirve en `pnpm dev`) y `vite.config.js` mete `__APP_VERSION__`, `__APP_COMMIT__` y `__APP_BUILT_AT__` en el bundle (`src/constants/app-meta.js`, chequeo cada 15 s). `useAppUpdate` (`hooks/use-app-update.js`) consulta `/version.json` (`helpers/app-version.js`, `no-store` + `?t=`) al montar, cada intervalo y al volver a enfocar la app; `hasNewVersion` compara **commits** (un `'unknown'` en cualquiera de los dos lados nunca avisa, así que sin repo git o en local no molesta). `AppUpdateBubble` (`components/app/`, montada en `AppShell`) muestra una burbuja abajo a la izquierda que se expande 3 s con "Nueva actualización"; al tocarla corre `forceRefresh`. `vercel.json` sirve `/version.json` y `/sw.js` con `max-age=0, must-revalidate`; el service worker **no** intercepta `/version.json` ni lo precachea (si no, nunca se vería una versión nueva).

## Development process

- One feature at a time: implement, stop, wait for the owner to test manually. No automated tests; all verification is manual.
- After each unit of work, summarize what changed and what to test, then stop.
- **Bump `version` in `package.json` on every change** (same turn as the change, no need to ask): patch by default (`0.2.0` → `0.2.1`), minor only for a clearly new feature. El número viaja en `/version.json` y se ve en Ajustes; el resumen de cada cambio dice la versión nueva.
- Never run `git add`, `git commit`, or push — the owner handles git.
