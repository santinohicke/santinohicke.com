import { PERFIL } from "../../data/perfil";
import type { Locale } from "../../i18n/routes";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ES: readonly FaqItem[] = [
  {
    id: "quien-es",
    question: "¿Quién es Santino Hickethier?",
    answer: `Santino Hickethier (20 años, Buenos Aires) estudia Ingeniería Informática en la ${PERFIL.afiliacion.nombre} (${PERFIL.afiliacion.nombreCorto}). Construye sistemas de punta a punta entre hardware, redes, software, inteligencia artificial y Web3, sin encasillarse en una sola rama.`,
  },
  {
    id: "proyectos",
    question: "¿Qué proyectos hizo?",
    answer:
      "Publicó seis proyectos: UCA MCP (servidor MCP local con 30 herramientas para EVA, SIU Guaraní y Campus UCA), Icarus (simulador 2D de aterrizaje de cohete en Rust y WebAssembly con 6 niveles y autopiloto PID), Tex AI (asistente RAG de normativa financiera con 94,9 % de Recall@5), AlertAR (en equipo: monitoreo de pasos bajo nivel con ESP32, FreeRTOS y panel Flask/SQLite), Homelab (servidor Ubuntu con Docker, Tailscale y dashboard propio) y Novate (en equipo EdUCA: acuerdos de revenue-share con buyout en Solana, 65 tests con LiteSVM y 2.º puesto en Argentina en la Dev3pack Global Hackathon 2026).",
  },
  {
    id: "tecnologias",
    question: "¿Qué tecnologías usa?",
    answer:
      "Trabaja con TypeScript, Rust (WebAssembly y Anchor), Python, C++ (ESP32 y FreeRTOS), Next.js, React, Astro, Node.js, Flask, SQLite, Docker, Linux, Tailscale, Solana, Claude API y Model Context Protocol (MCP).",
  },
  {
    id: "contacto",
    question: "¿Cómo contactarlo?",
    answer: `Por email a ${PERFIL.email}, en GitHub (github.com/santinohicke), LinkedIn (linkedin.com/in/santinohicke), X (x.com/santinohicke) o descargando su CV desde /cv.`,
  },
];

const FAQ_EN: readonly FaqItem[] = [
  {
    id: "who-is",
    question: "Who is Santino Hickethier?",
    answer: `Santino Hickethier (20, Buenos Aires) is a Computer Engineering student at the Pontifical Catholic University of Argentina (${PERFIL.afiliacion.nombreCorto}). He builds systems end to end across hardware, networks, software, AI, and Web3 without boxing himself into a single field.`,
  },
  {
    id: "projects",
    question: "What projects has he built?",
    answer:
      "He has six documented projects: UCA MCP (local MCP server with 30 tools for EVA, SIU Guaraní, and Campus UCA), Icarus (2D rocket landing simulator in Rust and WebAssembly with 6 levels and a PID autopilot), Tex AI (financial regulation RAG assistant with 94.9% Recall@5), AlertAR (team project: smart underpass monitoring with ESP32, FreeRTOS, and a Flask/SQLite dashboard), Homelab (Ubuntu server with Docker, Tailscale, and a custom dashboard), and Novate (with team EdUCA: revenue-share deals with buyout on Solana, 65 LiteSVM tests, and 2nd place in Argentina at the Dev3pack Global Hackathon 2026).",
  },
  {
    id: "technologies",
    question: "What technologies does he use?",
    answer:
      "He works with TypeScript, Rust (WebAssembly and Anchor), Python, C++ (ESP32 and FreeRTOS), Next.js, React, Astro, Node.js, Flask, SQLite, Docker, Linux, Tailscale, Solana, the Claude API, and Model Context Protocol (MCP).",
  },
  {
    id: "contact",
    question: "How can I contact him?",
    answer: `By email at ${PERFIL.email}, on GitHub (github.com/santinohicke), LinkedIn (linkedin.com/in/santinohicke), X (x.com/santinohicke), or by downloading his resume at /en/cv.`,
  },
];

const FAQ_BY_LOCALE: Record<Locale, readonly FaqItem[]> = {
  es: FAQ_ES,
  en: FAQ_EN,
};

/** Preguntas frecuentes fácticas (brief §11.4), listas para HTML y JSON-LD FAQPage. */
export function getFaqItems(locale: Locale): readonly FaqItem[] {
  return FAQ_BY_LOCALE[locale];
}
