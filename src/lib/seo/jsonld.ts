import type {
  BreadcrumbList,
  CreativeWork,
  FAQPage,
  Graph,
  Person,
  ProfilePage,
  SoftwareSourceCode,
  VideoGame,
  WebApplication,
  WebSite,
  WithContext,
} from "schema-dts";
import { PERFIL } from "../../data/perfil";
import { homePath, sectionPath, type Locale } from "../../i18n/routes";
import type { Proyecto } from "../content";
import { absoluteUrl } from "../site";
import { personId, profilePageId } from "./site";

export interface FaqItem {
  question: string;
  answer: string;
}

const KNOWS_ABOUT: Record<Locale, readonly string[]> = {
  es: [
    "Inteligencia artificial",
    "Agentes de IA",
    "Model Context Protocol",
    "Rust",
    "WebAssembly",
    "Sistemas de control",
    "ESP32",
    "Docker",
    "Redes",
  ],
  en: [
    "Artificial intelligence",
    "AI agents",
    "Model Context Protocol",
    "Rust",
    "WebAssembly",
    "Control systems",
    "ESP32",
    "Docker",
    "Networking",
  ],
};

const AWARD_TEXT: Record<Locale, string> = {
  es: "2.º puesto en Argentina — Dev3pack Global Hackathon 2026",
  en: "2nd place in Argentina — Dev3pack Global Hackathon 2026",
};

/**
 * Serializa JSON-LD escapando `<` como `\u003c` para evitar cierres prematuros de `<script>` (skill seo-geo).
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function buildHomeJsonLd(input: {
  siteUrl: string;
  locale: Locale;
  buildDate: string;
  ogImageUrl: string;
}): Graph {
  const { siteUrl, locale, buildDate, ogImageUrl } = input;
  const pageUrl = absoluteUrl(siteUrl, homePath(locale));
  const pid = personId(siteUrl);

  const profilePage: ProfilePage = {
    "@type": "ProfilePage",
    "@id": profilePageId(siteUrl),
    url: pageUrl,
    name: PERFIL.nombre,
    inLanguage: locale,
    mainEntity: { "@id": pid },
    isPartOf: { "@id": `${absoluteUrl(siteUrl, "/")}#website` },
    dateModified: buildDate,
  };

  const person: Person = {
    "@type": "Person",
    "@id": pid,
    name: PERFIL.nombre,
    alternateName: PERFIL.alternateName,
    url: absoluteUrl(siteUrl, "/"),
    image: ogImageUrl,
    email: `mailto:${PERFIL.email}`,
    jobTitle: locale === "en" ? PERFIL.jobTitleEn : PERFIL.jobTitle,
    description: locale === "en" ? PERFIL.lineaEn : PERFIL.linea,
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: PERFIL.afiliacion.nombre,
      alternateName: PERFIL.afiliacion.nombreCorto,
      url: PERFIL.afiliacion.url,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: PERFIL.ubicacion.ciudad,
      addressCountry: PERFIL.ubicacion.pais,
    },
    knowsLanguage: [...PERFIL.idiomas],
    knowsAbout: [...KNOWS_ABOUT[locale]],
    award: [AWARD_TEXT[locale]],
    sameAs: [PERFIL.redes.github, PERFIL.redes.linkedin, PERFIL.redes.x],
  };

  // Nombre del sitio para buscadores (Google "site name") y respuestas de IA: el nombre completo, con el handle como alias.
  const website: WebSite = {
    "@type": "WebSite",
    "@id": `${absoluteUrl(siteUrl, "/")}#website`,
    url: absoluteUrl(siteUrl, "/"),
    name: PERFIL.nombre,
    alternateName: PERFIL.alternateName,
    inLanguage: ["es", "en"],
    author: { "@id": pid },
    publisher: { "@id": pid },
  };

  return {
    "@context": "https://schema.org",
    "@graph": [profilePage, person, website],
  };
}

type ProjectSchemaNode = SoftwareSourceCode | WebApplication | VideoGame | CreativeWork;

export function buildProjectJsonLd(input: {
  siteUrl: string;
  locale: Locale;
  proyecto: Pick<
    Proyecto,
    | "id"
    | "titulo"
    | "linea"
    | "fecha"
    | "schema"
    | "stack"
    | "lenguajes"
    | "links"
    | "contentLocale"
  >;
  pagePath: string;
  ogImageUrl: string;
}): Graph {
  const { siteUrl, locale, proyecto, pagePath, ogImageUrl } = input;
  const canonicalPageUrl = absoluteUrl(siteUrl, pagePath);
  const pid = personId(siteUrl);

  const baseFields = {
    "@id": `${canonicalPageUrl}#project`,
    name: proyecto.titulo,
    description: proyecto.linea,
    inLanguage: proyecto.contentLocale,
    url: proyecto.links.demo || canonicalPageUrl,
    mainEntityOfPage: canonicalPageUrl,
    image: ogImageUrl,
    author: { "@id": pid },
    dateCreated: proyecto.fecha,
    keywords: proyecto.stack.join(", "),
  };

  const extraCodeFields: {
    codeRepository?: string;
    programmingLanguage?: string[];
  } = {};
  if (proyecto.links.codigo) extraCodeFields.codeRepository = proyecto.links.codigo;
  if (proyecto.lenguajes.length > 0) extraCodeFields.programmingLanguage = [...proyecto.lenguajes];

  let projectNode: ProjectSchemaNode;
  if (proyecto.schema === "SoftwareSourceCode") {
    projectNode = {
      "@type": "SoftwareSourceCode",
      ...baseFields,
      ...extraCodeFields,
    };
  } else if (proyecto.schema === "WebApplication") {
    projectNode = {
      "@type": "WebApplication",
      ...baseFields,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      ...(extraCodeFields as Record<string, unknown>),
    } as WebApplication;
  } else if (proyecto.schema === "VideoGame") {
    projectNode = {
      "@type": "VideoGame",
      ...baseFields,
      gamePlatform: ["Web browser", "Desktop"],
      ...(extraCodeFields as Record<string, unknown>),
    } as VideoGame;
  } else {
    projectNode = {
      "@type": "CreativeWork",
      ...baseFields,
      ...(extraCodeFields as Record<string, unknown>),
    } as CreativeWork;
  }

  const breadcrumbs: BreadcrumbList = {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: locale === "en" ? "Home" : "Inicio",
        item: absoluteUrl(siteUrl, homePath(locale)),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: locale === "en" ? "Projects" : "Proyectos",
        item: absoluteUrl(siteUrl, sectionPath(locale, "proyectos")),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: proyecto.titulo,
        item: canonicalPageUrl,
      },
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [projectNode, breadcrumbs],
  };
}

/**
 * Construye el nodo FAQPage reutilizable para «Sobre mí» (T3) y pruebas.
 */
export function buildFaqJsonLd(
  items: ReadonlyArray<FaqItem>,
  pageUrl?: string,
): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(pageUrl ? { url: pageUrl } : {}),
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
