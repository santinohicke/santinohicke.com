# Stack: santinohicke.com

Fecha de investigación: 2026-12-01
Origen de cada decisión: [usuario] · [propuesta aceptada] · [agente, menor] · [PENDIENTE]
Versiones: `npm view <paquete> version` el 2026-12-01. Toolchain local verificado el mismo día: Node 24.19.0, npm 11.17.0, cargo 1.100.0, wasm-bindgen 0.2.130.

## Lenguajes y frameworks
- **Astro 7.4.14**, salida estática (`output: 'static'`, sin adapter: los sitios solo estáticos no lo necesitan). Content Collections con esquema Zod, i18n nativo (`es` por defecto en la raíz, `en` en `/en/`), islas para el hero y el ESP32 3D. Astro 7 trae el compilador reescrito en Rust y Vite 8. Por qué: contenido en Markdown, HTML puro para SEO, JS solo donde hace falta. Alternativas descartadas: Next.js (más JS en el cliente para un sitio estático), Vite + React como ucamcp.com (sin colecciones ni SSG por página). Fuentes: https://astro.build/blog/astro-7/ · https://docs.astro.build/en/guides/integrations-guide/cloudflare/ [usuario]
- **TypeScript 6.0.3** (estricto; no 7.0.2 porque `@astrojs/check` 0.9.12 pide `^5 || ^6` como peer, verificado el 2026-12-01) [agente, menor] para islas, scripts y utilidades. [usuario]
- **CSS moderno con custom properties**, scoped por componente de Astro. Tokens claro/oscuro como variables. Alternativa descartada: Tailwind v4.3.5 (dependencia y markup más cargado para un sitio con mucho diseño a medida). [propuesta aceptada]
- **Rust → WASM (Icarus):** no se escribe Rust acá. `scripts/sync-icarus.mjs` compila `../Icarus` desde la rama `main` (`npm run wasm`: target `wasm32-unknown-unknown` + `wasm-bindgen --target web`) y copia los artefactos a `src/vendor/icarus/` con un `VERSION` (commit de origen). Se commitean: el CI no necesita Rust. Fuente: brief §5. [usuario]

## Librerías
- **`planck` 1.5.1** (port de Box2D en TypeScript, versión publicada el 2026-10-12): física 2D de las letras y colisión con el cohete como cuerpo cinemático. Reemplaza a `@dimforge/rapier2d-compat` 0.21.0, que en el prototipo pesó 1,22 MB gzip (95 % de la portada). Descartado `matter-js` 0.20.0: sin versiones desde 2024-06 y sin cuerpos cinemáticos nativos. Presupuesto: ≤ 100 KB gzip; si se pasa, se reevalúa. [propuesta aceptada: Santino delegó la elección, 2026-12-01]
- `@astrojs/sitemap` 3.7.7: sitemap con hreflang. [usuario]
- `astro-og-canvas` 0.13.3 (o `satori` 0.64.3): imágenes OG por página en build. Se decide en el cambio de OG. [agente, menor]
- `@fontsource-variable/geist` 5.3.0 y `@fontsource-variable/jetbrains-mono` 5.3.0: fuentes autohospedadas. Provisorias: la tipografía final sale del cambio "dirección visual" (ver roadmap). [usuario: explorar alternativas antes de construir]
- `astro:assets` (incluido): AVIF/WebP responsivos. [usuario]
- `motion` 14.14.0: solo si CSS + IntersectionObserver no alcanza. Presets de GSAP de la skill ui-ux, solo si resuelven algo que lo anterior no. [usuario]
- `schema-dts` 2.1.0: tipos para el JSON-LD. [agente, menor]
- **`three` 0.187.0**: ESP32 3D rotable en la sección de contacto (OrbitControls, RoundedBoxGeometry), isla diferida que carga al acercarse con el scroll. Misma versión que la presentación de AlertAR. Alternativa: `<model-viewer>`, descartado porque el modelo se arma en código. [usuario, 2026-12-01]
- Modelos 3D de la biblioteca de KiCad (ESP32-WROOM-32, conector USB, tiras de pines) tomados de `alertar/presentacion/visual/modelos/`: licencia **CC-BY-SA 4.0**, que obliga a citar la fuente en el sitio (en el footer o en `/uses`). Los `.wrl` (~930 KB) se convierten una vez a un `.glb` optimizado con `@gltf-transform/cli` 4.5.1 y se commitean; el peso final se mide. [agente, menor]

## Herramientas y software
- Gestor de paquetes: **npm** (lockfile commiteado, `npm ci` en CI). [agente, menor]
- Typecheck: `@astrojs/check` 0.9.12 (`astro check`) + `tsc --noEmit`. [agente, menor]
- Formato: **Prettier 3.10.1** + `prettier-plugin-astro` 1.1.2. Sin ESLint al arranque: `astro check` + TS estricto alcanzan para este tamaño; se suma si aparece la necesidad. [agente, menor]
- Tests: **Vitest 5.1.2** (generación de llms.txt, esquemas, JSON-LD) + **Playwright 1.65.2** smoke (home sin JS con h1/proyectos/contacto, links internos sin romper, fallbacks del hero). [usuario]
- CI: GitHub Actions. En cada push y PR: `npm ci` → `astro check` → `npm test` → `npm run build` → Playwright → deploy. [usuario]
- Repo: **`santinohicke/santinohicke.com`**, público. Rama principal `main`. [propuesta aceptada]
- Skill de diseño: `ui-ux` de Santino (`C:\Users\santi\.claude\skills\ui-ux\`) en todo lo visual. [usuario]

## Conectores y MCP
- GitHub (repo y Actions). [usuario]
- Cloudflare (Pages, DNS, Registrar, Web Analytics) vía Wrangler en CI. [usuario]
- Repo local `../Icarus` (solo lectura, para el sync del WASM). [usuario]
- Opcional: GitHub GraphQL para stats en la Intro, generado en build o por un workflow diario como `santinohicke/santinohicke`; se decide en su cambio. [agente, menor]

## Datos
- No aplica base de datos: el contenido son archivos Markdown en `src/content/` (proyectos, `proyectos/en/`, logros, `ahora.md`), versionados en git. Backup = el repo. [usuario]

## Backend y cómputo
- No aplica: sitio 100% estático, sin backend ni funciones. Toda la lógica corre en build o en el navegador (islas). [usuario]

## Deploy y hosting
- **Cloudflare Pages**, proyecto `santinohicke` (si está tomado, `santinohicke-web`) → `santinohicke.pages.dev`. Deploy con `wrangler` 4.170.0 vía `cloudflare/wrangler-action`: `pages deploy dist --project-name santinohicke --branch main`; los PR van como preview (`--branch <rama>`). Si falta el secret, el workflow **falla**, no se saltea. Verificación con curl contra el sitio en vivo después de cada deploy (brief §13). [usuario]
- Nota de la investigación: Cloudflare hoy recomienda Workers + static assets para proyectos nuevos y concentra las features nuevas ahí; Pages sigue soportado. Se eligió Pages por consistencia con los otros 4 sitios; migrar un sitio estático a Workers es poco trabajo si hiciera falta. Fuentes: https://developers.cloudflare.com/workers/static-assets/compatibility-matrix · https://blog.cloudflare.com/pages-and-workers-are-converging-into-one-experience/ [propuesta aceptada]
- Lanzamiento por etapas: primero `noindex` en pages.dev; se indexa cuando el hero esté integrado (vision.md). Después, dominio `santinohicke.com` + `www` con 301, Bulk Redirect de `*.pages.dev`, Crawler Hints y Web Analytics (brief §3). [usuario]
- Archivos: `public/_headers` (cache immutable en `/_astro/*` y `/vendor/*`, `application/wasm`, nosniff, Referrer-Policy, CSP con `wasm-unsafe-eval`) y `public/_redirects` (`/cv`, `/en/cv`, `/github`, `/linkedin`, `/x`). [usuario]

## Autenticación
- No aplica: no hay usuarios ni login. [usuario]

## Observabilidad
- Cloudflare Web Analytics (sin cookies, sin banner). Logs de deploy en GitHub Actions. Lighthouse CI opcional en el cambio de pulido. [usuario]

## Costos y cuentas
- Dominio `santinohicke.com` en Cloudflare Registrar: ~USD 10,5/año (al costo; trackers del 2026-10/11 lo ubican entre 10,44 y 11,17; verificar el precio en vivo al comprar). Lo compra Santino. Fuentes: https://www.cloudflare.com/application-services/products/registrar/buy-com-domains · https://www.whtop.com/plans/cloudflare.com/135912 [usuario]
- Cloudflare Pages, plan gratuito: sobra para un sitio estático personal. GitHub Actions gratis en repo público. Costo mensual: USD 0. [usuario]
- Cuentas: ya existen (Cloudflare y GitHub). [usuario]

## Secretos
- `CLOUDFLARE_API_TOKEN` (permiso "Cloudflare Pages: Edit") y `CLOUDFLARE_ACCOUNT_ID`, como secrets del repo en GitHub. Los carga Santino; el agente no maneja tokens. Nunca en el repo. [usuario]
- Nada de `HOMELAB_MASTER_CONTEXT.md` entra al repo ni se lee. [usuario]

## Dirección visual (restricción para el cambio "dirección visual")
- Las variantes respetan lo decidido en el brief §10: un solo acento cálido, todo redondeado, títulos enormes, claro y oscuro, footer con estética de placa negra mate y plateada, y el ESP32 3D negro. Varían solo el tono del acento, las fuentes y los detalles. [usuario]

Sellado: 2026-12-01, OK de Santino ("Sellado"). [usuario]
