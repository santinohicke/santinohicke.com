# Revisión Challenger — `docs/sdd/vision.md`

**VEREDICTO: NO SOSTIENE**

Entrada revisada: `docs/sdd/vision.md` (68 líneas). Se identifican 4 objeciones bloqueantes y 4 mejoras, ordenadas por impacto.

---

## Objeciones BLOQUEANTES

### 1. Falta el esquema de rutas bilingües (`es`/`en`), su idioma raíz y la relación con `localStorage` y el SEO sin JS
- **Evidencia:** L23 ("Bilingüe es/en"), L32 ("Toggle de tema recordado en `localStorage`; `hreflang` correcto"), L57 (prohibido "contenido que dependa de JS" y "canonical global").
- **Objeción:** No está decidido qué idioma responde en `/` (`es` o `en`), cómo se estructuran las URLs por idioma ni si el idioma elegido se persiste o redirige en cliente. Esta decisión cambia el árbol de rutas, el `sitemap.xml`, las etiquetas `hreflang`, los `@id`/canonical del JSON-LD y el comportamiento para crawlers sin JS.

### 2. Contradicción sin resolver entre hero obligatorio con Rapier + Rust/WASM en el MVP y "Lighthouse móvil ≥ 95" + "simplificada en celu"
- **Evidencia:** L28 ("Portada interactiva en desktop, simplificada en celu, estática con `prefers-reduced-motion`"), L31 y L46 ("Lighthouse móvil ≥ 95 en las 4 categorías, en la home"), L45 ("No se lanza sin el hero"), L65 ("Riesgo alto: la portada (Rapier + WASM de Icarus a 60 fps, peso total, compatibilidad con Lighthouse ≥ 95)"), L66 (supuesto aún no verificado sobre `crates/icarus-wasm`).
- **Objeción:** No está definido qué es "simplificada en celu" ni bajo qué condición se omite o descarga el bundle WASM/física en móvil. Si móvil descarga o ejecuta parte del runtime físico, arriesga el criterio de Lighthouse móvil ≥ 95; si son dos vistas separadas, falta definir el criterio exacto de corte antes de construir. Además, no hay presupuesto definido de peso ni dispositivo de referencia para "60 fps en desktop".

### 3. Alcance del MVP sobredimensionado: acoplar el lanzamiento al hero físico cuando el problema central no lo requiere
- **Evidencia:** L8 (objetivo: página canónica para recruiters, devs, Google e IAs), L12 ("Tienen 30 segundos"), L18 ("Mostrar en 30 segundos quién es, qué hizo y cómo contactarlo"), L45 ("No se lanza sin el hero"), L65-66 (riesgo alto y supuesto técnico sin verificar).
- **Objeción:** El problema real descrito (existir como fuente canónica en buscadores/IAs y presentar perfil y proyectos en 30 segundos) se resuelve con el sitio estático, los 6 proyectos, JSON-LD, `llms.txt` y contacto. Condicionar todo el lanzamiento del MVP ("No se lanza sin el hero") a una portada de riesgo alto con física en Rust/WASM bloquea la entrega de valor principal y la validación temprana de indexación. Recortar el hero físico del MVP (dejándolo para el MLP) es una alternativa más simple y directa para el problema planteado.

### 4. Regla de "un `.md` y un push = aparece en grilla, página, sitemap, llms.txt y placa" incompatible o indefinida frente a bilingüismo y la PCB
- **Evidencia:** L21 ("sección PCB negra mate que conecta tecnologías y proyectos y termina en el footer"), L22 ("Agregar un proyecto = un `.md` y un push: aparece en grilla, página, sitemap, llms.txt y placa sin tocar código"), L23 ("Bilingüe es/en").
- **Objeción:** Al ser un sitio bilingüe, no se especifica si un solo `.md` contiene ambos idiomas o si cada proyecto requiere dos archivos. Más importante: no se define cómo una sección visual tipo placa PCB que "conecta tecnologías y proyectos" (L21) puede incorporar un proyecto nuevo "sin tocar código" (L22). Sin resolver ese contrato, cambia la estructura de datos del proyecto y el diseño mismo de la sección PCB.

---

## Objeciones de MEJORA

### 5. Footer del MVP sin definir al diferir la placa PCB al MLP
- **Evidencia:** L21 ("sección PCB negra mate que conecta tecnologías y proyectos y termina en el footer"), L45 (MVP no incluye la placa PCB), L49 (MLP: "Qué suma: la placa PCB con footer").
- **Objeción:** Si la placa PCB recién entra en el MLP, el MVP queda sin definición de qué contiene y cómo se presenta su footer.

### 6. Datos de MVD incompletos e inconsistencia de proporción en imágenes placeholder
- **Evidencia:** L40-41 ("los 6 proyectos... 3 logros... `Desktop/Portfolio/github-readme/assets/` (placeholders 800×420), y lo que provea Santino (capturas 16:10, CV vigente, rol en AlertAR, fecha del taller)"), L42 ("cero datos inventados"), L57 (prohibido inventar datos), L68 ("faltan capturas y videos finales").
- **Objeción:** Los placeholders citados (800×420, proporción ~1.90:1) no coinciden con las capturas definitivas (16:10, equivalente a 800×500). Además, `vision.md` no nombra explícitamente cuáles son los 6 proyectos ni los 3 logros, ni define qué ocurre en el MVP si faltan el "rol en AlertAR", la "fecha del taller" o el "CV vigente" sin violar la restricción de cero datos inventados.

### 7. Métricas de éxito fuera de control o sin método de verificación
- **Evidencia:** L14 (Google y las IAs tienen que entender quién es), L30 (`llms.txt` y `llms-full.txt` responden 200), L34 ("a las 4 semanas del lanzamiento, buscar 'Santino Hickethier' en Google devuelve el sitio en la primera página"), L46 ("60 fps en desktop"), L49 y L62 (actualizar los otros 4 sitios de §11.8 en MLP / fuera de alcance).
- **Objeción:** Rankear en primera página a las 4 semanas depende de autoridad externa y backlinks, mientras que la actualización de los otros 4 sitios está marcada fuera de alcance (L62) o postergada al MLP (L49). Que `llms.txt` devuelva HTTP 200 (L30) no verifica comprensión ni citación por parte de IAs (L14). Y "60 fps en desktop" (L46) no especifica hardware, navegador ni carga de escena para evaluarlo de forma objetiva.

### 8. Referencias opacas al brief (`§11.8`, "criterios de aceptación del brief") y definición abierta de contacto/CV
- **Evidencia:** L18 ("cómo contactarlo"), L40 ("email", "CV es/en"), L49-50 ("§11.8", "todos los criterios de aceptación del brief cumplidos"), L57 ("contenido que dependa de JS" prohibido), L62 ("actualizar los otros 4 sitios al nuevo `@id`").
- **Objeción:** `vision.md` depende de secciones no autocontenidas del brief (`§11.8` y sus criterios de aceptación) para delimitar el cierre del MLP, y no precisa cómo se entrega el CV bilingüe (archivo descargable vs. página HTML) ni cómo se expone el email en un sitio público sin JS frente a scraping.
