import type { Locale } from "../../i18n/routes";

export interface AgentRoleRow {
  task: string;
  model: string;
}

export interface UsesContent {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  orchestration: {
    title: string;
    subtitle: string;
    intro: string;
    columns: { task: string; model: string };
    rows: readonly AgentRoleRow[];
    ruleLabel: string;
    ruleText: string;
    imageAlt: string;
    imageCaption: string;
  };
  environment: {
    title: string;
    items: readonly { label: string; detail: string }[];
    photoAlt: string;
    photoCaption: string;
  };
  credits: {
    title: string;
    text: string;
  };
  docsLink: string;
}

const ES: UsesContent = {
  metaTitle: "Uses · Santino Hickethier",
  metaDescription:
    "Setup de desarrollo y cómo Santino Hickethier orquesta agentes de IA con Claude Pro y Gemini Pro en T3 Code.",
  title: "Uses",
  lead: "Mi entorno de trabajo y cómo reparto tareas entre Claude Pro y Gemini Pro dentro de T3 Code para especificar, diseñar, implementar y verificar sin mezclar roles.",
  orchestration: {
    title: "Orquestación de agentes en T3 Code",
    subtitle: "Claude 5.5 + Gemini 4",
    intro:
      "Cada tarea se divide por rol entre modelos de Anthropic (Claude Pro) y Google (Gemini Pro) dentro de T3 Code, corriendo cada cambio en su propio worktree.",
    columns: { task: "Tarea", model: "Quién la hace" },
    rows: [
      { task: "Orquestador", model: "Opus 5.5" },
      { task: "Explora", model: "Haiku 5.5" },
      { task: "Planifica", model: "Hydrogen 4" },
      { task: "Escribe la spec", model: "Neon 4" },
      { task: "Cuestiona la spec", model: "Sonnet 5.5" },
      { task: "Diseña", model: "Sonnet 5.5" },
      { task: "Implementa lo simple", model: "Hydrogen 4" },
      { task: "Implementa lo difícil", model: "Neon 4 / Opus 5.5" },
      { task: "Verifica", model: "Sonnet 5.5 / Neon 4" },
    ],
    ruleLabel: "Regla",
    ruleText: "Quien revisa nunca es de la misma familia que quien escribió.",
    imageAlt:
      "Tabla Claude 5.5 + Gemini 4 con el reparto de tareas entre Opus 5.5, Haiku 5.5, Sonnet 5.5, Hydrogen 4 y Neon 4",
    imageCaption: "Tabla de reparto de tareas entre familias de modelos.",
  },
  environment: {
    title: "Entorno y herramientas",
    items: [
      {
        label: "Orquestación",
        detail: "T3 Code con Claude Pro + Gemini Pro y worktrees aislados por tarea.",
      },
      {
        label: "Editores y clientes",
        detail: "VS Code, Cursor y Claude Desktop (conectado al UCA MCP local).",
      },
      {
        label: "Infraestructura",
        detail:
          "Windows en la notebook de trabajo y servidor propio con Ubuntu Server, Docker Compose, Tailscale y Cloudflare Pages.",
      },
      {
        label: "Hardware y simulación",
        detail:
          "PlatformIO + Wokwi para firmware ESP32 en FreeRTOS, modelos 3D de KiCad y toolchain de Rust para WASM y Solana (Anchor).",
      },
    ],
    photoAlt: "Laptop con VS Code abierto junto a un mate y un termo",
    photoCaption: "VS Code y mate durante el desarrollo.",
  },
  credits: {
    title: "Créditos de modelos 3D",
    text: "Modelos 3D electrónicos (ESP32-WROOM-32, conector USB y tiras de pines) de la biblioteca de KiCad bajo licencia CC-BY-SA 4.0.",
  },
  docsLink: "Ver documentación del sitio",
};

const EN: UsesContent = {
  metaTitle: "Uses · Santino Hickethier",
  metaDescription:
    "Development setup and how Santino Hickethier orchestrates AI agents with Claude Pro and Gemini Pro in T3 Code.",
  title: "Uses",
  lead: "My development setup and how I split tasks between Claude Pro and Gemini Pro inside T3 Code to specify, design, implement, and verify without mixing roles.",
  orchestration: {
    title: "Agent orchestration in T3 Code",
    subtitle: "Claude 5.5 + Gemini 4",
    intro:
      "Each step is assigned by role across Anthropic (Claude Pro) and Google (Gemini Pro) models in T3 Code, with every change running in its own git worktree.",
    columns: { task: "Task", model: "Assigned model" },
    rows: [
      { task: "Orchestrator", model: "Opus 5.5" },
      { task: "Explore", model: "Haiku 5.5" },
      { task: "Plan", model: "Hydrogen 4" },
      { task: "Write spec", model: "Neon 4" },
      { task: "Challenge spec", model: "Sonnet 5.5" },
      { task: "Design", model: "Sonnet 5.5" },
      { task: "Implement simple tasks", model: "Hydrogen 4" },
      { task: "Implement hard tasks", model: "Neon 4 / Opus 5.5" },
      { task: "Verify", model: "Sonnet 5.5 / Neon 4" },
    ],
    ruleLabel: "Rule",
    ruleText: "The reviewer is never from the same model family as the author.",
    imageAlt:
      "Claude 5.5 + Gemini 4 table showing task assignments across Opus 5.5, Haiku 5.5, Sonnet 5.5, Hydrogen 4, and Neon 4",
    imageCaption: "Task assignment table across model families.",
  },
  environment: {
    title: "Environment and tools",
    items: [
      {
        label: "Orchestration",
        detail: "T3 Code with Claude Pro + Gemini Pro and isolated git worktrees per task.",
      },
      {
        label: "Editors and clients",
        detail: "VS Code, Cursor, and Claude Desktop (connected to local UCA MCP).",
      },
      {
        label: "Infrastructure",
        detail:
          "Windows on my laptop and a self-hosted Ubuntu Server running Docker Compose, Tailscale, and Cloudflare Pages proxies.",
      },
      {
        label: "Hardware and simulation",
        detail:
          "PlatformIO + Wokwi for ESP32 FreeRTOS firmware, KiCad 3D models, and Rust toolchains for WebAssembly and Solana (Anchor).",
      },
    ],
    photoAlt: "Laptop running VS Code next to a mate and thermos",
    photoCaption: "VS Code and mate during development.",
  },
  credits: {
    title: "3D model credits",
    text: "Electronic 3D models (ESP32-WROOM-32, USB connector, and pin headers) from the KiCad library under the CC-BY-SA 4.0 license.",
  },
  docsLink: "Read site documentation",
};

export function getUsesContent(locale: Locale): UsesContent {
  return locale === "en" ? EN : ES;
}
