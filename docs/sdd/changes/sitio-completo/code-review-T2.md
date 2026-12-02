# Code review T2 (verifier)

Veredicto: **APRUEBA** (0 bloqueantes).

## Comandos (en el worktree t2)

| Comando | Resultado |
| --- | --- |
| `npm run check` | 0 errores, 0 warnings (89 archivos) |
| `npm run format:check` | OK |
| `npm test` | 9 archivos, 129 tests pasan |
| `npm run build` | 15 páginas, sitemap-index creado |
| `CI=1 PORT=4412 npm run test:e2e` | 68 pasan |

## Criterios -> evidencia (revisado en `dist/`)

| Criterio | Cumple | Evidencia |
| --- | --- | --- |
| Canonical absoluto por página, nunca global a `/` | Sí | `/`→`…/`, `/en/`→`…/en/`, `/proyectos/icarus/`→`…/proyectos/icarus/`, `/en/projects/icarus/`→`…/en/projects/icarus/` |
| hreflang es/en/x-default | Sí | en las 4 páginas; x-default = versión es; proyecto es↔en cruzado (`/proyectos/icarus/` ↔ `/en/projects/icarus/`) |
| hreflang en sitemap incl. `/proyectos` ↔ `/en/projects` | Sí | `sitemap-0.xml`: 14 URLs, cada proyecto con es/en/x-default cruzados; sin `/404/` |
| OG + Twitter con imagen por página | Sí | `og:image` distinto por página (`/og/home.png`, `/og/en/projects/icarus.png`…), `twitter:card=summary_large_image`; description 150–158 chars |
| JSON-LD parsea; ProfilePage + Person | Sí | home es/en: `ProfilePage#…/#profilepage` + `Person` con `@id` `https://santinohicke.pages.dev/#person`; sameAs incluye `https://www.linkedin.com/in/santinohicke` |
| Nodo por proyecto + BreadcrumbList | Sí | icarus es/en: `VideoGame#…/#project` + `BreadcrumbList` |
| robots.txt: crawlers IA + Sitemap | Sí | GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended, Applebot-Extended, Bingbot; `Sitemap: …/sitemap-index.xml` |
| llms.txt (llmstxt.org) | Sí | `# Nombre`, `> resumen`, secciones `##` con listas de enlaces; también `/en/llms.txt`, `/llms-full.txt`, `/proyectos/<slug>.md` |
| Sin noindex | Sí | home, en, proyectos y `_headers` sin noindex; solo 404.html lo lleva (correcto) |
| CSP no rompe hero ni tema | Sí | `script-src 'self' 'sha256-UZhO…' 'wasm-unsafe-eval'`; el único script inline ejecutable de todo `dist/**/*.html` tiene exactamente ese hash; sin handlers `on*=`; resto de scripts son `/_astro/*.js`; e2e (hero/tema) pasan |
| `_headers` / `_redirects` | Sí | immutable en `/_astro/*`, wasm content-type, nosniff, Referrer-Policy; /cv, /en/cv, /github, /linkedin, /x |
| 404 con reduced motion | Sí | e2e `seo.spec.ts:136` con `reducedMotion: "reduce"` pasa; 404 devuelve 404 y lleva noindex |

## Bloqueantes

Ninguno.

## Mejoras (no rechazan)

1. `SITE_URL` por defecto es `https://santinohicke.pages.dev`, y `public/robots.txt` tiene el `Sitemap:` fijo. Al migrar al `.com` hay que editarlo a mano (ya anotado en T2-notas #2).
2. `og:image` de la 404 apunta a `/og/home.png` (aceptable).
3. `/en/llms.txt` y las páginas `.md` solo existen en es para el `.md`; no hay `.md` para en (no pedido).
