import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Fresh database for every run
    command: `node -e "require('fs').rmSync('e2e.db',{force:true})" && npm run db:migrate && npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: {
      DATABASE_URL: 'file:e2e.db',
      BETTER_AUTH_SECRET: 'e2e-only-secret-not-used-anywhere-else-0000',
      BETTER_AUTH_URL: `http://localhost:${PORT}`,
    },
  },
});
