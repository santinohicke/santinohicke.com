# Constitution

Invariantes del sistema y reglas de gobierno. Cambiarla requiere aprobación explícita del usuario.
Fuentes: vision.md, stack.md y brief.md (§16 "Lo que NO hay que hacer").

## Invariantes
- Todo el texto (nombre en `<h1>`, descripción, proyectos con sus links, logros, contacto y redes) está en el HTML estático: el sitio se lee entero sin JS. [usuario]
- Cero datos inventados: cada número, logro o fecha es trazable al brief o a un repo público. Sin experiencia laboral inventada ni disfrazada. [usuario]
- AlertAR y Novate siempre aparecen como trabajos en equipo; las 6 tarjetas de proyecto son iguales (ninguna destacada). [usuario]
- Nada de `HOMELAB_MASTER_CONTEXT.md` se lee ni se publica (IPs, tailnet, credenciales). [usuario]
- Ningún secreto en el repo. Los tokens de Cloudflare viven solo como secrets de GitHub y los carga Santino. [usuario]
- Sin cookies, trackers ni banners de consentimiento. Analytics solo Cloudflare Web Analytics. [usuario]
- Canonical absoluto por página; nunca uno global a `/`. `@id` de la persona: `https://santinohicke.com/#person`. LinkedIn solo `/in/santinohicke`. [usuario]
- Toda animación respeta `prefers-reduced-motion`. Toda interacción tiene un fallback estático (sin JS, error de WASM, celu, reduced motion). [usuario]
- La física de Icarus no se reescribe ni se modifica: se consume su WASM compilado desde `main`. [usuario]
- No se copia thijs.net ni se hace un brazo robótico. La estética de placa (negro mate, plateado) se limita al footer y al ESP32 3D; nunca verde ni dorada ni de fondo en todo el sitio. [usuario, 2026-12-01]
- El sitio no se indexa (`noindex`) hasta que el hero esté integrado y Santino lo apruebe. [usuario]
- Si falta un secret de deploy, el workflow falla; nunca se saltea en silencio. Un deploy se da por hecho solo tras verificarlo con curl contra el sitio en vivo. [usuario]

## Gobierno
- Santino aprueba: la visión, el stack y la constitution; el prototipo del hero (gate antes de seguir); la dirección visual; quitar el `noindex`; cualquier copy que hable de él (identidad, rol en equipos); y el resultado final de cada cambio de carril 2. [usuario]
- Santino hace: comprar el dominio, cargar los secrets, proveer capturas, CV, foto y datos faltantes. [usuario]
- Requieren OK aparte de Santino: los cambios en otros repos (los 4 sitios, README del perfil, brief §11.8). [usuario]
- El agente decide solo lo menor (reversible en menos de un día, sin costo ni efecto en datos o seguridad) y lo anota como `[agente, menor]`. [usuario]
- Si la skill `ui-ux` sugiere algo distinto al brief, se le propone a Santino; no se aplica sola. [usuario]

## Stack y comandos
- Tests: `npm test` (Vitest) y `npm run test:e2e` (Playwright smoke sobre el build)
- Typecheck o linter: `npm run check` (`astro check` + `tsc --noEmit`) y `npm run format:check` (Prettier)
- Build: `npm run build` (Astro estático → `dist/`)

## Definición de hecho
- Los criterios de aceptación de la spec están verificados con tests automáticos.
- Tests, typecheck y linter pasan.
- `guard.mjs diff` pasa: solo se tocaron los archivos permitidos de la tarea.
- El verifier aprobó y el diff fue revisado.
- La documentación afectada está actualizada.
- Las pantallas nuevas pasaron el anti-generic floor y el checklist de pro-rules de la skill `ui-ux`.

Sellado: 2026-12-01, OK de Santino ("OK"). [usuario]
