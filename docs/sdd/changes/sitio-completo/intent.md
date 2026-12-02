# Intent: sitio-completo

Carril: 1 (sitio estático; varias tareas). Fecha: 2026-12-02. Agrupa los cambios del roadmap `direccion-visual`, `base-sitio`, `seo-geo`, `hero-integracion`, `esp32-contacto`, `extras` y `deploy-staging`.

## Problema
Hay prototipo del hero y contenido validado, pero no hay sitio: nada está online y nadie puede encontrar a Santino ahí.

## Para quién
Recruiters y founders (30 segundos), devs que quieren ver el código, Google y las IAs (vision.md).

## Pedido de Santino (2026-12-02, textual en lo esencial) [usuario]
- Dirección visual **E · Cobalto**: acento azul `#1E40AF`, Space Grotesk 700 (títulos) + Inter (cuerpo) + IBM Plex Mono (mono), fondos fríos (`#F5F7FA` claro / `#0A0D14` oscuro, superficie oscura `#141925`, texto `#0F1420`/`#EEF2F8`, secundario `#5B6474`/`#97A0B0`). Reemplaza el naranja del brief §10.
- Bajada del cohete a 1,25× (queda como está).
- Grilla de fondo apenas visible (como startupsargentina.com/mcp) cuyas líneas brillan levemente en el color de acento alrededor del mouse. Un detallito.
- Las tarjetas aparecen al bajar (scroll reveal).
- Página completa, versión final, con todas las subpáginas: cada proyecto, «documentación», «quién soy», etc.
- AlertAR: incrustar algo de la presentación 3D (https://alertar-presentacion.pages.dev/, código en `Desktop/Github/alertar/presentacion/visual`).
- Cambridge C1: aclarar el puntaje 196.
- Publicarla gratis en `santinohicke.pages.dev` (el `.com` después). Push.
- Santino delegó **todas** las decisiones: el agente va por la recomendada y anota las dudosas en `docs/sdd/dudas.md`. No preguntar.

## Criterio de éxito
Los criterios de aceptación de vision.md que no dependen del dominio propio, en `https://santinohicke.pages.dev`: HTML sin JS con todo el contenido; hero interactivo en desktop, simplificado en celu, estático con reduced motion; JSON-LD válido; robots, sitemap, llms.txt y llms-full.txt en 200; tema claro/oscuro con toggle recordado; bilingüe es/en con hreflang; deploy verificado con curl. Detalle por tarea en tasks.md.

## Fuera de alcance
Dominio `santinohicke.com`, Search Console (necesita la cuenta de Santino), conectar los otros 4 sitios (§11.8), capturas y videos finales (faltan insumos).

## Supuestos y preguntas abiertas
Todas las decisiones dudosas van a `docs/sdd/dudas.md` (Santino delegó y no va a responder).
