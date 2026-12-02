# T4: notas del implementer

Santino delegó todo; cada decisión se revierte sola. De la más importante a la menos.

## Peso medido (presupuesto: modelos ≤ 300 KB gzip)

| Archivo                               | Crudo     | gzip      | brotli    |
| ------------------------------------- | --------- | --------- | --------- |
| `.wrl` de origen (módulo, USB, pines) | ~850 KB   | n/m       | n/m       |
| `public/models/esp32.glb`             | 100.304 B | 45.554 B  | 42.347 B  |
| `public/models/esp32-poster.webp`     | 30.604 B  | 29.323 B  | 29.245 B  |
| chunk `scene.*.js` (three + escena)   | 672.704 B | 167.232 B | (no medí) |

Los modelos dan **45,5 KB gzip** (15 % del presupuesto), medidos con `zlib.gzipSync` nivel 9 sobre el `.glb` commiteado; un test unit (`tests/unit/esp32.test.ts`) lo exige ≤ 300 KB. El `.glb` ya viene comprimido con meshopt: si Cloudflare lo sirve sin compresión (`model/gltf-binary` no siempre está en su lista), igual son 98 KB crudos.

## Decisiones

1. **Los `.wrl` se convirtieron una vez a `.glb`** (la opción recomendada), no se cargan con `VRMLLoader`. Es `node scripts/build-esp32.mjs [carpeta-wrl]`. Usa `VRMLLoader` de three en Node para leer los 3 `.wrl`, reproduce `kicad()` del original (Z arriba y 2,54 mm → Y arriba y milímetros, centrado, apoyado en y = 0), hornea la orientación (`tam()` + `rotation.y`) y la clase de material (dorado/metal/plástico) y optimiza con **`@gltf-transform` 4.5.1** (API, no el CLI: `prune`, `dedup`, `weld`, `join({ keepMeshes: true })`, `quantize` 14/10 bits, `reorder` y `meshopt`). Los ~1.700 primitivos sueltos del VRML pasaron a 9 (el `join` es lo que bajó el `.glb` de 1.020 KB a 98 KB). Solo se usan 3 piezas: `modulo`, `usb` (micro-B) y `pines` (1×19, se usa dos veces). El cristal y el 1×4 del original son del sensor ultrasónico, no del ESP32.
2. **Los `.wrl` no se commitearon** (solo el `.glb`): el script los lee del repo de AlertAR. Busca `Github/alertar/presentacion/visual/modelos` junto al repo o dos niveles arriba (worktree); se puede pasar otra carpeta como argumento. Dependencias nuevas: `three` 0.187.0 (prod, exacta); `@types/three`, `@gltf-transform/{core,extensions,functions}` 4.5.1 y `meshoptimizer` 1.3.0 (dev, para el script).
3. **Póster generado de la escena real**: `node scripts/build-esp32.mjs --poster` (necesita `dist/` y el Chromium de Playwright) levanta `astro preview`, abre la home con reduced motion (la placa queda en el azimut inicial de `scene.ts`), deja solo el canvas sobre fondo transparente y guarda `public/models/esp32-poster.webp` de 1200 × 900 (WebP con alfa). Si cambia el modelo, la luz o el encuadre hay que volver a correr `npm run build` y este paso. En headless el navegador solo pinta cuando se pide una captura; por eso el script saca tres capturas descartables antes de la buena. En un navegador real no pasa.
3. **Carga**: `element.ts` define `<esp32-model>` y es lo único que corre en la carga (1,2 KB). Un `IntersectionObserver` con `rootMargin: 600px` hace `import("./scene")`, que arrastra `three`, `OrbitControls`, `RoundedBoxGeometry`, `RoomEnvironment`, `GLTFLoader` y el decodificador meshopt, y recién ahí pide el `.glb`. Un test e2e verifica que en la carga no hay pedidos a `scene.*` ni a `esp32.glb`, y otro unit que `element.ts` no importa `three` de forma estática.
4. **Tamaño real de `three`**: el chunk `scene.*.js` son **167 KB gzip** (más que los ~150 KB que estimaba arquitectura.md, por las utilidades de `examples/`). Solo se baja al acercarse a contacto. Con software GL (Chromium headless sin GPU) pasar a `live` tardó ~9 s con el hero corriendo; con GPU es una fracción.
5. **Modo (`src/lib/esp32/mode.ts`)**: sin WebGL → póster; reduced motion → render y rotación manual, sin autorrotación ni loop de `requestAnimationFrame` (se redibuja solo al rotar o al cambiar de tamaño); puntero táctil → ángulo vertical fijo (`min = max polar`), rotación solo horizontal, y `touch-action: pan-y` en el canvas (OrbitControls lo pone en `none`, se pisa después de construirlo). La autorrotación se apaga para siempre en la primera interacción. Pausa fuera de pantalla (`IntersectionObserver` propio + `visibilitychange`) y fallback a póster si se pierde el contexto WebGL.
6. **Placa negra**: PCB `#111214` (`--board-bg`), rugosa (0,82). Cambios sobre `crearESP32()`: (a) la antena azul del módulo de KiCad se oscurece a `#15171c`; (b) serigrafía con canvas 2D («SANTINOHICKE», «REV 2026», «EN», «BOOT») sobre los espacios libres de la placa; (c) las tiras de pines van con el plástico bajo la placa y la punta corta asomando 1 mm arriba (en el original quedaban enterradas); (d) sin sombras ni suelo, con luz de contraluz del tono del acento. El resto (botones, CP2102, regulador, disipador, SMD, LED) es el original con grises más oscuros. Quedó **micro-B**: no hay modelo USB-C en lo que tiene AlertAR (el USB-C era «opcional» en arquitectura.md).
7. **Fondo de la escena**: degradé radial sobre `--board-bg` (`color-mix` con `--board-pin` al 20 %), en `Contacto.astro`, para que la PCB negra se despegue. No cambia con el tema. `conEscena` pasó a `true` y el crédito CC-BY-SA vive dentro de la tarjeta (`.esp32__credito`, es/en): «Modelos 3D: biblioteca de KiCad, CC-BY-SA 4.0», con link a `kicad.org/libraries/` y a la licencia. Arquitectura permitía footer o `/uses`; acá queda siempre junto al modelo.
8. **Sin `ClientRouter`** (ver T1-notas #1): el custom element se inicializa en cada carga de página, sin `astro:page-load`.

## Para T2 / T5

- **CSP**: `meshopt_decoder.module.js` instancia WebAssembly desde base64 → si T2 define CSP, `script-src` necesita `'wasm-unsafe-eval'` (el hero con el WASM de Icarus ya lo exige). No hay `eval` ni `new Function`.
- **Cabeceras de caché**: `/models/*` y `/_astro/*` son inmutables si se renombran al cambiar; el `.glb` y el póster NO llevan hash en el nombre. Si T5 pone `Cache-Control` largo en `/models/*`, hay que versionar el nombre al regenerarlos.
- El póster y el `.glb` no se generan en CI: se commitean.

## Verificación

`npm run check` (0 errores), `npm run format:check`, `npm test` (119 unit), `npm run build` y `CI=1 PORT=4404 npm run test:e2e` corridos en el worktree; resultado en el mensaje final. Tests nuevos: `tests/unit/esp32.test.ts` (modo, encuadre, peso ≤ 300 KB gzip, carga diferida) y `tests/e2e/esp32.spec.ts` (sin JS: póster, links y crédito; con JS: sin pedidos antes y canvas solo tras llegar a contacto; escena bloqueada con `route.abort`: póster y links; canvas `aria-hidden` con `touch-action: pan-y`; reduced motion quieta y rotable con el mouse; autorrotación y pausa fuera de pantalla), en es y en.
