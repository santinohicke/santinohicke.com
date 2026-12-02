# Roadmap: santinohicke.com

Un cambio por línea, con el formato: nombre: objetivo en una línea | Carril: 0, 1 o 2.
El primer cambio es siempre el andamiaje (repo, estructura, tests, linter, CI). Lo más riesgoso o incierto va temprano.
Fecha: 2026-12-01. Carriles: todo es carril 1 (sitio estático de una persona, sin datos de usuarios, sin auth ni plata). El deploy expone el sitio a internet, pero sin backend ni datos; si Santino prefiere carril 2 para `deploy-staging`, se sube.

Estado al 2026-12-02: hechos `andamiaje`, `prototipo-hero` (+ `hero-ajuste`), `contenido` y `sitio-completo` (agrupa `direccion-visual`, `base-sitio`, `seo-geo`, `deploy-staging`, `hero-integracion`, `indexar` sin Search Console, `esp32-contacto` y parte de `extras`). Online en https://santinohicke.pages.dev. Falta: Search Console/Bing (cuenta de Santino), `media-tarjetas` (capturas y videos), `lanzamiento` (dominio) y `conectar-sitios`.

## MVD
- andamiaje: Astro 7 + TS estricto + Prettier + Vitest + Playwright + CI en GitHub Actions corriendo en verde sobre una página vacía; repo `santinohicke/santinohicke.com` | Carril: 1
- prototipo-hero: en `/lab/hero` (fuera del sitemap), letras con Rapier + cohete de Icarus en WASM (`sync-icarus.mjs` desde `main`) + empuje del escape + telemetría; medir fps (notebook de Santino y CPU 4x) y peso. **Gate: Santino lo aprueba o se replantea la portada** (va temprano porque es lo más riesgoso) | Carril: 1
- contenido: los 6 proyectos (es) y los 3 logros como `.md` validados por Zod, datos solo del brief y los README; placeholders de imagen recortados a 16:10; `ahora.md`; insumos faltantes marcados | Carril: 1

## MVP
- direccion-visual: 2 o 3 variantes que respetan brief §10 (varían solo tono del acento, fuentes y detalles) hechas con la skill `ui-ux`; Santino elige; quedan los tokens finales en `tokens.css` | Carril: 1
- base-sitio: layout, nav de pastilla, home (intro, ahora, marquee, grilla de 6 tarjetas, logros, contacto, footer simple), páginas de proyecto, i18n es/en con fallback, tema claro/oscuro sin flash | Carril: 1
- seo-geo: meta y canonical por página, hreflang, JSON-LD (ProfilePage, Person, proyectos, FAQ), robots.txt, sitemap, llms.txt, llms-full.txt, `.md` crudos, `_headers` y `_redirects` | Carril: 1
- deploy-staging: proyecto `santinohicke` en Cloudflare Pages, workflow que falla sin secrets, previews de PR, `noindex` activo, verificación con curl en vivo | Carril: 1
- hero-integracion: el hero aprobado entra en la home como isla diferida con todos sus fallbacks (sin JS, WASM caído, celu con replay, reduced motion); Lighthouse móvil ≥ 95 | Carril: 1
- indexar: con el OK de Santino, sacar el `noindex` (`PUBLIC_INDEXAR`), Search Console y Bing, enviar sitemap y pedir indexación de home, Icarus y UCA MCP | Carril: 1

## MLP
- esp32-contacto: ESP32 negro en 3D rotable en la sección de contacto (port de `crearESP32()` de AlertAR, `.glb` optimizado, póster de fallback, crédito CC-BY-SA) y footer con estética de placa | Carril: 1
- media-tarjetas: capturas 16:10 finales, videos en hover, marcos de navegador/terminal, View Transitions tarjeta → página | Carril: 1
- extras: 404 del cohete estrellado, OG por página, mensaje en consola, `/uses` (si Santino lo confirma), stats de GitHub, versión en inglés de los proyectos | Carril: 1
- lanzamiento: dominio `santinohicke.com` (lo compra Santino), `www` → 301, redirect de `*.pages.dev`, Crawler Hints, Web Analytics, `SITE_URL` final, curl en vivo | Carril: 1
- conectar-sitios: con el OK de Santino, un commit por repo en los 4 sitios y el README del perfil (nuevo `@id`, link al sitio, brief §11.8) | Carril: 1
