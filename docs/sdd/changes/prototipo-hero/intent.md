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
