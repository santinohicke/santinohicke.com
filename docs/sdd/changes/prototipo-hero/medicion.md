# Medición: prototipo-hero

Fecha: 2026-12-02 (iteración 3: portada baja, cohete a la vista de entrada, selección, piso, flechas; sobre la iteración 2: planck, sin loop, control asistido). Página: `/lab/hero` (build de `astro build`, servida con `astro preview`). Reproducir: `npm run build && npm run perf:hero` (Playwright, Chromium headless, 1440×900, Windows 10).
Todo lo de esta página es **indicativo**: el headless no representa la GPU de la notebook de Santino. El gate real es que Santino abra `/lab/hero?fps` en su notebook.

## 1. Peso transferido (gzip nivel 9, bajado de `dist/_astro`)
Se baja **después de `load` y en idle** (import dinámico de `stage`; planck y el WASM de Icarus se piden en paralelo): ninguna de estas piezas bloquea el LCP, que es el `<h1>` del HTML.

| Pieza | Bytes | gzip | brotli (Cloudflare) |
|---|---:|---:|---:|
| WASM de Icarus (`icarus_wasm_bg.wasm`) | 147 739 | **55 729** | 46 911 |
| Glue JS de Icarus (`icarus_wasm.js`) | 8 307 | 2 576 | 2 336 |
| **planck 1.5.1 (JS, chunk propio)** | 210 494 | **46 374** | 38 604 |
| JS del hero: loader | 2 771 | 1 355 | 1 177 |
| JS del hero: stage + letras + cuerpo del cohete + asistencia + telemetría + fps | 23 946 | 9 491 | 8 675 |
| CSS del hero | 8 294 | 4 020 | 3 605 |
| JetBrains Mono latin (woff2, ya comprimido) | 40 404 | 40 437 | 40 408 |
| gráfico de teclas (`public/hero/teclas.svg`, solo flechas, solo al aterrizar; medido en `dist/hero/`) | 996 | 487 | — |

- **Motor de física: planck = 46,4 KB gzip (45,3 KiB), presupuesto ≤ 100 KB: cumple con holgura.** Antes: Rapier `-compat` (JS con el WASM en base64) = 3 405 588 bytes → **1 281 265 gzip (1,22 MiB)**, o sea **−96 %** (27,6× menos). El `.wasm` suelto de Rapier habría dado 911 281 gzip; Matter.js no se midió porque planck ya cumple.
- **Total de la portada** (Icarus + planck + JS propio + CSS + fuente latin): **159 982 B gzip = 156,2 KiB** (iteración 2: 159 308 B), contra ~1,39 MB con Rapier (−89 %). JS propio del hero: 10,6 KiB gzip (+0,6 KiB en la iteración 3 por la caída al piso, el arranque adelantado, «bajar» y el bloqueo de teclas).
- Lighthouse móvil ≥ 95 con esto cargado **no se midió** (requiere `pages.dev` en vivo); con ~156 KiB en idle es de esperar que no sea el cuello de botella.

## 2. fps (Chromium headless, CPU throttling por CDP)
Contador propio de `requestAnimationFrame` (independiente del overlay), 1440×900, cohete con cuerpo cinemático + 17 letras + panel. **Las ventanas cambiaron en la iteración 3** porque el cohete ya se posa en ~6,5 s: (a) descenso y aterrizaje, 0–6 s, con el escape sobre las letras; (b) vuelo manual de 10 s con W apretada (el caso más pesado: el escape barre las letras todo el tiempo). Reproducir: `npm run build && npm run perf:hero`.

| CPU | Ventana | frames | fps | media ms | p95 ms | máx ms |
|---|---|---:|---:|---:|---:|---:|
| 1x | descenso y aterrizaje (0–6 s) | 357 | 59,5 | 16,8 | 16,8 | 50,1 |
| 1x | vuelo manual con W (10 s) | 597 | 59,6 | 16,8 | 16,8 | 100 |
| 4x | descenso y aterrizaje (0–6 s) | 357 | 59,5 | 16,8 | 16,8 | 49,9 |
| 4x | vuelo manual con W (10 s) | 601 | 60,1 | 16,6 | 16,7 | 33,3 |

Meta de vision.md (60 fps sostenidos en la notebook de Santino y ≥ 30 con CPU 4x) cumplida en este entorno; el spec falla si bajan de 30 con 4x. **Tropiezo conocido:** un frame largo (hasta 100 ms en una corrida de 1x, 33 ms en 4x) en el instante del despegue manual: `launch()` salta hasta 600 ticks de Icarus (el hundimiento inicial del episodio nuevo, ver §6) dentro de un solo frame. Es la misma elisión de la iteración 2, que antes no entraba en la ventana medida. Si molesta en el gate, la salida es repartir esos ticks en varios frames. Límite de la medición: headless rasteriza por software y el throttling solo frena el hilo principal; no sustituye medir en la notebook.

**Para medir en la notebook:** abrir `/lab/hero?fps` (overlay arriba a la derecha, bajo «Reordenar»: fps, ms medio y p95 sobre ~2 s). Para el 4x, DevTools → Performance → CPU: 4x slowdown.

**Carga hasta modo vivo** (desde el inicio de la navegación, Chromium headless, 3 corridas por caso): **268–377 ms** con CPU 1x (una tarea larga de 51–60 ms) y **411–823 ms** con 4x (tareas largas de 85–231 ms). En la iteración 2 eran 221 ms y 711 ms: el arranque adelantado suma un ensayo en seco de ~16 s de simulación del PID (~950 ticks) y el adelanto real de ~600 ticks, todo antes del primer frame. Con Rapier eran 523 ms y 1 324 ms (hasta 496 ms de tarea larga). Sigue sin tocar el LCP: ocurre después de `load`, en idle.

## 3. «Error del PID»: no se muestra
Criterio 6: solo si sale de la API real. **No sale.** `WasmController` expone únicamente `act(sim)` y `reset()`, y `telemetryFields()` no trae consigna ni error (trae `obs_*`, las lecturas ruidosas y con delay del sensor, y `thrust_cmd`/`gimbal_cmd`, las órdenes). Calcular un «error» exigiría suponer la consigna interna del PID, que no está en la API: sería un dato inventado. El panel muestra altura (`clearance`), velocidad vertical (`vy`), empuje (`thrust`) y ángulo (`theta`); **sin gráfica** (criterio 17).

## 4. Decisiones del prototipo (a confirmar en el gate)
- **Config `training`**, no `easy`: medido con el autopilot, `easy` empieza a 813 m y tarda 30–34 s con desvíos de hasta ±100 m en x; `training` empieza a 178 m y tarda 15–17 s con x dentro de ±29 m. El PID aterrizó 20/20 semillas de `training` (test `hero-icarus.test.ts`); 3 semillas medidas ahora: 15,9 / 17,4 / 16,0 s, 1,8–1,95 t de combustible, 3 encendidos sobrantes.
- **Sin loop (criterio 11):** el autopilot baja y aterriza una sola vez y el cohete queda posado (`data-rocket="posado"`). Solo se reinicia con «Reordenar». Test e2e: tras aterrizar espera 9 s (más del doble de los 4 s de antes) y el episodio sigue siendo el mismo. Con el arranque adelantado de la iteración 3 (§8) el aterrizaje dura ~6,5 s en vez de ~16 s.
- **Composición:** nombre en dos líneas abajo a la izquierda; plataforma (`.hero__pad`, apoyada en el piso) pegada a la derecha del nombre, como parte del layout. El origen x=0 de Icarus es el centro de la plataforma y y=0 su superficie. **Menos aire arriba (16):** la portada pasó de `100svh` a `clamp(30rem, 68svh, 48rem)` (a 900 px de alto: 612 px en vez de 900); el cohete sigue midiendo 30 % del alto de la portada, así que se achica con ella. **Iteración 3 (19): todavía más baja**, `clamp(24rem, 50svh, 34rem)` con un `min-height` que siempre deja lugar al nombre en dos líneas y al panel (§8).
- **Control (12):** «Tomar el control» aparece recién cuando el cohete aterrizó, abajo a la derecha, con el gráfico de teclas (`public/hero/teclas.svg`: solo ← ↑ → ↓, 4,6 rem de ancho; WASD funciona pero no se dibuja, criterio 22) al lado. En celu/touch no se ofrece. «Reordenar» sigue arriba a la derecha y el overlay `?fps` quedó debajo.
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
- **S/↓ (iteración 3, criterio 23):** bajan más rápido de forma controlada. Mismo perfil de frenado que al soltar, pero con velocidad máxima de 14 m/s (antes 7) y frenado de 4 m/s² (antes 2,2): llega al toque a ~1 m/s igual. Arriba gana si se aprietan las dos. Medido con el WASM real (test `hero-asistido.test.ts`): baja en < 80 % de los ticks que soltar, toque < 2,5 m/s, inclinación < 0,35 rad, motor siempre encendido, 0 encendidos gastados.

## 8. Iteración 3: segunda prueba de Santino (criterios 19 a 23)
**19. Portada baja y cohete a la vista, posado en ≤ 8 s.**
- *Alto:* `clamp(24rem, 50svh, 34rem)` (a 900 px de alto: 450 px; a 1080: 540; a 720: 384; antes 612 a 900). `min-height: calc(nombre × 2 + 8rem)` evita que el panel de telemetría pise el nombre en pantallas anchas y bajas.
- *Por qué hizo falta adelantar el episodio:* el PID de `training` tarda 15–17,4 s y **casi la mitad es el tramo final**: baja de 30 m a 6 m en ~4 s y después se arrastra a ~1,5 m/s durante ~4 s (seed 1: 30,5 m a t = 8 s; 6 m a t = 12 s; toca a t = 15,9 s). Medido en 150 semillas: aunque el cohete arranque a 28 m, el PID aún tarda hasta 9,7 s; recién desde ≤ 14 m el peor caso baja de 8 s. Una altura fija no alcanza.
- *Solución (sin tocar la física ni el controlador):* `startAutopilotFlight` (`rocket.ts`) hace un **ensayo en seco** con la misma semilla (Icarus es determinista) para saber cuántos ticks dura el episodio, y adelanta un segundo `WasmSim` con el mismo `WasmController("pid")` hasta que falten **6,5 s** (`LANDING_BUDGET_S`, `src/lib/hero/start.ts`). Así cada semilla arranca lo más alto que permite el presupuesto (≈ 14–20 m, bajando a 6–10 m/s) y es el mismo vuelo que habría hecho desde 160 m, solo que no se muestra el principio. Se aplica al arranque y a «Reordenar».
- *Visible de entrada:* `mountHero` dibuja el cohete antes de resolver (primer frame en vivo ya con el cohete; no espera al loop ni al IntersectionObserver).
- *Evidencia:* Vitest sobre 30 semillas: arranca en el aire entre 5 y 40 m, y lo que falta es ≤ 6,5 s (+2 ticks); el vuelo adelantado termina con la misma `x` y el mismo `time` que el completo (9 decimales). Playwright: pixeles pintados en el canvas apenas el estado pasa a `live-desktop` y `data-rocket="posado"` dentro de 8 s. Medido con un script en 1440×900, 1920×1080 y 1280×720: posado a los **6,78 / 6,73 / 6,82 s** del estado vivo.
- *Costo:* el cohete ya no baja «desde el cielo»: se ve a 14,6 m (≈ 50 px de la plataforma a 900 px de alto) cuando abre la página. Si en el gate se prefiere ver más recorrido, subir `LANDING_BUDGET_S` (cada segundo extra son ~8–10 m más de altura).

**20. Selección del `<h1>`.** Con la física activa el `<h1>` real sigue en el DOM y en el árbol accesible (el e2e lo busca con `getByRole("heading", { level: 1 })`), pero ahora es `color: transparent` + `user-select: none` + `pointer-events: none`: el click y el arrastre lo atraviesan. Además toda la portada viva (`[data-hero-state^="live"]`) tiene `user-select: none` y agarrar una letra limpia cualquier selección. Evidencia e2e: tras desordenar una letra, arrastrar, click, doble click y triple click donde estaba → `getSelection().toString() === ""`.

**21. Aterrizar fuera de la plataforma.** Si el centro del cohete (x) queda fuera del ancho de la plataforma, el suelo que tiene debajo es el piso invisible de las letras (12 px, unos 3,5 m a 900 px de alto). En vuelo asistido (`Flight.groundLevel`, `src/lib/hero/ground.ts`) la altura se mide contra el suelo bajo el cohete, así que el descenso controlado sigue hasta el piso y el toque virtual ocurre ahí; `settle()` baja la `y` lo que corresponda. El despegue desde el piso también parte desde el piso. Si el que toca fuera es el autopilot (el episodio de Icarus termina en la altura de la plataforma), el cohete cae 12 px al piso en 0,18 s. `data-ground` publica `aire` / `plataforma` / `piso`. Evidencia: Vitest con el WASM real (toque a 4 m más abajo: altura de reposo −4 ± 1e-6, toque < 2,5 m/s, `y` 3,5–4,5 m más baja, derecho); e2e: despega con W+A durante 7 s, suelta todo y baja con ↓: `data-ground="piso"`, las patas llegan a ≥ alto − 3 px del canvas y a más de 6 px por debajo de la superficie de la plataforma. Además (pendiente de la revisión): el toque virtual exige `vy ≥ −2 m/s` salvo que ya haya atravesado el suelo por más de 1 m.

**22. Un solo juego de teclas.** `teclas.svg` dibuja solo ← ↑ → ↓ (996 B, 487 B gzip); WASD sigue funcionando.

**23. Flechas sin scroll.** Con «Tomar el control» activo, `keydown` de flechas, WASD y espacio llama a `preventDefault` (`capturesKey`, `controls.ts`), salvo con Ctrl/Cmd/Alt y salvo la barra espaciadora sobre un botón (ahí activa el botón y no hace scroll: así sigue siendo accesible con teclado). Al «Soltar» ya no se bloquea nada. ↓/S bajan más rápido (§6). Evidencia e2e: con el control activo, 7 teclas (↓ ← → S A D espacio) dejan `scrollY = 0` y todas llegan con `defaultPrevented = true`; tras «Soltar», espacio y ↓ hacen scroll y ninguna se previene.

**Pendientes baratos de la iteración 2 aplicados:** cota inferior de velocidad en el toque virtual; `Flight.liftOff` (el bucle de despegue, antes dentro de `launch`) con test del límite de ticks; peso de `teclas.svg` corregido (§1); test e2e dedicado de la colisión cohete↔letras sobre la plataforma (una letra arrastrada bajo el cohete termina corrida a un costado). Quedan para `hero-integracion`: las 2 mejoras restantes de la lista de `pendientes.md` (S/↓ ya tiene acción; redimensionar en vuelo manual vuelve al autopilot, a confirmar con Santino).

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
| 19 | Portada más baja, cohete visible de entrada, posado ≤ 8 s | §8: 450 px a 900 de alto; posado a los 6,7–6,8 s; e2e (primer frame pintado, posado en 8 s) y Vitest de 30 semillas |
| 20 | `<h1>` no seleccionable con física, accesible | e2e: `getByRole("heading")`, `user-select`/`pointer-events: none`, selección vacía tras arrastre/click/doble/triple click |
| 21 | Fuera de la plataforma, apoyado en el piso | e2e (`data-ground="piso"`, patas en el borde inferior) y Vitest con el WASM (reposo a −4 m) |
| 22 | Solo flechas en la imagen | `public/hero/teclas.svg` (← ↑ → ↓) |
| 23 | Flechas sin scroll, ↓/S bajan | e2e (`defaultPrevented`, `scrollY`) y Vitest (`capturesKey`, descenso rápido con el WASM) |

Tests: Vitest 69 (escala, acumulador, cono, desordenadas, teclas→intención incluida ↓/S, `capturesKey`, suelo plataforma/piso, arranque adelantado, modos, índices, PID 20 semillas y vuelo adelantado en 30 semillas, arquitectura, mundo/cuerpo de planck, asistencia con comandos cuantizados y lazo cerrado contra el WASM: descenso rápido, toque en el piso y límite de ticks del despegue); Playwright 16 (los de aterrizaje esperan ahora ~7 s; los de control manual ~25 s). `npm run test:e2e` apunta al puerto 4321 y al medir había un `astro dev` ajeno ocupándolo: se corrió la misma suite con una config equivalente sobre `astro preview` en otro puerto.
