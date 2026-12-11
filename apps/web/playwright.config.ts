import {
  defineConfig,
  devices,
  type ReporterDescription,
} from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3100);
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${port}`;
const production = process.env.E2E_PROD === "1";
const reporter: ReporterDescription[] = [
  process.env.CI ? ["github"] : ["list"],
  ["html", { outputFolder: "e2e/.report", open: "never" }],
];

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./e2e/.results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  // La suite combina render de servidor, base de datos y escaneos axe; con ocho
  // workers en local aparecieron timeouts de axe y de cierre del modal. 1 en CI
  // y 4 en local mantienen la suite estable sin alargar demasiado la corrida.
  workers: process.env.CI ? 1 : 4,
  reporter,
  use: {
    baseURL,
    locale: "es-CO",
    timezoneId: "America/Bogota",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.E2E_NO_SERVER
    ? undefined
    : {
        command: production
          ? `pnpm exec next start -H 127.0.0.1 -p ${port}`
          : `pnpm exec next dev -H 127.0.0.1 -p ${port}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
        env: {
          BETTER_AUTH_URL: baseURL,
          NEXT_PUBLIC_APP_URL: baseURL,
        },
      },
});
