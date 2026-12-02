# Code Review — T1 (`prototipo-hero`)

- **Rama:** `sdd/prototipo-hero` (`b9c79e7..d6d46a6`)
- **Veredicto:** **APRUEBA** (0 bloqueantes, 4 mejoras menores)

## Comprobación de criterios (`intent.md`)

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 1 | `scripts/sync-icarus.mjs` compila desde `main` de `../Icarus` con `git worktree` temporal, copia artefactos a `src/vendor/icarus/` y escribe `VERSION`, todo commiteado | Cumple | `scripts/sync-icarus.mjs:13-77` usa `main` + `git worktree add --detach` en `tmpdir()` y `CARGO_TARGET_DIR` externo; `src/vendor/icarus/VERSION` = `3f44fa70840903ed510fff527ab3b823454312e0` (`git -C ../Icarus log -n 1 main` = `3f44fa7`); `git ls-files src/vendor/icarus/` lista los 5 archivos; `../Icarus` sigue en `stage-4-agent`, árbol limpio y `git -C ../Icarus worktree list` sin worktrees extra. |
| 2 | `/lab/hero` con `noindex`, `<h1>` real «SANTINO HICKETHIER», letras Rapier (`@dimforge/rapier2d-compat`) arrastrables con mouse/touch, tiro, gravedad suave, piso invisible, sin salto visual | Cumple | `src/pages/lab/hero.astro:9` (`noindex`); `Hero.astro:7-9` (`<h1>`); `letters.ts:18,89-105,210-279` (`GRAVITY = 7`, losas fijas, pointer events con `touch-action: none` en `hero.css:70`, `setLinvel` al soltar); `stage.ts:137` espera `fontsReady`; Playwright `tests/e2e/hero.spec.ts` checks #1 (`<h1>` sin JS), #3 (17 spans + canvas) y #4 (salto ≤ 1 px). |
| 3 | Botón «Reordenar» aparece al desordenar y devuelve letras con resorte | Cumple | `Hero.astro:36-38`; `letters.ts:303-356` (`isScattered` cada 6 pasos, `springStep` con `SPRING_K = 140`, `SPRING_C = 20`); Playwright test #5 (`hero.spec.ts:83-111`) verifica aparición tras arrastre/tiro y retorno a `< 2 px`. |
| 4 | Cohete con `WasmSim` + `WasmController("pid")` a paso fijo (sin tocar física), `<canvas>` superpuesto, ~30 % del alto, plataforma integrada, reinicio ~4 s con otra semilla | Cumple | `rocket.ts:78-105` (`WasmSim`, `WasmController("pid")`, campos por nombre); `stage.ts:18,69,212-220` (`advance` con `dt`, `RESTART_DELAY_MS = 4000`, `randomSeed()`); `scale.ts:2,5-16` (`0.3`); `Hero.astro:10-11` y `hero.css:79-113`; Vitest `hero-icarus.test.ts` (20/20 semillas `training` aterrizan). |
| 5 | Escape del motor empuja letras (cono bajo tobera, según empuje y distancia), acoplamiento de una vía | Cumple | `exhaust.ts:37-81` (cono radial, caída cuadrática por distancia y lineal por ángulo); `stage.ts:226-243` y `letters.ts:284-298`; Vitest `hero-arquitectura.test.ts` (4/4) verifica aislamiento de imports. |
| 6 | Panel JetBrains Mono con altura, vel. vertical, empuje, ángulo y mini gráfica; error del PID solo si sale de la API | Cumple | `Hero.astro:2,13-33`, `hero.css:115-161`, `telemetry.ts:47-119` (15 Hz, gráfica desplazable de `vy` y `thrust_fraction`). Error del PID omitido y justificado en `medicion.md` §3 y `telemetry.ts:2` (`WasmController` y `telemetryFields()` en `icarus_wasm.d.ts` no exponen consigna/error). |
| 7 | Botón «Tomar el control» (desktop): flechas/WASD manejan el cohete; «Soltar» devuelve autopilot; ambos accesibles con Tab | Cumple | `Hero.astro:36-42` (`<button>` nativos), `stage.ts:189-204,280` (`hidden` si no es `live-desktop`), `controls.ts:10-76`; Playwright test #6 (`hero.spec.ts:113-131`) verifica foco/Tab/Enter, `ArrowUp` y vuelta a `autopilot`. |
| 8 | Pausa fuera de pantalla (`IntersectionObserver`) y `prefers-reduced-motion` estático sin loop | Cumple | `stage.ts:266-272` (`IntersectionObserver` + `visibilitychange`); `loader.ts:18-29` + `stage.ts:109-128` (`mountPoster` dibuja cohete posado sin Rapier ni rAF); Playwright tests #7 y #10 (`hero.spec.ts:133-142,164-188`). |
| 9 | Medición en `docs/sdd/changes/prototipo-hero/medicion.md` (gzip Icarus, Rapier, JS hero; fps con CPU 4x) y overlay `?fps` | Cumple | `medicion.md` §1-§4 documenta pesos gzip (Icarus 55 729 + 2 576 B, Rapier 1 281 265 B, hero JS 1 356 + 7 176 B), fps 1x/4x (`tests/perf/hero-medicion.spec.ts`), `?fps` (`fps.ts`, Playwright test #8) y las decisiones para el gate (peso de Rapier y config `training`). |
| 10 | Tests Vitest (funciones puras) y Playwright (`/lab/hero` sin errores, `<h1>` sin JS, letras+canvas con JS); CI en verde | Cumple | Corrido en local tras `npm ci`: `npm run check` (0 errores/warnings), `npm run format:check` (OK), `npm test` (4 archivos, 38 passed), `npm run build` (2 páginas OK), `npm run test:e2e` (10 passed). CI `gh run list --branch sdd/prototipo-hero`: run `46789576846` `completed success`. |

## Bloqueantes

Ninguno.

## Mejoras (no bloqueantes)

1. **`src/components/hero/stage.ts:127` (`mountPoster`)**: registra `window.addEventListener("resize", draw)` sin devolver función de limpieza (`dispose`) ni cancelar al desmontar si se integra en navegación con View Transitions.
2. **`src/components/hero/stage.ts:218` (`frame`)**: `endedMs += delta` usa `delta` sin acotar a `MAX_FRAME_MS`; al volver de un salto largo de tiempo tras aterrizar, puede disparar `newEpisode()` de inmediato en lugar de esperar los 4 s visibles.
3. **`src/styles/hero.css:34,62`**: `.hero__name` usa `line-height: 1` y `.hero__letter` usa `line-height: normal`. Aunque las cajas cumplen `≤ 1 px` en Playwright, alinear `line-height` evitaría diferencias menores de centrado vertical del glifo según fuente/plataforma.
4. **`src/components/hero/telemetry.ts:34-38,74-78`**: `refreshColors()` solo corre al construir y cuando cambia el tamaño del canvas; un cambio dinámico de `prefers-color-scheme` sin resize dejaría la gráfica con los colores previos.
