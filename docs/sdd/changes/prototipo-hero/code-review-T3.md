# Code Review — T3 (`prototipo-hero`)

- **Rama:** `sdd/prototipo-hero` (`7c115de..c4b2283`)
- **Veredicto:** **APRUEBA** (0 bloqueantes, 2 mejoras menores)

## Comprobación de criterios (`intent.md`)

### Iteración 3: segunda prueba de Santino (criterios 19 a 23)

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 19 | Portada más baja (`< clamp(30rem, 68svh, 48rem)`), cohete visible de entrada y posado en `≤ 8 s` sin tocar física de Icarus; documentado en `medicion.md` | Cumple | `src/styles/hero.css:11,17-18` (`height: clamp(24rem, 50svh, 34rem)`, `min-height: calc(var(--hero-name-size) * 2 + 8rem)`); `src/lib/hero/start.ts:7,10-16` (`LANDING_BUDGET_S = 6.5`, `skipTicks`); `src/components/hero/rocket.ts:78-86,227-240` (`startAutopilotFlight`, `fastForward` sin tocar `src/vendor/icarus/`); `src/components/hero/stage.ts:181,254,524` (`paintRocket(0, 0)` antes del primer rAF); `docs/sdd/changes/prototipo-hero/medicion.md` §8 (6,78 / 6,73 / 6,82 s medidos); Vitest `hero-icarus.test.ts:81-112` (30 semillas, posado `≤ 8 s`, misma `x` y `time`); e2e `hero.spec.ts:227-238` (`paintedPixels > 300` al inicio y `data-rocket="posado"` en `≤ 8 s`). |
| 20 | `<h1>` real accesible (lectores de pantalla y SEO) pero no visible ni seleccionable con física activa; arrastrar no selecciona texto | Cumple | `src/styles/hero.css:46-57` (`.hero__name--live` con `color: transparent`, `user-select: none`, `pointer-events: none` y `.hero[data-hero-state^="live"]` con `user-select: none`); `src/components/hero/letters.ts:182` (`window.getSelection()?.removeAllRanges()` en `pointerdown`); e2e `hero.spec.ts:240-284` verifica `getByRole("heading", { level: 1 })`, estilos computados y selección vacía tras arrastre, click, doble click y triple click. |
| 21 | Al tocar fuera de la plataforma, el cohete se apoya en el piso invisible (mismo de las letras), sin quedar flotando a la altura de la plataforma | Cumple | `src/lib/hero/ground.ts:6-21` (`overPad`, `groundDropPx`, `groundLevelM`); `src/components/hero/rocket.ts:103,129-131,202-206` (`groundLevel`, `altitude`, `settle()` ajusta `y` y `clearance` al suelo bajo el cohete); `src/components/hero/stage.ts:216,222-224,316-326,349-354,364-387,403-412` (`data-ground`, `syncGround`, `park`, caída `FALL_S = 0.18` en autopilot); Vitest `hero-lib.test.ts:327-348` y `hero-asistido.test.ts:252-270`; e2e `hero.spec.ts:333-367` (`data-ground="piso"`, patas en borde inferior y `0.0 m`). |
| 22 | Gráfico de teclas muestra solo flechas (`← ↑ → ↓`); WASD sigue funcionando sin dibujarse | Cumple | `public/hero/teclas.svg:1-19` (74×50, dibuja únicamente `↑ ← ↓ →`); `src/components/hero/Hero.astro:41-49` (`width="74"`, `alt` actualizado) y `src/styles/hero.css:195` (`width: 4.625rem`); `src/lib/hero/controls.ts:9-15` mantiene `KeyW`/`KeyA`/`KeyS`/`KeyD` en `FLIGHT_KEYS`. |
| 23 | Con «Tomar el control» activo, flechas, espacio y WASD no hacen scroll (`preventDefault`); `↓`/`S` bajan más rápido de forma controlada; al «Soltar» vuelve el scroll normal | Cumple | `src/lib/hero/controls.ts:15-35,81-90` (`CONTROL_KEYS` suma `"Space"` y `ArrowDown`/`KeyS`; `capturesKey` respeta modificadores y `Space` sobre botones/enlaces); `src/components/hero/stage.ts:392-398` (`onKeyDown`); `src/lib/hero/assist.ts:56-57,112-123` (`fastDescentMax: 14`, `fastDecel: 4`, perfil de frenado controlado); Vitest `hero-lib.test.ts:265-320` y `hero-asistido.test.ts:239-250`; e2e `hero.spec.ts:286-331` (`scrollY = 0` y `defaultPrevented = true` en 7 teclas; tras «Soltar», `Space` y `ArrowDown` vuelven a scrollear). |

### Criterios previos vigentes y verificación integral

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 1, 15, 18 | `src/vendor/icarus/` intacto (física no modificada); arquitectura de una vía y presupuesto `planck` `≤ 100 KB` gzip | Cumple | `git diff 7c115de..HEAD -- src/vendor/icarus` vacío; `dist/_astro/planck.CbTij9vy.js` = `210 494` B (`46 374` B gzip según `medicion.md` §1); `hero-arquitectura.test.ts` (6/6) y `hero-fisica.test.ts` (5/5). |
| 2, 3, 5, 8, 9, 11–14, 16–17 | Comportamiento de letras, escape, pausa fuera de pantalla, reduced-motion, `?fps`, sin loop, control asistido, «Reordenar», telemetría sin gráfica | Cumple | Suite unitaria y e2e completas pasan tras los últimos cambios (ver abajo), incluyendo el nuevo e2e de colisión cohete↔letras sobre la plataforma (`hero.spec.ts:369-390`) y el test de límite de ticks en `liftOff` (`hero-asistido.test.ts:272-288`). |
| 10 | Checks, tests Vitest, build, Playwright e2e y CI en verde | Cumple | Corrido en el checkout principal tras `c4b2283`: `npm run check` (`0 errors, 0 warnings, 0 hints` en 41 archivos), `npm run format:check` (OK), `npm test` (6 archivos, `69 passed`), `npm run build` (`dist/`, 2 páginas en 4.16s), `CI=1 npm run test:e2e` (`16 passed (3.5m)`). CI: `gh run list --branch sdd/prototipo-hero --limit 2` → run `46806056708` (`feat(prototipo-hero): iteración 3...`) y `46802750363` en `completed success`. |

## Bloqueantes

Ninguno.

## Mejoras (no bloqueantes)

1. **`src/components/hero/rocket.ts:78-86` (`startAutopilotFlight`)**: ejecuta un episodio completo en seco (`probe.runToEnd()`) más `fastForward(skip)` de forma síncrona antes del primer frame en vivo; según `medicion.md` §2 sube la carga a `411–823 ms` con CPU 4x (sin afectar LCP por correr en idle). Si en algún dispositivo molesta al usar «Reordenar», se podría cachear el total de ticks o precargar el siguiente episodio en idle.
2. **`src/components/hero/stage.ts:378-386` (`stepRocket`)**: durante el vuelo asistido, `TOUCH_PENETRATION = 1` cubre el salto brusco de `groundLevel` al cruzar el borde lateral de la plataforma por debajo de su cota (`altitude` cae de golpe ~3–4 m y dispara `settle()`). Es seguro, pero conviene tenerlo presente si alguna vez se cambia la geometría de la plataforma para no teletransportar el cohete hacia arriba al rozar su pared lateral.
