# Intent: contenido

Carril: 1. Fecha: 2026-12-02. Fuentes: brief.md §1, §6, §7, §9 («Ahora»), §12 (esquema); arquitectura.md «Modelo de datos»; constitution.md (cero datos inventados, equipo); vision.md (MVD).

## Problema
El sitio no tiene datos: sin los 6 proyectos, los logros y el perfil como contenido validado no se puede construir ninguna página. Es el MVD.

## Para quién
Los cambios `base-sitio` y `seo-geo`, que van a leer estas colecciones. Al final, recruiters, devs, Google y las IAs.

## Criterio de éxito
1. `src/content.config.ts` con las colecciones y esquemas Zod de arquitectura.md («Modelo de datos»): `proyectos` (es, obligatoria), `proyectosEn` (opcional, parcial), `logros`, `ahora`. Un frontmatter inválido rompe el build.
2. 6 proyectos en `src/content/proyectos/`: `uca-mcp`, `icarus`, `tex-ai`, `alertar`, `homelab`, `novate`, con `orden` 1–6 en el orden del brief §6, stack, capas, links, `equipo` (true en AlertAR y Novate, con `rol` vacío y marcado como faltante), `schema` y `media` (imagen de arranque).
3. El cuerpo de cada proyecto sigue la plantilla del brief §6 (el problema, cómo funciona, decisiones técnicas, qué salió mal, resultados) **solo con hechos** del brief y de los README / `llms.txt` / docs públicos de cada repo (GitHub de santinohicke). Una sección sin fuente se omite y se anota en `docs/sdd/changes/contenido/faltantes.md` (qué falta y a quién pedírselo). Cada número tiene fuente (anotada en `faltantes.md` o en un comentario del frontmatter).
4. 3 logros en `src/content/logros/`: Dev3pack 2.º puesto (con imagen `Desktop/Portfolio/podio-novate.png` copiada), taller SDD/IDD de la UCA (noviembre 2026, como **participante**; fecha exacta faltante) y Cambridge C1 Advanced. El promedio de la UCA **no** va.
5. `src/content/ahora.md`: Novate en la aceleradora de Dev3pack; lo próximo en Icarus es el agente de RL.
6. `src/data/perfil.ts`: nombre, `alternateName`, `@id` `https://santinohicke.com/#person`, línea de identidad provisoria del brief §5, email, redes (GitHub, LinkedIn `/in/santinohicke`, X) y contactos.
7. Imágenes de arranque copiadas de `Desktop/Portfolio/github-readme/assets/` a `src/assets/proyectos/<slug>/cover.jpg` (Homelab sin imagen: marcado en `faltantes.md`).
8. `src/lib/content.ts`: `getProyectos(locale)` ordenado por `orden`, con fallback al español y `esFallback`; `getLogros()`. Tests Vitest: hay 6 proyectos con `orden` único; AlertAR y Novate tienen `equipo: true`; todos los links son URLs https válidas; ningún archivo contiene la URL vieja de LinkedIn; el fallback en inglés funciona con un fixture.
9. Tono del brief §1: chill, directo, frases cortas, sin slop ni clichés. Pasan check, format:check, test, build y test:e2e; CI en verde.

## Fuera de alcance
Páginas, componentes, i18n de rutas, SEO, traducciones al inglés (la colección existe vacía), capturas finales.

## Supuestos y preguntas abiertas
- Homelab: solo los README públicos de `homelab-infrastructure` y `homelab-dashboard`. **Prohibido** leer `HOMELAB_MASTER_CONTEXT.md` o cualquier archivo con IPs o credenciales.
- Faltan de Santino: su parte en AlertAR y en Novate, fecha exacta del taller, capturas finales, foto del homelab.
