/**
 * Textos de interfaz es/en. Una sola fuente: los componentes piden `ui(locale)` y no escriben cadenas sueltas.
 * La traducción es fiel: no agrega datos que no estén en el español. (T3 suma acá las claves de sus páginas.)
 */
import type { Locale } from "./routes";

const es = {
  site: {
    skipToContent: "Saltar al contenido",
    homeTitle: "Santino Hickethier — Ingeniería Informática, IA, sistemas y hardware",
    homeDescription:
      "Estudiante de Ingeniería Informática en la UCA. Construyo sistemas de punta a punta: hardware, redes, software e IA. Proyectos, logros y contacto de Santino Hickethier.",
  },
  nav: {
    label: "Principal",
    home: "Inicio",
    projects: "Proyectos",
    achievements: "Logros",
    about: "Sobre mí",
    contact: "Contacto",
    menu: "Menú",
    language: "Idioma",
    theme: "Cambiar tema",
  },
  hero: {
    reorder: "Reordenar",
    takeControl: "Tomar el control",
    release: "Soltar",
    altitude: "altura",
    verticalSpeed: "vel. vertical",
    thrust: "empuje",
    angle: "ángulo",
    keysAlt:
      "Flechas: arriba para subir, abajo para bajar más rápido, izquierda y derecha para moverse",
    posterAlt: "Un cohete posado sobre la plataforma de aterrizaje",
  },
  intro: {
    more: "Más sobre mí",
    nowTitle: "Ahora",
    updated: "Actualizado el",
  },
  marquee: {
    label: "Tecnologías de los proyectos",
  },
  projects: {
    title: "Proyectos",
    team: "En equipo",
    open: "Ver proyecto",
    demo: "Demo",
    code: "Código",
    video: "Video",
    myPart: "Mi parte",
    stack: "Stack",
    date: "Fecha",
    back: "Todos los proyectos",
    previous: "Anterior",
    next: "Siguiente",
    nav: "Más proyectos",
    fallbackNotice: "Esta página todavía no está traducida: se muestra la versión en español.",
    status: { activo: "Activo", terminado: "Terminado", archivado: "Archivado" },
  },
  achievements: {
    title: "Logros",
    kind: { premio: "Premio", taller: "Taller", certificacion: "Certificación" },
  },
  contact: {
    title: "Contacto",
    lead: "Si algo de esto te interesa, escribime. El código está en GitHub.",
    list: "Dónde encontrarme",
  },
  footer: {
    label: "Pie de página",
    madeBy: "Hecho por",
    llms: "llms.txt",
    docs: "Documentación",
    uses: "Uses",
    about: "Sobre mí",
    rights: "© 2026",
    silk: "SANTINOHICKE REV 2026",
  },
  pages: {
    backHome: "Volver al inicio",
  },
  alertar: {
    title: "Render 3D de la presentación",
    description:
      "Presentación interactiva en Three.js con el despiece de hardware del módulo AlertAR (avanza con las flechas → y ←).",
    button: "Ver el render 3D",
    openExternal: "Abrir presentación aparte",
    iframeTitle: "Presentación interactiva en 3D del hardware de AlertAR",
    posterAlt: "Paso bajo nivel en CABA: póster de la presentación interactiva en 3D de AlertAR",
  },
} as const;

type DeepString<T> = { -readonly [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };
export type Ui = DeepString<typeof es>;

const en: Ui = {
  site: {
    skipToContent: "Skip to content",
    homeTitle: "Santino Hickethier — Computer Engineering, AI, systems and hardware",
    homeDescription:
      "Computer Engineering student at UCA. I build systems end to end: hardware, networks, software, and AI. Projects, achievements, and contact for Santino Hickethier.",
  },
  nav: {
    label: "Main",
    home: "Home",
    projects: "Projects",
    achievements: "Achievements",
    about: "About",
    contact: "Contact",
    menu: "Menu",
    language: "Language",
    theme: "Toggle theme",
  },
  hero: {
    reorder: "Reorder",
    takeControl: "Take control",
    release: "Release",
    altitude: "altitude",
    verticalSpeed: "vertical speed",
    thrust: "thrust",
    angle: "angle",
    keysAlt: "Arrows: up to climb, down to descend faster, left and right to move sideways",
    posterAlt: "A rocket standing on the landing pad",
  },
  intro: {
    more: "More about me",
    nowTitle: "Now",
    updated: "Updated on",
  },
  marquee: {
    label: "Technologies used across the projects",
  },
  projects: {
    title: "Projects",
    team: "Team project",
    open: "View project",
    demo: "Demo",
    code: "Code",
    video: "Video",
    myPart: "My part",
    stack: "Stack",
    date: "Date",
    back: "All projects",
    previous: "Previous",
    next: "Next",
    nav: "More projects",
    fallbackNotice: "This page isn't translated yet: showing the Spanish version.",
    status: { activo: "Active", terminado: "Finished", archivado: "Archived" },
  },
  achievements: {
    title: "Achievements",
    kind: { premio: "Award", taller: "Workshop", certificacion: "Certification" },
  },
  contact: {
    title: "Contact",
    lead: "If any of this interests you, write me. The code is on GitHub.",
    list: "Where to find me",
  },
  footer: {
    label: "Footer",
    madeBy: "Made by",
    llms: "llms.txt",
    docs: "Documentation",
    uses: "Uses",
    about: "About me",
    rights: "© 2026",
    silk: "SANTINOHICKE REV 2026",
  },
  pages: {
    backHome: "Back to home",
  },
  alertar: {
    title: "3D presentation render",
    description:
      "Interactive Three.js presentation showing the AlertAR hardware breakdown (use → and ← arrow keys to step through).",
    button: "View 3D render",
    openExternal: "Open presentation in new tab",
    iframeTitle: "Interactive 3D hardware presentation for AlertAR",
    posterAlt: "Buenos Aires underpass: poster for the interactive 3D presentation of AlertAR",
  },
};

const TEXTS: Record<Locale, Ui> = { es, en };

export function ui(locale: Locale): Ui {
  return TEXTS[locale];
}
