import { defineConfig, devices } from "@playwright/test";

// Own ports and an in-memory database, so a test run never touches the data you work with.
const WEB = "http://localhost:3100";
const API = "http://localhost:4100";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  reporter: "list",
  use: { baseURL: WEB, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: [
    { command: "node server.js", cwd: "../api", url: `${API}/api/v1/health`, env: { PORT: "4100", DB_FILE: ":memory:", LOG_LEVEL: "silent" } },
    {
      command: "npm run build && npx next start -p 3100",
      url: `${WEB}/login`,
      timeout: 240_000,
      env: { API_BASE_URL: API, NEXTAUTH_URL: WEB, LOG_LEVEL: "silent" },
    },
  ],
});
