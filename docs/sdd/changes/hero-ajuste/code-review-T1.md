# Code Review — hero-ajuste (T1)

- **Rama:** `sdd/hero-ajuste` (`git diff main..HEAD`)
- **Task / Intent:** [docs/sdd/changes/hero-ajuste/intent.md](file:///C:/Users/santi/Desktop/Portfolio%20Landing/docs/sdd/changes/hero-ajuste/intent.md)
- **Medición de referencia:** [docs/sdd/changes/prototipo-hero/medicion.md](file:///C:/Users/santi/Desktop/Portfolio%20Landing/docs/sdd/changes/prototipo-hero/medicion.md) (§9)
- **Veredicto:** **APRUEBA**

## Criterios de aceptación

| # | Criterio | Estado | Evidencia |
|---|---|---|---|
| 1 | El cohete mide 40 % del alto de la portada (`ROCKET_HEIGHT_FRACTION`) | **Cumple** | `ROCKET_HEIGHT_FRACTION = 0.4` en `src/lib/hero/scale.ts:2`; `stage.ts:95` usa `pxPerMeter(box.height, lengthM)`; `tests/unit/hero-lib.test.ts:20-23` verifica `pxPerMeter(800, 42) * 42 ≈ 320`. |
| 2 | Primer frame en vivo con el centro del cohete en el borde superior (mitad adentro, mitad recortada), baja con autopilot; «Reordenar» reinicia igual | **Cumple** | `entryAltitude()` en `src/components/hero/stage.ts:186-187` calcula `Math.max(1, groundY / scale - length / 2)` (con `pose.y = groundY - y*scale` y cuerpo `[-nose, tail]` en `render.ts:38,54-57,97`, deja el centro en `y ≈ 0`). `mountHero` llama a `startAutopilotFlight(rt, randomSeed(), undefined, entryAltitude())` (`stage.ts:189`) y dibuja antes del loop con `paintRocket(0, 0)` (`stage.ts:533`). «Reordenar» llama a `startAutopilot()` (`stage.ts:500-503`), que repite `startAutopilotFlight(..., entryAltitude())` (`stage.ts:259-261`). `tests/e2e/hero.spec.ts:243-261` verifica en vivo `paintedTopRow(page) > 0` y `first.lowest < heroHeight * 0.6`. |
| 3 | Tiempo hasta posarse medido y documentado en `medicion.md`; si pasa de 12 s, acelerar sin tocar la física de Icarus y documentarlo | **Cumple** | `medicion.md` §9 (`121-128`) documenta: 11,0–13,1 s en 30 semillas desde ~81 m; solución `AUTOPILOT_RATE = 1.25` en `src/lib/hero/start.ts:24` aplicada en `stage.ts:432-433` (`advance(rocketAcc, delta * rate, rocketStepMs, MAX_STEPS)`), dando 10,5 s peor caso teórico y 9,03–10,63 s medidos en Chromium (1440×900, 1920×1080, 1280×720). Verificado que `src/vendor/icarus` no cambió (`git diff --name-only main..HEAD -- src/vendor/icarus` vacío) y que `Flight.tick(null)` (`rocket.ts:181-196`) ejecuta los mismos pasos fijos `dt` de `WasmSim` con `WasmController("pid", "training")`, sin alterar física ni controlador. |
| 4 | Tests e2e y unitarios actualizados; pasan `check`, `format:check`, `test`, `build`, `CI=1 npm run test:e2e`; CI en verde | **Cumple** | Unitarios actualizados en `tests/unit/hero-lib.test.ts` (40 %, `AUTOPILOT_RATE`) y `tests/unit/hero-icarus.test.ts:100-115` (30 semillas desde 81 m < 12 s a `AUTOPILOT_RATE`). E2E actualizados en `tests/e2e/hero.spec.ts` (`LAND_MS = 20_000`, primer frame recortado y posado ≤ 12 s) y perf en `tests/perf/hero-medicion.spec.ts`. Corridos localmente tras el commit: `check` (0 errores), `format:check` (OK), `test` (7 archivos, 85 tests OK), `build` (2 páginas en `dist/`), `CI=1 npm run test:e2e` (16 passed en 2.0m; puerto 4321 libre después). CI en GitHub (`gh run list --branch sdd/hero-ajuste --limit 1`): run `46810954993` `completed` / `success` (3m12s). |

## Bloqueantes

Ninguno.

## Mejoras (no bloqueantes)

- `tests/e2e/hero.spec.ts:158-169`: el test de «Reordenar» verifica `data-episode="2"` y `data-rocket="descendiendo"`, pero no re-verifica píxeles en la fila superior (`paintedTopRow`) tras el reinicio; hoy queda cubierto por inspección del código compartido `startAutopilotFlight(..., entryAltitude())` (`stage.ts:261`).
- `src/components/hero/stage.ts:183-189`: en el arranque se crea un `Flight` temporal solo para leer `flight.info.length` y luego se desecha para crear el `Flight` adelantado; es inofensivo, pero reutilizar el mismo `Flight` o adelantar ese mismo instancia evitaría instanciar un `WasmSim` extra al montar.
