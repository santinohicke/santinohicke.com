import { PERFIL } from "../../data/perfil";
import type { Locale } from "../../i18n/routes";

export interface SobreMiContent {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  photoAlt: string;
  who: {
    title: string;
    paragraphs: readonly string[];
    interestsTitle: string;
    interests: readonly string[];
    campusPhotoAlt: string;
    campusCaption: string;
  };
  now: {
    title: string;
    achievementsLink: string;
  };
  languages: {
    title: string;
    items: readonly { name: string; detail: string }[];
  };
  how: {
    title: string;
    paragraphs: readonly string[];
    docsLink: string;
    usesLink: string;
    workPhotoAlt: string;
  };
  faqTitle: string;
  contactCta: string;
}

const ES: SobreMiContent = {
  metaTitle: "Sobre mí · Santino Hickethier",
  metaDescription:
    "Santino Hickethier (20 años, Buenos Aires), estudiante de Ingeniería Informática en la UCA. Hardware, redes, software e IA.",
  title: "Sobre mí",
  lead: "Santino Hickethier (20 años, Buenos Aires) estudia Ingeniería Informática en la UCA y construye sistemas de punta a punta entre hardware, redes, software e IA.",
  photoAlt: "Retrato de Santino Hickethier",
  who: {
    title: "Quién soy",
    paragraphs: [
      `Vivo en la Ciudad Autónoma de Buenos Aires y curso Ingeniería Informática en la ${PERFIL.afiliacion.facultad} de la ${PERFIL.afiliacion.nombre} (${PERFIL.afiliacion.nombreCorto}).`,
      "No me encasillo en una sola especialidad: prefiero entender cada capa del sistema, desde un microcontrolador ESP32 o un servidor Linux hasta física en Rust o pipelines de IA.",
    ],
    interestsTitle: "Áreas que exploro",
    interests: [
      "IA y agentes (MCP, RAG evaluado, orquestación multi-modelo)",
      "Sistemas de control y simulación física (Rust, WebAssembly, PID, RL)",
      "Electrónica embebida (ESP32, FreeRTOS, sensores y tolerancia a fallos)",
      "Redes e infraestructura propia (Linux, Docker, Tailscale)",
      "Backend y bases de datos (Python, Node.js, Flask, APIs REST, PostgreSQL, MySQL, SQLite)",
      "Nube y CI/CD (AWS, GitHub Actions, Git)",
      "Desarrollo web y frontend (TypeScript, JavaScript, React, Next.js, Astro, Tailwind CSS)",
    ],
    campusPhotoAlt:
      "Edificio de la Pontificia Universidad Católica Argentina (UCA) en Puerto Madero, Buenos Aires",
    campusCaption: "Campus de la UCA en Puerto Madero, Buenos Aires.",
  },
  now: {
    title: "En qué ando ahora",
    achievementsLink: "Ver logros y charlas",
  },
  languages: {
    title: "Idiomas",
    items: [
      {
        name: "Español",
        detail: "Nativo.",
      },
      {
        name: "Inglés",
        detail:
          "Certificado Cambridge C1 Advanced (29 de noviembre de 2023, Buenos Aires). Puntaje 196 de 210 en la escala Cambridge (Grade B).",
      },
      {
        name: "Portugués",
        detail:
          "Nivel 4, Intermediário II, aprobado en el Centro de Cultura Casa do Brasil (5 de diciembre de 2022, Buenos Aires).",
      },
    ],
  },
  how: {
    title: "Cómo trabajo",
    paragraphs: [
      "Trabajo con agentes de IA siguiendo Spec-Driven Development (SDD) e Intent-Driven Development: specs chicas, invariantes explícitos y pruebas automáticas antes de dar una tarea por cerrada.",
      "En cada proyecto busco métricas reales (por ejemplo, tests en Rust, tasas de aterrizaje o Recall@5 sobre sets dorados) y documentar qué salió mal y cómo se corrigió.",
    ],
    docsLink: "Cómo está hecho este sitio",
    usesLink: "Setup y orquestación de agentes",
    workPhotoAlt: "Laptop con código Python en el editor junto a un mate y un termo",
  },
  faqTitle: "Preguntas frecuentes",
  contactCta: "Ir a contacto",
};

const EN: SobreMiContent = {
  metaTitle: "About me · Santino Hickethier",
  metaDescription:
    "Santino Hickethier (20, Buenos Aires), Computer Engineering student at UCA. Systems across hardware, networks, software, and AI.",
  title: "About me",
  lead: "Santino Hickethier (20, Buenos Aires) studies Computer Engineering at UCA and builds systems end to end across hardware, networks, software, and AI.",
  photoAlt: "Portrait of Santino Hickethier",
  who: {
    title: "Who I am",
    paragraphs: [
      `I live in Buenos Aires and study Computer Engineering at the Faculty of Engineering and Agrarian Sciences of the Pontifical Catholic University of Argentina (${PERFIL.afiliacion.nombreCorto}).`,
      "I do not box myself into a single branch: I like working across layers, from an ESP32 microcontroller or a Linux server to physics in Rust or AI pipelines.",
    ],
    interestsTitle: "Areas I work in",
    interests: [
      "AI and agents (MCP, evaluated RAG, multi-model orchestration)",
      "Control systems and physics simulation (Rust, WebAssembly, PID, RL)",
      "Embedded electronics (ESP32, FreeRTOS, sensors, fault tolerance)",
      "Networking and self-hosted infrastructure (Linux, Docker, Tailscale)",
      "Backend and databases (Python, Node.js, Flask, REST APIs, PostgreSQL, MySQL, SQLite)",
      "Cloud and CI/CD (AWS, GitHub Actions, Git)",
      "Web and frontend development (TypeScript, JavaScript, React, Next.js, Astro, Tailwind CSS)",
    ],
    campusPhotoAlt:
      "Pontifical Catholic University of Argentina (UCA) building in Puerto Madero, Buenos Aires",
    campusCaption: "UCA campus in Puerto Madero, Buenos Aires.",
  },
  now: {
    title: "What I am up to",
    achievementsLink: "View achievements",
  },
  languages: {
    title: "Languages",
    items: [
      {
        name: "Spanish",
        detail: "Native.",
      },
      {
        name: "English",
        detail:
          "Cambridge C1 Advanced (November 29, 2023, Buenos Aires). Score of 196 out of 210 on the Cambridge English Scale (Grade B).",
      },
      {
        name: "Portuguese",
        detail:
          "Level 4, Intermediário II, passed at Centro de Cultura Casa do Brasil (December 5, 2022, Buenos Aires).",
      },
    ],
  },
  how: {
    title: "How I work",
    paragraphs: [
      "I work with AI agents using Spec-Driven Development (SDD) and Intent-Driven Development: concise specs, explicit invariants, and automated verification before marking work done.",
      "Across projects, I rely on concrete measurements (Rust test suites, landing rates, or Recall@5 over golden sets) and write down what broke and how it was fixed.",
    ],
    docsLink: "How this site is built",
    usesLink: "Setup and agent orchestration",
    workPhotoAlt: "Laptop showing Python code in the editor next to a mate and thermos",
  },
  faqTitle: "Frequently asked questions",
  contactCta: "Go to contact",
};

export function getSobreMiContent(locale: Locale): SobreMiContent {
  return locale === "en" ? EN : ES;
}
