import type { Locale } from "../../i18n/routes";

export interface DocSection {
  id: string;
  title: string;
  paragraphs: readonly string[];
  bullets?: readonly { label: string; text: string }[];
}

export interface DocumentacionContent {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  repoUrl: string;
  repoLabel: string;
  icarusRepoUrl: string;
  icarusLabel: string;
  llmsLabel: string;
  llmsFullLabel: string;
  usesLabel: string;
  sections: readonly DocSection[];
  sddSlideAlt: string;
  sddSlideCaption: string;
}

const REPO_URL = "https://github.com/santinohicke/santinohicke.com";
const ICARUS_URL = "https://github.com/santinohicke/icarus";

const ES: DocumentacionContent = {
  metaTitle: "Documentación · Santino Hickethier",
  metaDescription:
    "Cómo está hecho santinohicke.com: Astro 7 estático, física de Icarus en WebAssembly, planck, Spec-Driven Development con agentes y llms.txt.",
  title: "Documentación",
  lead: "Este sitio es una build estática en Astro 7 desplegada en Cloudflare Pages, con el hero impulsado por la física real de Icarus en WebAssembly y todo el contenido en Markdown validado en build.",
  repoUrl: REPO_URL,
  repoLabel: "Código del sitio en GitHub",
  icarusRepoUrl: ICARUS_URL,
  icarusLabel: "Repo de Icarus",
  llmsLabel: "Ver /llms.txt",
  llmsFullLabel: "Ver /llms-full.txt",
  usesLabel: "Ver /uses (agentes y setup)",
  sections: [
    {
      id: "stack",
      title: "Stack y arquitectura estática",
      paragraphs: [
        "Todo el texto del sitio sale en el HTML de build (output: 'static', sin backend ni adapter). Las piezas interactivas cargan como scripts diferidos para no bloquear el primer render.",
      ],
      bullets: [
        {
          label: "Astro 7 + Content Collections",
          text: "Cada proyecto es un .md en src/content/proyectos/ validado con Zod en src/content/schemas.ts. Agregar un archivo genera tarjeta, página en español e inglés, sitemap, entradas en llms.txt y versión .md cruda.",
        },
        {
          label: "Estilos y tema",
          text: "CSS con custom properties en tokens.css usando light-dark() para respetar prefers-color-scheme sin JavaScript y recordar la elección manual en localStorage.",
        },
        {
          label: "Tipografía autohospedada",
          text: "Space Grotesk 700 para títulos, Inter para cuerpo e IBM Plex Mono para telemetría y etiquetas técnicas.",
        },
        {
          label: "Verificación automática",
          text: "Vitest valida funciones puras (esquemas, rutas, formatos, física/escala y contraste AA) y Playwright verifica el build servido por astro preview con y sin JavaScript.",
        },
      ],
    },
    {
      id: "hero",
      title: "El hero: Icarus en WASM + planck",
      paragraphs: [
        "La portada corre dos simulaciones desacopladas dentro de un mismo loop de paso fijo, pausado automáticamente fuera del viewport con IntersectionObserver.",
      ],
      bullets: [
        {
          label: "Cohete en Rust/WASM",
          text: "src/vendor/icarus/ guarda el artefacto icarus_wasm compilado desde la rama main de Icarus vía scripts/sync-icarus.mjs, sin reescribir la física. En desktop corre WasmSim con el autopiloto pid en vivo a 1,25×; en pantallas táctiles usa un WasmReplay grabado.",
        },
        {
          label: "Letras físicas con planck",
          text: "Al activar la isla, cada glifo del <h1> se mide con Range.getBoundingClientRect() y se convierte en un cuerpo 2D de planck (port de Box2D en TypeScript), elegido frente a rapier2d-compat que pesaba ~1,22 MB gzip.",
        },
        {
          label: "Escape de una vía y fallbacks",
          text: "exhaustField calcula un cono de fuerza bajo la tobera que empuja las letras, pero las letras nunca afectan al cohete. Sin JS o si falla el WASM queda el <h1> con un póster SVG; con prefers-reduced-motion la portada queda estática.",
        },
      ],
    },
    {
      id: "sdd",
      title: "Spec-Driven Development con agentes",
      paragraphs: [
        "El repositorio vive bajo docs/sdd/: visión, constitución con invariantes, principios, glosario, arquitectura y tareas acotadas por cambio.",
        "Cada tarea define archivos permitidos, criterios de aceptación y corre en su propia rama y worktree (sdd/<cambio>/<tarea>). Quien implementa no revisa su propio código ni amplía el alcance fuera de la tarea.",
      ],
    },
    {
      id: "crawlers",
      title: "Archivos para buscadores e IAs",
      paragraphs: [
        "Además del HTML semántico y el JSON-LD estructurado, el build publica rutas pensadas para que herramientas y modelos lean el contenido sin raspar markup.",
      ],
      bullets: [
        {
          label: "llms.txt",
          text: "/llms.txt (español), /en/llms.txt (inglés) y /llms-full.txt con el contenido completo en Markdown plano.",
        },
        {
          label: "Markdown por proyecto",
          text: "Cada proyecto expone su versión cruda en /proyectos/<slug>.md (por ejemplo /proyectos/icarus.md).",
        },
        {
          label: "Rastreo y mapa",
          text: "robots.txt con permiso explícito para crawlers de búsqueda e IA, sitemap con hreflang y canonical absoluto por página.",
        },
      ],
    },
  ],
  sddSlideAlt:
    "Diapositiva sobre el flujo de Spec-Driven Development: require-intent, specify, plan, tasks, implement y converge",
  sddSlideCaption:
    "Esquema del flujo SDD/IDD (Spec-Kit con harness): intención, especificación, plan, tareas, implementación y convergencia.",
};

const EN: DocumentacionContent = {
  metaTitle: "Documentation · Santino Hickethier",
  metaDescription:
    "How santinohicke.com is built: static Astro 7, real Icarus physics in WebAssembly, planck, Spec-Driven Development with agents, and llms.txt.",
  title: "Documentation",
  lead: "This site is a static Astro 7 build deployed on Cloudflare Pages, with a hero powered by real Icarus physics in WebAssembly and content validated in Markdown at build time.",
  repoUrl: REPO_URL,
  repoLabel: "Site source on GitHub",
  icarusRepoUrl: ICARUS_URL,
  icarusLabel: "Icarus repository",
  llmsLabel: "View /en/llms.txt",
  llmsFullLabel: "View /llms-full.txt",
  usesLabel: "View /en/uses (agents & setup)",
  sections: [
    {
      id: "stack",
      title: "Stack and static architecture",
      paragraphs: [
        "Every piece of site copy is emitted into static HTML at build time (output: 'static', no backend or adapter). Interactive pieces load as deferred scripts so they never block first paint.",
      ],
      bullets: [
        {
          label: "Astro 7 + Content Collections",
          text: "Each project is a .md file in src/content/proyectos/ validated with Zod in src/content/schemas.ts. Adding one file generates its card, Spanish and English pages, sitemap entries, llms.txt entries, and a raw .md endpoint.",
        },
        {
          label: "Styling and theme",
          text: "CSS custom properties in tokens.css using light-dark() to follow prefers-color-scheme without JavaScript while persisting manual toggles in localStorage.",
        },
        {
          label: "Self-hosted typography",
          text: "Space Grotesk 700 for headings, Inter for body copy, and IBM Plex Mono for telemetry and technical labels.",
        },
        {
          label: "Automated checks",
          text: "Vitest covers pure modules (schemas, routes, formatting, physics/scale, and AA contrast) and Playwright verifies the built output served by astro preview with and without JavaScript.",
        },
      ],
    },
    {
      id: "hero",
      title: "The hero: Icarus in WASM + planck",
      paragraphs: [
        "The hero runs two decoupled simulations inside a single fixed-step loop, automatically paused outside the viewport via IntersectionObserver.",
      ],
      bullets: [
        {
          label: "Rocket in Rust/WASM",
          text: "src/vendor/icarus/ stores icarus_wasm compiled from Icarus main via scripts/sync-icarus.mjs without altering the simulator physics. Desktop runs WasmSim with the live pid autopilot at 1.25×; touch devices play a recorded WasmReplay.",
        },
        {
          label: "Physical letters with planck",
          text: "Once activated, each glyph of the <h1> is measured with Range.getBoundingClientRect() and turned into a 2D body in planck (TypeScript Box2D port), chosen over rapier2d-compat which weighed ~1.22 MB gzipped.",
        },
        {
          label: "One-way exhaust and fallbacks",
          text: "exhaustField computes a thrust cone below the nozzle that pushes letters around, while letters never affect the rocket. Without JS or on WASM failure, the static <h1> and SVG rocket poster remain; with prefers-reduced-motion, the hero stays static.",
        },
      ],
    },
    {
      id: "sdd",
      title: "Spec-Driven Development with agents",
      paragraphs: [
        "The repository keeps its specs under docs/sdd/: vision, constitution with invariants, principles, glossary, architecture, and scoped tasks per change.",
        "Each task lists allowed files and acceptance criteria, running in an isolated branch and worktree (sdd/<change>/<task>). The implementer neither self-approves nor expands scope.",
      ],
    },
    {
      id: "crawlers",
      title: "Files for search engines and AI",
      paragraphs: [
        "Alongside semantic HTML and structured JSON-LD, the build publishes machine-friendly endpoints so tools and models can read content directly.",
      ],
      bullets: [
        {
          label: "llms.txt",
          text: "/llms.txt (Spanish), /en/llms.txt (English), and /llms-full.txt with the full site in plain Markdown.",
        },
        {
          label: "Raw project Markdown",
          text: "Each project exposes a raw Markdown route at /proyectos/<slug>.md (for example /proyectos/icarus.md).",
        },
        {
          label: "Crawling and sitemap",
          text: "robots.txt explicitly allowing search and AI crawlers, a bilingual hreflang sitemap, and per-page absolute canonical URLs.",
        },
      ],
    },
  ],
  sddSlideAlt:
    "Slide showing the Spec-Driven Development flow: require-intent, specify, plan, tasks, implement, and converge",
  sddSlideCaption:
    "SDD/IDD workflow slide (Spec-Kit with harness): intent, specification, plan, tasks, implementation, and convergence.",
};

export function getDocumentacionContent(locale: Locale): DocumentacionContent {
  return locale === "en" ? EN : ES;
}
