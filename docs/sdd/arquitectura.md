# Arquitectura: santinohicke.com

Cita `docs/sdd/vision.md` (para qué, alcance y criterios), `docs/sdd/stack.md` (versiones y herramientas) y el anexo normativo `docs/sdd/brief.md` (§4 rutas, §5 hero, §8 placa, §11 SEO, §12 esquema, §13 deploy). Skills: `skills/astro`, `skills/icarus-wasm`, `skills/seo-geo`.
Fecha: 2026-12-01. Estado: borrador del designer, pendiente de sello de Santino.
Convención: **[PENDIENTE]** = decisión que falta y no tomé; **[DESVÍO]** = contradice literalmente algo de vision/stack/brief/skills y lo explico.

## Visión general
Sitio 100% estático (Astro 7, `output: 'static'`, sin adapter, sin backend: stack.md «Backend y cómputo»). Toda la lógica corre **en build** (colecciones → HTML, SVG de la placa, `llms.txt`, JSON-LD) o **en el navegador** en tres piezas de JS chicas y diferidas: hero, mejora de la placa y toggle de tema. Sin JS el sitio se ve completo (vision.md: «el HTML sin JS contiene…»).

```
 src/content/*.md ──Zod──► lib/ (funciones puras) ──► pages/*.astro ─┐
 src/data/perfil.ts ─────►  · getProyectos(locale) + fallback en     ├─► dist/ (HTML, SVG,
 vendor/icarus (WASM) ┐     · (sin PCB: ver «ESP32 3D»)            │   llms*.txt, *.md,
                      │     · seo: meta, JSON-LD, llms, robots meta  │   sitemap)
                      │                                              ┘      │ push a main
   navegador ◄────────┴── hero (WASM+Rapier, diferido) · esp32 3D (three, diferido) · tema   ▼
                                                                  Cloudflare Pages
```
Regla de diseño: **las funciones de `src/lib/` son puras y no importan `astro:content` ni `astro:*`**. Reciben arrays ya validados. Solo `src/lib/content.ts` toca `astro:content`. Así Vitest las prueba sin levantar Astro.

## Estructura de carpetas
```
.github/workflows/deploy.yml          # ci + deploy; falla si falta el secret (stack.md «Deploy»)
astro.config.mjs  tsconfig.json  vitest.config.ts  playwright.config.ts  .prettierrc
public/  _headers  _redirects  robots.txt  favicon.svg  og/santino.jpg
         media/<slug>/loop.webm|loop.mp4     # videos de tarjeta (no pasan por astro:assets)
         hero/poster.(svg|avif)  cv/*.pdf
scripts/ sync-icarus.mjs  record-replay.mjs   # Node; el CI no necesita Rust
src/
  content.config.ts                  # solo cablea loaders + schemas
  content/
    schemas.ts                       # Zod puro (testeable), lo importa content.config.ts
    proyectos/*.md  proyectos/en/*.md  proyectos/<slug>/cover.png ...
    logros/*.md   ahora.md
  data/  perfil.ts  tecnologias.ts  capas.ts   # nombre, redes, email, contactos, alias de tecnologías
  i18n/  ui.ts (textos de interfaz es/en)  routes.ts (path por locale)
  layouts/ Base.astro                # <head>, SEO, script de tema, nav, footer, <ClientRouter/>
  components/ Nav ThemeToggle LangSwitch ProjectCard MediaFrame LogroCard Intro Ahora Faq Marquee Footer
              seo/{Seo,JsonLd}.astro
              hero/  Hero.astro  loader.ts  modes.ts  stage.ts  loop.ts  scale.ts
                     letters.ts  exhaust.ts  rocket.ts  render.ts  telemetry.ts
              esp32/ Esp32.astro  esp32-element.ts  model.ts  (+ public/models/esp32.glb)
              Footer.astro (estética de placa, conectores)
  lib/  content.ts  site.ts
        seo/{meta,jsonld,llms,robots}.ts
  pages/ index.astro  en/index.astro  proyectos/[slug].astro  proyectos/[slug].md.ts
         en/projects/[slug].astro  llms.txt.ts  en/llms.txt.ts  llms-full.txt.ts
         404.astro  uses.astro (opcional, MLP)  og/[...route].ts (MLP)
  styles/ tokens.css  global.css
  vendor/icarus/  icarus_wasm.js  icarus_wasm_bg.wasm  *.d.ts  VERSION  replay.txt
tests/  unit/*.test.ts   e2e/*.spec.ts   perf/hero-fps.spec.ts
docs/sdd/...
```
Las dos home (`index.astro`, `en/index.astro`) son envoltorios de una sola `HomePage.astro` con prop `locale` (evita duplicar secciones).

## Módulos
- **`content/schemas.ts`**: valida el frontmatter (ver «Modelo de datos»). No lee archivos ni sabe de rutas.
- **`lib/content.ts`**: único adaptador a `astro:content`. `getProyectos(locale)` devuelve `Proyecto[]` ordenado por `orden` (la skill astro avisa que `getCollection` no garantiza orden), mezcla es+en y marca `esFallback`. NO formatea ni renderiza.
- **`data/perfil.ts`**: fuente única de nombre, `@id`, redes, email, contactos (LinkedIn, GitHub, X, Email, CV) y línea de identidad. Lo consumen JSON-LD, footer/conectores, `llms.txt` y la Intro. NO duplica estos datos en componentes. La URL vieja de LinkedIn no existe en ningún archivo (vision.md «Prohibido»).
- **`i18n/routes.ts`**: `homePath(locale)`, `projectPath(locale, slug)`, `alternates(page)`. Es obligatorio porque los segmentos difieren (`/proyectos/` vs `/en/projects/`) y los helpers de Astro i18n no los traducen.
- **`lib/seo/*`**: `meta.ts` (title, description 140–160, canonical absoluto, hreflang), `jsonld.ts` (nodos tipados con `schema-dts`, reemplaza cada `<` por la secuencia de escape unicode backslash-u-003c), `llms.ts` (`buildLlmsTxt`, `buildLlmsFull`, `proyectoToMarkdown`), `robots.ts` (`robotsMeta(env)`).
- **`components/hero/*`**: ver «Hero». `exhaust.ts` y `letters.ts` no se conocen entre sí; los une `stage.ts`.
- **`components/esp32/esp32-element.ts`**: custom element vanilla que, al acercarse con el scroll, importa `three` y monta el modelo. NO es necesario para ver la sección de contacto.
- **`scripts/sync-icarus.mjs` / `record-replay.mjs`**: compilan y copian el WASM desde `../Icarus` rama `main` (worktree temporal, sin tocar la rama del usuario) y graban un aterrizaje validado. No se ejecutan en CI.

## Flujo de datos
1. **Build:** `.md` → loaders `glob` → Zod → `content.ts` → `Proyecto[]` → páginas, grilla, `llms*.txt`, `.md` crudos, JSON-LD, sitemap. Si un frontmatter no valida, el build falla (vision.md: «cero datos inventados»).
2. **Runtime:** el HTML llega completo. Después de `load` y en idle, el loader del hero decide el modo y recién ahí baja Rapier + WASM de Icarus. El ESP32 3D carga `three` recién cuando la sección de contacto se acerca; el tema es un script vanilla chico.
3. **Un `.md` nuevo** entra a grilla, página, sitemap, `llms.txt` sin tocar código, porque todo itera `getProyectos()` (vision.md «Qué tiene que poder hacer», brief §2).

## Modelo de datos
Contratos Zod (Zod 4 vía `astro/zod`, como indica la skill astro). Son contrato, no implementación final.

```ts
// src/content/schemas.ts (puro: sin astro:content)
export const CAPAS = ["hardware","redes","software","ia","web3","control","infra"] as const;
const mes = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);          // "2026-10" (YAML lo lee como string, no como fecha)
const urlOpt = z.union([z.url(), z.literal("")]).default("");       // "" = sin link, no se renderiza

export const proyectoSchema = ({ image }: SchemaContext) => z.object({
  titulo: z.string().min(1),
  linea: z.string().min(1).max(160),            // 1 línea, máx. 2 en tarjeta
  orden: z.number().int().positive(),            // único: lo verifica un test
  fecha: mes,
  estado: z.enum(["activo","terminado","archivado"]),
  equipo: z.boolean().default(false),            // true → etiqueta "En equipo"
  rol: z.string().default(""),                   // si equipo y vacío: warning de build, no se muestra (AlertAR pendiente)
  capas: z.array(z.enum(CAPAS)).min(1),
  stack: z.array(z.string().min(1)).min(1),      // páginas, llms.txt y JSON-LD
  lenguajes: z.array(z.string()).default([]),    // → programmingLanguage del JSON-LD
  links: z.object({ demo: urlOpt, codigo: urlOpt, video: urlOpt,
    otros: z.array(z.object({ etiqueta: z.string(), etiqueta_en: z.string().optional(), url: z.url() })).default([]) }),
  media: z.object({
    imagen: image(),                             // se recorta con object-fit a 16:10 (placeholders 800×420)
    alt: z.string().min(1),                      // brief §11.3: alt en todas las imágenes
    video: z.string().optional(),                // base bajo public/media/ (ej. "icarus/loop" → .webm + .mp4)
    marco: z.enum(["navegador","terminal","celular","foto"]),
  }),
  schema: z.enum(["SoftwareSourceCode","WebApplication","VideoGame","CreativeWork"]),
});

// proyectos/en/<mismo-nombre>.md: solo lo traducible. Lo estructural viene SIEMPRE del .md español.
export const proyectoEnSchema = z.object({
  titulo: z.string().optional(), linea: z.string().min(1).max(160),
  rol: z.string().default(""), alt: z.string().optional(),
});   // el cuerpo (problema, decisiones, qué salió mal) es el body del .md
```
- `id` = nombre de archivo (`icarus.md` → `icarus`). El `slug` del frontmatter del brief §12 **no se declara**: el loader `glob` ya lo usaría como id y dejaría dos fuentes de verdad. **[DESVÍO]** menor respecto de brief §12.
- **[DESVÍO]** `proyectoEnSchema` es parcial, no «el mismo esquema» (skill astro). Motivo: si `stack`, `orden` o `capas` pudieran diferir entre idiomas, la grilla y el JSON-LD divergirían. Alternativa descartada: duplicar el esquema completo. Se agregaron `links.otros`, `lenguajes` y `media.alt` porque brief §6 (AlertAR: panel, presentación, repo del equipo; Homelab: dos repos y sin demo) y §11 no entran en el esquema de §12.
- `media.video` va en `public/media/` porque `astro:assets` no procesa video. **[DESVÍO]** respecto de `./icarus/loop.webm` en brief §12.
- Los `.md` en inglés van en `proyectos/en/`. El loader `glob` con `pattern: "*.md"` no es recursivo, así que las dos colecciones (`proyectos`, `proyectosEn`) no se pisan.

```ts
export const logroSchema = ({ image }: SchemaContext) => z.object({
  titulo: z.string(), titulo_en: z.string(),
  detalle: z.string().default(""), detalle_en: z.string().default(""),   // taller: "como participante" (vision.md)
  tipo: z.enum(["premio","taller","certificacion"]),
  fecha: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/),                      // taller: "2026-11" hasta tener la fecha exacta
  lugar: z.string().default(""), lugar_en: z.string().default(""),
  orden: z.number().int(), link: urlOpt,
  imagen: image().optional(), alt: z.string().optional(),
});
export const ahoraSchema = z.object({           // src/content/ahora.md, sin body
  actualizado: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  items: z.array(z.object({ es: z.string(), en: z.string() })).min(1).max(5),
});
```
Logros y ahora llevan el inglés **inline** (`*_en`, `{es,en}`) en vez de carpeta paralela: son textos de una línea. Solo proyectos usa archivos paralelos (vision.md). `ahora.md` se carga con `glob({ base: "./src/content", pattern: "ahora.md" })` (el loader `file()` no parsea Markdown).

Entidades derivadas (en memoria, no en disco): `Proyecto = { id, locale, esFallback, ...estructura(es), titulo, linea, rol, alt, body }`; `PcbGraph = { techs[], projects[], edges[] }`.

## Rutas y endpoints generados
| Ruta | Archivo | Origen y notas |
|---|---|---|
| `/` · `/en/` | `index.astro` · `en/index.astro` → `HomePage.astro` | Secciones en el orden de brief §4. `<h1>` = nombre (único). |
| `/proyectos/<slug>` | `proyectos/[slug].astro` | `getStaticPaths` itera los `.md` españoles. |
| `/en/projects/<slug>` | `en/projects/[slug].astro` | Itera los **españoles** (fuente del conjunto de slugs); si hay `.md` en inglés lo usa, si no usa el español con `esFallback`. |
| `/proyectos/<slug>.md` | `proyectos/[slug].md.ts` | `proyectoToMarkdown`. `_headers` fuerza `text/markdown; charset=utf-8`. Sin versión `/en/` (brief §4 no la lista). |
| `/llms.txt` · `/en/llms.txt` · `/llms-full.txt` | `*.txt.ts` | `buildLlmsTxt(locale)` y `buildLlmsFull()` (brief §11.5). `llms-full` solo español **[PENDIENTE]** (brief no pide `/en/llms-full.txt`). |
| `/robots.txt` | `public/robots.txt` | Copia exacta de la lista de skill seo-geo. Siempre `Allow: /` (un `Disallow` impediría leer el `noindex`). |
| `/sitemap-index.xml` | `@astrojs/sitemap` | Ver trampa abajo. |
| `/404` | `404.astro` | Cohete que se estrella (MLP, brief §9). |
| `/og/...` | `og/[...route].ts` | MLP; `astro-og-canvas` o `satori` se decide en su cambio (stack.md). |
| `/cv`, `/en/cv`, `/github`, `/linkedin`, `/x` | `public/_redirects` | stack.md «Archivos». |

- **Fallback en inglés** (vision.md): aviso visible dentro de la página, con `lang="es"` en el contenido español. Su `canonical` apunta a la URL española; no declara `hreflang`; se excluye del sitemap. La página española del mismo proyecto declara `hreflang` solo `es` + `x-default` (sin alternativa `en` que canonicalice a otro lado).
- **Trampa del sitemap:** `@astrojs/sitemap` empareja idiomas por mismo path bajo el prefijo (`/proyectos/x` ↔ `/en/proyectos/x`), y el nuestro es `/en/projects/x`. Se usan `filter` (saca fallbacks) y `serialize` con `links` construidos desde `i18n/routes.ts`.
- **`build.format` y barra final:** propongo `format: 'file'` y `trailingSlash: 'ignore'`, con una sola función `absoluteUrl()` para canonical, hreflang y sitemap (home `/` y `/en/` con barra, el resto sin ella). Motivo: Pages saca el `.html` con 308 (brief §13). **[PENDIENTE]** confirmarlo con curl en el primer deploy; Playwright contra `astro preview` no reproduce el ruteo de Pages.
- **Sitio base:** `SITE_URL` (variable de build), por defecto `https://santinohicke.com`. Todo (canonical, sitemap, `@id`) se deriva de ahí. En staging `pages.dev`, ¿canonical a sí mismo o a `.com`? **[PENDIENTE]**; propongo `SITE_URL=https://santinohicke.pages.dev` en staging y cambiarla junto con `PUBLIC_INDEXAR` al lanzar.

## ESP32 3D y footer con estética de placa
[usuario, 2026-12-01] Reemplaza la placa PCB del brief §8. Cita vision.md («Qué tiene que poder hacer») y stack.md (`three`, modelos de KiCad).
- **Qué es:** en la sección de contacto, un ESP32 DevKitC **negro** en 3D que se rota con mouse/touch (OrbitControls con zoom y pan desactivados, autorotación lenta que se detiene al interactuar), al lado de los 5 links.
- **De dónde sale:** `crearESP32()` de `Github/alertar/presentacion/visual/src/main.js` (repo propio, MIT), portado a `components/esp32/model.ts`: PCB negra mate (`#111214`) en vez de azul, módulo WROOM-32, conector USB y tiras de pines con los `.wrl` de KiCad. Opcional: USB-C en vez de micro-B si la biblioteca de KiCad trae el modelo (como el de la foto de referencia de Santino).
- **Assets:** los `.wrl` (~930 KB) se convierten una vez (script `scripts/build-esp32.mjs`, no en CI) a `public/models/esp32.glb` optimizado con `@gltf-transform/cli` (meshopt + cuantización). Se commitea el `.glb`. Presupuesto: ≤ 300 KB el `.glb`, a medir.
- **Licencia:** los modelos de KiCad son CC-BY-SA 4.0: crédito visible («Modelos 3D: biblioteca de KiCad, CC-BY-SA 4.0») en el footer o en `/uses`.
- **Carga:** `<esp32-model>` (custom element) con un póster estático (render PNG/AVIF del mismo modelo) en el HTML. Un `IntersectionObserver` con `rootMargin` amplio importa `three` y el `.glb` recién cuando la sección se acerca; nunca en la carga inicial (Lighthouse). Pausa el render cuando sale de pantalla.
- **Fallbacks:** sin JS, sin WebGL o error de carga → póster. `prefers-reduced-motion` → sin autorotación (la rotación manual sigue). Celu: mismo modelo, autorotación lenta, touch para rotar sin bloquear el scroll vertical (`touch-action: pan-y` y rotación solo horizontal en celu). Accesibilidad: el canvas es `aria-hidden`; el póster tiene `alt`.
- **Footer** (`Footer.astro`): estética de placa (fondo negro mate, borde redondeado, agujeros de montaje, serigrafía `SANTINOHICKE REV 2026`) con LinkedIn, GitHub, X y Email como conectores plateados de un header de pines y el CV como un USB-C; HTML y CSS puros, sin pistas ni chips, sin JS. Más nombre, © 2026, link a `/llms.txt` y «Hecho por Santino Hickethier» con `rel="author"` (brief §8).
- **Colores:** `--board-*` en `tokens.css`, no cambian con el tema.

## Hero (isla del cohete y las letras)
**Estados** (atributo `data-hero-state` en `Hero.astro`): `static` (HTML del servidor) → `loading` → `live-desktop` | `live-touch`; cualquier fallo → vuelve a `static`. Todos los fallbacks de brief §5 y vision.md colapsan a «la isla nunca pasa a live», o sea al mismo HTML:
| Caso | Mecanismo |
|---|---|
| Sin JS | El HTML ya trae `<h1>` con el nombre + póster del cohete posado (`.hero__poster`). |
| Falla de WASM | `loader.ts` captura el error, quita el overlay y vuelve a `static`. |
| `prefers-reduced-motion` | `decideMode()` devuelve `static` (y escucha el cambio para desmontar). Composición estática, sin loop. |
| Celu (`max-width:767px` o `pointer:coarse`) | `live-touch`: letras con física, cohete vía `WasmReplay` del aterrizaje grabado, sin «Tomar el control». |
| Desktop | `live-desktop`: autopilot `pid` en vivo + «Tomar el control». |

**Carga diferida [DESVÍO]:** vision.md dice «isla `client:visible`/`client:idle`», pero esa directiva solo existe para componentes de framework. Uso un custom element + `<script>` mínimo (`loader.ts`, ~1 KB) que, después de `load` y con `requestIdleCallback` (o `setTimeout` de respaldo), hace `import()` dinámico de `stage.ts` (Rapier + WASM). Cumple el criterio (nunca bloquea el LCP; el LCP es el `<h1>` en HTML). Alternativa descartada: Preact + `client:visible` (+~4 KB sin beneficio, el trabajo es imperativo sobre DOM y canvas).

**Sin salto visual:** el `<h1>` real queda en el DOM siempre (SEO, lectores de pantalla, selección). Al activarse, tras `document.fonts.ready`, `letters.ts` mide cada glifo con `Range.getBoundingClientRect()` y crea un overlay `aria-hidden` con un `<span>` por letra, exactamente en esa posición; recién entonces oculta el texto del `<h1>` (`color: transparent`). El `<h1>` conserva su alto en el flujo, así que el CLS es cero. «Reordenar» y «Tomar el control» son `<button>` reales fuera del overlay (foco con Tab).

**Loop de paso fijo** (`loop.ts`, un solo `requestAnimationFrame`, sin lecturas de layout dentro del loop):
```
por frame: delta = min(now - last, 100 ms)
  accCohete += delta; n = 0
  mientras accCohete ≥ dt_icarus y n < MAX_SUBSTEPS: controller.act(sim); sim.step(...); accCohete -= dt_icarus; n++
  accLetras += delta; mientras accLetras ≥ 1/60: aplicar campo del escape; world.step(); accLetras -= 1/60
  si se alcanzó MAX_SUBSTEPS: descartar el resto del tiempo (se enlentece, nunca se congela)
  render: escribir transform de letras (translate3d + rotate) en un solo bloque; dibujar canvas con alpha = acc/dt
  telemetría: actualizar el panel a 15–30 Hz, no a cada frame
```
- `dt_icarus` se lee de `vehicleInfo` por nombre (`vehicleInfoFields()`), nunca fijo ni por posición (skill icarus-wasm). La física de Icarus no se toca.
- Escala fija m→px: `pxPorMetro = 0.30 × altoHero / vehicle.length` (`scale.ts`, pura). Icarus usa y hacia arriba; la pantalla, hacia abajo.
- Pausa: `IntersectionObserver` sobre el hero y `visibilitychange` detienen el rAF (brief §5).
- Memoria: `.free()` de `WasmSim`/`WasmController`/`WasmReplay` al cambiar de episodio (~4 s después de aterrizar: semilla nueva) y al desmontar.
- Degradación escalonada si el frame medio (EMA) pasa de ~25 ms durante 1 s (criterio ≥ 30 fps con CPU 4x): bajar partículas → bajar telemetría a 15 Hz → bajar iteraciones del solver de Rapier. Los umbrales exactos salen del prototipo.

**Acoplamiento escape → letras, una sola vía:**
- `exhaust.ts` exporta una función pura `exhaustField(rocketState, params) → { origen, dir, empuje, activo }` (cono bajo la tobera). No importa nada de `letters.ts`.
- `letters.ts` expone `applyField(field)` que aplica impulsos a los cuerpos dentro del cono. No importa nada de `rocket.ts`.
- Solo `stage.ts` los conecta: `letters.applyField(exhaustField(rocket.state()))`. El cohete **nunca** lee estado de letras. Un test de arquitectura lo verifica (ver Tests).
- La plataforma de aterrizaje es un elemento estático (`.hero__pad`) cuyo rect define el origen x=0 de Icarus y un colisionador estático en Rapier; el piso invisible es el borde inferior del hero. **[PENDIENTE]** si la plataforma es un elemento aparte o parte de la composición de letras (visual, se resuelve en el prototipo).

**Interacción:** Pointer Events; el arrastre fija la velocidad del cuerpo hacia el puntero (la suelta con esa velocidad = tiro). «Reordenar» (aparece con desplazamiento > umbral) pasa los cuerpos a cinemático y los lleva a su posición con un resorte amortiguado. «Tomar el control» reemplaza `act()` por teclas (flechas/WASD → throttle, gimbal, RCS cuantizados 0..254, neutro 127) y solo captura teclas mientras está activo. Config de la sim para el hero: `easy` de entrada, ajustable en el prototipo. **[PENDIENTE]** en celu `touch-action: none` sobre letras grandes puede impedir hacer scroll: probar `pan-y` o arrastre con pulsación larga en el prototipo.
**Replay del celu:** `scripts/record-replay.mjs` graba un aterrizaje con `sim.replay()`, verifica `outcomeName == landed` y lo commitea en `src/vendor/icarus/replay.txt`.
**Telemetría:** altura, velocidad vertical, empuje, ángulo y error del PID, indexados por nombre con `telemetryFields()`. **[PENDIENTE]** la skill icarus-wasm no documenta un campo «error del PID»; hay que ver en el prototipo si sale de la telemetría, del controller o se calcula (p. ej. velocidad vertical vs. objetivo).
**Artefactos:** el WASM entra por `import … ?url` (Vite), por lo que sale en `/_astro/` con hash; la regla `/vendor/*` de `_headers` (stack.md) queda sin uso mientras no haya archivos en `public/vendor/`. Rapier (`rapier2d-compat`) trae su WASM embebido: su peso real se mide en el prototipo (riesgo alto de vision.md).

## Tema claro/oscuro sin flash
- **CSS:** tokens (brief §10) como custom properties. Por defecto, claro; `@media (prefers-color-scheme: dark) { :root:not([data-theme="claro"]) { …tokens oscuros } }` y `:root[data-theme="oscuro"] { …tokens oscuros }`. Sin JS, manda el sistema. `color-scheme` acompaña (controles y scrollbars).
- **Script bloqueante** `is:inline` en `<head>`, antes de cualquier CSS crítico: lee `localStorage.tema` (`claro`|`oscuro`) y fija `document.documentElement.dataset.theme` antes del primer pintado. Falla segura: `try/catch` (modo privado) y, si no hay valor, no hace nada.
- **Toggle** (`ThemeToggle`, `<button aria-pressed>`): alterna según el tema efectivo, guarda en `localStorage.tema`. Es la única parte que necesita JS (vision.md).
- **View Transitions:** `<ClientRouter />` reemplaza el `<html>` en cada navegación; el script de tema se reaplica en `astro:after-swap`.
- **CSP:** el script inline necesita hash en `_headers` (sin `'unsafe-inline'` en `script-src`). El hash se calcula en build desde la misma constante que se inyecta. **[PENDIENTE]** verificar si Astro 7 trae CSP integrada estable (`security.csp`); si sí, usarla en vez de un paso propio. `style-src` con `'unsafe-inline'` (estilos inline de Astro).
- El ESP32 y el footer con estética de placa no cambian con el tema (negro mate en claro y oscuro).

## `noindex` por variable de build
- `PUBLIC_INDEXAR=true` → no hay meta. Cualquier otro valor o ausente → `<meta name="robots" content="noindex">` (**por defecto seguro**: olvidarse de la variable no indexa). Lógica en `lib/seo/robots.ts` (`robotsMeta(env)`), usada por `Seo.astro`.
- CI: en PR y en ramas distintas de `main` nunca se setea; en `main` sale de la variable de repositorio `vars.PUBLIC_INDEXAR`, que cambia Santino sin tocar código (skill seo-geo). Se cambia junto con `SITE_URL` al lanzar.
- `robots.txt` no cambia con el entorno (siempre `Allow`). Los `.txt`/`.md` no llevan `X-Robots-Tag` en staging; riesgo bajo. **[PENDIENTE]** si se quiere cubrirlos, generar el header en `_headers` en build.

## Seguridad
Sin autenticación, sin usuarios, sin backend, sin base de datos (stack.md). Superficie: CSP, `nosniff`, `Referrer-Policy` en `public/_headers` (brief §13; CSP con `wasm-unsafe-eval`). Secretos solo `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en GitHub; los carga Santino, nada va al repo. `HOMELAB_MASTER_CONTEXT.md` ni se lee ni se copia (vision.md «Prohibido»): un test sobre `dist/` busca ese nombre, la URL vieja de LinkedIn y patrones de IP privada. Sin cookies ni trackers: Cloudflare Web Analytics no usa cookies (stack.md). El email del brief es público a propósito (JSON-LD, contacto).

## Despliegue
- **Entornos:** (1) PR → preview con `--branch <rama>`, siempre `noindex`; (2) `main` → `santinohicke.pages.dev`, `noindex` hasta que el hero esté integrado (vision.md «Cómo se lanza»); (3) lanzamiento: dominio `santinohicke.com`, `PUBLIC_INDEXAR=true`, `SITE_URL` definitivo.
- **Pipeline** (stack.md): `npm ci` → `astro check` → `npm test` → `npm run build` → Playwright → `wrangler pages deploy dist --project-name santinohicke --branch main` → verificación con curl contra el sitio en vivo (brief §13). Si falta el secret, el workflow **falla** (primer paso `test -n "$CLOUDFLARE_API_TOKEN"`).
- **Volver atrás:** rollback del deployment desde el panel de Pages, o `git revert` + push. El WASM está commiteado en `src/vendor/icarus/` con `VERSION`, así que un revert restaura también esa versión.

## Tests (Vitest + Playwright) ligados a vision.md
Criterio de vision.md → qué lo verifica y dónde. Lo que no se puede automatizar se dice.
| Criterio (vision.md, «Cómo sabremos que salió bien») | Verificación |
|---|---|
| HTML sin JS: `<h1>` con nombre, descripción, 6 proyectos con links, logros, contacto, redes | Playwright `javaScriptEnabled:false` sobre `astro preview`: exactamente un `<h1>` = «Santino Hickethier», 6 tarjetas con `href` válido, logros y los 5 contactos de `perfil.ts` (LinkedIn, GitHub, X, Email, CV); ningún HTML contiene la URL vieja de LinkedIn. Todas las `<img>` con `alt`. |
| Agregar un proyecto = un `.md` | Vitest con un proyecto *fixture* agregado al array: aparece en grilla, `llms.txt`, `.md` crudo y sitemap. Test de esquema: `orden` único, un `.md` en inglés sin par español falla, tecnología desconocida pasa. |
| Fallback en inglés | Vitest: slug sin par → `esFallback`, canonical al español, fuera del sitemap, sin hreflang `en`. Playwright: `/en/projects/<slug>` muestra el aviso. |
| Portada: fallbacks (celu, reduced-motion, sin JS, WASM caído) | Vitest `decideMode()` (tabla de casos). Playwright: viewport móvil, `reducedMotion:'reduce'` y `route.abort('**/*.wasm')` → `data-hero-state="static"`, póster visible, `<h1>` visible. |
| Portada: 60 fps desktop, ≥ 30 fps con CPU 4x | **No bloquea el CI** (el headless no representa la GPU de Santino). `tests/perf/hero-fps.spec.ts` (`npm run perf:hero`, Chrome + `Emulation.setCPUThrottlingRate(4)`) mide frames y se corre a mano; el gate final es la notebook de Santino (vision.md MVP). |
| Física sin tocar + escape de una vía | Vitest: con `initSync` el autopiloto `pid` aterriza en N semillas de `easy` usando el WASM commiteado; `exhaustField` y `scale` con casos fijos; **test de arquitectura**: `letters.ts` no importa `rocket.ts` ni `exhaust.ts`, y viceversa (script que lee los imports). |
| JSON-LD válido | Vitest: forma de `ProfilePage`+`Person` (`@id` = `SITE_URL/#person`) y de los nodos por `schema`; `<` escapado. Playwright: cada `application/ld+json` de `dist/` parsea. El Rich Results Test y el Schema Validator son externos y **manuales**, a correr en el lanzamiento. |
| `robots.txt`, `sitemap`, `llms.txt`, `llms-full.txt` en 200 | Playwright `request` sobre el preview + el mismo chequeo con curl en vivo. Vitest sobre `buildLlmsTxt` (secciones del estándar) y el sitemap (hreflang correctos, sin fallbacks). |
| `hreflang`/canonical por página | Vitest `alternates()` y `meta`; Playwright: ninguna página de proyecto tiene canonical `/`. |
| Tema recordado, sin flash | Playwright: `colorScheme:'dark'` sin JS → fondo oscuro; con JS, `data-theme` ya fijado en `domcontentloaded`; toggle → recarga → persiste en `localStorage.tema`; sin violaciones de CSP en consola. |
| `noindex` por variable | Vitest `robotsMeta(env)` (ausente/`false`/`true`). CI y curl post-deploy comparan contra el valor esperado de `PUBLIC_INDEXAR`. |
| ESP32 3D | Vitest: `decideEsp32Mode()` (sin WebGL, reduced motion, celu). Playwright: sin JS o con `route.abort('**/three*')` la sección de contacto muestra el póster y los 5 links; con JS, el `<canvas>` aparece solo después de scrollear hasta la sección (no en la carga inicial). Crédito CC-BY-SA presente en el HTML. |
| «Prohibido» de vision.md | Playwright/Vitest sobre `dist/`: LinkedIn solo `/in/santinohicke`; AlertAR y Novate con «En equipo»; 6 tarjetas del mismo tamaño; cero cookies (`context.cookies()` vacío); ninguna petición a terceros salvo el beacon de Cloudflare Web Analytics; `prefers-reduced-motion` presente en el CSS de animaciones. |
| Lighthouse móvil ≥ 95 (4 categorías) | PageSpeed/Lighthouse **manual** sobre `pages.dev` con el hero cargado. Lighthouse CI en el pipeline es opcional (stack.md «Observabilidad») y no entra al MVP. |
| Deploy en cada push, verificado con curl | Paso final del workflow (comandos de brief §13); si falla, el job falla. |
| Búsqueda de «Santino Hickethier» en primera página a las 4 semanas | **No testeable antes del lanzamiento**: métrica de negocio, se mira en Search Console. |
- Playwright corre solo en Chromium, más un proyecto con emulación móvil, contra `astro preview` de `dist/` (`webServer`). Vitest usa `getViteConfig` solo si un test necesita `astro:content`; la mayoría no lo necesita (regla de lib pura).

## Decisiones y alternativas
- **Estático puro, sin adapter**: HTML para SEO, JS solo donde hace falta. Descartados Next.js y Vite+React (stack.md).
- **Libs puras separadas del adaptador de Astro**: permite probar `llms.txt`, JSON-LD y el fallback sin levantar el framework. Costo: una capa más (`content.ts`).
- **ESP32 en Three.js reusando el de AlertAR** en vez de un `.glb` de terceros o `<model-viewer>`: el modelo ya existe, con piezas reales de KiCad, y se controla el material negro. Costo: `three` (~150 KB gz) solo en la sección de contacto, diferido. [usuario]
- **Custom elements vanilla en vez de islas de framework** (hero, ESP32, tema): ver **[DESVÍO]** en Hero.
- **Un solo loop de paso fijo con dos acumuladores** (Icarus y Rapier): física reproducible y desacoplada de los fps; descartado un `dt` variable (rompe la física de Icarus y la idea de «paso fijo» de la skill).
- **Replay grabado en celu, autopilot en vivo en desktop** [usuario, aceptado 2026-12-01]: el celu muestra siempre un aterrizaje bueno y gasta menos. Alternativa: autopilot en ambos (un solo camino de código); si el prototipo muestra que el replay no ahorra, se unifica.
- **Matter.js en lugar de Rapier**: solo si el prototipo muestra que Rapier pesa demasiado (stack.md).
- **Inglés de proyectos en archivos paralelos con esquema parcial**: ver **[DESVÍO]** en Modelo de datos.

## Pendientes consolidados
1. ~~Capas que son filtro de la placa~~: sin objeto, la placa se reemplazó por el ESP32 3D.
2. Canonical y `@id` en staging `pages.dev`: `SITE_URL` propio o `.com`.
3. `build.format: 'file'` + barra final: confirmar con curl en el primer deploy.
4. CSP: hash del script de tema; ¿CSP integrada estable en Astro 7?
5. «Error del PID» en la telemetría del hero.
6. `touch-action` de las letras en celu vs. scroll de la página.
7. Plataforma de aterrizaje: elemento aparte o parte de la composición.
8. `/en/llms-full.txt` y `.md` crudos en inglés (fuera hasta que se pidan).
9. Encuadre, luz y material final del ESP32 y del footer (cambio «dirección visual»).
10. `X-Robots-Tag` para `.txt`/`.md` en staging (opcional).

Sellado: 2026-12-01, OK de Santino ("OK"). [usuario]
