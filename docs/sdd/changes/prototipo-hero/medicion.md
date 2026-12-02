# Medición: prototipo-hero

Fecha: 2026-12-01. Página: `/lab/hero` (build de `astro build`, servida con `astro preview`). Reproducir: `npm run build && npm run perf:hero` (Playwright, Chromium headless, 1440×900, Windows 10).
Todo lo de esta página es **indicativo**: el headless no representa la GPU de la notebook de Santino. El gate real es que Santino abra `/lab/hero?fps` en su notebook.

## 1. Peso transferido (gzip nivel 9, bajado de `dist/_astro`)
Se baja **después de `load` y en idle** (import dinámico de `stage`): ninguna de estas piezas bloquea el LCP, que es el `<h1>` del HTML.

| Pieza | Bytes | gzip | brotli (Cloudflare) |
|---|---:|---:|---:|
| WASM de Icarus (`icarus_wasm_bg.wasm`) | 147 739 | **55 729** | 46 911 |
| Glue JS de Icarus (`icarus_wasm.js`) | 8 307 | 2 576 | 2 336 |
| **Rapier `-compat` (JS con el WASM en base64)** | 3 405 588 | **1 281 265** | 944 916 |
| JS del hero: loader | 2 771 | 1 356 | 1 175 |
| JS del hero: stage + letras + cohete + telemetría + fps | 18 109 | 7 176 | 6 512 |
| CSS del hero | 7 965 | 3 919 | 3 522 |
| JetBrains Mono latin (woff2, ya comprimido) | 40 404 | 40 437 | 40 408 |

- Icarus (WASM + glue): **58,3 KB gzip**. JS propio del hero: **8,5 KB gzip**. Rapier: **1,22 MiB gzip**, o sea ~95 % de todo lo que baja la portada (~1,39 MB gzip con Icarus, JS propio, CSS y la fuente latin).
- **Riesgo confirmado (vision.md, riesgo alto): Rapier `-compat` pesa demasiado.** Alternativa medida: el mismo binario como `.wasm` suelto (`@dimforge/rapier2d`, `rapier_wasm2d_bg.wasm`, 2 404 467 bytes) da **911 281 bytes gzip** (−29 %), que sigue siendo mucho. Matter.js (la otra alternativa de stack.md) **no se midió**. Decisión que le toca a Santino en el gate.
- Lighthouse móvil ≥ 95 con esto cargado **no se midió** (requiere `pages.dev` en vivo).

## 2. fps (Chromium headless, CPU throttling por CDP)
Contador propio de `requestAnimationFrame` (independiente del overlay), 1440×900, cohete + 17 letras + panel. Dos ventanas: descenso con las letras quietas (0–8 s) y aterrizaje con el escape sobre las letras (8–20 s).

| CPU | Ventana | frames | fps | media ms | p95 ms | máx ms |
|---|---|---:|---:|---:|---:|---:|
| 1x | descenso | 482 | 60,2 | 16,6 | 16,7 | 16,8 |
| 1x | aterrizaje + escape | 721 | 60,0 | 16,7 | 16,7 | 16,8 |
| 4x | descenso | 479 | 59,8 | 16,7 | 16,8 | 33,4 |
| 4x | aterrizaje + escape | 717 | 59,7 | 16,7 | 16,8 | 33,4 |

Meta de vision.md: 60 fps sostenidos en la notebook de Santino y ≥ 30 con CPU 4x. En este entorno se sostienen ~60 fps incluso con 4x (el spec falla si bajan de 30 con 4x). Un frame de 33 ms aislado en 4x es el único tropiezo.
Límite de la medición: headless rasteriza por software y el throttling solo frena el hilo principal; no sustituye medir en la notebook.

**Para medir en la notebook:** abrir `/lab/hero?fps` (overlay abajo a la derecha: fps, ms medio y p95 sobre ~2 s). Para el 4x, DevTools → Performance → CPU: 4x slowdown.

Carga hasta modo vivo (desde el inicio de la navegación, Chromium headless): 523 ms con CPU 1x (2 tareas largas: 67 y 85 ms) y 1 324 ms con 4x (tareas largas de hasta 496 ms: la mayor parte es instanciar los 2,4 MB de WASM de Rapier). Es en idle y después de `load`, pero hay un bloqueo del hilo principal en 4x.

## 3. «Error del PID»: no se muestra
Criterio 6: solo si sale de la API real. **No sale.** `WasmController` expone únicamente `act(sim)` y `reset()`, y `telemetryFields()` no trae consigna ni error (trae `obs_*`, las lecturas ruidosas y con delay del sensor, y `thrust_cmd`/`gimbal_cmd`, las órdenes). Calcular un «error» exigiría suponer la consigna interna del PID, que no está en la API: sería un dato inventado. El panel muestra altura (`clearance`), velocidad vertical (`vy`), empuje (`thrust`) y ángulo (`theta`), más la gráfica de `vy` (negro) y fracción de empuje (acento).

## 4. Decisiones del prototipo (a confirmar en el gate)
- **Config `training`**, no `easy`: medido con el autopilot, `easy` empieza a 813 m y tarda 30–34 s con desvíos de hasta ±100 m en x; `training` empieza a 178 m y tarda 15–17 s con x dentro de ±29 m. El PID aterrizó 20/20 semillas de `training` (test `hero-icarus.test.ts`).
- Reinicio con semilla aleatoria 4 s después de terminar el episodio (aterrizado o no).
- **Composición:** nombre en dos líneas abajo a la izquierda; plataforma (`.hero__pad`, apoyada en el piso) pegada a la derecha del nombre, como parte del layout. El origen x=0 de Icarus es el centro de la plataforma y y=0 su superficie. Resuelve el [PENDIENTE] de arquitectura.md sobre la plataforma como elemento aparte.
- **Escape:** cono bajo la tobera de semiángulo 1,2 rad y alcance de 2 largos de cohete; impulso radial, proporcional al empuje y decreciente con la distancia (cuadrática) y con el ángulo respecto del eje (lineal), Δv máximo 1 m/s por paso. Con la plataforma a 64 % del ancho, durante el descenso y el aterrizaje alcanza las últimas letras del nombre (en la corrida de verificación se movieron 4 letras: «O», «I», «E», «R»). Los valores son de primera pasada; afinarlos es parte del gate.
- Letras en su lugar son cuerpos cinemáticos (no caen); pasan a dinámicas al agarrarlas y soltarlas o cuando el escape las toca. Reordenar las vuelve a cinemáticas con un resorte (k=140, c=20).
- Física de letras: 100 px = 1 m, gravedad 7 m/s², restitución 0,35, fricción 0,7; tiro con el promedio de velocidad del puntero de los últimos ~100 ms (tope 30 m/s).
- **[PENDIENTE] touch (arquitectura.md):** `touch-action: none` en cada letra; no se probó en un celu real. En modo `live-touch` el prototipo corre el autopilot en vivo (el replay grabado es del cambio de fallbacks, fuera de alcance).
- Al cambiar el tamaño de la ventana se rearman letras, escala y canvas (las letras vuelven a su lugar); el vuelo sigue.

## 5. Criterios del intent y su evidencia
| # | Criterio | Evidencia |
|---|---|---|
| 1 | `sync-icarus.mjs` desde `main` con worktree temporal | Corrido: compiló `3f44fa7` (VERSION), Icarus siguió en `stage-4-agent`, sin worktrees ni cambios en su árbol; artefactos en `src/vendor/icarus/` |
| 2 | `/lab/hero`, `<h1>` real, letras Rapier arrastrables, sin salto | e2e: h1 sin JS, 17 letras con JS, diferencia ≤ 1 px entre cada span y su glifo, arrastre/tiro |
| 3 | Botón «Reordenar» | e2e: aparece al desordenar y las letras vuelven a < 2 px |
| 4 | Cohete con `WasmSim` + `pid`, paso fijo, canvas, ~30 % del alto, reinicio | Capturas y telemetría: aterriza a ~16 s y reinicia ~4 s después; escala `0,3 × alto / length` (test de `pxPerMeter`) |
| 5 | Escape empuja letras, una vía | Corrida con 4 letras desplazadas; test de arquitectura (letters no importa cohete ni escape y viceversa) |
| 6 | Panel JetBrains Mono + gráfica; error del PID solo si sale de la API | Capturas; §3 |
| 7 | «Tomar el control» / «Soltar» con teclado | e2e (foco con Tab/Enter) y corrida manual: ↑ sube el empuje a 465–500 kN, ← cambia el ángulo, «Soltar» devuelve el autopilot |
| 8 | Pausa fuera de pantalla; reduced-motion estático | e2e: `data-running` pasa a false/true con el scroll; reduced-motion pinta el cohete posado y no crea letras |
| 9 | Medición | Esta página; `?fps` (e2e verifica el overlay) |
| 10 | Tests | Vitest 38 tests (escala, acumulador, cono, desordenadas, teclado, modos, índices, PID 20 semillas, arquitectura); Playwright 10 tests |
