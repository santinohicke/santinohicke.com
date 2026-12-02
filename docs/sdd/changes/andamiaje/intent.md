# Intent: andamiaje

Carril: 1. Fecha: 2026-12-01. Fuente: roadmap.md (primer cambio), stack.md, constitution.md («Stack y comandos»), arquitectura.md (estructura y tests).

## Problema
No hay proyecto: no se puede escribir ni verificar ninguna pieza del sitio. Hace falta la base mínima con la que cada cambio siguiente se construye y se prueba en CI.

## Para quién
Santino y los agentes que implementan los cambios del roadmap. Escala: una persona, repo público en GitHub.

## Criterio de éxito
1. Astro 7.4.x con salida estática, TypeScript estricto y las versiones de stack.md en `package.json`, con `package-lock.json` commiteado.
2. `npm run build` genera `dist/index.html` con un único `<h1>` «Santino Hickethier», `lang="es"`, y sin JS en la página.
3. Existen y pasan: `npm run check` (`astro check` + `tsc --noEmit`), `npm run format:check` (Prettier con plugin de Astro), `npm test` (Vitest, al menos 1 test de una función pura en `src/lib/`) y `npm run test:e2e` (Playwright sobre `astro preview`, con JS desactivado: el `<h1>` es visible).
4. CI en GitHub Actions (`.github/workflows/ci.yml`) corre en cada push y PR: `npm ci` → check → format:check → test → build → e2e. Está en verde en el repo `santinohicke/santinohicke.com`.
5. Estructura de carpetas de arquitectura.md creada solo donde hay archivos (`src/pages`, `src/lib`, `src/styles`, `tests/unit`, `tests/e2e`).
6. Ningún secreto ni `.env` en el repo; `.gitignore` cubre `node_modules`, `dist`, `.astro`, reportes de tests y `.worktrees/`.

## Fuera de alcance
Deploy y workflow de Cloudflare (cambio `deploy-staging`), contenido, colecciones, i18n, tema, SEO, hero, diseño y tokens finales.

## Supuestos y preguntas abiertas
- Santino autorizó crear el repo público `santinohicke/santinohicke.com` con `gh` y hacer push (2026-12-01, «te doy permiso para TODO»).
- Node 24 en CI (igual que local).
