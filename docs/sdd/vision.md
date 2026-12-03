# Visión: santinohicke.com (portfolio de Santino Hickethier)

Fecha: 2026-12-01
Origen de cada dato: [usuario] · [propuesta aceptada] · [agente, menor] · [PENDIENTE]
Fuente principal: `docs/sdd/brief.md` (brief escrito por Santino el 2026-12-01). Todo lo marcado [usuario] sale de ahí.
**El brief es anexo normativo de esta visión:** el detalle de cada pieza (interacción del hero, anatomía de tarjetas, esquema de los `.md`, JSON-LD, robots/llms, deploy) vive ahí y se cita por sección (§). Esta visión fija el para qué, el alcance y los criterios; la spec de cada cambio baja el detalle del brief.

## Objetivo
Tener **una página que sea sobre Santino** y que pase a ser la fuente canónica de quién es para recruiters, devs, Google y las IAs. Hoy, si buscás "Santino Hickethier", el AI Overview se arma con LinkedIn y solo aparece ucamcp.com. [usuario]
Identidad: "construyo sistemas de punta a punta, en cualquier capa" (hardware, redes, software, IA), sin encasillarlo en una rama. [usuario] Web3/Solana no va como área propia: fue solo por la Dev3pack (corrección de Santino, 2026-12-02); aparece únicamente en Novate. [usuario]

## Para quién
1. Recruiters y founders de startups (Argentina y remoto global). Tienen 30 segundos. [usuario]
2. Devs e ingenieros que llegan desde X, GitHub o LinkedIn y quieren ver el código. [usuario]
3. Google y las IAs (ChatGPT, Claude, Perplexity, AI Overviews), que tienen que entender quién es y qué hizo. [usuario]
Escala: sitio estático de una persona, sin backend, sin login y sin datos de usuarios. [usuario]

## Qué tiene que poder hacer
- Mostrar en 30 segundos quién es, qué hizo y cómo contactarlo. [usuario]
- Portada interactiva: nombre gigante con letras físicas y el cohete de Icarus (física real en Rust/WASM) aterrizando. [usuario] Sin panel de telemetría (pedido de Santino, 2026-12-02). [usuario]
- 6 proyectos en tarjetas iguales de a dos, cada uno con su página. Orden: UCA MCP · Icarus / Tex AI · AlertAR (en equipo) / Homelab · Novate (en equipo, EdUCA). Datos de cada uno en brief §6. [usuario]
- Logros: 2.º puesto en Argentina en la Dev3pack Global Hackathon 2026 (Novate), asistencia al taller de SDD/IDD en la UCA (nov. 2026, como participante) y Cambridge C1 Advanced (brief §7). [usuario]
- Sección de contacto con un **ESP32 negro en 3D que se puede rotar** (DevKitC armado con modelos reales de KiCad, reusando el de la presentación de AlertAR, en negro) junto a los links de contacto. [usuario, 2026-12-01: reemplaza la placa PCB del brief §8]
- Footer con estética de placa: fondo negro mate y los links (LinkedIn, GitHub, X, Email, CV) como conectores plateados, sin pistas ni chips. [usuario, 2026-12-01]
- Agregar un proyecto = un `.md` en `src/content/proyectos/` (obligatorio) más su traducción opcional en `src/content/proyectos/en/` y un push: aparece en grilla, página, sitemap y llms.txt sin tocar código. Si falta la versión en inglés, `/en/` muestra la española con un aviso. [usuario + propuesta aceptada]
- Bilingüe: español en la raíz (`/`, `/proyectos/<slug>`) e inglés en `/en/` (`/en/projects/<slug>`), con canonical por página y `hreflang` es/en/x-default, todo en el HTML estático (brief §4). [usuario]
- Modo claro y oscuro: sin JS respeta `prefers-color-scheme`; el toggle (que sí necesita JS) se recuerda en `localStorage`. [usuario + agente, menor]

## Cómo sabremos que salió bien
- Online en `santinohicke.com` (o `santinohicke.pages.dev` mientras tanto) con HTTPS. [usuario]
- El HTML sin JS contiene `<h1>` con el nombre, descripción, los 6 proyectos con links, logros, contacto y redes. [usuario]
- Portada interactiva en desktop: 60 fps sostenidos en la notebook de Santino con Chrome, y ≥ 30 fps con CPU throttling 4x en DevTools. [propuesta aceptada]
- En celu (< 768 px o touch): letras con física + cohete solo con autopilot o replay grabado, sin "Tomar el control". Con `prefers-reduced-motion`: composición estática. Sin JS o si falla el WASM: `<h1>` estático + póster del cohete (brief §5, Fallbacks). [usuario]
- JSON-LD válido (Rich Results Test y Schema Validator): `ProfilePage` + `Person` en la home, `SoftwareSourceCode`/`CreativeWork` por proyecto. [usuario]
- `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt` responden 200. [usuario]
- Lighthouse móvil ≥ 95 en las 4 categorías, en la home, con el JS/WASM del hero cargado de forma diferida (isla `client:visible`/`client:idle`, nunca bloquea el LCP). [usuario]
- Toggle de tema recordado en `localStorage`; `hreflang` correcto. [usuario]
- Deploy automático en cada push a `main`, verificado con curl contra el sitio en vivo. [usuario]
- Señal de negocio (se mide en producción, no en dev): a las 4 semanas de indexar `santinohicke.com` y de enlazarlo desde los otros 4 sitios y las redes (brief §11.8), buscar "Santino Hickethier" en Google devuelve el sitio en la primera página. [propuesta aceptada]

## Hitos
MVD (Minimum Viable Data) = los datos mínimos que el proyecto necesita para funcionar: qué datos hacen falta, de dónde salen y en qué estado de calidad. MVP = lo mínimo para que un usuario real resuelva el problema y podamos aprender. MLP = lo mínimo para que quieran usarlo, con la experiencia cuidada.

### MVD
- Qué datos: perfil (nombre, línea de identidad, redes, email), los 6 proyectos nombrados arriba (línea, descripción, stack, capas, links, equipo/rol), los 3 logros, una imagen por proyecto, CV es/en. [usuario]
- De dónde salen: el brief, los README y `llms.txt` de cada repo, `Desktop/Portfolio/github-readme/assets/` (placeholders 800×420, ~1.9:1: se recortan a 16:10 hasta tener las capturas finales), y lo que provea Santino (capturas 16:10, CV vigente, rol en AlertAR, fecha del taller). [usuario]
- Éxito: cero datos inventados; cada número es trazable a un repo o al brief. [usuario]
- Faltan (los provee Santino, brief §15): capturas 16:10 y loops, CV vigente es/en, su parte en AlertAR, fecha exacta del taller, si va el promedio y la foto. Mientras falten, el dato no se publica o va un placeholder. [usuario; insumo faltante, no bloquea el arranque]

### MVP
- Qué incluye: la portada interactiva (letras con física + cohete de Icarus + telemetría, con todos sus fallbacks) **y** la base de contenido: Astro estático con los 6 proyectos y sus páginas, logros, intro, i18n, tema claro/oscuro, SEO/GEO/AEO completo footer simple con los links de contacto, y deploy a `santinohicke.pages.dev`. [usuario]
- Cómo se lanza: la base se deploya temprano a `santinohicke.pages.dev` con `noindex`, para probar deploy, SEO y Lighthouse en vivo. Se indexa (se saca el `noindex` y se envía a Search Console) recién cuando el hero está integrado. [propuesta aceptada]
- Éxito: el prototipo del hero cumple los fps de arriba y Santino lo aprueba; sitio indexado en Google Search Console; JSON-LD válido; Lighthouse móvil ≥ 95. [usuario]

### MLP
- Qué suma: el ESP32 3D en la sección de contacto y el footer con estética de placa (reemplaza al footer simple), videos en hover, View Transitions, 404 del cohete, OG por página, `/uses`, dominio propio y lanzamiento (Search Console, Bing y §11.8: que los otros 4 sitios apunten al nuevo `@id` de Santino). Detalle de cada extra en brief §9. [agente, menor]
- Éxito: todos los criterios de aceptación del brief cumplidos en `santinohicke.com`; Lighthouse sigue ≥ 95. [usuario]

## Restricciones
- Presupuesto: dominio ~USD 10/año en Cloudflare Registrar; todo lo demás en planes gratuitos. La compra la hace Santino. [usuario]
- Equipo: Santino + agentes. Los secrets de Cloudflare los carga Santino; el agente no maneja tokens. [usuario]
- Plazo: sin fecha; se avanza por fases. [usuario]
- Experiencia con el stack: Astro, "algo" (lo probó o vio ejemplos). Documentar las convenciones del framework en AGENTS.md y arquitectura. [usuario]
- Prohibido (brief §16) [usuario]:
  - copiar thijs.net (sitio con un brazo robótico que reordena letras) o cualquier brazo robótico;
  - una estética de placa verde o dorada, o como fondo de todo el sitio (solo el footer y el ESP32 la usan);
  - destacar Novate como proyecto principal (las 6 tarjetas son iguales);
  - presentar AlertAR o Novate como individuales (fueron en equipo);
  - encasillarlo en una rama ("AI Engineer", etc.);
  - inventar métricas, logros, empleos o experiencia laboral (hoy no tiene experiencia formal);
  - copy con slop o clichés de LinkedIn;
  - contenido que dependa de JS para verse;
  - cookies, trackers o banners de consentimiento;
  - publicar nada de `HOMELAB_MASTER_CONTEXT.md` (archivo local con IPs y credenciales; ni siquiera se lee);
  - la URL vieja de LinkedIn (`/in/santino-hickethier-225589216`); la vigente es `/in/santinohicke`;
  - un canonical global que apunte todas las páginas a `/`;
  - animaciones que no respeten `prefers-reduced-motion`.
- Todo lo visual se hace con la skill `ui-ux` de Santino; lo decidido en el brief manda sobre la skill. [usuario]

## Fuera de alcance
- Backend, login, base de datos, formularios con datos de usuarios, blog. [usuario / agente, menor]
- Las tareas de §11.8 (actualizar los otros 4 sitios al nuevo `@id`) son cambios aparte, con el OK de Santino. [usuario]

## Riesgos y supuestos
- Riesgo alto: la portada (Rapier + WASM de Icarus a 60 fps, peso total, compatibilidad con Lighthouse ≥ 95). Se mitiga con un prototipo aislado y un gate de aprobación antes de seguir. [usuario]
- Supuesto: `crates/icarus-wasm` (crate del repo Icarus que compila la física a WebAssembly) en la rama `main` de Icarus expone `WasmSim`, `WasmController` y `WasmReplay` como dice el brief. A verificar en el prototipo del hero. [agente, menor]
- Supuesto: el nombre de proyecto `santinohicke` en Cloudflare Pages está libre; si no, `santinohicke-web`. [usuario]
- Riesgo: faltan capturas y videos finales; se arranca con placeholders. [usuario]

Sellado: 2026-12-01, OK de Santino ("Sellamos"). [usuario]
