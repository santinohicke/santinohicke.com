# Code Review: T4 — ESP32 3D negro en la sección de contacto

- **Rama / worktree:** `sdd/sitio-completo-t4` (`.worktrees/t4`)
- **Diff revisado:** `git diff 1a67db4..HEAD` (15 archivos; `package-lock.json` y binarios excluidos salvo su peso; todos los archivos dentro del alcance permitido de T4)
- **Veredicto:** APRUEBA

## Criterios de aceptación

| Criterio | Estado | Evidencia |
|---|---|---|
| Port de `crearESP32()` de AlertAR con PCB negra mate y modelos de KiCad | Cumple | `src/components/esp32/model.ts:57-138` usa `#111214` (`roughness: 0.82`, `metalness: 0`), oscurece la antena (`0x15171c`), agrega serigrafía (`SANTINOHICKE`, `REV 2026`, `BOOT`, `EN`) e invierte pines con punta de 1 mm arriba; `scripts/build-esp32.mjs:35-149` hornea `modulo`, `usb` y `pines` desde los `.wrl` de KiCad con `@gltf-transform` + meshopt. |
| Crédito CC-BY-SA 4.0 visible en `es` y `en` | Cumple | `src/components/esp32/Esp32.astro:28-37` renderiza `.esp32__credito` en el HTML estático (`es`: «Modelos 3D: biblioteca de KiCad, CC-BY-SA 4.0»; `en`: «3D models: KiCad library, CC-BY-SA 4.0») con links a `kicad.org/libraries/` y `creativecommons.org/licenses/by-sa/4.0/`. Verificado en `dist/index.html`, `dist/en/index.html` y `tests/e2e/esp32.spec.ts:48-53`. |
| `three` `0.187.0` cargado solo al acercarse a contacto (nunca en carga inicial) | Cumple | `package.json:27` fija `"three": "0.187.0"`. `src/components/esp32/element.ts:22-30,47` usa `IntersectionObserver` (`rootMargin: "600px 0px"`) y `await import("./scene")`. En `dist/_astro/Esp32...js` (1.220 B / 642 B gzip) no hay import estático ni `modulepreload` a `scene.*.js` (672.704 B / 167.232 B gzip). `tests/unit/esp32.test.ts:59-63` y `tests/e2e/esp32.spec.ts:71-89` verifican 0 requests a `scene.*` o `esp32.glb` antes de scrollear a `#contacto`. |
| Póster estático sin JS, sin WebGL o ante error | Cumple | `src/components/esp32/Esp32.astro:18-26` incluye `<img class="esp32__poster" src="/models/esp32-poster.webp" width="1200" height="900" alt={alt} ...>` visible por defecto junto a los 5 links en `Contacto.astro`. `mode.ts:21` y `element.ts:44,53-63` mantienen/restauran `data-state="poster"` sin WebGL o ante error/`webglcontextlost`. Verificado sin JS y abortando `**/_astro/scene.*` en `tests/e2e/esp32.spec.ts:37-68`. |
| Rotable con mouse/touch sin bloquear scroll vertical | Cumple | `src/components/esp32/scene.ts:54-62` desactiva zoom y pan, fija `minPolarAngle = maxPolarAngle = 1.0` cuando `coarsePointer` (`lockPolar: true`), y pisa `canvas.style.touchAction = "pan-y"` tras crear `OrbitControls` (que escucha `pointercancel` en `OrbitControls.js:500` y no llama `preventDefault` en wheel si `enableZoom === false`). `canvas` tiene `aria-hidden="true"` y `touchAction === "pan-y"` en `tests/e2e/esp32.spec.ts:90-92`. |
| Autorrotación lenta, desactivada con `prefers-reduced-motion` y tras interactuar | Cumple | `src/lib/esp32/mode.ts:22` pone `autoRotate: s.webgl && !s.reducedMotion`. `src/components/esp32/scene.ts:59-60,91,97-99` usa `autoRotateSpeed = 1`, apaga `autoRotate` en `"start"`, y con reduced motion no encadena `requestAnimationFrame`. Verificado en `tests/unit/esp32.test.ts:27-31` y `tests/e2e/esp32.spec.ts:96-141`. |
| Pausa fuera de pantalla | Cumple | `src/components/esp32/scene.ts:83-107,113,118` combina `IntersectionObserver` (`visible`) y `visibilitychange` (`!document.hidden`) antes de pedir otro `rAF`; `tests/e2e/esp32.spec.ts:132-141` verifica salida y regreso a `#contacto` sin errores. |
| Peso del `.glb` ≤ 300 KB gzip medido en `T4-notas.md` | Cumple | Medido sobre `public/models/esp32.glb`: **100.304 B** crudo y **45.554 B** (`44,5 KiB`) con `zlib.gzipSync` nivel 9 (coincide con `T4-notas.md:10`, 15 % del presupuesto; `esp32-poster.webp` pesa 30.604 B). Verificado por `tests/unit/esp32.test.ts:65-70`. |

## Comandos corridos en `.worktrees/t4`

- `npm run check`: OK (`astro check` 0 errors, 0 warnings, 0 hints en 80 archivos; `tsc --noEmit` exit 0).
- `npm run format:check`: OK (todos los archivos cumplen Prettier).
- `npm test`: OK (9 archivos, 119 tests pasados, incluidos 8 en `tests/unit/esp32.test.ts`).
- `npm run build`: OK (14 páginas generadas en `dist/`).
- `$env:CI="1"; $env:PORT="4414"; npx playwright test --workers=1`: OK (57 passed en 3.8m, incluidos los 9 tests de `tests/e2e/esp32.spec.ts`).

## Hallazgos

### Bloqueantes
Ninguno.

### Mejoras (no bloqueantes)
1. `src/components/home/Contacto.astro:16`: `const conEscena = true;` deja una rama condicional muerta del placeholder anterior; puede simplificarse eliminando la constante.
2. `src/components/esp32/element.ts:38-57`: si `<esp32-model>` se desconectara del DOM mientras `await mountEsp32(...)` está pendiente, `#dispose` aún no existiría; en Astro estático sin `ClientRouter` no ocurre, pero verificar `this.isConnected` tras el `await` evitaría montar un canvas huérfano.
3. `tests/e2e/esp32.spec.ts`: las pruebas unitarias cubren `coarsePointer: true` (`lockPolar: true`) y el e2e verifica `touch-action: pan-y` en desktop, pero no hay un caso e2e con contexto móvil/touch (`hasTouch: true` / `pointer: coarse`) que ejercite la restricción polar en el navegador.
