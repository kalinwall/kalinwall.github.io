import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'line',
  use: {
    baseURL: 'http://localhost:4321',
    channel: 'chrome',
  },
  webServer: {
    // Astro 7 backgrounds the preview server when it detects an AI agent; force foreground.
    command: 'npm run build && env -u CLAUDECODE -u AI_AGENT -u CLAUDE_CODE_ENTRYPOINT npx astro preview --port 4321',
    url: 'http://localhost:4321',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
