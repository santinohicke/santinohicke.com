# Intent: prototipo-hero

Carril: 1. Fecha: 2026-12-01. Fuentes: brief.md §5 (normativo), vision.md (criterios de fps), arquitectura.md («Hero»), skills rapier2d, icarus-wasm, astro, ui-ux.

## Problema
La portada (nombre con letras físicas + cohete de Icarus aterrizando con su física real) es la parte más riesgosa del proyecto. Antes de construir el resto hay que demostrar, en un prototipo aislado, que se siente bien, corre fluido y no pesa demasiado. Si no convence, se replantea con Santino.

## Para quién
Santino, que lo aprueba (gate). Después, los visitantes del sitio en desktop.

## Criterio de éxito
1. `scripts/sync-icarus.mjs` compila el WASM desde la rama **`main`** de `../Icarus` usando un `git worktree` temporal (no cambia la rama ni ensucia el árbol de trabajo de Icarus), copia `icarus_wasm.js`, `icarus_wasm_bg.wasm` y los `.d.ts` a `src/vendor/icarus/` y escribe `VERSION` con el commit de origen. Los artefactos quedan commiteados.
2. Página `/lab/hero` (con `noindex`): «SANTINO HICKETHIER» como `<h1>` real y, cuando carga el JS, letras `<span aria-hidden>` con física Rapier (`@dimforge/rapier2d-compat`): se arrastran con mouse/touch, se tiran con la velocidad del puntero, gravedad suave y piso invisible. El paso de `<h1>` a letras físicas es sin salto visual.
3. Botón «Reordenar» que aparece cuando las letras están desordenadas y las devuelve a su lugar con un resorte.
4. El cohete corre con `WasmSim` + `WasmController("pid")` de Icarus a paso fijo (sin tocar su física), dibujado en un `<canvas>` superpuesto, con escala fija para que mida ~30% del alto de la portada; aterriza sobre una plataforma integrada a la composición y, ~4 s después, reinicia con otra semilla.
5. El escape del motor empuja las letras (cono bajo la tobera, impulso según empuje y distancia), acoplamiento de una sola vía.
6. Panel de telemetría en JetBrains Mono con altura, velocidad vertical, empuje y ángulo, más una mini gráfica que se desplaza. El «error del PID» se muestra solo si sale de la API real; si no, se documenta por qué no.
7. Botón «Tomar el control» (desktop): flechas/WASD manejan el cohete; «Soltar» devuelve el control al autopilot. Ambos botones accesibles con Tab.
8. La simulación se pausa fuera de pantalla (IntersectionObserver). Con `prefers-reduced-motion`: composición estática (letras en su lugar, cohete posado), sin loop.
9. Medición escrita en `docs/sdd/changes/prototipo-hero/medicion.md`: peso transferido (gzip) del WASM de Icarus, de Rapier y del JS del hero; fps medidos con Playwright en Chromium con CPU throttling 4x (indicativo) y un overlay de fps activable con `?fps` para que Santino mida en su notebook (meta de vision.md: 60 fps sostenidos en su notebook, ≥ 30 con CPU 4x).
10. Tests: Vitest para las funciones puras (escala metros→px, acumulador de paso fijo, cono del escape, detección de «desordenadas»); Playwright: `/lab/hero` carga sin errores de consola, el `<h1>` existe y es visible sin JS, y con JS aparecen las letras y el canvas. CI en verde.

## Fuera de alcance
Integración en la home, fallbacks finales (sin JS con póster, celu con replay), diseño y tokens finales (cambio `direccion-visual`), i18n, SEO.

## Supuestos y preguntas abiertas
- La API del WASM de Icarus en `main` es la de `docs/sdd/skills/icarus-wasm/SKILL.md` (commit 3f44fa7).
- Toolchain local: cargo 1.100, wasm-bindgen 0.2.130, target `wasm32-unknown-unknown` (verificar que esté instalado).
- Gate: Santino prueba `/lab/hero` y lo aprueba o pide replantear.

## Iteración 2: feedback de Santino en el gate (2026-12-01)
Reemplaza lo que contradiga a los criterios 4, 6 y 7. [usuario]
11. **Sin loop:** el cohete baja y aterriza solo una vez con el autopilot y se queda posado. No se reinicia solo.
12. **«Tomar el control» aparece recién cuando aterrizó.** Al lado, abajo a la derecha y chiquito, un gráfico de las teclas (W A D y ↑ ← →) como imagen (SVG o PNG en `public/` o `src/assets/`).
13. **Control manual fácil:** W o ↑ = subir (permite despegar); al soltar W/↑ el cohete baja solo de forma controlada; A/D o ←/→ = moverse a izquierda/derecha. Tiene que ser fácil de manejar: un modo asistido que traduce la intención (subir/bajar/izquierda/derecha) a comandos de Icarus (throttle, gimbal, RCS cuantizados) con estabilización de actitud, sin modificar la física de Icarus. Si la física impone límites (encendidos limitados, throttle mínimo del 40 %, `ignitions_left`), elegir la config o la lógica de asistencia que permita despegar varias veces; si no se puede, documentarlo en `medicion.md` y avisar.
14. **«Reordenar»** devuelve las letras a su lugar **y** reinicia el cohete, que vuelve a bajar y aterrizar solo.
15. **Letras que colisionan con el cohete:** el cuerpo del cohete es un colisionador cinemático en Rapier que sigue la posición y el ángulo de Icarus en cada paso: empuja las letras, y las letras no afectan al cohete (una vía; la física de Icarus no se toca). El autopilot tiene que poder aterrizar igual aunque haya letras sobre la plataforma o en el camino: el escape y el cuerpo las despejan; si hace falta, el aterrizaje automático espera o corrige en x hasta que la plataforma esté libre, sin tocar el controlador de Icarus (por ejemplo, lógica de aproximación en el lado del portfolio que decide cuándo ceder el control al `pid`). Documentar la solución.
16. **Menos aire arriba:** reducir el espacio vacío superior de la portada.
17. **Sin gráfica en la telemetría:** se saca la mini gráfica que se desplaza; quedan los valores (altura, velocidad vertical, empuje, ángulo).
Los criterios 1, 2, 3, 5, 8, 9 y 10 siguen vigentes (actualizar tests y `medicion.md`: peso y fps de nuevo).
18. **Motor de física de las letras: `planck` 1.5.1 en vez de Rapier** (stack.md). Se quita `@dimforge/rapier2d-compat`. El cohete es un cuerpo `kinematic` de planck. Presupuesto ≤ 100 KB gzip del motor; medirlo en `medicion.md` junto al peso anterior. Los criterios 2, 3 y 5 se cumplen igual con planck.

## Iteración 3: segunda prueba de Santino (2026-12-02)
[usuario]
19. **Portada más baja y cohete visible de entrada:** menos espacio negro (más bajo que `clamp(30rem, 68svh, 48rem)`); el cohete arranca más abajo, se ve apenas entrás a la página y aterriza más rápido (objetivo: posado en ≤ 8 s). Si hace falta, arrancar el episodio de Icarus ya avanzado o con una config/semilla que empiece más bajo, sin tocar su física; documentar en `medicion.md`.
20. **Bug de selección:** al sacar las letras de lugar y arrastrar o hacer click donde estaban, aparece seleccionado (azul) el `<h1>` real escondido. Con la física activa, el `<h1>` queda accesible para lectores de pantalla y SEO pero no visible ni seleccionable (`user-select: none`, texto transparente o visualmente oculto) y el arrastre nunca selecciona texto.
21. **Aterrizar fuera de la plataforma:** si el cohete toca fuera de la plataforma, se apoya en el piso (el mismo piso invisible de las letras), no queda flotando a la altura de la plataforma.
22. **Un solo juego de teclas en la imagen:** el gráfico muestra solo las flechas (← ↑ → ↓). WASD sigue funcionando pero no se dibuja.
23. **Flechas sin scroll:** mientras «Tomar el control» está activo, las flechas, la barra espaciadora y WASD no hacen scroll de la página (`preventDefault`). ↓ / S = bajar más rápido (de forma controlada). Al «Soltar», el teclado vuelve a hacer scroll normal.
