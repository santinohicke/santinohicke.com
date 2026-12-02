// @ts-check
import { defineConfig } from "astro/config";

// Sitio 100% estático (stack.md). SITE_URL se define por entorno en deploy-staging/lanzamiento.
export default defineConfig({
  site: process.env["SITE_URL"] ?? "https://santinohicke.com",
  output: "static",
});
