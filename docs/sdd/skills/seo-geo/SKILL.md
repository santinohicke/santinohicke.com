# Skill: seo-geo (santinohicke.com)

Fuentes: https://developers.google.com/search/docs/appearance/structured-data/profile-page · https://schema.org/ProfilePage · https://schema.org/Person · https://llmstxt.org · `Desktop/MCP UCA - Front-End/public/robots.txt` (la lista que usan los otros 4 sitios). Fecha: 2026-12-01. El detalle normativo está en brief §11.

## Identidad
- `@id` canónico: `https://santinohicke.com/#person`. Mismo nombre, descripción corta y URLs en todos lados.
- LinkedIn: solo `https://www.linkedin.com/in/santinohicke`.

## JSON-LD
- Home: `@graph` con `ProfilePage` (`mainEntity` → `#person`, `dateModified` = fecha de build) + `Person` (brief §11.2, copiarlo tal cual).
- Proyecto: nodo según el campo `schema` del `.md` (`SoftwareSourceCode`, `WebApplication`, `VideoGame`, `CreativeWork`) con `name`, `description`, `url` (demo), `codeRepository`, `programmingLanguage`, `author: {"@id": "https://santinohicke.com/#person"}`, `dateCreated`, más `BreadcrumbList`.
- `FAQPage` para el bloque de Preguntas.
- Serializar con `JSON.stringify` y reemplazar `<` por `\u003c` antes de inyectar en `<script type="application/ld+json">` (con `set:html`, sin doble escape).
- Tipar con `schema-dts`.

## Meta
- `<title>` y `meta description` (140–160 caracteres) únicos por página; `meta author`; `link rel="author"`.
- **Canonical por página**, absoluto, a `https://santinohicke.com/...` (nunca uno global a `/`). Si `/en/` muestra el fallback español, su canonical apunta a la versión española.
- `hreflang` es, en y `x-default` (→ es) en cada página con traducción.
- Open Graph + Twitter Card con imagen OG 1200×630 por página.
- Un solo `<h1>`, `<main>`, `<nav>`, `<footer>`, `alt` en todas las imágenes.
- Mientras no se indexa: `<meta name="robots" content="noindex">` controlado por una variable de entorno de build (`PUBLIC_INDEXAR`), para sacarlo sin tocar código.

## Archivos para crawlers y LLMs
- `robots.txt`:
```
User-agent: *
Allow: /

# Buscadores con IA y asistentes: bienvenidos
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: Bingbot
Allow: /

Sitemap: https://santinohicke.com/sitemap-index.xml
```
- `/llms.txt` (es) y `/en/llms.txt`: H1 con el nombre, blockquote con quién es, secciones Proyectos (link + 1 línea), Logros, Contacto, Redes. Generado desde las colecciones.
- `/llms-full.txt`: todo el contenido en Markdown plano.
- `/proyectos/<slug>.md`: el Markdown crudo de cada proyecto.

## AEO
- El primer párrafo responde la pregunta (quién es / qué es el proyecto) en una frase.
- Hechos verificables (65 tests, 30 herramientas, 2.º puesto, 6 niveles) en vez de adjetivos. Nada inventado.
