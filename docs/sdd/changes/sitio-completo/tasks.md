# Tareas: sitio-completo

## T1: Base del sitio, dirección visual Cobalto y hero en la home
- Dificultad: difícil
- Archivos permitidos: src/**, public/**, tests/**, astro.config.mjs, package.json, package-lock.json, docs/sdd/changes/sitio-completo/T1-notas.md
- Aceptación:
  1. `src/styles/tokens.css` con los tokens de E · Cobalto (intent.md) para claro y oscuro, tema sin flash (`prefers-color-scheme` sin JS + toggle recordado en `localStorage`), fuentes autohospedadas con `@fontsource-variable/space-grotesk` 5.3.0, `@fontsource-variable/inter` 5.3.0 y `@fontsource/ibm-plex-mono` 5.3.0 (la telemetría del hero también pasa a IBM Plex Mono). Contraste AA en todo el texto.
  2. Layout común con nav flotante tipo pastilla (Proyectos · Logros · Sobre mí · Contacto · ES/EN · tema; en celu, logo + menú), `<main>`, footer con estética de placa (negro mate, conectores plateados LinkedIn, GitHub, X, Email, CV; nombre, © 2026, link a /llms.txt, «Hecho por Santino Hickethier» con rel=author) y la grilla de fondo apenas visible que brilla en el acento alrededor del puntero (canvas o CSS mask con variables; desactivada con reduced motion y en touch; sin costo cuando el mouse no se mueve).
  3. Home (`/` y `/en/`) en el orden de brief §4: hero (el de `/lab/hero` integrado como isla diferida, con sus fallbacks: `<h1>` + póster estático sin JS o si falla el WASM, composición estática con reduced motion, celu sin «Tomar el control»), intro + «Ahora» (de las colecciones), banda deslizante de stacks, grilla de 6 tarjetas iguales de a dos con media 16:10 en marco y aparición al hacer scroll (fade + 16 px escalonado, sin JS el contenido visible), logros, sección de contacto, footer. Una sola `<h1>`.
  4. Página por proyecto `/proyectos/<slug>` y `/en/projects/<slug>` con la plantilla de brief §6 (header con links, rol y «En equipo» cuando corresponde, media, cuerpo del `.md`, anterior/siguiente). View Transitions de la imagen de la tarjeta al header.
  5. Inglés completo: traducción fiel (sin agregar datos) de los 6 proyectos en `src/content/proyectos/en/`, los logros, «Ahora» y los textos de UI; fallback con aviso si faltara alguno.
  6. Logro Cambridge C1 con «puntaje 196 de 210 en la escala Cambridge (Grade B)» (fuente: `Desktop/Portfolio/C1_Advanced.pdf`).
  7. `/lab/hero` se elimina (el hero vive en la home). Tests: Playwright sin JS (h1, 6 proyectos con links, logros, contacto en es y en), tema persistido, tarjetas visibles sin JS, páginas de proyecto en ambos idiomas; los e2e del hero apuntan a `/`. Pasan check, format:check, test, build y `CI=1 npm run test:e2e`.
- Riesgo: normal
- Skills: astro, ui-ux, planck, icarus-wasm
- Depende de: ninguna

## T2: SEO, GEO y archivos para crawlers
- Dificultad: normal
- Archivos permitidos: src/lib/seo/**, src/components/seo/**, src/pages/**/*.ts, src/pages/404.astro, src/layouts/**, public/robots.txt, public/_headers, public/_redirects, public/cv/**, astro.config.mjs, package.json, package-lock.json, tests/**
- Aceptación: meta y canonical absolutos por página con `SITE_URL` (por defecto `https://santinohicke.pages.dev` hasta que exista el .com), hreflang es/en/x-default, Open Graph + Twitter con imagen OG por página generada en build, JSON-LD (ProfilePage + Person con `@id` `${SITE_URL}/#person` en la home, nodo del tipo `schema` de cada proyecto + BreadcrumbList, FAQPage en «Sobre mí»), `@astrojs/sitemap` con hreflang (serialize propio para `/proyectos` ↔ `/en/projects`), robots.txt de la skill seo-geo con el Sitemap de `SITE_URL`, `/llms.txt`, `/en/llms.txt`, `/llms-full.txt`, `/proyectos/<slug>.md`, `_headers` (cache immutable, wasm, nosniff, Referrer-Policy, CSP con wasm-unsafe-eval) y `_redirects` (/cv, /en/cv, /github, /linkedin, /x), CV en `public/cv/` (el vigente según `dudas.md`), 404 «Esta página no aterrizó» con el cohete estrellándose (canvas simple, estático con reduced motion). Indexable (sin `noindex`). Tests Vitest de JSON-LD, llms y meta; Playwright de los 200 y de que cada `ld+json` parsea.
- Riesgo: normal
- Skills: seo-geo, astro, cloudflare-pages
- Depende de: T1

## T3: Páginas «Sobre mí», «Documentación», «Uses» y el 3D de AlertAR
- Dificultad: normal
- Archivos permitidos: src/pages/sobre-mi.astro, src/pages/en/about.astro, src/pages/documentacion.astro, src/pages/en/docs.astro, src/pages/uses.astro, src/pages/en/uses.astro, src/content/paginas/**, src/components/alertar/**, src/components/faq/**, src/content/proyectos/alertar.md, src/content/proyectos/en/alertar.md, src/i18n/**, public/alertar/**, tests/**
- Aceptación: «Sobre mí» (quién es, en qué anda, idiomas, cómo trabaja, bloque de preguntas con respuestas fácticas de brief §11.4), «Documentación» (cómo está hecho este sitio: stack, hero con la física real de Icarus en WASM, planck, SDD con agentes, llms.txt; con links al repo), «Uses» (setup y cómo orquesta agentes con Claude + Gemini en T3 Code, solo lo que está en el brief §9), las tres en es y en, enlazadas desde nav/footer. En la página de AlertAR, el render 3D de la presentación incrustado de forma diferida: póster + botón «Ver el render 3D» que carga un `<iframe>` de https://alertar-presentacion.pages.dev/ (lazy, con título accesible y link para abrirlo aparte). Sin datos inventados. Tests Playwright de las páginas en ambos idiomas.
- Riesgo: normal
- Skills: astro, ui-ux
- Depende de: T1

## T4: ESP32 3D negro en la sección de contacto
- Dificultad: difícil
- Archivos permitidos: src/components/esp32/**, src/lib/esp32/**, public/models/**, scripts/build-esp32.mjs, src/components/home/Contacto.astro, src/components/home/Contact*.astro, package.json, package-lock.json, tests/**, docs/sdd/changes/sitio-completo/T4-notas.md
- Aceptación: arquitectura.md «ESP32 3D y footer con estética de placa»: port de `crearESP32()` de `Desktop/Github/alertar/presentacion/visual/src/main.js` con PCB negra mate y modelos de KiCad (CC-BY-SA 4.0, crédito visible), `three` 0.187.0 cargado solo cuando la sección se acerca, rotable con mouse/touch (sin bloquear el scroll vertical en celu), autorrotación lenta (no con reduced motion), póster estático sin JS/WebGL, pausa fuera de pantalla. Peso de los modelos ≤ 300 KB gzip medido en T4-notas.md. Tests: sin JS se ve el póster y los links; con JS el canvas aparece solo tras scrollear a contacto.
- Riesgo: normal
- Skills: astro, ui-ux
- Depende de: T1

## T5: Deploy a santinohicke.pages.dev
- Dificultad: mecánica
- Archivos permitidos: .github/workflows/deploy.yml, docs/sdd/changes/sitio-completo/deploy.md
- Aceptación: proyecto `santinohicke` en Cloudflare Pages; deploy de `main` con wrangler local (sesión OAuth existente de Santino) y workflow de GitHub Actions que falla si faltan los secrets; curl en vivo: home 200 con «Santino Hickethier», llms.txt, robots.txt y sitemap-index.xml en 200, `"@type":"Person"` presente.
- Riesgo: normal
- Skills: cloudflare-pages
- Depende de: T1, T2, T3, T4

## Anexo: fotos que mandó Santino (2026-12-02), en `src/assets/fotos/`
Usarlas solo donde suman (no hace falta usar todas), siempre con `astro:assets` (AVIF/WebP responsivos) y `alt` descriptivo sin inventar:
- `perfil.png`: foto de perfil (brief §9: «chica y redonda» en la intro o en «Sobre mí»).
- `uca-edificio-1.png`, `uca-edificio-2.png`: edificios de la UCA (Puerto Madero). Buenas para «Sobre mí» (dónde estudia).
- `codeando-mate-1.png`, `codeando-mate-2.png`: codeando con mate. Para «Sobre mí» o «Uses».
- `charla.png`: una charla en la UCA. No afirmar quién expone; alt neutral («charla en la UCA»).
- `taller-sdd-speckit.png`: diapositiva del taller de SDD e IDD (Spec-Kit con harness). Para el logro del taller (participante) o «Documentación».
- `orquestacion-agentes.png`: tabla «Claude 5.5 + Gemini 4» de quién hace cada tarea. Para «Uses» o «Documentación».
- `dev3pack-certificado.png` y `dev3pack-podio-argentina.jpg`: certificado de participación (noviembre 2026, «Built Novate») y podio de Argentina (Novate 2.º, accelerator). Para el logro de Dev3pack y la página de Novate.
- `times-square.png`: foto en Times Square (también es su perfil de X). Opcional en «Sobre mí».
- Logos e imágenes de cada proyecto: en las carpetas `public/`, `media/` o `assets/` de cada repo local (`Desktop/MCP UCA - Front-End`, `Desktop/Icarus`, `Desktop/Tex AI`, `Desktop/Github/alertar`, `Desktop/Novate`, `Desktop/Homelab` solo README públicos). Se pueden copiar logos PNG/SVG a la página de cada proyecto. **Nunca** abrir `HOMELAB_MASTER_CONTEXT.md`.
- No usar el banner de X (es una foto de stock con licencia dudosa).
