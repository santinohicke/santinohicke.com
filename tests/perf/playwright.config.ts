import { defineConfig, devices } from "@playwright/test";

// Medición del hero (no corre en CI: el headless no representa la GPU de Santino). `npm run build` antes.
export default defineConfig({
  testDir: ".",
  timeout: 180_000,
  reporter: "list",
  workers: 1,
  use: { baseURL: "http://localhost:4321" },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: "npm run preview -- --port 4321",
    url: "http://localhost:4321",
    reuseExistingServer: true,
  },
});
