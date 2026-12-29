import { defineConfig, devices } from "@playwright/test";

/** Tests run against the production build: `npm run build && npm test`. */
const port = Number(process.env.PORT ?? 4173);

export default defineConfig({
  testDir: "tests",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: { command: `npx serve out -l ${port} --no-clipboard`, port, reuseExistingServer: true },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
});
