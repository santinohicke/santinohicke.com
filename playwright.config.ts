import { defineConfig, devices } from "@playwright/test";

// Smoke sobre el build real (astro preview), no sobre el dev server.
// PORT permite correr varias suites en paralelo (una por worktree).
const port = Number(process.env["PORT"] ?? 4321);

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"] ? "github" : "list",
  use: { baseURL: `http://localhost:${port}` },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run preview -- --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env["CI"],
  },
});
