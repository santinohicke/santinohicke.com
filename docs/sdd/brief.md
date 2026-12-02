# Portfolio de Santino Hickethier: brief completo para construirlo

> **Para el agente que lee esto (T3 Code):** este es un **proyecto nuevo**. Seguí el protocolo de `~/.agents/kickoff.md` y usá este documento como insumo. No resume una spec cerrada: casi todo está decidido, pero las cosas marcadas como **[DECIDIR]** son del usuario. Preguntá antes de inventarlas. No inventes datos, métricas ni logros que no estén acá o en los repos enlazados. **Para todo lo visual usá la skill `ui-ux` de Santino** (ver §10, "Skill de diseño obligatoria").
>
> Escrito el 2026-12-01 a partir de varias conversaciones con Santino.

---

## 0. Resumen en 10 líneas

- **Qué:** el sitio personal de Santino Hickethier, estudiante de Ingeniería Informática en la UCA (Buenos Aires).
- **Dónde:** `santinohicke.com` (a comprar) con respaldo en `santinohicke.pages.dev`, en Cloudflare Pages.
- **Identidad:** *"construyo sistemas de punta a punta, en cualquier capa"*: hardware, redes, software, IA y Web3. **No lo encasilles** en una sola rama, porque todavía no decidió para dónde va.
- **Portada:** su nombre gigante, con letras que tienen física (se pueden agarrar y tirar), y el cohete de su proyecto **Icarus**, con su física real en Rust/WASM, aterrizando encima, con telemetría en vivo.
- **Proyectos:** 6 tarjetas grandes de a dos por fila, todas iguales, cada una con un header de imagen o video.
- **Sección PCB:** una placa **negra mate con pistas plateadas** que une las tecnologías con los proyectos y se enciende con el scroll. Termina en el footer.
- **Estética:** limpia, redondeada, títulos enormes, un solo acento naranja, modo claro y oscuro.
- **Contenido escalable:** un proyecto nuevo es un archivo Markdown.
- **SEO/GEO/AEO serio:** este sitio pasa a ser **la fuente canónica de quién es Santino** para Google y para las IAs.
- **Orden de construcción:** primero un prototipo del cohete con las letras (lo riesgoso), después el contenido, al final la placa y el pulido.

---

## 1. Quién es Santino

- **Nombre completo:** Santino Hickethier
- **Usuario en todos lados:** `santinohicke`
- **Edad:** 20. Vive en CABA, Argentina.
- **Estudia** Ingeniería Informática en la **Pontificia Universidad Católica Argentina (UCA)**, Facultad de Ingeniería y Ciencias Agrarias, Buenos Aires.
- **Le interesa:** IA y agentes, sistemas de control y robótica, electrónica (ESP32), redes e infraestructura (homelab), Web3 (Solana). Todavía no eligió una rama: quiere trabajar de algo que le guste, y le gustan cosas de varias.
- **Idiomas:** español (nativo) e inglés (certificado **Cambridge C1 Advanced**; está en `Desktop/Portfolio/C1_Advanced.pdf`).

### Redes y contacto (usar exactamente estos)
| Red | URL |
|---|---|
| GitHub | https://github.com/santinohicke |
| LinkedIn | https://www.linkedin.com/in/santinohicke |
| X | https://x.com/santinohicke |
| Email | santinohick@gmail.com |

> La URL vieja de LinkedIn (`/in/santino-hickethier-225589216`) **ya no se usa**.

### Tono de los textos
- Chill, directo y concreto. Frases cortas.
- **Nada de slop ni clichés de LinkedIn**: sin "apasionado por la tecnología", "transformando ideas en realidad", "en el mundo actual", emojis de cohete en cada línea, etc.
- Nada de métricas inventadas. Si un número no está en este doc o en el repo, no va.
- No metas UCA MCP en todos lados: cada proyecto en su lugar.
- Contá decisiones técnicas reales y qué salió mal. Eso diferencia más que los adjetivos.

---

## 2. Para quién es y cómo sabemos que funciona

**Público, en orden:**
1. Recruiters y founders de startups (Argentina y remoto global). Tienen 30 segundos.
2. Devs e ingenieros que entran desde X, GitHub o LinkedIn y quieren ver el código.
3. Google y las IAs (ChatGPT, Claude, Perplexity, AI Overviews), que tienen que entender quién es y qué hizo.

**Escala:** sitio estático personal de una persona, sin backend, sin login y sin datos de usuarios.

### Criterios de aceptación (verificables)
- [ ] El sitio está online en `santinohicke.com` (o, mientras se compra el dominio, en `santinohicke.pages.dev`) con HTTPS.
- [ ] El HTML servido, **sin ejecutar JS**, contiene: nombre completo en `<h1>`, la descripción, los 6 proyectos con sus links, logros, contacto y redes.
- [ ] La portada interactiva (cohete y letras) funciona en desktop; en el celu, versión simplificada; con `prefers-reduced-motion`, imagen estática.
- [ ] Agregar un proyecto = crear **un** archivo `.md` en `src/content/proyectos/` y hacer push. Aparece en la grilla, tiene su página, entra al sitemap, al `llms.txt` y a la placa PCB sin tocar código.
- [ ] JSON-LD válido en el [Rich Results Test](https://search.google.com/test/rich-results) y en el [Schema Validator](https://validator.schema.org/): `ProfilePage` + `Person` en la home y `SoftwareSourceCode`/`CreativeWork` en cada proyecto.
- [ ] `robots.txt`, `sitemap.xml`, `llms.txt` y `llms-full.txt` responden 200.
- [ ] Lighthouse móvil ≥ 95 en Performance, Accesibilidad, Buenas prácticas y SEO, medido en la home con la portada cargada de forma diferida.
- [ ] Modo claro y oscuro: respeta `prefers-color-scheme` y tiene un toggle que se recuerda en `localStorage`.
- [ ] Bilingüe es/en, con `hreflang` correcto.
- [ ] Deploy automático en cada push a `main` (GitHub Actions + Wrangler) **y verificado con curl contra el sitio en vivo**.

---

## 3. Dominio y hosting

- **Recomendado:** comprar `santinohicke.com` en **Cloudflare Registrar** (al costo, alrededor de USD 10 por año). **[DECIDIR]** La compra la hace Santino, no el agente.
- **Proyecto de Cloudflare Pages:** `santinohicke`, que da `santinohicke.pages.dev`. Verificar que el nombre esté libre; si no, `santinohicke-web`.
- Cuando exista el dominio:
  - Agregarlo en Pages → Custom domains: `santinohicke.com` y `www.santinohicke.com`. `www` redirige 301 a la raíz.
  - Redirigir `santinohicke.pages.dev` → `santinohicke.com` con una **Bulk Redirect** de Cloudflare (está documentado como "Redirecting *.pages.dev to a custom domain"), para no tener contenido duplicado.
  - Activar **Crawler Hints** (Caching → Configuration), que avisa a Bing y otros por IndexNow cada vez que cambia algo.
  - Activar **Cloudflare Web Analytics**, que no usa cookies y por eso no necesita banner.

---

## 4. Estructura del sitio

### Rutas
```
/                         home (es)
/en/                      home (en)
/proyectos/<slug>         página de cada proyecto (es)
/en/projects/<slug>       página de cada proyecto (en)
/uses                     (opcional) setup y herramientas, ver §9
/cv                       redirige al PDF del CV (es); /en/cv al de inglés
/404                      página 404 (ver §9)
/llms.txt  /llms-full.txt  /robots.txt  /sitemap-index.xml
/proyectos/<slug>.md      versión Markdown cruda de cada proyecto (para agentes, ver §11)
```

### Orden de las secciones en la home (decidido)
1. **Portada:** el cohete aterriza sobre el nombre (§5).
2. **Intro y "Ahora":** quién es, en 2 líneas, y en qué está este mes.
3. **Proyectos:** 6 tarjetas de a dos (§6).
4. **Logros y charlas** (§7).
5. **La placa PCB:** cómo se conecta todo (§8).
6. **Footer:** el borde de la misma placa, con los links como conectores (§8).

> Los logros van **antes** de la placa a propósito: así la placa queda pegada al footer y se leen como una sola pieza. Bajás, la corriente recorre las pistas y termina en los conectores de contacto. Lo último que hace la página es llevarte a hablar con él.

### Navegación
- **Barra flotante en forma de pastilla**, centrada arriba, con fondo translúcido y blur (como en startupsargentina.com/mcp).
- Ítems: Proyectos · Logros · Contacto · `ES/EN` · botón de tema (sol/luna).
- En el celu: logo + botón de menú.

---

## 5. Portada: el cohete y las letras (la pieza estrella)

### Concepto
El sitio arranca con **"SANTINO HICKETHIER" en letras enormes**. Cada letra es un cuerpo físico: la podés agarrar con el mouse, arrastrar y tirar; rebota y queda desparramada. El **cohete de Icarus** baja desde arriba y aterriza solo, con su **autopiloto PID real**, sobre una plataforma integrada a la composición del nombre. En un costado, un panel chico muestra la **telemetría en vivo** como un osciloscopio: altura, velocidad vertical, empuje, ángulo y error del PID.

Debajo, la línea de identidad (copy sugerido, **[DECIDIR]** el final):
> *Estudiante de Ingeniería Informática en la UCA. Construyo sistemas de punta a punta: hardware, redes, software e IA.*

### Por qué así
- **No es una animación de adorno: es su propio código corriendo.** Icarus es un problema de control (PID, sensores con delay y ruido, fallas de motor), el puente entre software y robótica que le interesa.
- **Inspiración (no copiar):** https://thijs.net/ tiene un brazo robótico 3D (el SO-101 de LeRobot, en Three.js, con un planificador de movimiento en un web worker) que reordena las letras del nombre. **NO hagas un brazo robótico ni nada que se parezca a ese sitio.** La lección que tomamos es otra: lo interactivo tiene que ser el mundo del dueño, y el de Santino es Icarus.

### Interacción
- **Al cargar:** primero se pinta el `<h1>` real como texto HTML, para el SEO y por si el JS falla. Cuando carga el JS, las letras pasan a la física sin salto visual.
- **Letras:** se arrastran con mouse o touch y se tiran con la velocidad que llevaban. Gravedad suave y piso invisible.
- **Botón "Reordenar"**, chico, que aparece cuando las letras están desordenadas: vuelven a su lugar con una animación de resorte. *Nada de brazo robótico.*
- **Cohete:** cuando el usuario baja a la portada, el cohete desciende con el autopilot `pid` y aterriza. Loop: a los ~4 s de aterrizar, despega o se reinicia con otra semilla (viento distinto).
- **El escape del motor empuja las letras**, con acoplamiento de una sola vía: un cono de fuerza debajo de la tobera les aplica impulso, y las letras no afectan al cohete. Así queda vivo sin tocar la física de Icarus.
- **Botón "Tomar el control"** (desktop): flechas y WASD controlan el cohete, como en el juego. "Soltar" devuelve el control al autopilot.
- **Panel de telemetría:** estilo instrumento, en JetBrains Mono, con 4 o 5 valores y una mini gráfica que se desplaza.
- **Al hacer scroll** fuera de la portada, la simulación se **pausa** (IntersectionObserver), para no gastar CPU.

### Técnica
- **Física del cohete: la de Icarus, sin reescribirla.**
  - El crate `crates/icarus-wasm` expone `WasmSim` (arranca con un nombre de configuración, `"easy"`, `"storm"`, etc., y una semilla), `WasmController` (`"pid"`) y `WasmReplay` (reproduce un vuelo grabado y validado).
  - Mirá `Desktop/Icarus/web/src/sim.ts`: es el wrapper TS que ya usa el juego. Y `render.ts` y `telemetry.ts` para ver cómo dibuja.
  - Build: en `Desktop/Icarus/web`, `npm run wasm` (cargo con target `wasm32-unknown-unknown` + `wasm-bindgen --target web`). Produce `web/src/wasm/icarus_wasm.js` + `.wasm`.
  - **Cómo traerlo al portfolio:** un script `scripts/sync-icarus.mjs` que compila desde `../Icarus` (rama `main`, no `stage-4-agent`) y copia los artefactos a `src/vendor/icarus/`, guardando el commit de origen en un `VERSION`. Los artefactos se commitean, para que el CI del portfolio no necesite Rust.
  - Ojo: la rama de trabajo local de Icarus suele ser `stage-4-agent`; lo publicado sale de `main`.
- **Física de las letras:** [Rapier 2D](https://rapier.rs/), `@dimforge/rapier2d-compat`, que trae el WASM embebido. También está escrito en Rust, así que es coherente con el resto. Alternativa más liviana: Matter.js.
- **Render:**
  - Las letras como elementos DOM (`<span>`) movidos con `transform` según la física: texto nítido, accesible y seleccionable al reordenar.
  - El cohete, el escape y las partículas en un `<canvas>` superpuesto.
  - Coordenadas: Icarus trabaja en metros; definí una escala fija de metros a píxeles para que el cohete mida ~30% del alto de la portada.
- **Carga:** todo el JS de la portada como **isla de Astro** con `client:visible` o `client:idle`. El WASM se descarga después del primer render. Nunca bloquea el LCP.

### Fallbacks (obligatorios)
| Caso | Qué se ve |
|---|---|
| Sin JS o error de WASM | `<h1>` estático + una imagen/póster del cohete aterrizado |
| `prefers-reduced-motion: reduce` | Composición estática (letras en su lugar + cohete posado); sin loop |
| Celu (< 768 px o touch) | Letras con física (touch funciona) + cohete **solo con autopilot**, sin "Tomar el control" (Icarus web ya muestra "jugalo en una computadora" en los celulares). Se puede usar `WasmReplay` de un aterrizaje grabado para ahorrar CPU. |
| Accesibilidad | Las letras tienen `aria-hidden` y el `<h1>` real queda para los lectores de pantalla. Todo se puede usar con teclado (Tab al botón "Reordenar" y a "Tomar el control"). |

### Riesgo y prototipo
**Esta es la parte difícil del proyecto.** Antes de construir el resto, hacé un **prototipo aislado** (`/lab/hero` o un repo aparte) que demuestre:
1. que las letras con Rapier se sienten bien al arrastrarlas,
2. que el cohete de Icarus en WASM corre a 60 fps junto a ellas,
3. que el empuje del escape sobre las letras se ve bien,
4. y medí el peso total (WASM de Icarus + Rapier).

Si el prototipo no convence, hay que replantear la portada con Santino **antes** de seguir.

---

## 6. Proyectos

### Grilla (decidida)
- **Dos tarjetas por fila, todas del mismo tamaño, sin destacado.** Novate **no** es su proyecto principal.
- En el celu, una por fila.
- **Orden:**
  1. UCA MCP · Icarus
  2. Tex AI · AlertAR
  3. Homelab · Novate
- El orden se controla con un campo `orden` en cada Markdown.

### Anatomía de la tarjeta (decidida)
```
┌───────────────────────────┐
│                           │
│   HEADER: imagen 16:10    │  ← ~60% de la tarjeta
│   (video en hover)        │
│                           │
├───────────────────────────┤
│ UCA MCP                   │  ← título
│ Conecta tu IA con EVA,    │  ← 1 línea, máximo 2
│ Guaraní y el Campus.      │
│ TypeScript · MCP     ↗    │  ← stack + flecha
└───────────────────────────┘
```
- **Header:** imagen 16:10 con las mismas esquinas redondeadas que la tarjeta. Al pasar el mouse en desktop arranca un **loop de video** de 3 a 5 s, sin sonido (`<video muted loop playsinline preload="none">` en webm + mp4, con la imagen como póster). En el celu, solo la imagen.
- **Mismo marco visual para todas:** la captura va dentro de una ventana de navegador o terminal estilizada, para que se vean parejas aunque el contenido sea distinto (como hace aave.com con sus mockups).
- **Toda la tarjeta es clickeable** y lleva a `/proyectos/<slug>`.
- Usá la **View Transitions API** de Astro, así la imagen de la tarjeta se expande hacia el header de la página del proyecto.
- Entrada suave al hacer scroll: fade + translateY de 16 px, escalonado. Nada exagerado.
- Etiqueta "En equipo" en AlertAR (y en Novate, que fue con el equipo EdUCA).

### Qué mostrar en el header de cada tarjeta
| Proyecto | Imagen / video ideal |
|---|---|
| UCA MCP | **El chat** de Claude respondiendo "¿cuándo es el parcial de Álgebra?" con datos reales, no la landing. |
| Icarus | Un cuadro del cohete aterrizando, con la llama y la telemetría. |
| Tex AI | Una respuesta con sus citas [1] [2] marcadas. |
| AlertAR | Foto real del ESP32/maqueta si existe **[DECIDIR: Santino confirma si tiene]**; si no, el circuito en Wokwi o el panel en vivo con el mapa de CABA. |
| Homelab | El dashboard del homelab (o una foto del servidor). |
| Novate | La pantalla donde se ve el pago dividiéndose entre dev, operador y plataforma. |

> **Imágenes de arranque:** `Desktop/Portfolio/github-readme/assets/` tiene `uca-mcp.jpg`, `icarus.jpg`, `tex-ai.jpg`, `alertar.jpg` y `novate.jpg` (800×420). Sirven de placeholder; las finales se capturan en 16:10 a 2x. Las capturas y los videos los consigue Santino (ver §15) o el agente con el navegador sobre los sitios en vivo.

### Plantilla de página de proyecto (`/proyectos/<slug>`)
Igual para todos, corta:
1. **Header:** título, una línea, links (Demo · Código · Video), stack, fecha, rol ("solo" o "en equipo: qué hice yo").
2. **Media grande:** captura o video.
3. **El problema:** 2 o 3 líneas.
4. **Cómo funciona:** un diagrama simple o bullets.
5. **Decisiones técnicas:** 2 o 3, con el porqué.
6. **Qué salió mal y cómo lo arreglé:** 1 o 2 historias reales. Es lo que más lo diferencia.
7. **Resultados:** solo números que estén en el repo.
8. **Siguiente / anterior proyecto.**

---

### Datos de cada proyecto
> Fuente: los `llms.txt` y README de cada repo. Para ampliar, leé el repo; **no inventes**.

#### 1. UCA MCP
- **Links:** sitio https://ucamcp.com · docs https://ucamcp.com/docs/introduccion · código https://github.com/santinohicke/UCA-MCP · npm https://www.npmjs.com/package/uca-mcp
- **Una línea:** Conecta tu IA con EVA, SIU Guaraní y el Campus de la UCA.
- **Descripción:** servidor MCP **gratuito y open source (MIT)** que conecta Claude, ChatGPT, Cursor, Gemini y otras IA con **EVA, SIU Guaraní y Campus Autogestión** de la UCA. Corre 100% en la computadora del estudiante, sin servidor intermedio. Guarda las credenciales en el llavero del sistema. Tiene **30 herramientas**: entregas, parciales, faltas, correlativas, inscripciones a exámenes, constancias, foros. **Toda acción que escribe pide confirmación** (por Elicitation de MCP o por un diálogo nativo del sistema). Se instala con un `.mcpb` para Claude Desktop, sin terminal, o por npm para otros clientes. Tiene defensas contra inyección de prompts en el contenido de la plataforma. Proyecto independiente, sin vínculo oficial con la UCA.
- **Stack:** TypeScript · MCP · Node.js
- **Capas:** Software · IA
- **Solo.**

#### 2. Icarus
- **Links:** jugar https://icarus-ai.pages.dev · código https://github.com/santinohicke/icarus · diseño y roadmap https://github.com/santinohicke/icarus/blob/main/Icarus.md · resultados del PID https://github.com/santinohicke/icarus/blob/main/results/pid.md
- **Una línea:** Simulador de aterrizaje de un cohete reutilizable, con la física escrita una vez en Rust.
- **Descripción:** simulador 2D del aterrizaje de una primera etapa reutilizable. La física se escribió **una sola vez en Rust** y da resultados **idénticos bit a bit** en nativo, en Python (PyO3) y en el navegador (WebAssembly), verificado en CI contra trayectorias doradas.
  - Física: dinámica de cuerpo rígido con RK4, masa e inercia variables, motor con gimbal (retardo y límite de giro), throttle mínimo de 40%, encendidos limitados, RCS de gas frío, arrastre según altitud y ángulo de ataque, viento (media + turbulencia Ornstein–Uhlenbeck + ráfagas 1-coseno), ruido y retardo de sensores, fallas de actuadores y detección exacta del toque.
  - Campaña de 6 niveles: entrenamiento, fácil, viento cruzado, realista, tormenta y motor fallado.
  - **Autopiloto PID en cascada** que solo ve lo que vería una computadora de vuelo (sensores con retardo y ruido), evaluado en escenarios duros con intervalos de confianza de Wilson al 95%.
  - **Lo próximo:** un agente de aprendizaje por refuerzo entrenado sobre la misma física.
- **Stack:** Rust · WebAssembly · Python · TypeScript
- **Capas:** Software · Control/Robótica
- **Solo.**

#### 3. Tex AI
- **Links:** demo https://tex-ai-app.pages.dev · código https://github.com/santinohicke/tex-ai
- **Una línea:** Asistente RAG de normativa financiera que cita cada dato y no inventa.
- **Descripción:** asistente de operaciones financieras, mercado de capitales y compliance para Argentina: FCI, obligaciones negociables, futuros en Matba Rofex, transferencias y normativa de CNV, UIF, BCRA y BYMA. Responde **solo con lo que dicen los manuales**, cita cada dato y, si no hay evidencia, dice "no está en los manuales" en vez de generar. Pipeline:
  - reescritura de repreguntas con Claude Haiku
  - búsqueda híbrida BM25 en español (con stemming) + embeddings, con fusión convexa calibrada
  - reranking de 12 candidatos con Haiku y salida JSON con esquema
  - decisión de evidencia
  - generación con citas [n] con Claude Opus, validando cada cita
  - evaluación con un set dorado de preguntas
  - **Corre en el homelab de Santino** (Docker) detrás de un proxy en Cloudflare Pages + Tailscale Funnel.
- **Stack:** Next.js · Claude API · RAG
- **Capas:** IA · Software · Infraestructura
- **Solo.**

#### 4. AlertAR (trabajo en grupo)
- **Links:** panel https://alertar.pages.dev · presentación https://alertar-presentacion.pages.dev · código https://github.com/santinohicke/alertar · repo del equipo https://github.com/Agusttin-0/AlertAR
- **Una línea:** Pasos bajo nivel inteligentes: un ESP32 detecta obstrucciones y agua y maneja un semáforo, aunque se corte Internet.
- **Descripción:** prototipo de ciudad inteligente para supervisar pasos bajo nivel (túneles por debajo de las vías).
  - En cada paso, un **ESP32** mide con ultrasonido si hay obstrucciones en los dos carriles y si se acumula agua. Decide localmente, con histéresis y tiempos de confirmación, uno de **nueve estados**, y lo muestra con un semáforo y una LCD.
  - **Si se corta Internet, el semáforo sigue funcionando** y las mediciones se guardan en una cola que sobrevive a reinicios; después se envían por HTTPS con reintentos.
  - Un backend en **Flask + SQLite** recibe y valida los eventos (claves por dispositivo, sin duplicados), y un **panel web en vivo** muestra estado, historial, estadísticas y un mapa de CABA.
  - Simulable en Wokwi. Desplegado con gunicorn + Tailscale Funnel.
- **Stack:** ESP32 · FreeRTOS · C++ · Flask · SQLite
- **Capas:** Hardware · Redes · Software
- **Trabajo en grupo:** marcarlo claramente. **[DECIDIR]** Santino describe su parte en 1 o 2 líneas.

#### 5. Homelab
- **Links:** infraestructura https://github.com/santinohicke/homelab-infrastructure · dashboard https://github.com/santinohicke/homelab-dashboard
- **Una línea:** Mi servidor en casa: Docker, Linux e infraestructura como código. Ahí corren varios de mis proyectos.
- **Descripción:** servidor Linux (Ubuntu) con servicios en Docker Compose, acceso remoto por Tailscale y publicación de servicios con Tailscale Funnel detrás de proxies en Cloudflare Pages.
  - Corre Tex AI, el backend de AlertAR, Home Assistant y backups.
  - Tiene un **dashboard propio** (React + Python stdlib) que monitorea el servidor y Docker, Home Assistant, backups y seguridad, más un radar de pasantías IT y uno de eventos tech presenciales en Buenos Aires.
- **Stack:** Linux · Docker · Tailscale · React · Python
- **Capas:** Redes · Infraestructura
- **Solo.**
- ⚠️ **SEGURIDAD:** existe un archivo `HOMELAB_MASTER_CONTEXT.md` con IPs, direcciones MAC, nombres de la tailnet y **credenciales**. **No lo leas para este proyecto y no publiques nada de eso.** Para el homelab usá solo lo que está en este brief y en los README públicos de los dos repos.

#### 6. Novate (trabajo en equipo, EdUCA)
- **Links:** demo https://novate.pages.dev · código https://github.com/santinohicke/novate · video https://youtu.be/D5NabyqE2Bg · revisión de seguridad https://github.com/santinohicke/novate/blob/main/SECURITY.md
- **Una línea:** Revenue-share con opción de compra que se ejecuta solo, en Solana.
- **Descripción:** app en Solana para side projects (micro-SaaS) que cobran en USDC.
  - Un dev publica un producto que funciona pero no tiene tiempo de vender. Un operador (growth o ventas) lo toma, aceptando las condiciones publicadas o negociándolas.
  - Cada venta en USDC **se divide en el momento**, en una sola transacción, entre dev, operador y plataforma (3%). **El programa nunca retiene fondos.**
  - Si el operador cumple la meta mensual los períodos seguidos que pactaron, puede comprar el producto al precio acordado. Si no paga, su parte va al dev hasta cubrirlo (compra forzosa). Si no hay ventas en el plazo, la licencia vuelve al dev.
  - Programa en **Rust con Anchor**, front estático en Next.js con `@solana/kit` y un cliente generado con Codama. **65 tests** con LiteSVM y revisión de seguridad documentada. Corre en devnet.
  - **2.º puesto en Argentina en la Dev3pack Global Hackathon 2026**; entra a la aceleradora de Dev3pack.
- **Stack:** Rust · Anchor · Solana · Next.js
- **Capas:** Web3 · Software
- **En equipo** (EdUCA).

---

## 7. Logros y charlas

- 🥈 **2.º puesto en Argentina, Dev3pack Global Hackathon 2026**, con Novate (equipo EdUCA). Entra a la aceleradora de Dev3pack. Imagen del podio: `Desktop/Portfolio/podio-novate.png`.
- **Taller de Spec-Driven Development e Intent-Driven Development (IA-SDLC)**, Facultad de Ingeniería y Ciencias Agrarias, UCA, a cargo de Ricardo Di Pasquale, noviembre 2026. **[DECIDIR: fecha exacta]** Hay imágenes del taller en `Desktop/Portfolio/taller-idd-sdd/`. Asistió como participante: no lo presentes como si hubiera dado la charla.
- **Cambridge C1 Advanced** (inglés).
- **[DECIDIR]** ¿Va el promedio de la UCA? Hay un `Promedio_UCA.pdf`; no lo publiques sin que Santino lo confirme.

Formato: lista o tarjetas chicas con fecha, sin rellenar. Cuando haya más, se agregan como Markdown en `src/content/logros/`.

---

## 8. La placa PCB y el footer

> **REEMPLAZADO el 2026-12-01 por decisión de Santino** (ver `vision.md`, `arquitectura.md`): no hay placa PCB generada. En su lugar, la sección de contacto lleva un ESP32 negro en 3D rotable (Three.js, modelos de KiCad de la presentación de AlertAR), y el footer conserva la estética de placa: negro mate con los links como conectores plateados. Lo de abajo queda como historia, salvo los datos del footer.

### Sección "Cómo se conecta todo"
- Una **placa negra mate con pistas plateadas** (decidido: **no** verde clásico y **no** dorado). Se ve como un objeto real: borde redondeado, agujeros de montaje en las esquinas, serigrafía blanca chica con etiquetas como `U1`, `R12` y `SANTINOHICKE REV 2026`.
- **Chips = tecnologías y capas:** Rust, TypeScript, Python, C++, ESP32, Docker, Linux, MCP, Claude API, Solana, WebAssembly, Tailscale…
- **Los proyectos también son componentes** de la placa (chips más grandes con el nombre). Las **pistas** unen cada tecnología con los proyectos donde se usó, según el campo `stack` de cada Markdown. Se genera sola.
- **Al llegar con el scroll, la corriente recorre las pistas** (un pulso de luz que viaja por el trazo) y los chips se encienden como LEDs.
- **Hover en un chip:** se iluminan sus pistas y los proyectos conectados. **Click en un proyecto:** va a su página.
- **Filtros por capa** arriba de la placa: Hardware · Redes · Software · IA · Web3. Al filtrar, se encienden solo esos caminos.
- **Color:** placa `#111214` o similar, pistas plateadas (`#B8BDC4`, con un brillo más claro). **La corriente y los LEDs van en el naranja de acento**: placa sobria y color solo cuando algo se activa.
- **Técnica:** SVG generado en build desde las colecciones. Ruteo simple de pistas en ángulos de 45° y 90°, con una grilla. La animación de corriente con `stroke-dasharray` + `stroke-dashoffset`. Sin librerías pesadas.
- **Modo claro:** la placa sigue negra; se ve como un objeto apoyado en la página.
- **En el celu:** la placa en vertical y simplificada, con menos chips (agrupados por capa), o se reemplaza por la lista de capas con sus proyectos.
- **Accesibilidad:** la misma info disponible como lista (`<ul>` de tecnologías → proyectos) para lectores de pantalla.

### Footer = el borde de la misma placa
- La placa continúa hasta el footer, donde terminan las pistas en **conectores**: LinkedIn, GitHub, X, Email y CV.
- La corriente que viene bajando "llega" a los conectores.
- Además: nombre completo, `© 2026`, un link a `/llms.txt` y "Hecho por Santino Hickethier", con `rel="author"` → la home.

---

## 9. Extras (no los charlamos todos, pero suman)

- **Página 404:** el cohete se estrella (una explosión simple en canvas) con *"Esta página no aterrizó"* y un botón para volver. Barato y memorable.
- **`/uses` (opcional):** su setup: hardware, editor, y cómo orquesta agentes con **Claude Pro + Gemini Pro en T3 Code**. Puede ir la tabla de qué modelo hace cada tarea. Es contenido que los devs comparten.
- **Mensaje en la consola** del navegador para devs curiosos: link al repo del portfolio.
- **Stats de GitHub en vivo:** reusar la idea de `scripts/stats.py` del repo del perfil (`santinohicke/santinohicke`), que ya genera `assets/stats.svg` a diario con la GraphQL (commits del último año, racha, repos y PRs). Mostrar 3 o 4 números en la sección Intro.
- **"Ahora":** un archivo `src/content/ahora.md`, fácil de actualizar. Hoy: Novate en la aceleradora de Dev3pack; lo próximo en Icarus es el agente de RL.
- **CV descargable:** `CV_Santino_Hickethier.pdf` (es) y `CV_Santino_Hickethier_EN.pdf` (en). **[DECIDIR]** Santino confirma cuál es el vigente: hay muchas versiones en `Desktop/Portfolio/`.
- **Foto de perfil** **[DECIDIR]**: si quiere, en la Intro, chica y redonda.
- **Easter egg (opcional):** el código Konami pone el cohete en modo tormenta.

---

## 10. Diseño

### Referencias que le gustan (estudialas)
| Sitio | Qué tomar |
|---|---|
| https://www.startupsargentina.com/mcp | Fondo blanco cálido con manchas de gradiente naranja difuminadas, título enorme y liviano, nav de pastilla flotante, secciones oscuras en tarjetas muy redondeadas, grilla de tarjetas de prompts. |
| https://now.com.ar/ | Tipografía bold y redondeada, una banda de texto que se desliza en loop, elementos flotando alrededor de un objeto central al hacer scroll, carácter lúdico. **Tiene modo claro y oscuro.** |
| https://aave.com/ | Muchísimo aire, título centrado gigante, el **producto real en mockups** (celulares, ventana de escritorio), números grandes con label chico, acento violeta suave. |
| https://thijs.net/ | Solo como ejemplo de "el hero interactivo es el mundo del dueño". **No copiar.** |

### Lo que comparten (la dirección)
- **Títulos enormes**, pocas palabras y mucho aire.
- **Todo redondeado:** tarjetas con `border-radius` de 24 a 32 px, botones en pastilla.
- **Un solo color de acento**; el resto, neutros.
- **El producto real como protagonista:** capturas y videos de verdad.
- **Animaciones de scroll suaves:** entrar, flotar, deslizarse. Nada que maree.
- **Claro y oscuro.**

### Tokens propuestos (**[DECIDIR]** los finales en el kickoff)
```
Acento (naranja llama)   #FF6A1A    (hover #FF8340; en oscuro, un poco más brillante)
Claro: fondo             #FAF8F5    (blanco cálido)
Claro: superficie        #FFFFFF
Claro: texto             #141414 / secundario #6B6760
Oscuro: fondo            #0D0D0F
Oscuro: superficie       #17171A
Oscuro: texto            #F2F0EC / secundario #9A958C
PCB placa                #111214 · pistas #B8BDC4 · serigrafía #E8E8E8
Radios                   tarjetas 28px · botones 999px · media 20px
```
- **Gradientes:** manchas naranjas muy difuminadas en el fondo de la portada (como Startups Argentina), sutiles en claro y casi imperceptibles en oscuro.
- **Contraste:** todo texto AA como mínimo. Verificar el naranja sobre blanco; para texto chico, usar una variante más oscura.

### Tipografía (propuesta)
- **Títulos:** [Geist](https://vercel.com/font) o Inter Display, peso 700–800, tracking apretado. El nombre de la portada, enorme (clamp hasta ~14vw).
- **Cuerpo:** Geist o Inter, 400–500.
- **Mono (telemetría, PCB, stack):** **JetBrains Mono**, la que ya usa Icarus. Da continuidad.
- Autohospedadas con `@fontsource`, con `font-display: swap` y precarga solo del peso del título.

### Movimiento
- Una sola filosofía: **suave y con propósito.**
  - Entradas: fade + 16 px, 400–600 ms, `cubic-bezier(.2,.8,.2,1)`.
  - Resortes para las letras.
- **Banda deslizante** estilo NOW entre Intro y Proyectos, con las capas y stacks: *Rust · WebAssembly · MCP · Solana · ESP32 · Docker · Claude API · Linux…*
- Librería: CSS + `IntersectionObserver` para casi todo. Si hace falta orquestar, [Motion](https://motion.dev/) (liviana). Evitar GSAP salvo que sea necesario.
- **Todo** se desactiva con `prefers-reduced-motion`.

### Skill de diseño obligatoria: `ui-ux` (la de Santino)
Todo trabajo visual (portada, tarjetas, páginas de proyecto, placa, footer, tokens, tipografía, animaciones y modo claro/oscuro) **se hace con la skill propia de Santino**:

- **Ruta:** `C:\Users\santi\.claude\skills\ui-ux\SKILL.md`, con sus carpetas `data/`, `references/` y `scripts/`.
- **Antes de diseñar:** elegí el *surface mode* que indica la skill. Para este sitio es **Experience** en la portada y la placa, y **Persuade/Read** en proyectos y páginas de proyecto. Usá su búsqueda local de estilos, paletas, pares tipográficos y guías UX para validar o ajustar los tokens propuestos arriba. Si la skill sugiere algo distinto a este brief, **lo decidido en el brief manda**: proponé el cambio a Santino, no lo apliques solo.
- **Mientras construís:** aplicá `references/craft-tips.md` en cada pantalla. Para las animaciones de scroll, la skill trae presets de GSAP; se pueden usar si resuelven algo que CSS + IntersectionObserver no resuelve bien (esto ajusta la regla de "evitar GSAP" del apartado Movimiento).
- **Antes de entregar cada pantalla:**
  - corré el *anti-generic floor* de `references/review-modes.md` (que no parezca hecho por plantilla o por IA)
  - y el checklist de `references/pro-rules.md`: contraste, foco visible, áreas táctiles de 44 px, CLS < 0.1 y `prefers-reduced-motion`
- **Con el flujo de `~/.agents/AGENTS.md`:** copiá o referenciá la skill en `docs/sdd/skills/` y listala en el campo `Skills:` de cada tarea de UI en `tasks.md`, para que cada implementer y verifier la reciba.
- **Opcionales, solo si Santino los pide:** `~/.agents/skills/break-ui`, que estresa la UI con datos extremos y sirve para las tarjetas de proyecto con títulos largos, y `~/.agents/skills/pick-ui-library`, para elegir librerías.

---

## 11. SEO, GEO y AEO (crítico)

> **Contexto:** hoy, si buscás "Santino Hickethier" en Google, el AI Overview se arma sobre todo con LinkedIn, y en los resultados solo aparece ucamcp.com. Le falta **una página que sea sobre él**. Este sitio es esa página. Los otros 4 sitios (ucamcp.com, novate.pages.dev, icarus-ai.pages.dev, tex-ai-app.pages.dev) ya tienen un footer con el autor, JSON-LD `Person`, `llms.txt`, `robots.txt` y `sitemap.xml`, y están verificados en Google Search Console y Bing Webmaster Tools.

### 11.1 Identidad canónica (lo más importante)
- **El `@id` canónico de Santino pasa a ser `https://santinohicke.com/#person`.** Hoy los otros sitios usan `https://github.com/santinohicke#person`; después del lanzamiento hay que **actualizarlos** (§11.8).
- Mismo nombre, misma descripción corta y mismas URLs **en todos lados** (sitio, GitHub, LinkedIn, X y los 4 sitios). La consistencia es lo que hace que Google y las IAs junten todo en una sola entidad.

### 11.2 JSON-LD en la home
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": "https://santinohicke.com/#profilepage",
      "url": "https://santinohicke.com/",
      "name": "Santino Hickethier",
      "inLanguage": "es",
      "mainEntity": { "@id": "https://santinohicke.com/#person" },
      "dateModified": "<build date>"
    },
    {
      "@type": "Person",
      "@id": "https://santinohicke.com/#person",
      "name": "Santino Hickethier",
      "alternateName": "santinohicke",
      "url": "https://santinohicke.com/",
      "image": "https://santinohicke.com/og/santino.jpg",
      "email": "<el mail de §1, con el prefijo mailto:>",
      "jobTitle": "Estudiante de Ingeniería Informática",
      "description": "<la línea de identidad>",
      "affiliation": { "@type": "CollegeOrUniversity", "name": "Pontificia Universidad Católica Argentina", "alternateName": "UCA", "url": "https://uca.edu.ar" },
      "address": { "@type": "PostalAddress", "addressLocality": "Ciudad Autónoma de Buenos Aires", "addressCountry": "AR" },
      "knowsLanguage": ["es", "en"],
      "knowsAbout": ["Inteligencia artificial", "Agentes de IA", "Model Context Protocol", "Rust", "WebAssembly", "Sistemas de control", "ESP32", "Solana", "Docker", "Redes"],
      "award": ["2.º puesto en Argentina — Dev3pack Global Hackathon 2026"],
      "sameAs": [
        "https://github.com/santinohicke",
        "https://www.linkedin.com/in/santinohicke",
        "https://x.com/santinohicke"
      ]
    }
  ]
}
```
- En cada página de proyecto: un nodo `SoftwareSourceCode` (o `WebApplication`/`VideoGame` según el caso, igual que en el sitio de cada proyecto) con `name`, `description`, `url` (la demo), `codeRepository`, `programmingLanguage`, `author: {"@id": "https://santinohicke.com/#person"}` y `dateCreated`, más un `BreadcrumbList`.
- Escapar `<` como `<` dentro del JSON-LD (en TSX/Astro, cuidado con el doble escape).

### 11.3 Meta y HTML
- `<title>` único por página. Home: `Santino Hickethier — Ingeniería Informática, IA, sistemas y hardware`. **[DECIDIR]** el final.
- `meta description` de 140–160 caracteres por página, `meta author`, `link rel="author"`, **canonical por página** (nunca uno global que apunte todo a `/`) y `hreflang` es/en + `x-default`.
- **Open Graph y Twitter Card** con una **imagen OG por página**, generada en build (Satori o `astro-og-canvas`): nombre + proyecto + captura, 1200×630.
- **HTML semántico:** un solo `<h1>`, jerarquía de h2/h3, `<main>`, `<nav>`, `<footer>`, `alt` en todas las imágenes.
- **Todo el contenido en el HTML estático**, sin depender de JS para el texto.

### 11.4 AEO (que las IAs lo citen)
- **Respuesta primero:** el primer párrafo de la home responde, en una frase, *quién es Santino Hickethier*. El primer párrafo de cada proyecto responde *qué es y qué hace*.
- **Bloque "Preguntas"** al final de la Intro o en una página `/sobre-mi`, con respuestas cortas y fácticas:
  - ¿Quién es Santino Hickethier?
  - ¿Qué proyectos hizo?
  - ¿Qué tecnologías usa?
  - ¿Cómo contactarlo?
  - Con `FAQPage` en JSON-LD: Google ya casi no lo muestra como resultado enriquecido, pero las IAs lo leen.
- **Hechos concretos:** fechas, nombres propios y números verificables (65 tests, 30 herramientas, 2.º puesto, 6 niveles), en vez de adjetivos.

### 11.5 GEO: archivos para LLMs
- **`/llms.txt`**, generado en build desde las colecciones, con el formato del estándar llmstxt.org:
  - H1 con su nombre
  - un blockquote con quién es
  - secciones: Proyectos (link + 1 línea), Logros, Contacto, Redes
  - en español, con una versión en inglés en `/en/llms.txt`
- **`/llms-full.txt`:** todo el contenido del sitio en Markdown plano, en un archivo.
- **`/proyectos/<slug>.md`:** la versión Markdown cruda de cada proyecto (los agentes la leen mejor que el HTML).

### 11.6 robots.txt
- `Allow: /` para todos, **más un bloque que permita explícitamente los crawlers de IA** (los de búsqueda y de usuario de OpenAI, Anthropic, Perplexity, Google-Extended, Applebot-Extended y Bing), y la línea `Sitemap: https://santinohicke.com/sitemap-index.xml`.
- **Copiá la lista exacta de `Desktop/MCP UCA - Front-End/public/robots.txt`**: es la misma que ya usan los otros 4 sitios.
- Ojo: Cloudflare tiene una opción para **bloquear bots de IA** y una de **"managed robots.txt"**. Verificar que estén **apagadas** para este dominio; si no, pisan todo lo anterior.

### 11.7 Indexación (después del primer deploy)
- **Google Search Console:** agregar `santinohicke.com` como **propiedad de dominio** (verificación por DNS en Cloudflare, que es automática), enviar el sitemap y pedir indexación de la home y de cada proyecto (hay un cupo diario: priorizar home, Icarus y UCA MCP).
- **Novedades de Search Console (anunciadas el 2026-12-01, se van liberando de a poco):** AI impression share, clicks y CTR desde la búsqueda con IA, **propiedades de redes sociales** (X, YouTube, Instagram, TikTok) y **agrupación por marca**. Cuando estén disponibles: agregar su X como propiedad y armar un grupo "Santino Hickethier" con el sitio, los 4 proyectos y X.
- **Bing Webmaster Tools:** importar desde GSC y enviar URLs. IndexNow lo cubre Crawler Hints.

### 11.8 Después del lanzamiento: conectar todo al sitio
Tareas aparte (un commit por repo), **con el OK de Santino**:
- [ ] En los 4 sitios: cambiar el `@id` del `Person` a `https://santinohicke.com/#person`, agregar `url: https://santinohicke.com` y sumar el sitio en el footer y en `llms.txt` ("Sitio personal").
  - Deploys: ver `deploys-proyectos` (en la memoria) o el README de cada repo. Icarus se deploya **a mano desde `main`**: su CI se saltea el deploy porque no hay secret de Cloudflare.
- [ ] README del perfil de GitHub (`santinohicke/santinohicke`): link al sitio arriba.
- [ ] Campo "Website" en GitHub, LinkedIn (sección de contacto) y X (bio): `santinohicke.com`. Esto lo hace Santino.

---

## 12. Stack y arquitectura

| Pieza | Elección | Por qué |
|---|---|---|
| Framework | **[Astro](https://astro.build/)** (última versión estable), salida estática | Contenido en Markdown, HTML puro para SEO, islas interactivas solo donde hacen falta |
| Contenido | **Content Collections** de Astro con esquema en Zod | Agregar un proyecto = un `.md` validado |
| Islas | TypeScript puro (o Preact si hace falta) | Lo mínimo para el hero y la placa |
| Física de letras | `@dimforge/rapier2d-compat` | Rust/WASM, coherente con Icarus |
| Física del cohete | WASM de Icarus (`src/vendor/icarus/`) | Su código real |
| Estilos | CSS moderno con custom properties (o Tailwind v4 si el agente lo prefiere; **[DECIDIR]**) | Tokens de claro/oscuro |
| Animación | CSS + IntersectionObserver; Motion si hace falta | Liviano |
| Imágenes | `astro:assets` (AVIF/WebP, tamaños responsivos) | Performance |
| OG images | Satori / `astro-og-canvas` en build | Una por página |
| i18n | i18n nativo de Astro (`es` por defecto, `en`) | hreflang automático |
| Sitemap | `@astrojs/sitemap` | — |
| Tests | Vitest para utilidades (generación de llms.txt, ruteo de pistas) + Playwright smoke (que la home renderice sin JS y que los links no estén rotos) | Verificación determinista |
| Hosting | Cloudflare Pages | Donde ya está todo |
| Analytics | Cloudflare Web Analytics | Sin cookies |

### Esquema de un proyecto (`src/content/proyectos/icarus.md`)
```yaml
---
titulo: Icarus
slug: icarus
linea: Simulador de aterrizaje de un cohete reutilizable, con la física escrita una vez en Rust.
linea_en: Reusable rocket landing simulator with the physics written once in Rust.
orden: 2
fecha: 2026-10
estado: activo            # activo | terminado | archivado
equipo: false             # true → muestra "En equipo"
rol: ""                   # si equipo: qué hizo Santino
capas: [software, control]   # hardware | redes | software | ia | web3 | control | infra
stack: [Rust, WebAssembly, Python, TypeScript]
links:
  demo: https://icarus-ai.pages.dev
  codigo: https://github.com/santinohicke/icarus
  video: ""
media:
  imagen: ./icarus/cover.png      # 16:10
  video: ./icarus/loop.webm       # opcional, 3–5 s
  marco: navegador                # navegador | terminal | celular | foto
schema: VideoGame                 # tipo de JSON-LD
---
(cuerpo: problema, cómo funciona, decisiones, qué salió mal, resultados)
```
- El inglés va en archivos paralelos (`src/content/proyectos/en/icarus.md`) o en campos `_en`. **[DECIDIR]** en el kickoff.
- **Todo se genera desde las colecciones:** grilla, páginas, placa PCB (de `stack`), filtros (de `capas`), sitemap, `llms.txt`, `llms-full.txt`, los `.md` crudos y las OG images.

---

## 13. Deploy en Cloudflare

### Manual (la primera vez)
```bash
npm run build
npx wrangler pages project create santinohicke --production-branch main   # una sola vez
npx wrangler pages deploy dist --project-name santinohicke --branch main
```

### Automático (GitHub Actions)
- **Repo:** `santinohicke/portfolio` o `santinohicke/santinohicke.com`. **[DECIDIR]** el nombre; público, así suma como proyecto.
- **Workflow** `.github/workflows/deploy.yml`, en cada push a `main`: `npm ci` → `npm run build` → `npm test` → `cloudflare/wrangler-action` con `pages deploy dist --project-name santinohicke --branch main`.
- **Secrets necesarios en el repo:** `CLOUDFLARE_API_TOKEN` (con permiso "Cloudflare Pages: Edit") y `CLOUDFLARE_ACCOUNT_ID`.
  - ⚠️ **Lección de Icarus:** su workflow de deploy "pasa" pero **se saltea el deploy** porque falta el secret. Acá, **si falta el secret el workflow tiene que fallar**, no saltearse.
  - Los secrets los carga Santino; el agente no maneja tokens.
- Los PR generan previews (`--branch <rama>`).

### Archivos de Cloudflare
- **`public/_headers`:**
  - `/_astro/*` y `/vendor/*` con `Cache-Control: public, max-age=31536000, immutable`
  - `/*.wasm` con `Content-Type: application/wasm`
  - headers de seguridad básicos: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, y una CSP razonable que permita `wasm-unsafe-eval`
- **`public/_redirects`:** `/cv` → el PDF, `/en/cv` → el PDF en inglés, `/github` → GitHub, `/linkedin` → LinkedIn, `/x` → X. Son links cortos para compartir.
- **Trampa conocida:** Cloudflare Pages saca el `.html` de las URLs con un 308. No rompe nada, pero tenelo en cuenta si se verifica algo con un archivo `.html`.

### Verificar después de cada deploy
Antes de dar algo por publicado, **curl al sitio en vivo** (no confiar en el CI):
```bash
curl -s https://santinohicke.com/ | grep -c "Santino Hickethier"
curl -s -o /dev/null -w "%{http_code}\n" https://santinohicke.com/llms.txt
curl -s -o /dev/null -w "%{http_code}\n" https://santinohicke.com/robots.txt
curl -s -o /dev/null -w "%{http_code}\n" https://santinohicke.com/sitemap-index.xml
curl -s https://santinohicke.com/ | grep -o '"@type":"Person"'
```

---

## 14. Orden de trabajo sugerido

1. **Kickoff:** intent, permanentes (`docs/sdd/`) y las decisiones marcadas **[DECIDIR]**.
2. **Fase 1, prototipo del hero** (riesgo alto): letras con Rapier + cohete de Icarus en WASM + empuje del escape + telemetría. Medir fps y peso. **Gate:** Santino lo aprueba.
3. **Fase 2, base y contenido:** Astro, colecciones, los 6 proyectos con su página, logros, intro, i18n, tema claro/oscuro, SEO completo (§11) y deploy a `santinohicke.pages.dev`. *Esta fase sola ya sirve para que lo encuentren: si hay que priorizar, es la que más suma.*
4. **Fase 3, integrar el hero** en la home con todos sus fallbacks.
5. **Fase 4, la placa PCB y el footer.**
6. **Fase 5, pulido:** videos de las tarjetas, View Transitions, 404, `/uses`, OG images, Lighthouse ≥ 95.
7. **Lanzamiento:** dominio, GSC, Bing y las tareas de §11.8.

> Según `~/.agents/AGENTS.md`, cada fase debería entrar en el límite de 5 tareas por `tasks.md`. Si no entra, es otra fase del roadmap.

---

## 15. Lo que tiene que conseguir Santino (checklist)

- [ ] Comprar `santinohicke.com` en Cloudflare (o confirmar que arrancamos con `.pages.dev`).
- [ ] Crear el token de API de Cloudflare y cargar los 2 secrets en el repo.
- [ ] Capturas a 2x (16:10) y loops de 3–5 s de: el chat con UCA MCP, Icarus aterrizando, Tex AI con citas, el panel de AlertAR, el dashboard del homelab y la división del pago en Novate.
- [ ] Foto real de AlertAR (si la hay) y su parte en el trabajo en grupo.
- [ ] CV vigente en español e inglés.
- [ ] Fecha exacta del taller de SDD/IDD.
- [ ] Decidir: color de acento final, tipografías, foto de perfil sí/no, promedio sí/no, nombre del repo, línea de identidad final, `/uses` sí/no.

---

## 16. Lo que NO hay que hacer

- ❌ Copiar thijs.net, o cualquier brazo robótico reordenando letras.
- ❌ Una placa verde de fondo en todo el sitio. La PCB es **una** sección, negra mate con pistas plateadas.
- ❌ Destacar Novate como proyecto principal. Las 6 tarjetas son iguales.
- ❌ Presentar AlertAR o Novate como trabajos individuales.
- ❌ Encasillarlo en una sola rama ("AI Engineer", "Robotics Engineer").
- ❌ Inventar métricas, logros, empleos o experiencia. Hoy no tiene experiencia laboral formal; no la inventes ni la disfraces.
- ❌ Copy con slop o clichés.
- ❌ Contenido que dependa de JS para verse.
- ❌ Cookies, trackers o banners de consentimiento.
- ❌ Publicar cualquier cosa de `HOMELAB_MASTER_CONTEXT.md` (IPs, tailnet, credenciales).
- ❌ Usar la URL vieja de LinkedIn.
- ❌ Un canonical global que apunte todas las páginas a `/`.
- ❌ Animaciones que mareen o que no respeten `prefers-reduced-motion`.

---

## 17. Links de referencia

**Sus sitios:** https://ucamcp.com · https://novate.pages.dev · https://icarus-ai.pages.dev · https://tex-ai-app.pages.dev · https://alertar.pages.dev · https://alertar-presentacion.pages.dev

**Sus repos:** https://github.com/santinohicke/UCA-MCP · https://github.com/santinohicke/novate · https://github.com/santinohicke/icarus · https://github.com/santinohicke/tex-ai · https://github.com/santinohicke/alertar · https://github.com/santinohicke/homelab-infrastructure · https://github.com/santinohicke/homelab-dashboard · https://github.com/santinohicke/santinohicke (README del perfil + `scripts/stats.py`)

**Carpetas locales:**
- `Desktop/Icarus` (WASM: `crates/icarus-wasm`, `web/src/sim.ts`)
- `Desktop/MCP UCA - Front-End` (landing de ucamcp.com, Vite + React; buena referencia del SEO ya hecho)
- `Desktop/Novate/web`
- `Desktop/Tex AI`
- `Desktop/Homelab`
- `Desktop/Portfolio` (CVs, imágenes, `podio-novate.png`, `taller-idd-sdd/`, `github-readme/assets/`)

**Diseño:** https://www.startupsargentina.com/mcp · https://now.com.ar/ · https://aave.com/ · (no copiar) https://thijs.net/

**Técnica:**
- Astro: https://docs.astro.build
- Rapier: https://rapier.rs/docs/user_guides/javascript/getting_started_js
- llms.txt: https://llmstxt.org
- Schema.org: [ProfilePage](https://schema.org/ProfilePage), [Person](https://schema.org/Person)
- Google, perfiles: https://developers.google.com/search/docs/appearance/structured-data/profile-page
- Cloudflare Pages: https://developers.cloudflare.com/pages/
- Wrangler action: https://github.com/cloudflare/wrangler-action
- Rich Results Test: https://search.google.com/test/rich-results
