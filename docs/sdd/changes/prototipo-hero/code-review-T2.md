# Code Review — T2 (`prototipo-hero`)

- **Rama:** `sdd/prototipo-hero` (`094f3f0..d74d7e7`, ignorando `package-lock.json`)
- **Veredicto:** **APRUEBA** (0 bloqueantes, 4 mejoras menores)

## Comprobación de criterios (`intent.md`)

### Iteración 2 (criterios 11 a 18)

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 11 | Sin loop: baja y aterriza una sola vez con el autopilot y queda posado; no se reinicia solo | Cumple | `stage.ts:322-325,368` (`park()` al `outcome !== 0`, sin timer de reinicio); e2e `hero.spec.ts:120-143` espera `data-rocket="posado"`, aguarda `9_000` ms y confirma mismo `data-episode="1"` y `[data-t="alt"]` = `"0.0 m"`. |
| 12 | «Tomar el control» aparece recién tras aterrizar; gráfico de teclas (W A D y ↑ ← →) al lado, abajo a la derecha | Cumple | `Hero.astro:40-53` (`[data-dock]`, `<img class="hero__keys" src="/hero/teclas.svg">`), `public/hero/teclas.svg:11-24`, `hero.css:167-184` (`right: 4vw; bottom: 1rem`, `width: 7.5rem`), `stage.ts:203` (`dock.hidden = mode !== "live-desktop" || !(parked || manual)`); e2e `hero.spec.ts:130-135`. |
| 13 | Control manual fácil (W/↑ subir y despegar, soltar baja solo controlado, A/D o ←/→ laterales); modo asistido sin tocar física de Icarus; límites/solución documentados | Cumple | `controls.ts:9-67` (`KeyIntent`), `assist.ts:99-149` (`assistCommand` cuantizado a `0..254`, sin cortar motor), `stage.ts:280-306` (`launch` con episodio nuevo y plataforma virtual sin tocar `src/vendor/icarus`, diff vacío en `094f3f0..HEAD`); `medicion.md` §6; Vitest `hero-asistido.test.ts` (10/10 contra el WASM real) y e2e `hero.spec.ts:145-190`. |
| 14 | «Reordenar» devuelve letras a su lugar y reinicia el cohete | Cumple | `stage.ts:438-441` (`letters.reorder(); startAutopilot();`); e2e `hero.spec.ts:107-117` verifica `data-episode="2"`, `data-rocket="descendiendo"` y retorno a `< 2 px`. |
| 15 | Cohete como colisionador cinemático en planck que sigue pose de Icarus y empuja letras (una vía); autopilot aterriza igual con letras en camino/plataforma; solución documentada | Cumple | `rocketbody.ts:27-105` (`kinematic` con caja y patas, `follow()` por velocidad, `overlapping()` vía `planck.testOverlap`), `stage.ts:390-405` (`lerpPlacement` + `letters.wake`), `medicion.md` §5; Vitest `hero-arquitectura.test.ts` (6/6) y `hero-fisica.test.ts` (5/5, incluye despeje sobre plataforma). |
| 16 | Menos aire arriba en la portada | Cumple | `hero.css:15` cambia el alto de `100svh` a `clamp(30rem, 68svh, 48rem)` (`612 px` en `900 px` según `medicion.md` §4). |
| 17 | Sin gráfica en la telemetría; quedan altura, vel. vertical, empuje y ángulo | Cumple | `Hero.astro:13-32` y `telemetry.ts:7-39` muestran solo los 4 valores (`alt`, `vy`, `thrust`, `angle`); eliminados canvas y código de gráfica (`git diff` `-93` líneas en `telemetry.ts`). |
| 18 | Motor `planck` 1.5.1 en lugar de Rapier; quitar `@dimforge/rapier2d-compat`; presupuesto ≤ 100 KB gzip medido junto al peso anterior | Cumple | `package.json:21-25` tiene `"planck": "1.5.1"` y no tiene `@dimforge/rapier2d-compat`; `dist/_astro/planck.CbTij9vy.js` = `210 494` B (`46 374` B gzip nivel 9 ≤ 100 KB), documentado en `medicion.md` §1 junto al anterior de Rapier (`1 281 265` B gzip). |

### Criterios vigentes de Iteración 1

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 1 | `scripts/sync-icarus.mjs` compila desde `main` de `../Icarus` con `git worktree` temporal hacia `src/vendor/icarus/` y `VERSION` | Cumple | `scripts/sync-icarus.mjs:13-77`, `src/vendor/icarus/VERSION` (`3f44fa70840903ed510fff527ab3b823454312e0`); sin cambios en `src/vendor/icarus/` ni en `sync-icarus.mjs` en `094f3f0..HEAD`. |
| 2 | `/lab/hero` (`noindex`), `<h1>` real «SANTINO HICKETHIER», letras físicas con `planck` arrastrables/tirables, gravedad suave, piso invisible, sin salto visual | Cumple | `src/pages/lab/hero.astro:9` (`noindex`), `Hero.astro:7-9`, `stageworld.ts:10,34-53` (`GRAVITY = 7`), `letters.ts:176-248` (`touch-action: none` en `hero.css:72`); e2e `hero.spec.ts:16-81` (17 spans, salto ≤ 1 px). |
| 3 | Botón «Reordenar» aparece al desordenar y devuelve letras con resorte | Cumple | `Hero.astro:35-37`, `letters.ts:294-354` (`isScattered`, `springStep`); e2e `hero.spec.ts:83-118`. |
| 5 | Escape del motor empuja letras (cono bajo tobera), acoplamiento de una vía | Cumple | `exhaust.ts:37-81`, `letters.ts:259-276`, `stage.ts:378-387,402`; Vitest `hero-arquitectura.test.ts` (6/6) y `hero-lib.test.ts`. |
| 8 | Pausa fuera de pantalla (`IntersectionObserver`) y `prefers-reduced-motion` estático sin loop | Cumple | `stage.ts:431-435`, `loader.ts:17-36`, `stage.ts:131-156` (`mountPoster` sin `planck` ni rAF); e2e `hero.spec.ts:192-201,223-248`. |
| 9 | Medición actualizada en `medicion.md` (pesos gzip, fps con CPU 4x) y overlay `?fps` | Cumple | `medicion.md` §1-§2 (60,1 / 60,0 fps en 1x y 4x; pesos verificados en `dist/_astro`), `fps.ts:19-44`; e2e `hero.spec.ts:203-210`. |
| 10 | Tests Vitest, Playwright y CI en verde | Cumple | Corrido localmente tras `npm ci`: `npm run check` (0 errores/warnings en 39 archivos), `npm run format:check` (OK), `npm test` (6 archivos, 57 passed), `npm run build` (2 páginas en 2.56s), `npm run test:e2e` (11 passed). CI `gh run list --branch sdd/prototipo-hero --limit 2`: runs `46797709132` y `46793607019` en `completed success`. |

## Bloqueantes

Ninguno.

## Mejoras (no bloqueantes)

1. **`src/components/hero/stage.ts:343` (`stepRocket`)**: el toque virtual verifica `vy <= TOUCH_MAX_VY` (`0.5`) sin cota inferior; aunque el perfil de `assist.ts` y la reserva de combustible frenan el descenso a ~`-0.8 m/s`, una cota mínima (`vy >= -2`) evitaría dar por posado un descenso demasiado rápido.
2. **`src/components/hero/stage.ts:280-296` (`launch`)**: el bucle de arranque ejecuta hasta `MAX_LAUNCH_TICKS = 600` ticks síncronos en un frame; conviene cubrir con test unitario el caso de límite de ticks si alguna futura config no alcanzara `vy > 0` antes de 600 pasos.
3. **`docs/sdd/changes/prototipo-hero/medicion.md:18`**: registra `teclas.svg` como `1 570` B (~0,7 KB gzip), mientras el archivo final en `dist/hero/teclas.svg` pesa `1 253` B (`529` B gzip).
4. **`tests/e2e/hero.spec.ts`**: la colisión cohete↔letras sobre la plataforma está probada en Vitest (`hero-fisica.test.ts:81-107`) y verificada en captura manual (`medicion.md` §5), pero no tiene un caso dedicado en Playwright.
