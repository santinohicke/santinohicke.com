# Revisión Goldfish: `docs/sdd/vision.md`

**VEREDICTO: NO SE ENTIENDE**

El documento no es autocontenido para implementar el sitio: delega el inventario de contenidos, las reglas visuales, varias restricciones y los criterios de aceptación finales a `docs/sdd/brief.md` y a otros archivos o términos no definidos en esta visión.

## Hallazgos

1. **[Alta] Dependencia crítica de `docs/sdd/brief.md` y referencias externas sin definir (L5, L20–21, L40–41, L49–50, L58, L62).**
   Remite al brief y a fuentes externas para datos y reglas que cambian qué se construye: no enumera los 6 proyectos (L20, L40), los 3 logros ni las charlas (L21, L40), los "criterios de aceptación del brief" exigidos para el MLP (L50), qué define la skill `ui-ux` frente al brief (L58), ni qué es "§11.8 (actualizar los otros 4 sitios al nuevo `@id`)" (L49, L62).

2. **[Alta] Comportamiento y fallbacks de la portada interactiva indefinidos (L19, L28, L45–46, L65–66).**
   Exige "nombre gigante con letras físicas" (`Rapier`, L65), "el cohete de Icarus" desde `crates/icarus-wasm` (`WasmSim`, `WasmController`, `WasmReplay`, L66) y "telemetría en vivo" (L19) a 60 fps en desktop (L46), "simplificada en celu" (L28) y "con todos sus fallbacks" (L45). No define la física/interacción de las letras, si el cohete es controlable o un replay automático, qué variables muestra la telemetría, qué recorta la versión móvil ni qué fallback reemplaza a WASM/WebGL cuando fallan.

3. **[Alta] Prohibiciones inaplicables sin contexto previo (L8, L41, L57).**
   L57 prohíbe "destacar Novate", "presentar AlertAR o Novate como individuales", "publicar nada de `HOMELAB_MASTER_CONTEXT.md`", usar "la URL vieja de LinkedIn" y poner "canonical global". El texto nunca define qué son `Novate`, `AlertAR` o `HOMELAB_MASTER_CONTEXT.md`, cuál es la URL vieja vs. la vigente de LinkedIn, ni qué significa "canonical global" (si prohíbe `<link rel="canonical">` o apuntar múltiples páginas/idiomas a una única URL).

4. **[Alta] Especificación técnica y visual de la placa PCB ausente (L21–22, L49, L57).**
   L21 pide una "sección PCB negra mate que conecta tecnologías y proyectos y termina en el footer" (prohibiendo verde/dorado en L57) y L22 indica que agregar un `.md` actualiza la placa "sin tocar código". No define la tecnología de renderizado (SVG/CSS/Canvas), el algoritmo de trazado dinámico al variar la cantidad de proyectos, su comportamiento en móvil ni cómo convive el negro mate con el modo claro.

5. **[Media] Contrato de datos de los `.md`, JSON-LD y `llms.txt`/`llms-full.txt` incompleto (L20, L22, L29–30, L40).**
   L22 automatiza grilla, página, `sitemap.xml`, `llms.txt` y placa desde un `.md` (y L30 agrega `llms-full.txt`), pero no define el esquema del frontmatter para los campos de L40 ("línea, descripción, stack, capas, links, equipo/rol"), qué subconjunto va en las tarjetas "de a dos" (L20) frente a la página individual, qué regla decide entre `SoftwareSourceCode` y `CreativeWork` en JSON-LD (L29), ni el formato esperado de `llms.txt` y `llms-full.txt`.

6. **[Media] Estrategia de bilingüismo `es/en`, `hreflang` y tema sin JS ambigua (L23, L27, L32, L40, L57).**
   Exige sitio bilingüe `es/en` (L23), `hreflang` correcto (L32), CV `es/en` (L40) y cero dependencia de JS para el contenido (L27, L57), sin definir idioma por defecto, estructura de URLs por idioma, si cada proyecto tiene un `.md` bilingüe o dos archivos, ni qué tema (claro u oscuro) se sirve por defecto cuando `localStorage` está vacío o JS deshabilitado (L32).

7. **[Media] Alcance del MLP indefinido y estado de pendientes inconsistente (L4, L41, L49–50, L68).**
   L49 agrega entregables sin describirlos: "videos en hover", "View Transitions", "404 del cohete", "OG por página" y "`/uses`", y marca todo el ítem como `[agente, menor]` mientras su criterio de éxito (L50) figura como `[usuario]`. Además, L41 y L68 reportan insumos faltantes (capturas 16:10, videos, CV vigente, rol en AlertAR, fecha del taller) sin usar la etiqueta `[PENDIENTE]` definida en L4.

8. **[Media] Criterios de aceptación ambiguos o no verificables al implementar (L31, L34, L45–46, L50).**
   L31/L46/L50 exigen "Lighthouse móvil ≥ 95 en las 4 categorías, en la home" sin aclarar si mide con el hero WASM/Rapier activo ni bajo qué preset; L45 pide "SEO/GEO/AEO completo" sin detallar requisitos adicionales a JSON-LD y `llms.txt`; y L34 ("a las 4 semanas del lanzamiento, buscar 'Santino Hickethier' en Google devuelve el sitio en la primera página") no es verificable durante el desarrollo o deploy.

9. **[Baja] Referencias a rutas y etapas externas sin explicación (L41, L56, L66).**
   Menciona `Desktop/Portfolio/github-readme/assets/` (L41, ruta fuera del árbol del proyecto sin aclarar cómo se ingesta), `AGENTS.md` y "arquitectura" (L56, sin ruta) y "Fase 2" (L66, cuando la sección de hitos solo define `MVD`, `MVP` y `MLP`).
