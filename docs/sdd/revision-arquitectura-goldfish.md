# Revisión Goldfish: `docs/sdd/arquitectura.md`

**VEREDICTO: NO SE ENTIENDE**

El documento describe con claridad la topología general del sistema, pero no se entiende por sí solo para implementar: delega contratos obligatorios a documentos y skills externos no incluidos, mantiene 10 decisiones `[PENDIENTE]` abiertas y deja ambigüedades técnicas que cambian el código resultante.

## Hallazgos

1. **[Crítica] Contratos esenciales delegados a documentos externos sin especificar (L3, L136, L141, L145, L221, L225, L246)**
   Sin `brief.md`, `stack.md`, `vision.md` ni las skills no se puede implementar: el orden de secciones de `HomePage.astro` (L136: `brief §4`), el contenido exacto de `public/robots.txt` (L141: `skill seo-geo`), los destinos de `public/_redirects` (L145), las directivas exactas de `public/_headers` más allá de `nosniff`, `Referrer-Policy` y `wasm-unsafe-eval` (L221), ni los comandos `curl` que bloquean el deploy (L225, L246).

2. **[Crítica] Interfaz de `icarus-wasm` y parámetros físicos del Hero incompletos (L184–188, L197, L202–204, L237)**
   Se omiten firmas y tipos de retorno de `WasmSim`, `WasmController`, `WasmReplay`, `vehicleInfoFields()`, `telemetryFields()`, `sim.step(...)` (L184) e `initSync` (L237, no mencionado en Hero). Faltan los valores de `MAX_SUBSTEPS` (L184), `params` y geometría del cono de `exhaustField` (L197), el `umbral` de desplazamiento para «Reordenar» (L202), el `N` de semillas (L237), el mapeo exacto de `flechas/WASD` a `throttle, gimbal, RCS` (`0..254`, neutro `127`, L202), y sigue `[PENDIENTE]` de dónde sale el «error del PID» (L204).

3. **[Alta] Especificación insuficiente del pipeline PCB para implementación determinista (L154–156, L164)**
   Falta definir qué caracteres son «signos» al normalizar `stack` (L154, ej. `.`, `+`, `#`), cuánto valen `paso_chip`, `alto_chip` y el chaflán a 45° (L155–156), y cómo un SVG generado en build alinea sus 5 *stubs* con los botones HTML de `PcbFooter.astro` en distintos anchos (L156). Además queda `[PENDIENTE]` si «Control» e «Infra» son filtros (L164) y cuál es la orientación visual final (L164, L270).

4. **[Alta] Reglas de CSP y generación de `_headers` en build sin resolver (L212, L221, L244)**
   El hash del script de tema se calcula en build sobre `public/_headers` (L212), pero el mecanismo de inyección en un archivo de `public/` y la decisión frente a `security.csp` de Astro 7 están `[PENDIENTE]` (L212). Tampoco se especifica el algoritmo de hash ni qué directiva habilita el beacon de Cloudflare Web Analytics exigido en L244 sin violar CSP.

5. **[Alta] Diez decisiones `[PENDIENTE]` y términos sin definir que alteran la implementación (L48, L140, L143–144, L149–150, L200, L202, L218, L261–271)**
   Quedan abiertos: `SITE_URL` en staging (L150), `build.format: 'file'` con barra final en `/` y `/en/` y su efecto sobre `/proyectos/[slug].md` (L139, L149), si `.hero__pad` es elemento aparte o parte de las letras (L200), `touch-action` en móvil (L202) y `X-Robots-Tag` en `.txt`/`.md` (L218). Además se usa el término «MLP» (L48, L143–144) sin definir y `og/[...route].ts` no elige entre `astro-og-canvas` o `satori` (L144).

6. **[Media] Contradicciones y huecos en los criterios verificables de tests (L59, L221, L232, L235, L244)**
   El documento cita 5 contactos/stubs (`LinkedIn, GitHub, X, Email, CV` en L59, L156) pero el test de L232 verifica `4 redes, email`. El test de L221 busca «la URL vieja de LinkedIn y patrones de IP privada» sin indicar cuál es esa URL ni qué rangos IP cubrir. En L235 un único escenario de Playwright mezcla viewport móvil, `reducedMotion:'reduce'` y aborto de `.wasm` esperando `static`, sin verificar `live-touch` (L173). Y L244 exige «6 tarjetas del mismo tamaño» sin definir tolerancia ni criterio en móvil/desktop.

7. **[Media] Posible error tipográfico que corrompe la regla de escape en JSON-LD (L61)**
   `jsonld.ts` indica literalmente `escapa < → <` (L61), dejando sin definir la secuencia de escape esperada (ej. `\u003c`).

8. **[Media] Huecos en `logroSchema`, textos i18n y reemplazo responsive de la placa (L36, L121–122, L147, L161, L163)**
   `logroSchema` define `titulo_en`, `detalle_en` y `lugar_en`, pero solo `alt` sin `alt_en` (L122), y `orden` no exige `.positive()` ni unicidad como `proyectoSchema` (L121 vs L84). No se documenta el contenido mínimo de `i18n/ui.ts` ni el texto del aviso de `esFallback` (L36, L147). Tampoco se aclara si en `<768 px` (L163) la lista de capas por proyecto reemplaza al SVG vía CSS manteniendo el `<ul>` «tecnología → proyectos» de L161 o sustituye el contenido HTML.

9. **[Media] Criterios de rendimiento del Hero dependientes de ajuste futuro no especificado (L185, L194, L236)**
   La degradación escalonada deja los umbrales «del prototipo» (L194), el acumulador `accLetras` no define `MAX_SUBSTEPS` a diferencia de `accCohete` (L184–185), y el criterio de 60 fps / ≥ 30 fps CPU 4x (L236) no bloquea CI ni tiene umbral medible en el documento más allá de la notebook del autor.
