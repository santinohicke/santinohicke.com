import type {
  LogroFrontmatter,
  ProyectoEnFrontmatter,
  ProyectoFrontmatter,
} from "../../src/content/schemas";
import type { CollectionRecord } from "../../src/lib/content";

export const PROYECTOS_ES_FIXTURE: CollectionRecord<ProyectoFrontmatter<string>>[] = [
  {
    id: "beta",
    data: {
      titulo: "Beta ES",
      linea: "Segunda en orden pero primera en el arreglo.",
      orden: 2,
      fecha: "2026-11",
      estado: "activo",
      equipo: true,
      rol: "Firmware y API",
      capas: ["hardware", "software"],
      stack: ["ESP32", "Python"],
      lenguajes: ["C++", "Python"],
      links: {
        demo: "https://beta.example.com",
        codigo: "https://github.com/santinohicke/beta",
        video: "",
        otros: [],
      },
      media: {
        imagen: "../../assets/proyectos/alertar/cover.jpg",
        alt: "Vista de Beta en español",
        marco: "navegador",
      },
      schema: "SoftwareSourceCode",
    },
    body: "## El problema\n\nTexto en español de Beta.",
  },
  {
    id: "alfa",
    data: {
      titulo: "Alfa ES",
      linea: "Primera en orden.",
      orden: 1,
      fecha: "2026-10",
      estado: "terminado",
      equipo: false,
      rol: "",
      capas: ["software"],
      stack: ["TypeScript"],
      lenguajes: ["TypeScript"],
      links: {
        demo: "",
        codigo: "https://github.com/santinohicke/alfa",
        video: "",
        otros: [],
      },
      media: {
        imagen: "../../assets/proyectos/uca-mcp/cover.jpg",
        alt: "Vista de Alfa en español",
        marco: "terminal",
      },
      schema: "WebApplication",
    },
    body: "## El problema\n\nTexto en español de Alfa.",
  },
];

export const PROYECTOS_EN_FIXTURE: CollectionRecord<ProyectoEnFrontmatter>[] = [
  {
    id: "alfa",
    data: {
      titulo: "Alpha EN",
      linea: "First in order.",
      rol: "",
      alt: "Alpha preview in English",
    },
    body: "## The problem\n\nEnglish text for Alpha.",
  },
];

export const LOGROS_FIXTURE: CollectionRecord<LogroFrontmatter<string>>[] = [
  {
    id: "segundo",
    data: {
      titulo: "Logro 2",
      titulo_en: "Achievement 2",
      detalle: "Detalle 2",
      detalle_en: "Detail 2",
      tipo: "taller",
      fecha: "2026-11",
      lugar: "UCA",
      lugar_en: "UCA",
      orden: 2,
      link: "",
    },
  },
  {
    id: "primero",
    data: {
      titulo: "Logro 1",
      titulo_en: "Achievement 1",
      detalle: "Detalle 1",
      detalle_en: "Detail 1",
      tipo: "premio",
      fecha: "2026-11",
      lugar: "Buenos Aires",
      lugar_en: "Buenos Aires",
      orden: 1,
      link: "https://example.com",
    },
  },
];
