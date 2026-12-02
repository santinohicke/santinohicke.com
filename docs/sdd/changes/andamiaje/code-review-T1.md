# Code Review — T1 (`andamiaje`)

Rama: `sdd/andamiaje` (`78cb0b4..eade5a2`)
Veredicto: **APRUEBA**

## Criterios de aceptación

| # | Criterio (`intent.md`) | Estado | Evidencia |
|---|---|---|---|
| 1 | Astro 7.4.x estático, TS estricto, versiones de `stack.md` en `package.json` y `package-lock.json` commiteado | Cumple | `astro.config.mjs` (`output: "static"`), `tsconfig.json` (`extends: "astro/tsconfigs/strictest"`), `package.json` (`astro: ^7.4.14`, instalado `7.4.14`; `typescript: ^6.0.3`; `@astrojs/check: ^0.9.12`; `prettier: ^3.10.1`; `prettier-plugin-astro: ^1.1.2`; `vitest: ^5.1.2`; `@playwright/test: ^1.65.2`), `package-lock.json` trackeado en `git ls-files`. |
| 2 | `npm run build` genera `dist/index.html` con único `<h1>` «Santino Hickethier», `lang="es"` y sin JS | Cumple | `npm run build` generó `dist/index.html` (1 página en 1.28s): `<html lang="es">`, único `<h1>Santino Hickethier</h1>`, sin tags `<script>` ni bundles `.js` en `dist/`. |
| 3 | Pasan `check`, `format:check`, `test` (función pura en `src/lib/`) y `test:e2e` (Playwright sobre `astro preview` sin JS, `<h1>` visible) | Cumple | Ejecución local post-`npm ci`: `npm run check` (8 files, 0 errors/warnings/hints), `npm run format:check` (OK), `npm test` (`tests/unit/site.test.ts` prueba `absoluteUrl` en `src/lib/site.ts`, 1 passed), `npm run test:e2e` (`playwright.config.ts` usa `npm run preview -- --port 4321`, `tests/e2e/home.spec.ts` con `javaScriptEnabled: false`, 1 passed). |
| 4 | `.github/workflows/ci.yml` corre en push y PR (`npm ci` → check → format:check → test → build → e2e) y está en verde en `santinohicke/santinohicke.com` | Cumple | `.github/workflows/ci.yml` dispara en `push` (`**`) y `pull_request` con la secuencia exacta. `gh run list --branch sdd/andamiaje --limit 3` y `gh run view 46785924304`: job `ci` (`143135826520`) `success` en 28s con todos los pasos en verde. |
| 5 | Estructura de carpetas solo donde hay archivos (`src/pages`, `src/lib`, `src/styles`, `tests/unit`, `tests/e2e`) | Cumple | `src/` contiene solo `lib/site.ts`, `pages/index.astro`, `styles/global.css`; `tests/` contiene solo `unit/site.test.ts` y `e2e/home.spec.ts`. Sin carpetas vacías. |
| 6 | Sin secretos ni `.env` en el repo; `.gitignore` cubre `node_modules`, `dist`, `.astro`, reportes de tests y `.worktrees/` | Cumple | `git ls-files` y `git grep` sin `.env`, secretos ni `HOMELAB_MASTER_CONTEXT`. `.gitignore` incluye `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, `coverage/`, `.env`, `.env.*` y `.worktrees/`. |

## Bloqueantes

Ninguno.

## Mejoras

1. En `tests/e2e/home.spec.ts`, agregar `await expect(h1).toBeVisible();` además de `toHaveCount(1)` y `toHaveText(...)`, dado que `toHaveText` no falla si el elemento estuviera oculto por CSS y el criterio 3 menciona explícitamente que el `<h1>` sea visible.
