import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL:'http://127.0.0.1:3220', ...(process.env.PLAYWRIGHT_CHROME_PATH ? { launchOptions:{ executablePath:process.env.PLAYWRIGHT_CHROME_PATH } } : {}) },
  webServer: {
    command:'npm run dev -- --hostname 127.0.0.1 --port 3220', url:'http://127.0.0.1:3220', timeout:120000, reuseExistingServer:false,
    env: { NODE_ENV:'development', LAWWARE_PRIVACY_LAB:'1', LAWWARE_BACKEND_URL:'http://127.0.0.1:3221', APP_BASE_URL:'http://127.0.0.1:3220', AUTH0_DOMAIN:'', AUTH0_CLIENT_ID:'', AUTH0_CLIENT_SECRET:'', AUTH0_SECRET:'', AUTH0_AUDIENCE:'' },
  },
});
