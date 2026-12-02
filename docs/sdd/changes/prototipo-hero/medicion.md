# Medición: prototipo-hero

Fecha: 2026-12-01 (iteración 2: planck en lugar de Rapier, sin loop, control asistido). Página: `/lab/hero` (build de `astro build`, servida con `astro preview`). Reproducir: `npm run build && npm run perf:hero` (Playwright, Chromium headless, 1440×900, Windows 10).
Todo lo de esta página es **indicativo**: el headless no representa la GPU de la notebook de Santino. El gate real es que Santino abra `/lab/hero?fps` en su notebook.

## 1. Peso transferido (gzip nivel 9, bajado de `dist/_astro`)
Se baja **después de `load` y en idle** (import dinámico de `stage`; planck y el WASM de Icarus se piden en paralelo): ninguna de estas piezas bloquea el LCP, que es el `<h1>` del HTML.

| Pieza | Bytes | gzip | brotli (Cloudflare) |
|---|---:|---:|---:|
| WASM de Icarus (`icarus_wasm_bg.wasm`) | 147 739 | **55 729** | 46 911 |
| Glue JS de Icarus (`icarus_wasm.js`) | 8 307 | 2 576 | 2 336 |
| **planck 1.5.1 (JS, chunk propio)** | 210 494 | **46 374** | 38 604 |
| JS del hero: loader | 2 771 | 1 355 | 1 177 |
| JS del hero: stage + letras + cuerpo del cohete + asistencia + telemetría + fps | 22 405 | 8 880 | 8 134 |
| CSS del hero | 8 074 | 3 957 | 3 586 |
| JetBrains Mono latin (woff2, ya comprimido) | 40 404 | 40 437 | 40 408 |
| gráfico de teclas (`public/hero/teclas.svg`, solo al aterrizar) | 1 570 | ~0,7 KB | — |

- **Motor de física: planck = 46,4 KB gzip (45,3 KiB), presupuesto ≤ 100 KB: cumple con holgura.** Antes: Rapier `-compat` (JS con el WASM en base64) = 3 405 588 bytes → **1 281 265 gzip (1,22 MiB)**, o sea **−96 %** (27,6× menos). El `.wasm` suelto de Rapier habría dado 911 281 gzip; Matter.js no se midió porque planck ya cumple.
- **Total de la portada** (Icarus + planck + JS propio + CSS + fuente latin): **159 308 B gzip = 155,6 KiB**, contra ~1,39 MB antes (−89 %). JS propio del hero: 10,0 KiB gzip (+1,5 KiB por la asistencia y el cuerpo del cohete; −0,6 KiB sin la gráfica).
- Lighthouse móvil ≥ 95 con esto cargado **no se midió** (requiere `pages.dev` en vivo); con ~156 KiB en idle es de esperar que no sea el cuello de botella.

## 2. fps (Chromium headless, CPU throttling por CDP)
Contador propio de `requestAnimationFrame` (independiente del overlay), 1440×900, cohete con cuerpo cinemático + 17 letras + panel. Dos ventanas: descenso con las letras quietas (0–8 s) y aterrizaje con el escape sobre las letras (8–20 s). Medido con planck:

| CPU | Ventana | frames | fps | media ms | p95 ms | máx ms |
|---|---|---:|---:|---:|---:|---:|
| 1x | descenso | 482 | 60,1 | 16,6 | 16,7 | 16,8 |
| 1x | aterrizaje + escape | 721 | 60,0 | 16,7 | 16,8 | 16,8 |
| 4x | descenso | 481 | 60,1 | 16,6 | 16,8 | 33,4 |
| 4x | aterrizaje + escape | 720 | 60,0 | 16,7 | 16,8 | 33,2 |

Igual que con Rapier (60,2 / 60,0 / 59,8 / 59,7): meta de vision.md (60 fps sostenidos en la notebook de Santino y ≥ 30 con CPU 4x) cumplida en este entorno; el spec falla si bajan de 30 con 4x. Un frame de 33 ms aislado en 4x es el único tropiezo. Límite de la medición: headless rasteriza por software y el throttling solo frena el hilo principal; no sustituye medir en la notebook.

**Para medir en la notebook:** abrir `/lab/hero?fps` (overlay arriba a la derecha, bajo «Reordenar»: fps, ms medio y p95 sobre ~2 s). Para el 4x, DevTools → Performance → CPU: 4x slowdown.

**Carga hasta modo vivo** (desde el inicio de la navegación, Chromium headless): **221 ms** con CPU 1x (ninguna tarea larga) y **711 ms** con 4x (tareas largas de 62 y 89 ms). Con Rapier eran 523 ms (2 tareas largas: 67 y 85 ms) y 1 324 ms con 4x (hasta 496 ms, por instanciar 2,4 MB de WASM). El bloqueo grande del hilo principal en 4x desapareció.

## 3. «Error del PID»: no se muestra
Criterio 6: solo si sale de la API real. **No sale.** `WasmController` expone únicamente `act(sim)` y `reset()`, y `telemetryFields()` no trae consigna ni error (trae `obs_*`, las lecturas ruidosas y con delay del sensor, y `thrust_cmd`/`gimbal_cmd`, las órdenes). Calcular un «error» exigiría suponer la consigna interna del PID, que no está en la API: sería un dato inventado. El panel muestra altura (`clearance`), velocidad vertical (`vy`), empuje (`thrust`) y ángulo (`theta`); **sin gráfica** (criterio 17).

## 4. Decisiones del prototipo (a confirmar en el gate)
- **Config `training`**, no `easy`: medido con el autopilot, `easy` empieza a 813 m y tarda 30–34 s con desvíos de hasta ±100 m en x; `training` empieza a 178 m y tarda 15–17 s con x dentro de ±29 m. El PID aterrizó 20/20 semillas de `training` (test `hero-icarus.test.ts`); 3 semillas medidas ahora: 15,9 / 17,4 / 16,0 s, 1,8–1,95 t de combustible, 3 encendidos sobrantes.
- **Sin loop (criterio 11):** el autopilot baja y aterriza una sola vez y el cohete queda posado (`data-rocket="posado"`). Solo se reinicia con «Reordenar». Test e2e: tras aterrizar espera 9 s (más del doble de los 4 s de antes) y el episodio sigue siendo el mismo.
- **Composición:** nombre en dos líneas abajo a la izquierda; plataforma (`.hero__pad`, apoyada en el piso) pegada a la derecha del nombre, como parte del layout. El origen x=0 de Icarus es el centro de la plataforma y y=0 su superficie. **Menos aire arriba (16):** la portada pasó de `100svh` a `clamp(30rem, 68svh, 48rem)` (a 900 px de alto: 612 px en vez de 900); el cohete sigue midiendo 30 % del alto de la portada, así que se achica con ella. Valor de primera pasada, para afinar en el gate.
- **Control (12):** «Tomar el control» aparece recién cuando el cohete aterrizó, abajo a la derecha, con el gráfico de teclas (`public/hero/teclas.svg`: W A D y ↑ ← →, 7,5 rem de ancho) al lado. En celu/touch no se ofrece. «Reordenar» sigue arriba a la derecha y el overlay `?fps` quedó debajo.
- **Escape:** cono bajo la tobera de semiángulo 1,2 rad y alcance de 2 largos de cohete; impulso radial, proporcional al empuje y decreciente con la distancia (cuadrática) y con el ángulo respecto del eje (lineal), Δv máximo 1 m/s por paso. Valores de primera pasada (no cambiaron en la iteración 2).
- **Física de letras (planck, criterio 18):** 100 px = 1 m, gravedad 7 m/s², restitución 0,35, fricción 0,7 (iguales que con Rapier), solver 8 iteraciones de velocidad / 3 de posición, paso fijo de 1/60 s. Letras en su lugar son cuerpos cinemáticos (no caen); pasan a dinámicas al agarrarlas y soltarlas, cuando el escape las toca o cuando el cuerpo del cohete las toca. Reordenar las vuelve a cinemáticas con un resorte (k=140, c=20). Tiro con el promedio de velocidad del puntero de los últimos ~100 ms (tope 30 m/s). **Reordenar también reinicia el cohete** (criterio 14).
- **[PENDIENTE] touch (arquitectura.md):** `touch-action: none` en cada letra; no se probó en un celu real. En modo `live-touch` el prototipo corre el autopilot en vivo (el replay grabado es del cambio de fallbacks, fuera de alcance).
- Al cambiar el tamaño de la ventana se rearman letras, escala y canvas; el vuelo automático sigue y un vuelo manual en curso se reinicia como automático (la escala y el punto de apoyo cambian).
- Mejoras del verifier aplicadas (pendientes.md): listener de `resize` del póster se limpia en `dispose`; `delta` acotado a `MAX_FRAME_MS` en el loop; `line-height` del `<h1>` y de las letras documentado en el CSS (es distinto a propósito: las letras se posicionan con el rectángulo del glifo); el canvas del cohete refresca sus colores al cambiar el tema del sistema. La gráfica de telemetría desapareció, así que el refresco de sus colores ya no aplica.

## 5. Cuerpo del cohete y colisión con las letras (criterio 15)
- El cohete es un cuerpo **`kinematic` de planck** con origen en la tobera: caja del cuerpo (diámetro × largo, a escala de pantalla) y dos patas finas (polígonos de 3 px). En cada paso de 1/60 s toma la pose dibujada de Icarus (posición y `theta`, interpolada entre los pasos de Icarus) y se mueve por **velocidad** (destino − posición)/dt: así empuja a las letras dinámicas. Las letras no lo afectan (un cuerpo cinemático ignora las fuerzas) y la física de Icarus ni se entera: una sola vía.
- Como cinemático↔cinemático no genera contacto, las letras que siguen en su lugar (también cinemáticas) se despiertan con `testOverlap` exacto contra las fixtures del cohete en cada paso; el escape las despierta como antes.
- **El autopilot aterriza igual con letras sobre la plataforma o en el camino, sin tocar el controlador de Icarus ni esperar.** La razón es estructural: Icarus no sabe de las letras, así que el vuelo es idéntico con o sin ellas; lo que se resuelve es qué pasa con las letras. El escape las barre antes (el cono llega a 2 largos de cohete, Δv máx 1 m/s por paso) y el cuerpo las empuja a los costados al bajar. No hizo falta lógica de espera ni de corrección en x (opción prevista en el intent). Evidencia: test `hero-fisica.test.ts` («aterrizando sobre letras en la plataforma las despeja»): 3 letras sobre la plataforma de 280 px, cohete cinemático bajando a 25 px/s hasta posarse con la tobera en la superficie; tras 23 s simulados ninguna letra tiene su centro dentro del cuerpo del cohete y todas las posiciones son finitas. Además, captura de la corrida real con 3 letras arrastradas a la plataforma antes del aterrizaje: el cohete se posó y las letras quedaron a los costados.
- Límite conocido: una letra atrapada entre una pata y la plataforma se resuelve por el solver (se expulsa hacia un costado), pero no se probó con mouse mientras el cohete está posando; si molesta en el gate, la salida prevista es ensanchar un poco el cono del escape cerca del suelo.

## 6. Control manual asistido y límites de despegue (criterio 13)
**Lo que impone la física de Icarus** (leído en `icarus-core/src/sim.rs` y probado contra el WASM de `main`, 3f44fa7):
1. **El episodio termina al primer contacto con el suelo** (`step` devuelve el outcome y después «further calls do nothing»). No existe «despegar» desde la plataforma dentro del mismo episodio. Además todos los episodios (`training`, `easy`, …) arrancan en el aire: `training` a ~178 m, bajando a ~10,8 m/s con el motor encendido y 3 encendidos.
2. **Throttle mínimo del 40 %** mientras el motor está encendido (200 kN contra un peso de ~304 kN: el empuje mínimo no sostiene la nave, pero el máximo, 500 kN, da una relación empuje/peso de 1,6, así que subir y sostenerse sí se puede). Apagar el motor (nivel < −0,9 normalizado) gasta uno de los 3 `ignitions_left`; **la asistencia nunca corta el motor**, por eso los encendidos quedan en 3 (verificado en el test).
3. **Combustible finito:** 5,96 t; un vuelo medido gasta ~120 kg/s de media. Medido: 3,2 t en ~27 s de vuelo (arranque + 10 s de subida + descenso); con W sostenida el cohete aguanta ~51 s y aterriza solo con 625 kg de reserva (la asistencia pasa a aterrizar sola cuando el combustible baja de 700 kg + 30 kg por metro de altura).

**Solución** (ninguna toca la física de Icarus; el código vive en `src/lib/hero/assist.ts` y `stage.ts`):
- **Despegue = episodio nuevo con plataforma virtual.** Al apretar W estando posado, se abre un episodio nuevo de `training` y se dibuja desplazado (en x y en y) para que su punto de partida coincida con donde está posado el cohete; la «plataforma» es la clearance inicial (~164 m) del episodio, a la altura del piso real (el suelo de verdad queda 164 m más abajo, fuera de pantalla). Cada despegue tiene combustible lleno y 3 encendidos: se puede despegar todas las veces que se quiera (test: tres semillas seguidas, `ignitions_left = 3` y > 60 % del combustible).
- **Arranque sin hundirse:** el episodio nuevo nace bajando a 10,8 m/s, así que antes de salir se hunde unos 10–12 m (medido: 10,1–11,6 m, 3,8–4,0 s de simulación, ~630 kg de combustible). Eso se **salta sin dibujarlo** (hasta 600 ticks de Icarus dentro del mismo frame, con la asistencia empujando al máximo) y el cohete sale de la plataforma subiendo a ~9 m/s. Es una elisión visual del arranque, no un cambio de física. Alternativa descartada: dibujar el hundimiento recortado en el piso (3–4 s de «motor encendido sin moverse»).
- **Aterrizaje virtual:** al volver a la altura de la plataforma con velocidad vertical ≤ 0,5 m/s el cohete queda posado, derecho, sin empuje; el episodio se descarta y la telemetría muestra 0. Toque medido con la asistencia: 0,54–0,56 m/s y 0,0° de inclinación en 5 semillas (el límite de Icarus para aterrizar es 3 m/s y 0,175 rad).
- **Asistencia (intención → comandos):** subir/soltar fija la velocidad vertical objetivo (+9 m/s, o un perfil de frenado 2,2 m/s² con adelanto de aceleración y piso de 0,8 m/s para bajar «de forma controlada»); izquierda/derecha fija una velocidad lateral objetivo (±18 m/s) que se traduce en inclinación (hasta 0,32 rad) y esa en torque con un controlador de raíz cuadrada; el torque va primero al gimbal y el resto al RCS. Todo se cuantiza a 0..254 con el throttle nunca por debajo del mínimo encendido. Techo y paredes de la portada limitan la subida y los costados.
- **«Soltar» en el aire:** el cohete vuelve solo a la plataforma (la asistencia suma un regreso a la x del centro de la plataforma, hasta 8 m/s) y recién al posarse reaparece «Tomar el control». Con «Soltar» estando posado solo se guarda el control.
- **Cambio de comportamiento a confirmar:** S/↓ no hacen nada (el pedido solo menciona W A D y ↑ ← →); soltar W ya baja controlado.

## 7. Criterios del intent y su evidencia
| # | Criterio | Evidencia |
|---|---|---|
| 1 | `sync-icarus.mjs` desde `main` con worktree temporal | Iteración 1: compiló `3f44fa7` (VERSION); no se tocó en la 2 |
| 2 | `/lab/hero`, `<h1>` real, letras arrastrables, sin salto | e2e: h1 sin JS, 17 letras con JS (planck), diferencia ≤ 1 px entre cada span y su glifo |
| 3 | Botón «Reordenar» | e2e: aparece al desordenar y las letras vuelven a < 2 px |
| 5 | Escape empuja letras, una vía | Test de arquitectura (letters no importa cohete, cuerpo, escape ni asistencia; el cuerpo solo importa planck y stageworld); captura con letras desplazadas |
| 8 | Pausa fuera de pantalla; reduced-motion estático | e2e: `data-running` pasa a false/true con el scroll; reduced-motion pinta el cohete posado y no crea letras |
| 9 | Medición | Esta página; `?fps` (e2e verifica el overlay) |
| 10 | Tests | Ver abajo |
| 11 | Sin loop | e2e «aterriza una sola vez y queda posado»: tras 9 s posado, mismo episodio, altura 0,0 m |
| 12 | Control tras aterrizar + gráfico de teclas | e2e: `[data-dock]` oculto mientras desciende, visible tras posarse con `.hero__keys` |
| 13 | Control fácil: W sube, soltar baja, A/D laterales | Vitest (comandos cuantizados y lazo cerrado contra el WASM real) y e2e: W despega a > 8 m, soltar aterriza solo, segundo despegue, «Soltar» en el aire; §6 para los límites |
| 14 | Reordenar reinicia el cohete | e2e: `data-episode` pasa de 1 a 2 y `data-rocket` vuelve a «descendiendo» |
| 15 | Letras colisionan con el cohete | Vitest con planck: el cuerpo cinemático empuja una letra > 80 px; no se mueve por las letras; aterrizaje sobre letras en la plataforma las despeja; §5 |
| 16 | Menos aire arriba | §4: 612 px en vez de 900 a 900 px de alto |
| 17 | Sin gráfica | Panel con 4 valores; `data-t-chart` y su canvas eliminados |
| 18 | planck 1.5.1, ≤ 100 KB | §1: 46,4 KB gzip; `@dimforge/rapier2d-compat` fuera de `package.json` |

Tests: Vitest 57 (escala, acumulador, cono, desordenadas, teclas→intención, modos, índices, PID 20 semillas, arquitectura, mundo/cuerpo de planck, asistencia con comandos cuantizados y lazo cerrado contra el WASM); Playwright 11 (de los cuales 2 largos de ~30 s por esperar el aterrizaje real).
